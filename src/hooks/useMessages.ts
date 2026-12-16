import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { fetchRoomMessages, sendRoomMessage } from '@/services/messageService';
import { RoomApiError } from '@/services/roomService';
import type { ChatMessage, PublicParticipant, RoomInfo } from '@/types/shhly';

interface UseMessagesOptions {
  room: RoomInfo | null;
  member: PublicParticipant | null;
  realtimeJwt: string | null;
  onRoomExpired: () => void;
  onRateLimited: (message: string) => void;
}

function mergeSortedMessages(
  existing: ChatMessage[],
  incoming: ChatMessage[]
): ChatMessage[] {
  const byKey = new Map<string, ChatMessage>();

  for (const msg of existing) {
    const key = msg.client_message_id || msg.id;
    byKey.set(key, msg);
  }

  for (const msg of incoming) {
    const key = msg.client_message_id || msg.id;
    const prev = byKey.get(key);
    // Prefer confirmed server message over optimistic state
    if (!prev || prev.status === 'sending' || prev.status === 'failed' || !msg.status) {
      byKey.set(key, { ...msg, status: msg.status ?? 'sent' });
    }
  }

  return Array.from(byKey.values()).sort((a, b) => {
    const diff = Date.parse(a.created_at) - Date.parse(b.created_at);
    if (diff !== 0) return diff;
    return a.id.localeCompare(b.id);
  });
}

export function useMessages({
  room,
  member,
  realtimeJwt,
  onRoomExpired,
  onRateLimited,
}: UseMessagesOptions) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [isLoadingOlder, setIsLoadingOlder] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const lastServerTimestampRef = useRef<string | null>(null);

  // Update last known server timestamp whenever confirmed messages change
  useEffect(() => {
    for (let i = messages.length - 1; i >= 0; i--) {
      const m = messages[i];
      if (!m.isSystem && m.status !== 'sending' && m.status !== 'failed') {
        lastServerTimestampRef.current = m.created_at;
        break;
      }
    }
  }, [messages]);

  // Load initial recent messages
  useEffect(() => {
    if (!room || !realtimeJwt) return;
    let cancelled = false;

    async function loadInitial() {
      if (!room || !realtimeJwt) return;
      try {
        const res = await fetchRoomMessages(room.id, realtimeJwt, { limit: 50 });
        if (cancelled) return;
        setMessages((prev) => mergeSortedMessages(prev, res.messages));
        setHasMore(res.has_more);
      } catch (err) {
        if (err instanceof RoomApiError && (err.status === 410 || err.code === 'ROOM_EXPIRED')) {
          onRoomExpired();
        }
      }
    }

    void loadInitial();
    return () => {
      cancelled = true;
    };
  }, [room, realtimeJwt, onRoomExpired]);

  // Subscribe to Realtime private Broadcast channel for new messages
  useEffect(() => {
    const client = supabase;
    if (!client || !room || !realtimeJwt) return;

    const channel = client.channel(`room:${room.id}`, {
      config: {
        broadcast: { self: false },
      },
    });

    channel.on('broadcast', { event: 'new_message' }, (payload) => {
      const incoming = payload.payload as ChatMessage | undefined;
      if (!incoming || !incoming.id) return;
      setMessages((prev) => mergeSortedMessages(prev, [{ ...incoming, status: 'sent' }]));
    });

    channel.subscribe((status, err) => {
      if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
        console.warn('[Shhly Realtime] room channel error:', status, err);
      }
    });

    return () => {
      void client.removeChannel(channel);
    };
  }, [room, realtimeJwt]);

  const loadOlder = useCallback(async () => {
    if (!room || !realtimeJwt || isLoadingOlder || !hasMore) return;
    const oldest = messages.find((m) => !m.isSystem && m.status !== 'sending');
    if (!oldest) return;

    setIsLoadingOlder(true);
    try {
      const res = await fetchRoomMessages(room.id, realtimeJwt, {
        before: oldest.created_at,
        limit: 50,
      });
      setMessages((prev) => mergeSortedMessages(prev, res.messages));
      setHasMore(res.has_more);
    } catch (err) {
      if (err instanceof RoomApiError && (err.status === 410 || err.code === 'ROOM_EXPIRED')) {
        onRoomExpired();
      }
    } finally {
      setIsLoadingOlder(false);
    }
  }, [room, realtimeJwt, isLoadingOlder, hasMore, messages, onRoomExpired]);

  const fetchMissedMessages = useCallback(async () => {
    if (!room || !realtimeJwt) return;
    try {
      const res = await fetchRoomMessages(room.id, realtimeJwt, {
        after: lastServerTimestampRef.current ?? undefined,
        limit: 100,
      });
      if (res.messages.length > 0) {
        setMessages((prev) => mergeSortedMessages(prev, res.messages));
      }
    } catch (err) {
      if (err instanceof RoomApiError && (err.status === 410 || err.code === 'ROOM_EXPIRED')) {
        onRoomExpired();
      }
    }
  }, [room, realtimeJwt, onRoomExpired]);

  const dispatchMessage = useCallback(
    async (content: string, clientMessageId: string) => {
      if (!room || !member || !realtimeJwt) return;

      const optimistic: ChatMessage = {
        id: clientMessageId,
        client_message_id: clientMessageId,
        content,
        created_at: new Date().toISOString(),
        sender: member,
        status: 'sending',
      };

      setMessages((prev) => mergeSortedMessages(prev, [optimistic]));
      setIsSending(true);

      try {
        const res = await sendRoomMessage(room.id, realtimeJwt, content, clientMessageId);
        setMessages((prev) =>
          mergeSortedMessages(prev, [{ ...res.message, status: 'sent' }])
        );
      } catch (err) {
        if (err instanceof RoomApiError) {
          if (err.status === 410 || err.code === 'ROOM_EXPIRED') {
            onRoomExpired();
            return;
          }
          if (err.status === 429) {
            onRateLimited('You are sending messages too fast. Please wait a moment.');
          }
        }
        setMessages((prev) =>
          prev.map((m) =>
            m.client_message_id === clientMessageId ? { ...m, status: 'failed' } : m
          )
        );
      } finally {
        setIsSending(false);
      }
    },
    [room, member, realtimeJwt, onRoomExpired, onRateLimited]
  );

  const sendMessage = useCallback(
    async (content: string) => {
      const clientMessageId = crypto.randomUUID();
      await dispatchMessage(content, clientMessageId);
    },
    [dispatchMessage]
  );

  const retryMessage = useCallback(
    async (failedMsg: ChatMessage) => {
      await dispatchMessage(failedMsg.content, failedMsg.client_message_id);
    },
    [dispatchMessage]
  );

  const appendSystemNotice = useCallback((text: string) => {
    const id = `sys-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setMessages((prev) => [
      ...prev,
      {
        id,
        client_message_id: id,
        content: text,
        created_at: new Date().toISOString(),
        sender: {
          public_sender_id: 'system',
          display_name: 'System',
          avatar_key: 'system',
        },
        isSystem: true,
      },
    ]);
  }, []);

  return {
    messages,
    hasMore,
    isLoadingOlder,
    isSending,
    loadOlder,
    sendMessage,
    retryMessage,
    fetchMissedMessages,
    appendSystemNotice,
  };
}

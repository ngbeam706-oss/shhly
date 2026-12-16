import { useEffect, useRef, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { PublicParticipant, RoomInfo } from '@/types/shhly';

interface UsePresenceOptions {
  room: RoomInfo | null;
  member: PublicParticipant | null;
  realtimeJwt: string | null;
  onSystemNotice?: (text: string) => void;
}

export function usePresence({
  room,
  member,
  realtimeJwt,
  onSystemNotice,
}: UsePresenceOptions) {
  const [participantCount, setParticipantCount] = useState(1);
  const knownSendersRef = useRef<Set<string>>(new Set());
  const hydratedRef = useRef(false);

  useEffect(() => {
    const client = supabase;
    if (!client || !room || !member || !realtimeJwt) return;

    hydratedRef.current = false;
    knownSendersRef.current = new Set([member.public_sender_id]);

    const channel = client.channel(`presence:${room.id}`, {
      config: {
        presence: {
          key: member.public_sender_id,
        },
      },
    });

    channel.on('presence', { event: 'sync' }, () => {
      const state = channel.presenceState<PublicParticipant>();
      const uniqueIds = Object.keys(state);
      setParticipantCount(Math.max(1, uniqueIds.length));

      if (!hydratedRef.current) {
        for (const id of uniqueIds) {
          knownSendersRef.current.add(id);
        }
        hydratedRef.current = true;
        return;
      }

      for (const id of uniqueIds) {
        if (!knownSendersRef.current.has(id)) {
          knownSendersRef.current.add(id);
          const entries = state[id];
          const displayName = entries?.[0]?.display_name;
          if (displayName && id !== member.public_sender_id) {
            onSystemNotice?.(`${displayName} joined.`);
          }
        }
      }
    });

    channel.subscribe(async (status, err) => {
      if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
        console.warn('[Shhly Realtime] presence channel error:', status, err);
      }
      if (status === 'SUBSCRIBED') {
        await channel.track({
          public_sender_id: member.public_sender_id,
          display_name: member.display_name,
          avatar_key: member.avatar_key,
        });
      }
    });

    return () => {
      void client.removeChannel(channel);
    };
  }, [room, member, realtimeJwt, onSystemNotice]);

  return { participantCount };
}

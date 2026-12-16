import type { GetMessagesResponse, SendMessageResponse } from '@/types/shhly';
import { RoomApiError } from '@/services/roomService';

function getFunctionsBaseUrl(): string {
  const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  if (!url) {
    throw new RoomApiError('Supabase URL is not configured.', 500, 'NOT_CONFIGURED');
  }
  return `${url.replace(/\/$/, '')}/functions/v1`;
}

function getAnonKey(): string {
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
  if (!key) {
    throw new RoomApiError('Supabase Anon Key is not configured.', 500, 'NOT_CONFIGURED');
  }
  return key;
}

export async function fetchRoomMessages(
  roomId: string,
  realtimeJwt: string,
  options: { before?: string; after?: string; limit?: number } = {}
): Promise<GetMessagesResponse> {
  const baseUrl = getFunctionsBaseUrl();
  const anonKey = getAnonKey();

  const params = new URLSearchParams({ room_id: roomId });
  if (options.before) params.set('before', options.before);
  if (options.after) params.set('after', options.after);
  if (options.limit) params.set('limit', String(options.limit));

  const res = await fetch(`${baseUrl}/get-messages?${params.toString()}`, {
    method: 'GET',
    headers: {
      apikey: anonKey,
      Authorization: `Bearer ${realtimeJwt}`,
    },
  });

  const data = (await res.json().catch(() => ({}))) as Partial<GetMessagesResponse> & {
    error?: string;
    code?: string;
  };

  if (!res.ok) {
    throw new RoomApiError(
      data.error ?? 'Failed to load messages.',
      res.status,
      data.code
    );
  }

  return data as GetMessagesResponse;
}

export async function sendRoomMessage(
  roomId: string,
  realtimeJwt: string,
  content: string,
  clientMessageId: string
): Promise<SendMessageResponse> {
  const baseUrl = getFunctionsBaseUrl();
  const anonKey = getAnonKey();

  const res = await fetch(`${baseUrl}/send-message`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: anonKey,
      Authorization: `Bearer ${realtimeJwt}`,
    },
    body: JSON.stringify({
      room_id: roomId,
      content,
      client_message_id: clientMessageId,
    }),
  });

  const data = (await res.json().catch(() => ({}))) as Partial<SendMessageResponse> & {
    error?: string;
    code?: string;
  };

  if (!res.ok) {
    throw new RoomApiError(
      data.error ?? 'Failed to send message.',
      res.status,
      data.code
    );
  }

  return data as SendMessageResponse;
}

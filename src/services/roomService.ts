import type { OpenRoomResponse } from '@/types/shhly';

export class RoomApiError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = 'RoomApiError';
    this.status = status;
    this.code = code;
  }
}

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

export async function openOrJoinRoom(
  slug: string,
  participantToken?: string
): Promise<OpenRoomResponse> {
  const baseUrl = getFunctionsBaseUrl();
  const anonKey = getAnonKey();

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    apikey: anonKey,
  };
  if (anonKey.startsWith('eyJ')) {
    headers.Authorization = `Bearer ${anonKey}`;
  }

  const res = await fetch(`${baseUrl}/open-room`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      slug,
      participant_token: participantToken,
    }),
  });

  const data = (await res.json().catch(() => ({}))) as Partial<OpenRoomResponse> & {
    error?: string;
    code?: string;
  };

  if (!res.ok) {
    throw new RoomApiError(
      data.error ?? "Couldn't open the room. Please try again.",
      res.status,
      data.code
    );
  }

  return data as OpenRoomResponse;
}

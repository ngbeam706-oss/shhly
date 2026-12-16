const encoder = new TextEncoder();
const decoder = new TextDecoder();

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(str: string): Uint8Array {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  const binary = atob(padded + '='.repeat(padLen));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function generateRandomToken(byteLength = 32): string {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  return toBase64Url(bytes);
}

export async function sha256Hex(input: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(input));
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function getSaltedClientIpHash(req: Request): Promise<string> {
  const forwarded = req.headers.get('x-forwarded-for') ?? '';
  const ip = forwarded.split(',')[0]?.trim() || req.headers.get('x-real-ip') || 'unknown';
  const salt = Deno.env.get('RATE_LIMIT_SALT') ?? 'shhly-default-salt';
  const day = new Date().toISOString().slice(0, 10);
  return await sha256Hex(`${salt}:${day}:${ip}`);
}

export interface RoomJwtPayload {
  sub: string;
  role: 'authenticated';
  room_id: string;
  member_id: string;
  public_sender_id: string;
  iat: number;
  exp: number;
}

async function getHmacKey(secret: string): Promise<CryptoKey> {
  return await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  );
}

export async function signRoomJwt(
  payload: Omit<RoomJwtPayload, 'iat' | 'role'>
): Promise<string> {
  const secret = Deno.env.get('ROOM_JWT_SECRET');
  if (!secret) {
    throw new Error('ROOM_JWT_SECRET is not configured');
  }

  const header = { alg: 'HS256', typ: 'JWT' };
  const fullPayload: RoomJwtPayload = {
    ...payload,
    role: 'authenticated',
    iat: Math.floor(Date.now() / 1000),
  };

  const headerB64 = toBase64Url(encoder.encode(JSON.stringify(header)));
  const payloadB64 = toBase64Url(encoder.encode(JSON.stringify(fullPayload)));
  const signingInput = `${headerB64}.${payloadB64}`;

  const key = await getHmacKey(secret);
  const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(signingInput));

  return `${signingInput}.${toBase64Url(new Uint8Array(sig))}`;
}

export async function verifyRoomJwt(token: string): Promise<RoomJwtPayload | null> {
  const secret = Deno.env.get('ROOM_JWT_SECRET');
  if (!secret) return null;

  const parts = token.split('.');
  if (parts.length !== 3) return null;

  const [headerB64, payloadB64, sigB64] = parts;
  const signingInput = `${headerB64}.${payloadB64}`;

  try {
    const key = await getHmacKey(secret);
    const valid = await crypto.subtle.verify(
      'HMAC',
      key,
      fromBase64Url(sigB64) as unknown as BufferSource,
      encoder.encode(signingInput)
    );
    if (!valid) return null;

    const payload = JSON.parse(
      decoder.decode(fromBase64Url(payloadB64))
    ) as RoomJwtPayload;

    const nowSec = Math.floor(Date.now() / 1000);
    if (!payload.exp || payload.exp <= nowSec) {
      return null;
    }
    if (!payload.room_id || !payload.member_id || !payload.public_sender_id) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

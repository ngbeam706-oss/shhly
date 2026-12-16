import { getCorsHeaders, jsonResponse } from '../_shared/cors.ts';
import {
  generateRandomToken,
  getSaltedClientIpHash,
  sha256Hex,
  signRoomJwt,
} from '../_shared/crypto.ts';
import { generateAnonymousIdentity } from '../_shared/identity.ts';
import { getSupabaseAdmin } from '../_shared/supabaseAdmin.ts';
import { normalizeAndValidateSlug } from '../_shared/validation.ts';

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: getCorsHeaders(req) });
  }
  if (req.method !== 'POST') {
    return jsonResponse(req, { error: 'Method not allowed' }, 405);
  }

  try {
    const body = await req.json().catch(() => ({}));
    const slugResult = normalizeAndValidateSlug(body?.slug);
    if (!slugResult.valid) {
      return jsonResponse(req, { error: slugResult.error, code: 'INVALID_SLUG' }, 400);
    }

    const admin = getSupabaseAdmin();
    const ipHash = await getSaltedClientIpHash(req);

    // Join attempt rate limit (30/min per salted IP hash)
    const { data: joinLimit } = await admin.rpc('rpc_check_rate_limit', {
      p_key: `join:${ipHash}`,
      p_window_seconds: 60,
      p_max_requests: 30,
    });
    if (joinLimit && joinLimit.allowed === false) {
      return jsonResponse(
        req,
        { error: 'Too many requests. Please wait a moment.', code: 'RATE_LIMITED' },
        429
      );
    }

    // Check if room exists; if not, enforce stricter creation rate limit (5/min per source)
    const { data: existingRoom } = await admin
      .from('rooms')
      .select('id')
      .eq('slug', slugResult.slug)
      .maybeSingle();

    if (!existingRoom) {
      const { data: createLimit } = await admin.rpc('rpc_check_rate_limit', {
        p_key: `create:${ipHash}`,
        p_window_seconds: 60,
        p_max_requests: 5,
      });
      if (createLimit && createLimit.allowed === false) {
        return jsonResponse(
          req,
          { error: 'Room creation limit reached. Please wait a minute.', code: 'RATE_LIMITED' },
          429
        );
      }
    }

    const providedToken =
      typeof body?.participant_token === 'string' && body.participant_token.length >= 16
        ? body.participant_token
        : null;

    const participantToken = providedToken ?? generateRandomToken(32);
    const tokenHash = await sha256Hex(participantToken);
    const identity = generateAnonymousIdentity();

    const { data: rpcResult, error: rpcError } = await admin.rpc(
      'rpc_open_or_join_room',
      {
        p_slug: slugResult.slug,
        p_token_hash: tokenHash,
        p_display_name: identity.display_name,
        p_avatar_key: identity.avatar_key,
        p_public_sender_id: identity.public_sender_id,
        p_tombstone_days: 7,
      }
    );

    if (rpcError || !rpcResult) {
      console.error('open-room rpc error:', rpcError?.message);
      return jsonResponse(
        req,
        { error: "Couldn't open the room. Please try again." },
        500
      );
    }

    if (rpcResult.status === 'expired') {
      return jsonResponse(
        req,
        { error: 'This room has expired.', code: 'ROOM_EXPIRED' },
        410
      );
    }

    const room = rpcResult.room;
    const member = rpcResult.member;
    const expiresAtSec = Math.floor(Date.parse(room.expires_at) / 1000);

    const realtimeJwt = await signRoomJwt({
      sub: member.id,
      room_id: room.id,
      member_id: member.id,
      public_sender_id: member.public_sender_id,
      exp: expiresAtSec,
    });

    console.info(
      JSON.stringify({
        event: existingRoom ? 'room_joined' : 'room_created',
        slug: room.slug,
      })
    );

    return jsonResponse(req, {
      room: {
        id: room.id,
        slug: room.slug,
        status: room.status,
        created_at: room.created_at,
        expires_at: room.expires_at,
      },
      member: {
        public_sender_id: member.public_sender_id,
        display_name: member.display_name,
        avatar_key: member.avatar_key,
      },
      participant_token: participantToken,
      realtime_jwt: realtimeJwt,
      server_now: rpcResult.server_now,
    });
  } catch (err) {
    console.error('open-room unexpected error:', err);
    return jsonResponse(
      req,
      { error: "Couldn't open the room. Please try again." },
      500
    );
  }
});

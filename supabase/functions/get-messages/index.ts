import { getCorsHeaders, jsonResponse } from '../_shared/cors.ts';
import { verifyRoomJwt } from '../_shared/crypto.ts';
import { getSupabaseAdmin } from '../_shared/supabaseAdmin.ts';
import { UUID_REGEX } from '../_shared/validation.ts';

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: getCorsHeaders(req) });
  }
  if (req.method !== 'GET') {
    return jsonResponse(req, { error: 'Method not allowed' }, 405);
  }

  try {
    const authHeader = req.headers.get('Authorization') ?? '';
    const token = authHeader.replace(/^Bearer\s+/i, '').trim();
    const claims = await verifyRoomJwt(token);

    if (!claims) {
      return jsonResponse(req, { error: 'Unauthorized', code: 'UNAUTHORIZED' }, 401);
    }

    const url = new URL(req.url);
    const roomId = url.searchParams.get('room_id') ?? claims.room_id;
    if (!UUID_REGEX.test(roomId) || roomId !== claims.room_id) {
      return jsonResponse(req, { error: 'Forbidden', code: 'FORBIDDEN' }, 403);
    }

    const before = url.searchParams.get('before');
    const after = url.searchParams.get('after');
    const rawLimit = Number(url.searchParams.get('limit') ?? '50');
    const limit = Number.isFinite(rawLimit)
      ? Math.min(Math.max(1, Math.floor(rawLimit)), 100)
      : 50;

    const admin = getSupabaseAdmin();

    // Verify room is still active and member exists
    const { data: room } = await admin
      .from('rooms')
      .select('id, status, expires_at')
      .eq('id', roomId)
      .maybeSingle();

    if (!room || room.status === 'expired' || Date.parse(room.expires_at) <= Date.now()) {
      return jsonResponse(
        req,
        { error: 'This room has expired.', code: 'ROOM_EXPIRED' },
        410
      );
    }

    const { data: member } = await admin
      .from('room_members')
      .select('id')
      .eq('id', claims.member_id)
      .eq('room_id', roomId)
      .maybeSingle();

    if (!member) {
      return jsonResponse(req, { error: 'Forbidden', code: 'FORBIDDEN' }, 403);
    }

    let query = admin
      .from('messages')
      .select(
        'id, client_message_id, content, created_at, room_members!inner(public_sender_id, display_name, avatar_key)'
      )
      .eq('room_id', roomId);

    if (after) {
      query = query.gt('created_at', after).order('created_at', { ascending: true });
    } else {
      if (before) {
        query = query.lt('created_at', before);
      }
      query = query.order('created_at', { ascending: false }).limit(limit + 1);
    }

    const { data: rows, error } = await query;
    if (error) {
      console.error('get-messages query error:', error.message);
      return jsonResponse(req, { error: 'Failed to load messages.' }, 500);
    }

    const list = rows ?? [];
    const hasMore = !after && list.length > limit;
    const sliced = hasMore ? list.slice(0, limit) : list;

    // Normalize chronological order (oldest -> newest)
    const ordered = after ? sliced : [...sliced].reverse();

    const messages = ordered.map((row) => {
      const senderRel = Array.isArray(row.room_members)
        ? row.room_members[0]
        : row.room_members;
      return {
        id: row.id,
        client_message_id: row.client_message_id,
        content: row.content,
        created_at: row.created_at,
        sender: {
          public_sender_id: senderRel.public_sender_id,
          display_name: senderRel.display_name,
          avatar_key: senderRel.avatar_key,
        },
      };
    });

    return jsonResponse(req, {
      messages,
      has_more: hasMore,
      server_now: new Date().toISOString(),
    });
  } catch (err) {
    console.error('get-messages unexpected error:', err);
    return jsonResponse(req, { error: 'Failed to load messages.' }, 500);
  }
});

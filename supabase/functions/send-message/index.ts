import { getCorsHeaders, jsonResponse } from '../_shared/cors.ts';
import { verifyRoomJwt } from '../_shared/crypto.ts';
import { getSupabaseAdmin } from '../_shared/supabaseAdmin.ts';
import { UUID_REGEX, validateMessageText } from '../_shared/validation.ts';

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: getCorsHeaders(req) });
  }
  if (req.method !== 'POST') {
    return jsonResponse(req, { error: 'Method not allowed' }, 405);
  }

  try {
    const authHeader = req.headers.get('Authorization') ?? '';
    const token = authHeader.replace(/^Bearer\s+/i, '').trim();
    const claims = await verifyRoomJwt(token);

    if (!claims) {
      return jsonResponse(req, { error: 'Unauthorized', code: 'UNAUTHORIZED' }, 401);
    }

    const body = await req.json().catch(() => ({}));
    const roomId = typeof body?.room_id === 'string' ? body.room_id : claims.room_id;
    const clientMessageId = body?.client_message_id;

    if (!UUID_REGEX.test(roomId) || roomId !== claims.room_id) {
      return jsonResponse(req, { error: 'Forbidden', code: 'FORBIDDEN' }, 403);
    }
    if (typeof clientMessageId !== 'string' || !UUID_REGEX.test(clientMessageId)) {
      return jsonResponse(req, { error: 'Invalid client_message_id.' }, 400);
    }

    const msgCheck = validateMessageText(body?.content);
    if (!msgCheck.valid) {
      return jsonResponse(req, { error: msgCheck.error }, 400);
    }

    const admin = getSupabaseAdmin();

    // 1. Check room expiry in DB (independent of cron)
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

    // 2. Verify membership
    const { data: member } = await admin
      .from('room_members')
      .select('id, public_sender_id, display_name, avatar_key')
      .eq('id', claims.member_id)
      .eq('room_id', roomId)
      .maybeSingle();

    if (!member) {
      return jsonResponse(req, { error: 'Forbidden', code: 'FORBIDDEN' }, 403);
    }

    // 3. Enforce per-participant rate limit (5 messages per 5 seconds)
    const { data: rateResult } = await admin.rpc('rpc_check_rate_limit', {
      p_key: `msg:${member.id}`,
      p_window_seconds: 5,
      p_max_requests: 5,
    });

    if (rateResult && rateResult.allowed === false) {
      return jsonResponse(
        req,
        { error: 'You are sending messages too fast.', code: 'RATE_LIMITED' },
        429
      );
    }

    // 4. Idempotent insert (prevents duplicates on retry)
    const { data: inserted, error: insertError } = await admin
      .from('messages')
      .upsert(
        {
          room_id: roomId,
          member_id: member.id,
          client_message_id: clientMessageId,
          content: msgCheck.content,
        },
        {
          onConflict: 'room_id,member_id,client_message_id',
          ignoreDuplicates: true,
        }
      )
      .select('id, client_message_id, content, created_at')
      .maybeSingle();

    let row = inserted;
    let isDuplicate = false;

    if (insertError) {
      console.error('send-message insert error:', insertError.message);
      return jsonResponse(req, { error: 'Failed to send message.' }, 500);
    }

    if (!row) {
      const { data: existing } = await admin
        .from('messages')
        .select('id, client_message_id, content, created_at')
        .eq('room_id', roomId)
        .eq('member_id', member.id)
        .eq('client_message_id', clientMessageId)
        .single();
      row = existing;
      isDuplicate = true;
    }

    const messageDto = {
      id: row.id,
      client_message_id: row.client_message_id,
      content: row.content,
      created_at: row.created_at,
      sender: {
        public_sender_id: member.public_sender_id,
        display_name: member.display_name,
        avatar_key: member.avatar_key,
      },
    };

    // 5. Broadcast to Supabase Realtime private channel room:{room_id} via HTTP Broadcast API
    if (!isDuplicate) {
      const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
      const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
      const broadcastRes = await fetch(`${supabaseUrl}/realtime/v1/api/broadcast`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`,
        },
        body: JSON.stringify({
          messages: [
            {
              topic: `room:${roomId}`,
              event: 'new_message',
              payload: messageDto,
            },
          ],
        }),
      });

      if (!broadcastRes.ok) {
        const errText = await broadcastRes.text().catch(() => '');
        console.error('realtime broadcast failed:', broadcastRes.status, errText);
      }
    }

    console.info(JSON.stringify({ event: 'message_sent', room_id: roomId }));

    return jsonResponse(
      req,
      { message: messageDto, duplicate: isDuplicate },
      isDuplicate ? 200 : 201
    );
  } catch (err) {
    console.error('send-message unexpected error:', err);
    return jsonResponse(req, { error: 'Failed to send message.' }, 500);
  }
});

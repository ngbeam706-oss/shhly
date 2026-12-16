import { getSupabaseAdmin } from '../_shared/supabaseAdmin.ts';

Deno.serve(async (req: Request) => {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const cronSecret = Deno.env.get('CRON_SECRET');
  const providedSecret = req.headers.get('x-cron-secret');
  if (cronSecret && providedSecret !== cronSecret) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const startedAt = Date.now();
  try {
    const admin = getSupabaseAdmin();
    const { data, error } = await admin.rpc('rpc_cleanup_expired_rooms', {
      p_tombstone_days: 7,
    });

    if (error) {
      console.error('cleanup-expired-rooms error:', error.message);
      return new Response(JSON.stringify({ error: 'Cleanup failed' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const summary = {
      ...data,
      duration_ms: Date.now() - startedAt,
    };

    console.info(JSON.stringify({ event: 'cleanup_completed', ...summary }));

    return new Response(JSON.stringify(summary), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    console.error('cleanup-expired-rooms unexpected error:', err);
    return new Response(JSON.stringify({ error: 'Cleanup failed' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
});

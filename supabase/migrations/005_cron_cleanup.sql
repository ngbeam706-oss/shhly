-- 005_cron_cleanup.sql
-- Schedules automatic room expiration cleanup every 5 minutes when pg_cron is available.

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_available_extensions WHERE name = 'pg_cron') THEN
    CREATE EXTENSION IF NOT EXISTS pg_cron;
    PERFORM cron.schedule(
      'shhly-cleanup-expired-rooms',
      '*/5 * * * *',
      $cron$SELECT public.rpc_cleanup_expired_rooms(7);$cron$
    );
  END IF;
EXCEPTION
  WHEN OTHERS THEN
    -- Ignore if pg_cron requires dashboard-level enablement on hosted tier
    RAISE NOTICE 'pg_cron schedule skipped: %', SQLERRM;
END $$;

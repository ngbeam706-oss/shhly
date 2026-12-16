-- 003_rls.sql
-- Strict default-deny RLS on all application tables.
-- All table reads/writes go through Edge Functions using service_role.
-- Realtime private channels authenticate via room-scoped JWTs.

ALTER TABLE public.rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.room_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reserved_room_slugs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rate_limits ENABLE ROW LEVEL SECURITY;

-- Revoke direct table privileges from anon and authenticated roles
REVOKE ALL ON public.rooms FROM anon, authenticated;
REVOKE ALL ON public.room_members FROM anon, authenticated;
REVOKE ALL ON public.messages FROM anon, authenticated;
REVOKE ALL ON public.reserved_room_slugs FROM anon, authenticated;
REVOKE ALL ON public.rate_limits FROM anon, authenticated;

-- Supabase Realtime Authorization for Private Channels (room:{room_id} and presence:{room_id})
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.tables
    WHERE table_schema = 'realtime' AND table_name = 'messages'
  ) THEN
    EXECUTE '
      CREATE POLICY "shhly_room_channel_select"
      ON realtime.messages
      FOR SELECT
      TO anon, authenticated
      USING (
        (auth.jwt() ->> ''room_id'') IS NOT NULL
        AND split_part(realtime.topic(), '':'', 2) = (auth.jwt() ->> ''room_id'')
      );
    ';

    EXECUTE '
      CREATE POLICY "shhly_room_channel_insert"
      ON realtime.messages
      FOR INSERT
      TO anon, authenticated
      WITH CHECK (
        (auth.jwt() ->> ''room_id'') IS NOT NULL
        AND split_part(realtime.topic(), '':'', 2) = (auth.jwt() ->> ''room_id'')
        AND realtime.topic() LIKE ''presence:%''
      );
    ';
  END IF;
END $$;

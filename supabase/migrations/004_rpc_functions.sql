-- 004_rpc_functions.sql
-- Atomic, concurrency-safe PostgreSQL RPC functions.

CREATE OR REPLACE FUNCTION public.rpc_open_or_join_room(
  p_slug VARCHAR(40),
  p_token_hash TEXT,
  p_display_name VARCHAR(64),
  p_avatar_key VARCHAR(32),
  p_public_sender_id VARCHAR(24),
  p_tombstone_days INTEGER DEFAULT 7
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_room public.rooms%ROWTYPE;
  v_member public.room_members%ROWTYPE;
  v_tombstone public.reserved_room_slugs%ROWTYPE;
  v_now TIMESTAMPTZ := clock_timestamp();
  v_final_name VARCHAR(64) := p_display_name;
  v_name_exists BOOLEAN;
BEGIN
  -- Serialize concurrent operations for the same slug
  PERFORM pg_advisory_xact_lock(hashtext(p_slug));

  -- 1. Check active tombstone reservation
  SELECT * INTO v_tombstone
  FROM public.reserved_room_slugs
  WHERE slug = p_slug;

  IF FOUND THEN
    IF v_tombstone.release_at > v_now THEN
      RETURN jsonb_build_object(
        'status', 'expired',
        'server_now', v_now
      );
    ELSE
      -- Tombstone has passed its release window; clean it up
      DELETE FROM public.reserved_room_slugs WHERE slug = p_slug;
    END IF;
  END IF;

  -- 2. Check existing room
  SELECT * INTO v_room
  FROM public.rooms
  WHERE slug = p_slug;

  IF FOUND THEN
    IF v_room.status = 'expired' OR v_room.expires_at <= v_now THEN
      -- Mark expired and create tombstone so old link cannot recreate room
      UPDATE public.rooms SET status = 'expired' WHERE id = v_room.id AND status <> 'expired';
      INSERT INTO public.reserved_room_slugs (slug, reserved_at, release_at)
      VALUES (p_slug, v_now, v_room.expires_at + make_interval(days => p_tombstone_days))
      ON CONFLICT (slug) DO NOTHING;

      RETURN jsonb_build_object(
        'status', 'expired',
        'server_now', v_now
      );
    END IF;
  ELSE
    -- 3. Create new room (server-generated created_at and expires_at = +24h)
    INSERT INTO public.rooms (slug, status, created_at, expires_at)
    VALUES (p_slug, 'active', v_now, v_now + INTERVAL '24 hours')
    RETURNING * INTO v_room;
  END IF;

  -- 4. Restore or create room member
  SELECT * INTO v_member
  FROM public.room_members
  WHERE room_id = v_room.id
    AND participant_token_hash = p_token_hash;

  IF FOUND THEN
    UPDATE public.room_members
    SET last_seen_at = v_now
    WHERE id = v_member.id;
  ELSE
    -- Distinguish display name collisions within the room
    SELECT EXISTS (
      SELECT 1 FROM public.room_members
      WHERE room_id = v_room.id AND display_name = v_final_name
    ) INTO v_name_exists;

    IF v_name_exists THEN
      v_final_name := left(p_display_name, 56) || ' #' || floor(random() * 90 + 10)::INT::TEXT;
    END IF;

    INSERT INTO public.room_members (
      room_id,
      participant_token_hash,
      public_sender_id,
      display_name,
      avatar_key,
      joined_at,
      last_seen_at
    )
    VALUES (
      v_room.id,
      p_token_hash,
      p_public_sender_id,
      v_final_name,
      p_avatar_key,
      v_now,
      v_now
    )
    RETURNING * INTO v_member;
  END IF;

  RETURN jsonb_build_object(
    'status', 'active',
    'server_now', v_now,
    'room', jsonb_build_object(
      'id', v_room.id,
      'slug', v_room.slug,
      'status', v_room.status,
      'created_at', v_room.created_at,
      'expires_at', v_room.expires_at
    ),
    'member', jsonb_build_object(
      'id', v_member.id,
      'public_sender_id', v_member.public_sender_id,
      'display_name', v_member.display_name,
      'avatar_key', v_member.avatar_key
    )
  );
END;
$$;

-- Atomic fixed-window rate limiter
CREATE OR REPLACE FUNCTION public.rpc_check_rate_limit(
  p_key TEXT,
  p_window_seconds INTEGER,
  p_max_requests INTEGER
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_now TIMESTAMPTZ := clock_timestamp();
  v_epoch DOUBLE PRECISION := extract(epoch FROM v_now);
  v_window_start TIMESTAMPTZ;
  v_count INTEGER;
  v_retry_after INTEGER;
BEGIN
  v_window_start := to_timestamp(floor(v_epoch / p_window_seconds) * p_window_seconds);

  INSERT INTO public.rate_limits (key, window_start, count)
  VALUES (p_key, v_window_start, 1)
  ON CONFLICT (key, window_start)
  DO UPDATE SET count = public.rate_limits.count + 1
  RETURNING count INTO v_count;

  v_retry_after := GREATEST(1, CEIL(extract(epoch FROM (v_window_start + make_interval(secs => p_window_seconds) - v_now)))::INTEGER);

  RETURN jsonb_build_object(
    'allowed', v_count <= p_max_requests,
    'count', v_count,
    'retry_after', v_retry_after
  );
END;
$$;

-- Scheduled cleanup for expired rooms, tombstones, and stale rate limit counters
CREATE OR REPLACE FUNCTION public.rpc_cleanup_expired_rooms(
  p_tombstone_days INTEGER DEFAULT 7
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_now TIMESTAMPTZ := clock_timestamp();
  v_deleted_rooms INTEGER := 0;
  v_purged_tombstones INTEGER := 0;
  v_purged_rate_limits INTEGER := 0;
BEGIN
  -- 1. Reserve slugs for all expired rooms before deleting them
  INSERT INTO public.reserved_room_slugs (slug, reserved_at, release_at)
  SELECT slug, v_now, expires_at + make_interval(days => p_tombstone_days)
  FROM public.rooms
  WHERE expires_at <= v_now OR status = 'expired'
  ON CONFLICT (slug) DO NOTHING;

  -- 2. Delete expired rooms (cascades to room_members and messages)
  WITH deleted AS (
    DELETE FROM public.rooms
    WHERE expires_at <= v_now OR status = 'expired'
    RETURNING id
  )
  SELECT count(*) INTO v_deleted_rooms FROM deleted;

  -- 3. Purge expired tombstones
  WITH purged_t AS (
    DELETE FROM public.reserved_room_slugs
    WHERE release_at <= v_now
    RETURNING slug
  )
  SELECT count(*) INTO v_purged_tombstones FROM purged_t;

  -- 4. Purge old rate-limit windows (> 1 hour)
  WITH purged_r AS (
    DELETE FROM public.rate_limits
    WHERE window_start < v_now - INTERVAL '1 hour'
    RETURNING key
  )
  SELECT count(*) INTO v_purged_rate_limits FROM purged_r;

  RETURN jsonb_build_object(
    'deleted_rooms', v_deleted_rooms,
    'purged_tombstones', v_purged_tombstones,
    'purged_rate_limits', v_purged_rate_limits,
    'cleaned_at', v_now
  );
END;
$$;

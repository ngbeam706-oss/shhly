-- 001_initial_schema.sql
-- Core tables for Shhly anonymous temporary chat rooms.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Rooms
CREATE TABLE public.rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug VARCHAR(40) NOT NULL UNIQUE,
  status VARCHAR(16) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'expired')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (now() + INTERVAL '24 hours'),
  deleted_at TIMESTAMPTZ NULL
);

-- Enforce PRD Section 9.2: created_at and expires_at are permanent and can never be reset.
CREATE OR REPLACE FUNCTION public.prevent_room_expiry_mutation()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.created_at IS DISTINCT FROM OLD.created_at THEN
    RAISE EXCEPTION 'rooms.created_at cannot be modified';
  END IF;
  IF NEW.expires_at IS DISTINCT FROM OLD.expires_at THEN
    RAISE EXCEPTION 'rooms.expires_at cannot be modified';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_prevent_room_expiry_mutation
BEFORE UPDATE ON public.rooms
FOR EACH ROW
EXECUTE FUNCTION public.prevent_room_expiry_mutation();

-- 2. Room Members
CREATE TABLE public.room_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID NOT NULL REFERENCES public.rooms(id) ON DELETE CASCADE,
  participant_token_hash TEXT NOT NULL,
  public_sender_id VARCHAR(24) NOT NULL,
  display_name VARCHAR(64) NOT NULL,
  avatar_key VARCHAR(32) NOT NULL,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (room_id, participant_token_hash),
  UNIQUE (room_id, public_sender_id)
);

-- 3. Messages
CREATE TABLE public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID NOT NULL REFERENCES public.rooms(id) ON DELETE CASCADE,
  member_id UUID NOT NULL REFERENCES public.room_members(id) ON DELETE CASCADE,
  client_message_id UUID NOT NULL,
  content TEXT NOT NULL CHECK (char_length(trim(content)) > 0 AND char_length(content) <= 2000),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (room_id, member_id, client_message_id)
);

-- 4. Reserved Room Slugs (Tombstones for expired rooms)
CREATE TABLE public.reserved_room_slugs (
  slug VARCHAR(40) PRIMARY KEY,
  reserved_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  release_at TIMESTAMPTZ NOT NULL
);

-- 5. Rate Limits (Sliding/Fixed window counter table)
CREATE TABLE public.rate_limits (
  key TEXT NOT NULL,
  window_start TIMESTAMPTZ NOT NULL,
  count INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (key, window_start)
);

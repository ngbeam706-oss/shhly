-- 002_indexes.sql
-- Performance indexes per PRD Section 10.5 and pagination requirements.

CREATE INDEX idx_rooms_expires_at ON public.rooms (expires_at);
CREATE INDEX idx_messages_room_created ON public.messages (room_id, created_at DESC, id DESC);
CREATE INDEX idx_room_members_room_id ON public.room_members (room_id);
CREATE INDEX idx_room_members_last_seen ON public.room_members (last_seen_at);
CREATE INDEX idx_reserved_slugs_release ON public.reserved_room_slugs (release_at);
CREATE INDEX idx_rate_limits_window ON public.rate_limits (window_start);

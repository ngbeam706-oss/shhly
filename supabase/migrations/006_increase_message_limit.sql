-- 006_increase_message_limit.sql
-- Expands message content limit to support up to 1,000 lines of code/text (100,000 chars max).

ALTER TABLE public.messages
  DROP CONSTRAINT IF EXISTS messages_content_check;

ALTER TABLE public.messages
  ADD CONSTRAINT messages_content_check
  CHECK (
    char_length(trim(content)) > 0
    AND char_length(content) <= 100000
  );

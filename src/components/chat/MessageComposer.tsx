import { useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { Send, Loader2 } from 'lucide-react';
import {
  CHARACTER_WARNING_THRESHOLD,
  LINE_WARNING_THRESHOLD,
  MAX_MESSAGE_LENGTH,
  MAX_MESSAGE_LINES,
  validateMessageContent,
} from '@/utils/messageValidation';

interface MessageComposerProps {
  disabled?: boolean;
  isSending?: boolean;
  onSend: (content: string) => Promise<void> | void;
}

export function MessageComposer({
  disabled = false,
  isSending = false,
  onSend,
}: MessageComposerProps) {
  const [text, setText] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const validation = validateMessageContent(text);
  const canSend = !disabled && !isSending && validation.valid;
  const showLineCounter = validation.lineCount >= 10;
  const showCharCounter = text.length >= CHARACTER_WARNING_THRESHOLD;
  const isOverLines = validation.lineCount > MAX_MESSAGE_LINES;
  const isOverChars = text.length > MAX_MESSAGE_LENGTH;

  function resetHeight() {
    const el = textareaRef.current;
    if (el) {
      el.style.height = 'auto';
    }
  }

  function handleInput(value: string) {
    setText(value);
    const el = textareaRef.current;
    if (el) {
      el.style.height = 'auto';
      el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
    }
  }

  async function submit() {
    if (!canSend) return;
    const payload = text;
    setText('');
    resetHeight();
    await onSend(payload);
    textareaRef.current?.focus();
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    void submit();
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void submit();
    }
  }

  return (
    <div className="shrink-0 border-t border-[#2B2B35]/80 bg-[#111116]/95 px-3 pt-2.5 pb-2.5 backdrop-blur-md sm:px-5 sm:pt-3 sm:pb-3">
      <form onSubmit={handleSubmit} className="mx-auto max-w-[1040px]">
        <div
          className={`flex items-end gap-2 rounded-[16px] border bg-[#18181F] p-1.5 transition-all ${
            isOverLines || isOverChars
              ? 'border-[#EF4444]'
              : 'border-[#2B2B35] focus-within:border-[#8B5CF6]/70 focus-within:shadow-[0_0_0_3px_rgba(139,92,246,0.12)]'
          }`}
        >
          <div className="relative flex-1">
            <label htmlFor="message-composer-input" className="sr-only">
              Type a message or paste code
            </label>
            <textarea
              ref={textareaRef}
              id="message-composer-input"
              rows={1}
              value={text}
              disabled={disabled}
              onChange={(e) => handleInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Whisper a message or paste code (up to 1,000 lines)..."
              className={`max-h-[180px] min-h-10 w-full resize-none bg-transparent px-3 py-2 text-[15px] leading-snug text-[#FAFAFA] placeholder:text-[#71717A] focus:outline-none disabled:opacity-50 ${
                showLineCounter || showCharCounter ? 'pb-6' : ''
              }`}
            />

            {(showLineCounter || showCharCounter) && (
              <div className="pointer-events-none absolute right-2 bottom-1 flex items-center gap-2.5 text-[11px] font-medium tabular-nums">
                {showLineCounter && (
                  <span
                    className={
                      isOverLines
                        ? 'text-[#EF4444]'
                        : validation.lineCount >= LINE_WARNING_THRESHOLD
                          ? 'text-[#F59E0B]'
                          : 'text-[#71717A]'
                    }
                  >
                    {validation.lineCount.toLocaleString()}/{MAX_MESSAGE_LINES.toLocaleString()} lines
                  </span>
                )}
                {showCharCounter && (
                  <span className={isOverChars ? 'text-[#EF4444]' : 'text-[#F59E0B]'}>
                    {text.length.toLocaleString()}/{MAX_MESSAGE_LENGTH.toLocaleString()} chars
                  </span>
                )}
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={!canSend}
            aria-label="Send message"
            className="bg-cta-gradient inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-[12px] text-[#FAFAFA] transition-all hover:brightness-110 active:scale-[0.96] disabled:cursor-not-allowed disabled:bg-[#20202A] disabled:bg-none disabled:text-[#71717A] disabled:opacity-50 sm:w-auto sm:gap-2 sm:px-4"
          >
            {isSending ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Send className="h-4 w-4" aria-hidden="true" />
            )}
            <span className="hidden text-sm font-semibold sm:inline">Send</span>
          </button>
        </div>

        <p className="mt-1.5 hidden px-1 text-[11px] text-[#71717A] sm:block">
          Press <kbd className="rounded bg-[#20202A] px-1 py-0.5 text-[#A1A1AA]">Enter</kbd> to send &bull;{' '}
          <kbd className="rounded bg-[#20202A] px-1 py-0.5 text-[#A1A1AA]">Shift + Enter</kbd> for a new line
        </p>
      </form>
    </div>
  );
}

import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Loader2, AlertCircle, Shuffle } from 'lucide-react';
import { normalizeSlugInput, validateRoomSlug } from '@/utils/roomValidation';

interface RoomInputProps {
  autoFocus?: boolean;
  showSuggestions?: boolean;
}

const SUGGESTED_SLUGS = ['midnight-sync', 'code-drop', 'weekend-plan'];
const RANDOM_WORDS_A = ['velvet', 'silent', 'cosmic', 'shadow', 'hidden', 'amber', 'quiet'];
const RANDOM_WORDS_B = ['vault', 'room', 'lounge', 'sync', 'note', 'echo', 'space'];

function generateRandomSlug(): string {
  const a = RANDOM_WORDS_A[Math.floor(Math.random() * RANDOM_WORDS_A.length)];
  const b = RANDOM_WORDS_B[Math.floor(Math.random() * RANDOM_WORDS_B.length)];
  const num = Math.floor(10 + Math.random() * 90);
  return `${a}-${b}-${num}`;
}

export function RoomInput({
  autoFocus = false,
  showSuggestions = false,
}: RoomInputProps) {
  const navigate = useNavigate();
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isNavigating, setIsNavigating] = useState(false);

  const normalizedPreview = normalizeSlugInput(value);
  const showPreview = value.trim().length > 0 && normalizedPreview !== value;

  function handleChange(nextValue: string) {
    setValue(nextValue);
    if (error) {
      setError(null);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (isNavigating) return;

    const result = validateRoomSlug(value);
    if (!result.valid) {
      setError(result.error ?? 'Invalid room name.');
      return;
    }

    setError(null);
    setIsNavigating(true);
    navigate(`/${result.normalized}`);
  }

  function handlePickRandom() {
    setValue(generateRandomSlug());
    setError(null);
  }

  const hasError = Boolean(error);

  return (
    <div className="w-full max-w-xl">
      <form onSubmit={handleSubmit} noValidate>
        <label htmlFor="room-slug-input" className="sr-only">
          Room name
        </label>

        <div
          className={`flex flex-col gap-3 rounded-[16px] border bg-[#18181F]/90 p-2 shadow-[0_12px_40px_-16px_rgba(0,0,0,0.8)] transition-colors sm:flex-row sm:items-center sm:gap-2 ${
            hasError
              ? 'border-[#EF4444]'
              : 'border-[#2B2B35] focus-within:border-[#8B5CF6]'
          }`}
        >
          <div className="flex min-h-12 flex-1 items-center rounded-[12px] bg-[#20202A] px-3.5">
            <span className="shrink-0 select-none text-sm font-medium text-[#71717A] sm:text-base">
              shhly.in/
            </span>
            <input
              id="room-slug-input"
              type="text"
              value={value}
              onChange={(e) => handleChange(e.target.value)}
              placeholder="Enter a room name..."
              autoFocus={autoFocus}
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              maxLength={48}
              aria-invalid={hasError}
              aria-describedby={hasError ? 'room-input-error' : 'room-input-hint'}
              className="ml-1 w-full bg-transparent text-sm font-medium text-[#FAFAFA] placeholder:text-[#71717A] focus:outline-none sm:text-base"
            />
          </div>

          <button
            type="submit"
            disabled={isNavigating}
            className="bg-cta-gradient inline-flex min-h-12 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[12px] px-5 py-3 text-sm font-semibold text-[#FAFAFA] shadow-sm transition-all hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 sm:text-base"
          >
            {isNavigating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Opening...</span>
              </>
            ) : (
              <>
                <span>Open Your Room</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </>
            )}
          </button>
        </div>

        <div className="mt-2.5 min-h-5 px-1 text-left">
          {hasError ? (
            <p
              id="room-input-error"
              role="alert"
              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#EF4444]"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </p>
          ) : showPreview ? (
            <p id="room-input-hint" className="text-[13px] text-[#A1A1AA]">
              Room link:{' '}
              <span className="font-medium text-[#C4B5FD]">
                shhly.in/{normalizedPreview}
              </span>
            </p>
          ) : (
            <p id="room-input-hint" className="text-[13px] text-[#71717A]">
              3–40 characters. Letters, numbers, and hyphens. Expires in 24 hours.
            </p>
          )}
        </div>
      </form>

      {showSuggestions && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <span className="text-xs text-[#71717A]">Try:</span>
          {SUGGESTED_SLUGS.map((slug) => (
            <button
              key={slug}
              type="button"
              onClick={() => {
                setValue(slug);
                setError(null);
              }}
              className="cursor-pointer rounded-full border border-[#2B2B35] bg-[#18181F] px-3 py-1 text-xs font-medium text-[#A1A1AA] transition-colors hover:border-[#8B5CF6]/50 hover:text-[#FAFAFA]"
            >
              #{slug}
            </button>
          ))}
          <button
            type="button"
            onClick={handlePickRandom}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#8B5CF6]/35 bg-[#8B5CF6]/10 px-3 py-1 text-xs font-medium text-[#C4B5FD] transition-colors hover:bg-[#8B5CF6]/20"
          >
            <Shuffle className="h-3 w-3" aria-hidden="true" />
            <span>Random</span>
          </button>
        </div>
      )}
    </div>
  );
}

import { Clock, Code2, Ghost, Users } from 'lucide-react';

const SAMPLE_MASKS = [
  { emoji: '🦉', name: 'Nebula Owl', grad: 'from-violet-500/80 to-indigo-700/80' },
  { emoji: '🦊', name: 'Silent Fox', grad: 'from-orange-500/80 to-amber-600/80' },
  { emoji: '🐙', name: 'Phantom Octopus', grad: 'from-violet-500/80 to-fuchsia-700/80' },
  { emoji: '🐱', name: 'Velvet Cat', grad: 'from-pink-500/80 to-purple-600/80' },
];

export function FeatureBento() {
  return (
    <section className="px-4 py-16 sm:px-6 sm:py-22">
      <div className="mx-auto max-w-5xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-widest text-[#A78BFA] uppercase">
            Built for Ephemeral Talk
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#FAFAFA] sm:text-[32px]">
            Designed for conversations that disappear
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA] sm:text-base">
            Every detail stays out of your way — no sign-up walls, no permanent
            feeds, just a quiet space that cleans up after itself.
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {/* Card 1: Anonymous Masks */}
          <div className="flex flex-col justify-between rounded-[20px] border border-[#2B2B35] bg-[#18181F] p-6 transition-colors hover:border-[#8B5CF6]/40">
            <div>
              <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-[12px] bg-[#20202A] text-[#A78BFA]">
                <Ghost className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="text-lg font-bold text-[#FAFAFA]">
                Room-Scoped Anonymous Masks
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">
                Every browser receives a fresh random identity per room. Refresh
                and keep your mask — open another room and get a brand-new one.
              </p>
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              {SAMPLE_MASKS.map((m) => (
                <span
                  key={m.name}
                  className="inline-flex items-center gap-2 rounded-full border border-[#2B2B35] bg-[#111116] px-3 py-1.5 text-xs font-medium text-[#FAFAFA]"
                >
                  <span
                    className={`inline-flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br ${m.grad} text-[11px]`}
                  >
                    {m.emoji}
                  </span>
                  <span>{m.name}</span>
                </span>
              ))}
            </div>
          </div>

          {/* Card 2: 1,000-Line Code Drops */}
          <div className="flex flex-col justify-between rounded-[20px] border border-[#2B2B35] bg-[#18181F] p-6 transition-colors hover:border-[#8B5CF6]/40">
            <div>
              <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-[12px] bg-[#20202A] text-[#A78BFA]">
                <Code2 className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="text-lg font-bold text-[#FAFAFA]">
                Up to 1,000-Line Code &amp; Text Drops
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">
                Paste multi-line code, logs, or JSON directly into the room.
                Snippets render in scrollable monospace cards with one-click copy.
              </p>
            </div>

            <div className="mt-6 overflow-hidden rounded-[12px] border border-[#2B2B35] bg-[#09090B]">
              <div className="flex items-center justify-between border-b border-[#2B2B35] bg-[#111116] px-3 py-1.5 text-[11px] text-[#71717A]">
                <span>snippet.ts &bull; up to 1,000 lines</span>
                <span className="text-[#C4B5FD]">Plain-text safe</span>
              </div>
              <pre className="px-3 py-2.5 font-mono text-xs text-[#A1A1AA]">
                {`curl -s https://shhly.in/dev-sync\n// No HTML execution, always safe text`}
              </pre>
            </div>
          </div>

          {/* Card 3: Hard 24h Burn Timer */}
          <div className="flex flex-col justify-between rounded-[20px] border border-[#2B2B35] bg-[#18181F] p-6 transition-colors hover:border-[#8B5CF6]/40">
            <div>
              <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-[12px] bg-[#20202A] text-[#F59E0B]">
                <Clock className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="text-lg font-bold text-[#FAFAFA]">
                Permanent 24-Hour Burn Timer
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">
                The countdown starts at room creation and never resets. New
                messages or joins cannot extend it, and expired slugs are
                tombstoned so old links never silently reopen.
              </p>
            </div>

            <div className="mt-6 space-y-2 rounded-[12px] border border-[#2B2B35] bg-[#111116] p-3.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#A1A1AA]">Time remaining</span>
                <span className="font-semibold text-[#F59E0B] tabular-nums">
                  00h 14m 22s left
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#20202A]">
                <div className="h-full w-1/12 rounded-full bg-[#F59E0B]" />
              </div>
            </div>
          </div>

          {/* Card 4: Live Presence */}
          <div className="flex flex-col justify-between rounded-[20px] border border-[#2B2B35] bg-[#18181F] p-6 transition-colors hover:border-[#8B5CF6]/40">
            <div>
              <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-[12px] bg-[#20202A] text-[#22C55E]">
                <Users className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="text-lg font-bold text-[#FAFAFA]">
                Live Presence, Zero Profiles
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">
                See how many participants are actively in the room right now —
                without member lists, IP exposure, or friend graphs.
              </p>
            </div>

            <div className="mt-6 flex items-center justify-between rounded-[12px] border border-[#2B2B35] bg-[#111116] px-4 py-3 text-xs">
              <span className="inline-flex items-center gap-2 font-medium text-[#FAFAFA]">
                <span className="h-2 w-2 rounded-full bg-[#22C55E]" aria-hidden="true" />
                <span>4 people here</span>
              </span>
              <span className="text-[#71717A]">Real-time WebSocket</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

import { Clock, Lock, Code2 } from 'lucide-react';

export function HeroPreview() {
  return (
    <div
      aria-label="Preview of an anonymous Shhly secret room"
      className="mx-auto mt-12 w-full max-w-3xl overflow-hidden rounded-[20px] border border-[#2B2B35] bg-[#111116]/90 shadow-[0_24px_80px_-24px_rgba(139,92,246,0.28)] backdrop-blur-md"
    >
      {/* Mock Secret Room Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2B2B35] bg-[#18181F]/90 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <img
            src="/shhly-icon.png"
            alt=""
            aria-hidden="true"
            className="h-6 w-6 object-contain"
          />
          <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#FAFAFA]">
            <Lock className="h-3.5 w-3.5 text-[#A78BFA]" aria-hidden="true" />
            <span>#midnight-sync</span>
          </span>
        </div>

        <div className="flex items-center gap-2 text-[11px] font-medium">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2B2B35] bg-[#20202A] px-2.5 py-1 text-[#A1A1AA]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E]" aria-hidden="true" />
            <span>2 in room</span>
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-[#2B2B35] bg-[#20202A] px-2.5 py-1 text-[#C4B5FD] tabular-nums">
            <Clock className="h-3 w-3" aria-hidden="true" />
            <span>23h 48m left</span>
          </span>
        </div>
      </div>

      {/* Mock Conversation */}
      <div className="space-y-3.5 bg-[#09090B]/70 px-4 py-5 text-left sm:px-6">
        <div className="flex items-center justify-center gap-2 text-[11px] text-[#71717A]">
          <span className="h-px w-8 bg-[#2B2B35]" />
          <span>Silent Fox slipped into the room</span>
          <span className="h-px w-8 bg-[#2B2B35]" />
        </div>

        {/* Incoming */}
        <div className="flex items-end gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-orange-500/80 to-amber-600/80 text-sm ring-1 ring-[#2B2B35]">
            🦊
          </div>
          <div className="max-w-[82%]">
            <p className="mb-1 text-[11px] font-semibold text-[#C4B5FD]">Silent Fox</p>
            <div className="rounded-[16px] border border-[#2B2B35] bg-[#18181F] px-3.5 py-2 text-sm text-[#FAFAFA]">
              Here&apos;s the quick config patch before this room vanishes tomorrow.
            </div>
          </div>
        </div>

        {/* Own Code Drop */}
        <div className="flex justify-end">
          <div className="w-full max-w-[86%] sm:max-w-[74%]">
            <div className="bg-own-message overflow-hidden rounded-[16px] border border-[#8B5CF6]/30">
              <div className="flex items-center justify-between border-b border-[#2B2B35]/80 bg-[#111116]/70 px-3 py-1.5 text-[11px] text-[#A1A1AA]">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Code2 className="h-3.5 w-3.5 text-[#A78BFA]" aria-hidden="true" />
                  <span>Code Drop &bull; 3 lines</span>
                </span>
                <span className="text-[#C4B5FD]">Copy</span>
              </div>
              <pre className="overflow-x-auto px-3.5 py-2.5 font-mono text-xs leading-relaxed text-[#FAFAFA]">
                {`export const roomPolicy = {\n  ttlHours: 24,\n  accountsRequired: false,\n};`}
              </pre>
            </div>
            <p className="mt-1 text-right text-[11px] text-[#71717A]">
              You (Nebula Owl) &bull; Just now
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

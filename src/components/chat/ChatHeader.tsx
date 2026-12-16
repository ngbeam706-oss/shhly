import { Share2, Info, Copy, Lock } from 'lucide-react';
import { Logo } from '@/components/Logo';
import { ParticipantCount } from '@/components/chat/ParticipantCount';
import { ExpiryTimer } from '@/components/chat/ExpiryTimer';
import { ConnectionIndicator } from '@/components/chat/ConnectionIndicator';
import { AnonymousAvatar } from '@/components/chat/AnonymousAvatar';
import type { ConnectionState, PublicParticipant } from '@/types/shhly';
import type { CountdownState } from '@/utils/roomExpiry';

interface ChatHeaderProps {
  slug: string;
  member: PublicParticipant;
  participantCount: number;
  countdown: CountdownState;
  connectionState: ConnectionState;
  onShareClick: () => void;
  onInfoClick: () => void;
  onCopySlug: () => void;
}

export function ChatHeader({
  slug,
  member,
  participantCount,
  countdown,
  connectionState,
  onShareClick,
  onInfoClick,
  onCopySlug,
}: ChatHeaderProps) {
  return (
    <header className="shrink-0 border-b border-[#2B2B35] bg-[#111116]/95 px-3 py-2.5 backdrop-blur-md sm:px-5 sm:py-3">
      <div className="mx-auto flex max-w-[1040px] items-center justify-between gap-2">
        {/* Left: Compact Logo + Secret Room Seal */}
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <Logo variant="icon" className="shrink-0" />
          <span className="text-[#2B2B35]" aria-hidden="true">
            /
          </span>
          <button
            type="button"
            onClick={onCopySlug}
            title="Copy room name"
            className="group inline-flex min-w-0 cursor-pointer items-center gap-1.5 rounded-[8px] px-2 py-1 text-left transition-colors hover:bg-[#18181F]"
          >
            <Lock className="h-3.5 w-3.5 shrink-0 text-[#A78BFA]" aria-hidden="true" />
            <span className="truncate text-sm font-bold text-[#FAFAFA] sm:text-base">
              #{slug}
            </span>
            <Copy
              className="h-3.5 w-3.5 shrink-0 text-[#71717A] opacity-0 transition-opacity group-hover:opacity-100"
              aria-hidden="true"
            />
          </button>

          {/* Active Anonymous Mask Pill (desktop) */}
          <button
            type="button"
            onClick={onInfoClick}
            title="Your anonymous identity in this room"
            className="hidden cursor-pointer items-center gap-2 rounded-full border border-[#2B2B35] bg-[#18181F] py-1 pr-3 pl-1.5 text-xs transition-colors hover:border-[#8B5CF6]/50 lg:inline-flex"
          >
            <AnonymousAvatar
              avatarKey={member.avatar_key}
              displayName={member.display_name}
              size="sm"
            />
            <span className="text-[#71717A]">You:</span>
            <span className="font-semibold text-[#C4B5FD]">
              {member.display_name}
            </span>
          </button>
        </div>

        {/* Right: Presence, Burn Timer & Actions */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <div className="hidden items-center gap-2 md:flex">
            <div className="rounded-full border border-[#2B2B35] bg-[#18181F] px-3 py-1.5">
              <ParticipantCount count={participantCount} />
            </div>
            <div className="rounded-full border border-[#2B2B35] bg-[#18181F] px-3 py-1.5">
              <ExpiryTimer countdown={countdown} />
            </div>
            <div className="px-1">
              <ConnectionIndicator state={connectionState} />
            </div>
          </div>

          <button
            type="button"
            onClick={onInfoClick}
            aria-label="Room information"
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-[12px] border border-[#2B2B35] bg-[#18181F] text-[#A1A1AA] transition-colors hover:bg-[#20202A] hover:text-[#FAFAFA]"
          >
            <Info className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onShareClick}
            aria-label="Share room link"
            className="bg-cta-gradient inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-[12px] px-3.5 text-sm font-semibold text-[#FAFAFA] transition-all hover:brightness-110 active:scale-[0.98]"
          >
            <Share2 className="h-4 w-4" aria-hidden="true" />
            <span>Invite</span>
          </button>
        </div>
      </div>

      {/* Compact mobile metadata bar */}
      <div className="mt-2 flex items-center justify-between gap-2 border-t border-[#2B2B35]/60 pt-2 md:hidden">
        <ParticipantCount count={participantCount} />
        <ExpiryTimer countdown={countdown} compact />
        <ConnectionIndicator state={connectionState} />
      </div>

      {/* Subtle <15m self-destruct warning bar */}
      {countdown.urgency === 'strong-warning' && (
        <div
          role="status"
          className="mx-auto mt-2 flex max-w-[1040px] items-center justify-center gap-2 rounded-[8px] border border-[#EF4444]/35 bg-[#EF4444]/10 px-3 py-1.5 text-xs font-medium text-[#EF4444]"
        >
          <span>
            This secret room self-destructs in {countdown.label} &mdash; all messages will be cleared.
          </span>
        </div>
      )}
    </header>
  );
}

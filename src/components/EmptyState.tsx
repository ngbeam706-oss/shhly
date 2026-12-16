import { Lock, Copy } from 'lucide-react';

interface EmptyStateProps {
  onCopyInvite?: () => void;
}

export function EmptyState({ onCopyInvite }: EmptyStateProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 py-10 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-[16px] border border-[#2B2B35] bg-[#18181F] text-[#A78BFA] shadow-inner">
        <Lock className="h-5 w-5" aria-hidden="true" />
      </div>
      <p className="text-base font-semibold text-[#FAFAFA]">
        It&apos;s quiet in here...
      </p>
      <p className="mt-1 max-w-xs text-sm text-[#71717A]">
        Be the first to say something, or share the link so others can slip in.
      </p>

      {onCopyInvite && (
        <button
          type="button"
          onClick={onCopyInvite}
          className="mt-4 inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-[12px] border border-[#2B2B35] bg-[#18181F] px-4 py-2 text-xs font-semibold text-[#C4B5FD] transition-colors hover:border-[#8B5CF6]/50 hover:bg-[#20202A]"
        >
          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Copy Invite Link</span>
        </button>
      )}
    </div>
  );
}

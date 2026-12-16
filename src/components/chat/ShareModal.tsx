import { useState } from 'react';
import { Check, Copy, Share2 } from 'lucide-react';
import { Modal } from '@/components/Modal';

interface ShareModalProps {
  open: boolean;
  onClose: () => void;
  roomUrl: string;
  slug: string;
  onCopied?: () => void;
}

export function ShareModal({
  open,
  onClose,
  roomUrl,
  slug,
  onCopied,
}: ShareModalProps) {
  const [copied, setCopied] = useState(false);
  const [clipboardFailed, setClipboardFailed] = useState(false);

  const canNativeShare =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(roomUrl);
      setCopied(true);
      setClipboardFailed(false);
      onCopied?.();
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setClipboardFailed(true);
    }
  }

  async function handleNativeShare() {
    if (!canNativeShare) return;
    try {
      await navigator.share({
        title: `Join #${slug} on Shhly`,
        text: 'Join my temporary anonymous chat room on Shhly (expires in 24h):',
        url: roomUrl,
      });
    } catch {
      // User cancelled share sheet
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Share this room">
      <p className="text-sm text-[#A1A1AA]">
        Anyone with this link can join <span className="font-semibold text-[#FAFAFA]">#{slug}</span>{' '}
        anonymously while it&apos;s active.
      </p>

      <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
        <input
          type="text"
          readOnly
          value={roomUrl}
          onFocus={(e) => e.currentTarget.select()}
          aria-label="Room share URL"
          className="min-h-11 flex-1 rounded-[12px] border border-[#2B2B35] bg-[#20202A] px-3.5 text-sm text-[#FAFAFA] select-all focus:border-[#8B5CF6] focus:outline-none"
        />

        <button
          type="button"
          onClick={handleCopy}
          className="bg-cta-gradient inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[12px] px-4 text-sm font-semibold text-[#FAFAFA] transition-all hover:brightness-110"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 text-[#22C55E]" aria-hidden="true" />
              <span>Copied!</span>
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" aria-hidden="true" />
              <span>Copy Link</span>
            </>
          )}
        </button>
      </div>

      {clipboardFailed && (
        <p className="mt-2.5 text-xs text-[#F59E0B]">
          Clipboard access was blocked by your browser. Select the URL above and copy it manually.
        </p>
      )}

      {canNativeShare && (
        <button
          type="button"
          onClick={handleNativeShare}
          className="mt-3 inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-[12px] border border-[#2B2B35] bg-[#20202A] px-4 text-sm font-semibold text-[#FAFAFA] transition-colors hover:bg-[#2B2B35]"
        >
          <Share2 className="h-4 w-4" aria-hidden="true" />
          <span>Share via device...</span>
        </button>
      )}
    </Modal>
  );
}

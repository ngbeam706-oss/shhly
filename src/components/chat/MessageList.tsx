import { useEffect, useRef, useState } from 'react';
import { ArrowDown, Loader2, Shield } from 'lucide-react';
import { MessageBubble } from '@/components/chat/MessageBubble';
import { EmptyState } from '@/components/EmptyState';
import type { ChatMessage, PublicParticipant } from '@/types/shhly';

interface MessageListProps {
  messages: ChatMessage[];
  currentMember: PublicParticipant;
  hasMore: boolean;
  isLoadingOlder: boolean;
  onLoadOlder: () => void;
  onRetryMessage: (message: ChatMessage) => void;
  onCopyInvite: () => void;
}

const GROUPING_WINDOW_MS = 2 * 60 * 1000;
const NEAR_BOTTOM_THRESHOLD_PX = 120;

export function MessageList({
  messages,
  currentMember,
  hasMore,
  isLoadingOlder,
  onLoadOlder,
  onRetryMessage,
  onCopyInvite,
}: MessageListProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const isNearBottomRef = useRef(true);
  const prevCountRef = useRef(messages.length);
  const [showNewPill, setShowNewPill] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  function scrollToBottom(behavior: ScrollBehavior = 'smooth') {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior });
    setShowNewPill(false);
  }

  function handleScroll() {
    const el = scrollRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    const nearBottom = distanceFromBottom <= NEAR_BOTTOM_THRESHOLD_PX;
    isNearBottomRef.current = nearBottom;
    if (nearBottom) {
      setShowNewPill(false);
    }
  }

  useEffect(() => {
    scrollToBottom('auto');
  }, []);

  useEffect(() => {
    if (messages.length > prevCountRef.current) {
      const latest = messages[messages.length - 1];
      const isOwnLatest =
        latest?.sender.public_sender_id === currentMember.public_sender_id;

      if (isNearBottomRef.current || isOwnLatest) {
        scrollToBottom('smooth');
      } else {
        setShowNewPill(true);
      }
    }
    prevCountRef.current = messages.length;
  }, [messages, currentMember.public_sender_id]);

  return (
    <div className="relative flex flex-1 flex-col overflow-hidden">
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        role="log"
        aria-live="polite"
        aria-label="Chat messages"
        className="flex-1 overflow-y-auto px-3 py-4 sm:px-5"
      >
        <div className="mx-auto flex min-h-full max-w-[1040px] flex-col">
          {/* Vault Seal Notice */}
          <div className="mx-auto mb-4 flex max-w-md flex-col items-center rounded-[16px] border border-[#2B2B35]/70 bg-[#111116]/80 px-4 py-3 text-center">
            <div className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#C4B5FD]">
              <Shield className="h-3.5 w-3.5 text-[#A78BFA]" aria-hidden="true" />
              <span>Secret Room Active</span>
            </div>
            <p className="text-xs leading-relaxed text-[#71717A]">
              You&apos;re masked as{' '}
              <span className="font-semibold text-[#A1A1AA]">
                {currentMember.display_name}
              </span>
              . Everything in this room vanishes 24 hours after creation.
            </p>
          </div>

          {hasMore && (
            <div className="mb-4 flex justify-center">
              <button
                type="button"
                onClick={onLoadOlder}
                disabled={isLoadingOlder}
                className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border border-[#2B2B35] bg-[#18181F] px-4 py-1.5 text-xs font-medium text-[#A1A1AA] transition-colors hover:bg-[#20202A] hover:text-[#FAFAFA] disabled:opacity-60"
              >
                {isLoadingOlder && (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                )}
                <span>{isLoadingOlder ? 'Loading older...' : 'Load older messages'}</span>
              </button>
            </div>
          )}

          {messages.length === 0 ? (
            <EmptyState onCopyInvite={onCopyInvite} />
          ) : (
            <div className="mt-auto flex flex-col pb-2">
              {messages.map((msg, idx) => {
                const prev = idx > 0 ? messages[idx - 1] : null;
                const isOwn =
                  msg.sender.public_sender_id === currentMember.public_sender_id;
                const isGrouped = Boolean(
                  prev &&
                    !prev.isSystem &&
                    !msg.isSystem &&
                    prev.sender.public_sender_id === msg.sender.public_sender_id &&
                    Date.parse(msg.created_at) - Date.parse(prev.created_at) <=
                      GROUPING_WINDOW_MS
                );

                return (
                  <MessageBubble
                    key={msg.client_message_id || msg.id}
                    message={msg}
                    isOwn={isOwn}
                    isGrouped={isGrouped}
                    nowMs={nowMs}
                    onRetry={onRetryMessage}
                  />
                );
              })}
            </div>
          )}
        </div>
      </div>

      {showNewPill && (
        <button
          type="button"
          onClick={() => scrollToBottom('smooth')}
          className="bg-cta-gradient animate-message-in absolute bottom-4 left-1/2 inline-flex min-h-10 -translate-x-1/2 cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-[#FAFAFA] shadow-lg transition-all hover:brightness-110"
        >
          <span>New messages</span>
          <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

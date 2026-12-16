import { useState } from 'react';
import {
  RotateCcw,
  Loader2,
  AlertCircle,
  Copy,
  Check,
  Code2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { AnonymousAvatar } from '@/components/chat/AnonymousAvatar';
import { formatAbsoluteTime, formatRelativeTime } from '@/utils/formatTime';
import { countLines } from '@/utils/messageValidation';
import type { ChatMessage } from '@/types/shhly';

interface MessageBubbleProps {
  message: ChatMessage;
  isOwn: boolean;
  isGrouped: boolean;
  nowMs: number;
  onRetry?: (message: ChatMessage) => void;
}

const COLLAPSE_LINE_THRESHOLD = 26;

function looksLikeCodeBlock(text: string, lineCount: number): boolean {
  if (text.includes('```')) return true;
  if (lineCount >= 4 && /[{};()=>]|^\s{2,}|\t/m.test(text)) return true;
  return lineCount >= 12;
}

export function MessageBubble({
  message,
  isOwn,
  isGrouped,
  nowMs,
  onRetry,
}: MessageBubbleProps) {
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(false);

  if (message.isSystem) {
    return (
      <div className="my-2.5 flex items-center justify-center gap-2.5 px-2 text-center text-xs text-[#71717A]">
        <span className="h-px w-6 bg-[#2B2B35]/80 sm:w-10" aria-hidden="true" />
        <span className="rounded-full border border-[#2B2B35]/70 bg-[#111116]/90 px-3 py-1">
          {message.content}
        </span>
        <span className="h-px w-6 bg-[#2B2B35]/80 sm:w-10" aria-hidden="true" />
      </div>
    );
  }

  const relativeTime = formatRelativeTime(message.created_at, nowMs);
  const absoluteTime = formatAbsoluteTime(message.created_at);
  const isSending = message.status === 'sending';
  const isFailed = message.status === 'failed';
  const lineCount = countLines(message.content);
  const isCodeOrLong = looksLikeCodeBlock(message.content, lineCount);
  const isCollapsible = isCodeOrLong && lineCount > COLLAPSE_LINE_THRESHOLD;

  async function handleCopyContent() {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  }

  return (
    <div
      className={`group animate-message-in flex items-end gap-2.5 ${
        isOwn ? 'justify-end' : 'justify-start'
      } ${isGrouped ? 'mt-1' : 'mt-4'}`}
    >
      {/* Left avatar column for incoming messages */}
      {!isOwn && (
        <div className="w-9 shrink-0">
          {!isGrouped && (
            <AnonymousAvatar
              avatarKey={message.sender.avatar_key}
              displayName={message.sender.display_name}
            />
          )}
        </div>
      )}

      <div
        className={`flex flex-col ${
          isCodeOrLong ? 'max-w-[92%] sm:max-w-[82%]' : 'max-w-[82%] sm:max-w-[70%]'
        } ${isOwn ? 'items-end' : 'items-start'}`}
      >
        {!isOwn && !isGrouped && (
          <span className="mb-1 px-1 text-xs font-semibold text-[#C4B5FD]">
            {message.sender.display_name}
          </span>
        )}

        <div
          className={`w-full overflow-hidden rounded-[16px] shadow-sm ${
            isOwn
              ? 'bg-own-message border border-[#8B5CF6]/30 text-[#FAFAFA]'
              : 'border border-[#2B2B35] bg-[#18181F] text-[#FAFAFA]'
          } ${isSending ? 'opacity-75' : ''} ${isFailed ? 'border-[#EF4444]/60' : ''}`}
        >
          {isCodeOrLong ? (
            <div>
              <div className="flex items-center justify-between gap-3 border-b border-[#2B2B35]/80 bg-[#111116]/80 px-3 py-1.5 text-[11px] text-[#A1A1AA]">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Code2 className="h-3.5 w-3.5 text-[#A78BFA]" aria-hidden="true" />
                  <span>
                    Code Drop &bull; {lineCount} {lineCount === 1 ? 'line' : 'lines'}
                  </span>
                </span>
                <div className="flex items-center gap-1.5">
                  {isCollapsible && (
                    <button
                      type="button"
                      onClick={() => setExpanded((prev) => !prev)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-[6px] px-2 py-0.5 font-medium text-[#A1A1AA] transition-colors hover:bg-[#20202A] hover:text-[#FAFAFA]"
                    >
                      {expanded ? (
                        <>
                          <ChevronUp className="h-3 w-3" aria-hidden="true" />
                          <span>Collapse</span>
                        </>
                      ) : (
                        <>
                          <ChevronDown className="h-3 w-3" aria-hidden="true" />
                          <span>Expand</span>
                        </>
                      )}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => void handleCopyContent()}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-[6px] px-2 py-0.5 font-medium text-[#C4B5FD] transition-colors hover:bg-[#20202A]"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3 w-3 text-[#22C55E]" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" aria-hidden="true" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
              <pre
                className={`overflow-auto p-3 font-mono text-[13px] leading-relaxed text-[#FAFAFA] whitespace-pre ${
                  expanded ? 'max-h-[680px]' : 'max-h-[340px]'
                }`}
              >
                {/* Rendered strictly as plain text (never HTML) */}
                {message.content}
              </pre>
            </div>
          ) : (
            <div className="px-3.5 py-2.5 text-[15px] leading-relaxed break-words whitespace-pre-wrap">
              {/* Rendered strictly as plain text (never HTML) */}
              {message.content}
            </div>
          )}
        </div>

        <div className="mt-1 flex items-center gap-2 px-1 text-[11px] text-[#71717A]">
          <time dateTime={message.created_at} title={absoluteTime}>
            {relativeTime}
          </time>

          {!isCodeOrLong && !isSending && !isFailed && (
            <button
              type="button"
              onClick={() => void handleCopyContent()}
              aria-label="Copy message"
              className="inline-flex cursor-pointer items-center gap-1 rounded px-1 py-0.5 text-[11px] text-[#71717A] opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 hover:text-[#C4B5FD]"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3 text-[#22C55E]" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" aria-hidden="true" />
                  <span>Copy</span>
                </>
              )}
            </button>
          )}

          {isSending && (
            <span className="inline-flex items-center gap-1 text-[#A1A1AA]">
              <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
              <span>Sending</span>
            </span>
          )}

          {isFailed && (
            <span className="inline-flex items-center gap-1.5 text-[#EF4444]">
              <AlertCircle className="h-3 w-3" aria-hidden="true" />
              <span>Failed</span>
              {onRetry && (
                <button
                  type="button"
                  onClick={() => onRetry(message)}
                  className="inline-flex cursor-pointer items-center gap-1 font-semibold text-[#C4B5FD] underline-offset-2 hover:underline"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  <span>Retry</span>
                </button>
              )}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

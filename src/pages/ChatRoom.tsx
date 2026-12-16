import { useEffect, useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { ChatHeader } from '@/components/chat/ChatHeader';
import { MessageList } from '@/components/chat/MessageList';
import { MessageComposer } from '@/components/chat/MessageComposer';
import { ShareModal } from '@/components/chat/ShareModal';
import { RoomInfoModal } from '@/components/chat/RoomInfoModal';
import { LoadingState } from '@/components/LoadingState';
import { ErrorState } from '@/components/ErrorState';
import { Toast, type ToastItem } from '@/components/Toast';
import { ExpiredRoom } from '@/pages/ExpiredRoom';
import { InvalidRoom } from '@/pages/InvalidRoom';
import { useVisualViewportHeight } from '@/hooks/useVisualViewport';
import { useRoom } from '@/hooks/useRoom';
import { useMessages } from '@/hooks/useMessages';
import { usePresence } from '@/hooks/usePresence';
import { useConnection } from '@/hooks/useConnection';
import { getCountdownState } from '@/utils/roomExpiry';
import { validateRoomSlug } from '@/utils/roomValidation';

export function ChatRoom() {
  const { slug: rawSlug = '' } = useParams<{ slug: string }>();

  // Redirect uppercase/mixed-case room URLs to canonical lowercase slug
  const lowerSlug = rawSlug.trim().toLowerCase();
  if (rawSlug && rawSlug !== lowerSlug) {
    return <Navigate to={`/${lowerSlug}`} replace />;
  }

  const slugCheck = validateRoomSlug(rawSlug);
  if (!slugCheck.valid) {
    return <InvalidRoom />;
  }

  return <ActiveChatRoom slug={slugCheck.normalized} />;
}

function ActiveChatRoom({ slug }: { slug: string }) {
  const viewportHeight = useVisualViewportHeight();
  const [shareOpen, setShareOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [toast, setToast] = useState<ToastItem | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const {
    phase,
    room,
    member,
    realtimeJwt,
    clockOffsetMs,
    errorMessage,
    retryOpen,
    markExpired,
  } = useRoom(slug);

  const {
    messages,
    hasMore,
    isLoadingOlder,
    isSending,
    loadOlder,
    sendMessage,
    retryMessage,
    fetchMissedMessages,
    appendSystemNotice,
  } = useMessages({
    room,
    member,
    realtimeJwt,
    onRoomExpired: markExpired,
    onRateLimited: (msg) =>
      setToast({ id: String(Date.now()), message: msg, variant: 'warning' }),
  });

  const { participantCount } = usePresence({
    room,
    member,
    realtimeJwt,
    onSystemNotice: appendSystemNotice,
  });

  const { connectionState } = useConnection({
    room,
    realtimeJwt,
    onReconnected: async () => {
      await retryOpen(true);
      await fetchMissedMessages();
    },
  });

  // Update 24h countdown every second
  useEffect(() => {
    if (phase !== 'active' || !room) return;
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, room]);

  const countdown = room
    ? getCountdownState(room.expires_at, clockOffsetMs, nowMs)
    : getCountdownState('', 0, nowMs);

  // Transition immediately to ExpiredRoom when local server-offset countdown hits 0
  useEffect(() => {
    if (phase === 'active' && room && countdown.isExpired) {
      markExpired();
    }
  }, [phase, room, countdown.isExpired, markExpired]);

  // Prevent search engines from indexing room pages
  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);
    const prevTitle = document.title;
    document.title = `#${slug} — Shhly`;

    return () => {
      document.title = prevTitle;
      meta.remove();
    };
  }, [slug]);

  if (phase === 'loading') {
    return <LoadingState message={`Opening #${slug}...`} />;
  }

  if (phase === 'expired') {
    return <ExpiredRoom slug={slug} />;
  }

  if (phase === 'error' || !room || !member) {
    return (
      <ErrorState
        description={errorMessage ?? 'Please try again in a moment.'}
        onRetry={() => void retryOpen(false)}
      />
    );
  }

  const roomUrl =
    typeof window !== 'undefined' ? window.location.href : `https://shhly.in/${slug}`;

  async function handleCopySlug() {
    try {
      await navigator.clipboard.writeText(`#${slug}`);
      setToast({
        id: String(Date.now()),
        message: `Copied #${slug}`,
        variant: 'success',
      });
    } catch {
      setShareOpen(true);
    }
  }

  async function handleCopyInvite() {
    try {
      await navigator.clipboard.writeText(roomUrl);
      setToast({
        id: String(Date.now()),
        message: 'Invite link copied to clipboard.',
        variant: 'success',
      });
    } catch {
      setShareOpen(true);
    }
  }

  return (
    <div
      style={viewportHeight ? { height: `${viewportHeight}px` } : undefined}
      className="bg-secret-vignette flex h-[100dvh] flex-col overflow-hidden bg-[#09090B]"
    >
      <div className="mx-auto flex min-h-0 w-full max-w-[1040px] flex-1 flex-col md:border-x md:border-[#2B2B35]/50">
        <ChatHeader
          slug={room.slug}
          member={member}
          participantCount={participantCount}
          countdown={countdown}
          connectionState={connectionState}
          onShareClick={() => setShareOpen(true)}
          onInfoClick={() => setInfoOpen(true)}
          onCopySlug={() => void handleCopySlug()}
        />

        <MessageList
          messages={messages}
          currentMember={member}
          hasMore={hasMore}
          isLoadingOlder={isLoadingOlder}
          onLoadOlder={() => void loadOlder()}
          onRetryMessage={(msg) => void retryMessage(msg)}
          onCopyInvite={() => void handleCopyInvite()}
        />

        <MessageComposer
          disabled={countdown.isExpired}
          isSending={isSending}
          onSend={sendMessage}
        />
      </div>

      <ShareModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        roomUrl={roomUrl}
        slug={room.slug}
        onCopied={() =>
          setToast({
            id: String(Date.now()),
            message: 'Room link copied to clipboard.',
            variant: 'success',
          })
        }
      />

      <RoomInfoModal
        open={infoOpen}
        onClose={() => setInfoOpen(false)}
        room={room}
        member={member}
        countdown={countdown}
        roomUrl={roomUrl}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}

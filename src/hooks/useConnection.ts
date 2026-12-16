import { useEffect, useRef, useState } from 'react';
import type { ConnectionState, RoomInfo } from '@/types/shhly';

interface UseConnectionOptions {
  room: RoomInfo | null;
  realtimeJwt: string | null;
  onReconnected: () => Promise<void>;
}

export function useConnection({
  room,
  realtimeJwt,
  onReconnected,
}: UseConnectionOptions) {
  const [connectionState, setConnectionState] = useState<ConnectionState>(() =>
    typeof navigator !== 'undefined' && !navigator.onLine ? 'offline' : 'connected'
  );
  const wasOfflineRef = useRef(false);

  useEffect(() => {
    if (!room || !realtimeJwt) return;

    function handleOffline() {
      wasOfflineRef.current = true;
      setConnectionState('offline');
    }

    async function handleOnline() {
      setConnectionState('reconnecting');
      try {
        await onReconnected();
        wasOfflineRef.current = false;
        setConnectionState('connected');
      } catch {
        setConnectionState('failed');
      }
    }

    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);

    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
    };
  }, [room, realtimeJwt, onReconnected]);

  return { connectionState };
}

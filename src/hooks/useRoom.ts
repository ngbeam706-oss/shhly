import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { openOrJoinRoom, RoomApiError } from '@/services/roomService';
import {
  clearStoredRoomIdentity,
  getStoredRoomIdentity,
  saveStoredRoomIdentity,
} from '@/utils/anonymousIdentity';
import type { PublicParticipant, RoomInfo } from '@/types/shhly';

export type RoomPhase = 'loading' | 'active' | 'expired' | 'error';

export function useRoom(slug: string) {
  const [phase, setPhase] = useState<RoomPhase>('loading');
  const [room, setRoom] = useState<RoomInfo | null>(null);
  const [member, setMember] = useState<PublicParticipant | null>(null);
  const [realtimeJwt, setRealtimeJwt] = useState<string | null>(null);
  const [clockOffsetMs, setClockOffsetMs] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const markExpired = useCallback(() => {
    clearStoredRoomIdentity(slug);
    setPhase('expired');
    setRealtimeJwt(null);
  }, [slug]);

  const open = useCallback(
    async (silent = false) => {
      if (!silent) {
        setPhase('loading');
        setErrorMessage(null);
      }

      try {
        const stored = getStoredRoomIdentity(slug);
        const res = await openOrJoinRoom(slug, stored?.participant_token);

        const serverNowMs = Date.parse(res.server_now);
        if (!Number.isNaN(serverNowMs)) {
          setClockOffsetMs(serverNowMs - Date.now());
        }

        saveStoredRoomIdentity(slug, {
          participant_token: res.participant_token,
          public_sender_id: res.member.public_sender_id,
          display_name: res.member.display_name,
          avatar_key: res.member.avatar_key,
        });

        if (supabase) {
          await supabase.realtime.setAuth(res.realtime_jwt);
        }

        setRoom(res.room);
        setMember(res.member);
        setRealtimeJwt(res.realtime_jwt);
        setPhase('active');
      } catch (err) {
        if (err instanceof RoomApiError && (err.status === 410 || err.code === 'ROOM_EXPIRED')) {
          markExpired();
          return;
        }
        if (!silent) {
          setErrorMessage(
            err instanceof Error ? err.message : 'Something went wrong.'
          );
          setPhase('error');
        }
      }
    },
    [slug, markExpired]
  );

  useEffect(() => {
    void open(false);
  }, [open]);

  return {
    phase,
    room,
    member,
    realtimeJwt,
    clockOffsetMs,
    errorMessage,
    retryOpen: open,
    markExpired,
  };
}

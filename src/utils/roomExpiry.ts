import type { ExpiryUrgency } from '@/types/shhly';

export interface CountdownState {
  remainingMs: number;
  label: string;
  shortLabel: string;
  urgency: ExpiryUrgency;
  isExpired: boolean;
}

/**
 * Computes clock-skew-adjusted countdown state from server-provided expires_at.
 */
export function getCountdownState(
  expiresAtIso: string,
  clockOffsetMs: number = 0,
  nowMs: number = Date.now()
): CountdownState {
  const expiresAtMs = Date.parse(expiresAtIso);
  if (Number.isNaN(expiresAtMs)) {
    return {
      remainingMs: 0,
      label: 'Expired',
      shortLabel: 'Expired',
      urgency: 'expired',
      isExpired: true,
    };
  }

  const adjustedNow = nowMs + clockOffsetMs;
  const remainingMs = Math.max(0, expiresAtMs - adjustedNow);

  if (remainingMs <= 0) {
    return {
      remainingMs: 0,
      label: 'Expired',
      shortLabel: 'Expired',
      urgency: 'expired',
      isExpired: true,
    };
  }

  const totalSeconds = Math.ceil(remainingMs / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  let urgency: ExpiryUrgency = 'normal';
  if (remainingMs < 15 * 60 * 1000) {
    urgency = 'strong-warning';
  } else if (remainingMs < 60 * 60 * 1000) {
    urgency = 'amber';
  } else if (remainingMs < 6 * 60 * 60 * 1000) {
    urgency = 'soft-amber';
  }

  let label: string;
  let shortLabel: string;

  if (hours >= 1) {
    label = `${hours}h ${minutes}m left`;
    shortLabel = `${hours}h ${minutes}m`;
  } else if (minutes >= 1) {
    label = `${minutes}m ${seconds}s left`;
    shortLabel = `${minutes}m ${seconds}s`;
  } else {
    label = `${seconds}s left`;
    shortLabel = `${seconds}s`;
  }

  return {
    remainingMs,
    label,
    shortLabel,
    urgency,
    isExpired: false,
  };
}

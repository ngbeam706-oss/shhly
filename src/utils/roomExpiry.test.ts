import { describe, expect, it } from 'vitest';
import { getCountdownState } from '@/utils/roomExpiry';

describe('roomExpiry', () => {
  it('computes urgency tiers and clock-offset-adjusted countdowns', () => {
    const baseNow = Date.UTC(2026, 11, 15, 12, 0, 0);

    // > 6h -> normal
    const tenHours = new Date(baseNow + 10 * 3600 * 1000).toISOString();
    expect(getCountdownState(tenHours, 0, baseNow).urgency).toBe('normal');
    expect(getCountdownState(tenHours, 0, baseNow).label).toBe('10h 0m left');

    // 1-6h -> soft-amber
    const threeHours = new Date(baseNow + 3 * 3600 * 1000).toISOString();
    expect(getCountdownState(threeHours, 0, baseNow).urgency).toBe('soft-amber');

    // 15-60m -> amber
    const thirtyMin = new Date(baseNow + 30 * 60 * 1000).toISOString();
    expect(getCountdownState(thirtyMin, 0, baseNow).urgency).toBe('amber');

    // < 15m -> strong-warning
    const fiveMin = new Date(baseNow + 5 * 60 * 1000).toISOString();
    expect(getCountdownState(fiveMin, 0, baseNow).urgency).toBe('strong-warning');

    // <= 0 -> expired
    const past = new Date(baseNow - 1000).toISOString();
    expect(getCountdownState(past, 0, baseNow).isExpired).toBe(true);
    expect(getCountdownState(past, 0, baseNow).urgency).toBe('expired');
  });

  it('respects server clock offset', () => {
    const clientNow = Date.UTC(2026, 11, 15, 12, 0, 0);
    // Server is 2 hours ahead of client
    const offsetMs = 2 * 3600 * 1000;
    const expiresAt = new Date(clientNow + 3 * 3600 * 1000).toISOString();

    const state = getCountdownState(expiresAt, offsetMs, clientNow);
    expect(state.label).toBe('1h 0m left');
  });
});

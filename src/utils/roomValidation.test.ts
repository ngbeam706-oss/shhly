import { describe, expect, it } from 'vitest';
import { normalizeSlugInput, validateRoomSlug } from '@/utils/roomValidation';

describe('roomValidation', () => {
  it('normalizes spaces and uppercase letters', () => {
    expect(normalizeSlugInput('  Friends  ')).toBe('friends');
    expect(normalizeSlugInput('Office 25')).toBe('office-25');
    expect(normalizeSlugInput('my   room')).toBe('my-room');
  });

  it('accepts valid slugs', () => {
    expect(validateRoomSlug('friends')).toEqual({ valid: true, normalized: 'friends' });
    expect(validateRoomSlug('Office 25')).toEqual({ valid: true, normalized: 'office-25' });
    expect(validateRoomSlug('123456')).toEqual({ valid: true, normalized: '123456' });
    expect(validateRoomSlug('weekend-plan')).toEqual({
      valid: true,
      normalized: 'weekend-plan',
    });
  });

  it('rejects empty, short, long, invalid, and reserved slugs', () => {
    expect(validateRoomSlug('   ').error).toBe('Enter a room name to continue.');
    expect(validateRoomSlug('ab').error).toBe(
      'Room name must contain at least 3 characters.'
    );
    expect(validateRoomSlug('a'.repeat(41)).error).toBe(
      'Room name cannot exceed 40 characters.'
    );
    expect(validateRoomSlug('my--room').error).toBe(
      'Use letters, numbers and hyphens only.'
    );
    expect(validateRoomSlug('-friends').error).toBe(
      'Use letters, numbers and hyphens only.'
    );
    expect(validateRoomSlug('my room!').error).toBe(
      'Use letters, numbers and hyphens only.'
    );
    expect(validateRoomSlug('privacy').error).toBe('This room name is unavailable.');
    expect(validateRoomSlug('admin').error).toBe('This room name is unavailable.');
  });
});

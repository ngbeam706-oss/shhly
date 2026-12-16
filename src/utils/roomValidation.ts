export const RESERVED_SLUGS = new Set([
  'about',
  'privacy',
  'terms',
  'contact',
  'favicon.ico',
  'robots.txt',
  'sitemap.xml',
  'api',
  'admin',
  'auth',
  'login',
  'logout',
  'signup',
  'register',
  'support',
  'help',
  'status',
  'health',
  'expired',
  '404',
  'assets',
  'manifest.json',
  'sw.js',
]);

export const MIN_SLUG_LENGTH = 3;
export const MAX_SLUG_LENGTH = 40;
export const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export interface SlugValidationResult {
  valid: boolean;
  normalized: string;
  error?: string;
}

/**
 * Normalizes user room-name input according to PRD Section 5.3 & 5.4:
 * - trims leading/trailing whitespace
 * - converts to lowercase
 * - collapses internal whitespace runs to single hyphens
 */
export function normalizeSlugInput(raw: string): string {
  return raw.trim().toLowerCase().replace(/\s+/g, '-');
}

/**
 * Validates a room slug against PRD Section 5.4 & Section 6.2 error messages.
 */
export function validateRoomSlug(raw: string): SlugValidationResult {
  const normalized = normalizeSlugInput(raw);

  if (!normalized) {
    return {
      valid: false,
      normalized,
      error: 'Enter a room name to continue.',
    };
  }

  if (normalized.length < MIN_SLUG_LENGTH) {
    return {
      valid: false,
      normalized,
      error: 'Room name must contain at least 3 characters.',
    };
  }

  if (normalized.length > MAX_SLUG_LENGTH) {
    return {
      valid: false,
      normalized,
      error: 'Room name cannot exceed 40 characters.',
    };
  }

  if (
    normalized.startsWith('-') ||
    normalized.endsWith('-') ||
    normalized.includes('--') ||
    !SLUG_REGEX.test(normalized)
  ) {
    return {
      valid: false,
      normalized,
      error: 'Use letters, numbers and hyphens only.',
    };
  }

  if (RESERVED_SLUGS.has(normalized)) {
    return {
      valid: false,
      normalized,
      error: 'This room name is unavailable.',
    };
  }

  return {
    valid: true,
    normalized,
  };
}

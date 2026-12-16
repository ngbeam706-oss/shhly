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

export const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function normalizeAndValidateSlug(
  raw: unknown
): { valid: true; slug: string } | { valid: false; error: string } {
  if (typeof raw !== 'string') {
    return { valid: false, error: 'Enter a room name to continue.' };
  }

  const slug = raw.trim().toLowerCase().replace(/\s+/g, '-');

  if (!slug) {
    return { valid: false, error: 'Enter a room name to continue.' };
  }
  if (slug.length < 3) {
    return { valid: false, error: 'Room name must contain at least 3 characters.' };
  }
  if (slug.length > 40) {
    return { valid: false, error: 'Room name cannot exceed 40 characters.' };
  }
  if (!SLUG_REGEX.test(slug)) {
    return { valid: false, error: 'Use letters, numbers and hyphens only.' };
  }
  if (RESERVED_SLUGS.has(slug)) {
    return { valid: false, error: 'This room name is unavailable.' };
  }

  return { valid: true, slug };
}

export const MAX_MESSAGE_LENGTH = 100_000;
export const MAX_MESSAGE_LINES = 1000;

export function validateMessageText(
  raw: unknown
): { valid: true; content: string } | { valid: false; error: string } {
  if (typeof raw !== 'string') {
    return { valid: false, error: 'Message content must be text.' };
  }
  if (!raw.trim()) {
    return { valid: false, error: 'Message cannot be empty.' };
  }
  if (raw.length > MAX_MESSAGE_LENGTH) {
    return {
      valid: false,
      error: 'Message cannot exceed 100,000 characters.',
    };
  }
  const lineCount = raw.split(/\r\n|\r|\n/).length;
  if (lineCount > MAX_MESSAGE_LINES) {
    return {
      valid: false,
      error: 'Message cannot exceed 1,000 lines.',
    };
  }
  return { valid: true, content: raw };
}

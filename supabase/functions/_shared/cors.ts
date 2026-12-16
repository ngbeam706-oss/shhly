const DEFAULT_ORIGINS = [
  'https://shhly.in',
  'https://www.shhly.in',
  'https://shhly.netlify.app',
];

function isLocalhostOrigin(origin: string): boolean {
  return /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
}

function isNetlifyPreviewOrigin(origin: string): boolean {
  return /^https:\/\/[a-z0-9-]+--shhly\.netlify\.app$/.test(origin);
}

export function getCorsHeaders(req: Request): Record<string, string> {
  const origin = req.headers.get('Origin') ?? '';
  const envOrigins = (Deno.env.get('ALLOWED_ORIGINS') ?? '')
    .split(',')
    .map((o: string) => o.trim())
    .filter(Boolean);

  const allowed = envOrigins.length > 0 ? envOrigins : DEFAULT_ORIGINS;
  const allowOrigin =
    allowed.includes(origin) ||
    isLocalhostOrigin(origin) ||
    isNetlifyPreviewOrigin(origin)
      ? origin
      : allowed[0];

  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Headers':
      'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    Vary: 'Origin',
  };
}

export function jsonResponse(
  req: Request,
  body: unknown,
  status = 200
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...getCorsHeaders(req),
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    },
  });
}

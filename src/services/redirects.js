const EXACT_ALLOWED_ROUTES = new Set([
  '/',
  '/components',
  '/circuit-lab',
  '/simulation',
  '/learn',
  '/dashboard',
  '/about',
  '/contact',
]);

const ALLOWED_PREFIXES = [
  '/component/',
  '/learn/',
];

const BLOCKED_AUTH_ROUTES = new Set([
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
]);

export function safeRedirectTarget(raw, fallback = '#/') {
  if (typeof raw !== 'string') return fallback;
  const trimmed = raw.trim();
  if (!trimmed) return fallback;

  // Block external URLs, protocol-relative URLs, and dangerous schemes.
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed) || trimmed.startsWith('//')) {
    return fallback;
  }

  const normalized = trimmed.startsWith('#') ? trimmed.slice(1) : trimmed;
  if (!normalized.startsWith('/') || normalized.startsWith('//')) return fallback;

  const [pathPart, queryPart] = normalized.split('?');
  const path = pathPart || '/';

  if (BLOCKED_AUTH_ROUTES.has(path)) return fallback;

  const isAllowed = EXACT_ALLOWED_ROUTES.has(path)
    || ALLOWED_PREFIXES.some((prefix) => path.startsWith(prefix) && path.length > prefix.length);

  if (!isAllowed) return fallback;

  // Re-serialize query parameters safely only if they are plain key=value pairs without control chars.
  if (queryPart && !/[\r\n<>]/.test(queryPart)) {
    return `#${path}?${queryPart}`;
  }
  return `#${path}`;
}

export function getRequestedNextRoute() {
  try {
    const query = window.location.hash.split('?')[1] || '';
    const next = new URLSearchParams(query).get('next');
    return safeRedirectTarget(next, '#/');
  } catch {
    return '#/';
  }
}

export function buildOAuthRedirectUrl(nextRoute = '#/') {
  const safeNext = safeRedirectTarget(nextRoute, '#/');
  const origin = window.location.origin;
  const params = new URLSearchParams();
  if (safeNext && safeNext !== '#/') {
    params.set('next', safeNext.slice(1));
  }
  const qs = params.toString();
  return `${origin}/${qs ? `?${qs}` : ''}`;
}

export function buildRecoveryRedirectUrl() {
  return `${window.location.origin}/?auth_flow=recovery`;
}

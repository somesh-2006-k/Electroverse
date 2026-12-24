import { SUPABASE_ENV } from './env.config.js';

const PLACEHOLDER_PATTERN = /your[_-]?project|your[_-]?supabase|replace[_-]?me|example\.com/i;

function decodeJwtRole(token) {
  try {
    const parts = String(token || '').split('.');
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const json = typeof atob === 'function'
      ? atob(padded)
      : Buffer.from(padded, 'base64').toString('utf8');
    const payload = JSON.parse(json);
    return typeof payload?.role === 'string' ? payload.role : null;
  } catch {
    return null;
  }
}

export function validateSupabaseConfig(raw = {}) {
  const url = String(raw?.url || '').trim();
  const anonKey = String(raw?.anonKey || '').trim();

  if (!url && !anonKey) {
    return {
      configured: false,
      reason: 'missing',
      message: 'Supabase authentication is not configured yet. Add your public SUPABASE_URL and SUPABASE_ANON_KEY to enable sign-in.',
    };
  }

  if (!url || !anonKey) {
    return {
      configured: false,
      reason: 'incomplete',
      message: 'Supabase configuration is incomplete. Both SUPABASE_URL and SUPABASE_ANON_KEY are required.',
    };
  }

  if (PLACEHOLDER_PATTERN.test(url) || PLACEHOLDER_PATTERN.test(anonKey)) {
    return {
      configured: false,
      reason: 'placeholder',
      message: 'Supabase configuration still contains placeholder values. Replace them with your project URL and publishable/anon key.',
    };
  }

  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return {
      configured: false,
      reason: 'invalid_url',
      message: 'SUPABASE_URL is not a valid URL.',
    };
  }

  const isLocalHttp = parsed.protocol === 'http:' && (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1');
  if (parsed.protocol !== 'https:' && !isLocalHttp) {
    return {
      configured: false,
      reason: 'insecure_url',
      message: 'SUPABASE_URL must use https:// (http:// is allowed only for localhost testing).',
    };
  }

  const jwtRole = decodeJwtRole(anonKey);
  if (jwtRole === 'service_role' || /^sb_secret_/i.test(anonKey)) {
    return {
      configured: false,
      reason: 'secret_key_rejected',
      message: 'A privileged server key was detected and blocked for safety. Use only the public publishable/anon key in frontend code.',
    };
  }

  return {
    configured: true,
    url: parsed.origin,
    anonKey,
    reason: null,
    message: null,
  };
}

export function getSupabaseConfig() {
  const runtimeOverride = (typeof globalThis !== 'undefined' && globalThis.__ELECTROVERSE_ENV__) || {};
  return validateSupabaseConfig({
    url: runtimeOverride.url || runtimeOverride.SUPABASE_URL || SUPABASE_ENV.url,
    anonKey: runtimeOverride.anonKey || runtimeOverride.SUPABASE_ANON_KEY || SUPABASE_ENV.anonKey,
  });
}

export function isSupabaseConfigured() {
  return getSupabaseConfig().configured;
}

export function getConfigDiagnostic() {
  return getSupabaseConfig().message || 'Supabase client configuration looks valid.';
}

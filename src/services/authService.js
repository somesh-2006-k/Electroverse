import { getSupabaseConfig } from './config.js';
import { buildOAuthRedirectUrl, buildRecoveryRedirectUrl, safeRedirectTarget } from './redirects.js';
import { getSupabaseClient } from './supabaseClient.js';

const ALLOWED_OAUTH_PROVIDERS = new Set(['google', 'github']);
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const state = {
  initialized: false,
  configured: false,
  configMessage: null,
  session: null,
  user: null,
  isRecovery: false,
  authError: null,
};

const listeners = new Set();
let authSubscription = null;
let initPromise = null;

function notify() {
  const snapshot = getAuthState();
  for (const listener of listeners) {
    try {
      listener(snapshot);
    } catch (error) {
      console.error('Auth state listener failed.', error);
    }
  }
}

export function getAuthState() {
  return {
    ...state,
  };
}

export function subscribeAuth(listener) {
  if (typeof listener !== 'function') return () => {};
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function validateEmail(email) {
  const trimmed = String(email || '').trim();
  if (!trimmed) return 'Please enter your email address.';
  if (!EMAIL_PATTERN.test(trimmed)) return 'Please enter a valid email address.';
  return null;
}

export function validatePassword(password, { isNew = false } = {}) {
  const value = String(password || '');
  if (!value) return 'Please enter your password.';
  if (isNew && value.length < 8) return 'Password must be at least 8 characters long.';
  return null;
}

export function validateRegistrationInput({ displayName = '', email = '', password = '', confirmPassword = '' } = {}) {
  const errors = {};
  const trimmedName = String(displayName || '').trim();
  if (trimmedName.length > 80) errors.displayName = 'Display name must be 80 characters or fewer.';
  const emailErr = validateEmail(email);
  if (emailErr) errors.email = emailErr;
  const passErr = validatePassword(password, { isNew: true });
  if (passErr) errors.password = passErr;
  if (!confirmPassword) errors.confirmPassword = 'Please confirm your password.';
  else if (password !== confirmPassword) errors.confirmPassword = 'Passwords do not match.';
  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateLoginInput({ email = '', password = '' } = {}) {
  const errors = {};
  const emailErr = validateEmail(email);
  if (emailErr) errors.email = emailErr;
  const passErr = validatePassword(password, { isNew: false });
  if (passErr) errors.password = passErr;
  return { valid: Object.keys(errors).length === 0, errors };
}

export function validatePasswordUpdate({ password = '', confirmPassword = '' } = {}) {
  const errors = {};
  const passErr = validatePassword(password, { isNew: true });
  if (passErr) errors.password = passErr;
  if (!confirmPassword) errors.confirmPassword = 'Please confirm your new password.';
  else if (password !== confirmPassword) errors.confirmPassword = 'Passwords do not match.';
  return { valid: Object.keys(errors).length === 0, errors };
}

function formatAuthError(error, fallback = 'Authentication request failed. Please try again.') {
  const raw = String(error?.message || error || '').trim();
  if (!raw) return fallback;
  if (/invalid login credentials/i.test(raw)) return 'Incorrect email or password. Please check your details and try again.';
  if (/email not confirmed/i.test(raw)) return 'Please confirm your email address using the link we sent before signing in.';
  if (/user already registered/i.test(raw)) return 'An account with this email already exists. Try signing in instead.';
  if (/provider is not enabled|unsupported provider/i.test(raw)) {
    return 'This OAuth provider is not enabled yet in the Supabase project. Enable it under Authentication → Providers.';
  }
  if (/rate limit|too many requests/i.test(raw)) return 'Too many attempts. Please wait a moment and try again.';
  if (/failed to fetch|networkerror|load failed/i.test(raw)) {
    return 'Could not reach Supabase Auth. Check your connection or verify that the free-tier project is not paused.';
  }
  if (/password.*at least|weak_password/i.test(raw)) return 'Password does not meet security requirements. Use at least 8 characters.';
  if (/expired|invalid.*token|otp_expired/i.test(raw)) return 'This link has expired or is no longer valid. Please request a new one.';
  return raw;
}

function readCallbackParams() {
  const search = new URLSearchParams(window.location.search || '');
  const hashRaw = window.location.hash.startsWith('#') ? window.location.hash.slice(1) : window.location.hash;
  const isAuthTokenHash = hashRaw.includes('access_token=') || hashRaw.includes('error_description=') || hashRaw.includes('type=recovery');
  const hashParams = isAuthTokenHash ? new URLSearchParams(hashRaw) : new URLSearchParams();
  return {
    code: search.get('code'),
    next: search.get('next'),
    authFlow: search.get('auth_flow'),
    isLegacyRecovery: hashParams.get('type') === 'recovery',
    errorDescription: search.get('error_description') || hashParams.get('error_description'),
    hasCallbackQuery: search.has('code') || search.has('state') || search.has('error') || search.has('error_description') || search.has('auth_flow') || search.has('next'),
    isAuthTokenHash,
  };
}

function cleanCallbackUrl(targetHash = null) {
  const nextUrl = `${window.location.pathname}${targetHash || (window.location.hash.startsWith('#/') ? window.location.hash : '#/')}`;
  try {
    window.history.replaceState(null, '', nextUrl);
  } catch {
    // Ignore history API restrictions in embedded frames.
  }
}

export async function initAuth() {
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const config = getSupabaseConfig();
    state.configured = config.configured;
    state.configMessage = config.message;

    if (!config.configured) {
      state.initialized = true;
      notify();
      return getAuthState();
    }

    const cb = readCallbackParams();
    if (cb.errorDescription) {
      state.authError = formatAuthError({ message: cb.errorDescription });
    }
    if (cb.authFlow === 'recovery' || cb.isLegacyRecovery) {
      state.isRecovery = true;
    }

    try {
      const client = await getSupabaseClient();
      if (!client) {
        state.initialized = true;
        notify();
        return getAuthState();
      }

      if (!authSubscription) {
        const { data } = client.auth.onAuthStateChange((event, session) => {
          state.session = session || null;
          state.user = session?.user || null;
          if (event === 'PASSWORD_RECOVERY') {
            state.isRecovery = true;
            if (window.location.hash !== '#/reset-password') {
              window.location.hash = '#/reset-password';
            }
          } else if (event === 'SIGNED_OUT') {
            state.isRecovery = false;
          }
          notify();
        });
        authSubscription = data?.subscription || null;
      }

      const { data: sessionData, error: sessionError } = await client.auth.getSession();
      if (sessionError) {
        state.authError = formatAuthError(sessionError, 'Your previous session could not be restored. Please sign in again.');
      }
      state.session = sessionData?.session || null;
      state.user = sessionData?.session?.user || null;

      if (cb.hasCallbackQuery || cb.isAuthTokenHash) {
        if (cb.authFlow === 'recovery' || cb.isLegacyRecovery) {
          cleanCallbackUrl('#/reset-password');
        } else if (cb.errorDescription) {
          cleanCallbackUrl('#/login');
        } else if (cb.next) {
          cleanCallbackUrl(safeRedirectTarget(`/${cb.next.replace(/^\/+/, '')}`, '#/'));
        } else {
          cleanCallbackUrl('#/');
        }
      }
    } catch (error) {
      state.authError = formatAuthError(error, 'Authentication service is currently unavailable. You can continue using Electroverse as a guest.');
    }

    state.initialized = true;
    notify();
    return getAuthState();
  })();

  return initPromise;
}

export function clearAuthError() {
  if (!state.authError) return;
  state.authError = null;
  notify();
}

export async function signUpWithEmail({ email, password, displayName = '' }) {
  const client = await getSupabaseClient();
  if (!client) {
    return { ok: false, error: getSupabaseConfig().message };
  }
  try {
    const cleanName = String(displayName || '').trim().slice(0, 80);
    const { data, error } = await client.auth.signUp({
      email: String(email).trim(),
      password: String(password),
      options: {
        data: cleanName ? { display_name: cleanName } : undefined,
        emailRedirectTo: buildOAuthRedirectUrl('#/'),
      },
    });
    if (error) return { ok: false, error: formatAuthError(error) };
    const needsEmailConfirmation = !data.session;
    return { ok: true, user: data.user, session: data.session, needsEmailConfirmation };
  } catch (error) {
    return { ok: false, error: formatAuthError(error) };
  }
}

export async function signInWithEmail({ email, password }) {
  const client = await getSupabaseClient();
  if (!client) {
    return { ok: false, error: getSupabaseConfig().message };
  }
  try {
    const { data, error } = await client.auth.signInWithPassword({
      email: String(email).trim(),
      password: String(password),
    });
    if (error) return { ok: false, error: formatAuthError(error) };
    state.authError = null;
    state.session = data.session || null;
    state.user = data.user || null;
    notify();
    return { ok: true, user: data.user, session: data.session };
  } catch (error) {
    return { ok: false, error: formatAuthError(error) };
  }
}

export async function signInWithOAuth(provider, nextRoute = '#/') {
  if (!ALLOWED_OAUTH_PROVIDERS.has(provider)) {
    return { ok: false, error: 'Unsupported OAuth provider.' };
  }
  const client = await getSupabaseClient();
  if (!client) {
    return { ok: false, error: getSupabaseConfig().message };
  }
  try {
    const { data, error } = await client.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: buildOAuthRedirectUrl(nextRoute),
      },
    });
    if (error) return { ok: false, error: formatAuthError(error) };
    return { ok: true, url: data?.url || null };
  } catch (error) {
    return { ok: false, error: formatAuthError(error) };
  }
}

export async function requestPasswordReset(email) {
  const client = await getSupabaseClient();
  if (!client) {
    return { ok: false, error: getSupabaseConfig().message };
  }
  try {
    const { error } = await client.auth.resetPasswordForEmail(String(email).trim(), {
      redirectTo: buildRecoveryRedirectUrl(),
    });
    if (error) return { ok: false, error: formatAuthError(error) };
    return { ok: true };
  } catch (error) {
    return { ok: false, error: formatAuthError(error) };
  }
}

export async function updatePassword(password) {
  const client = await getSupabaseClient();
  if (!client) {
    return { ok: false, error: getSupabaseConfig().message };
  }
  try {
    const { data, error } = await client.auth.updateUser({
      password: String(password),
    });
    if (error) return { ok: false, error: formatAuthError(error) };
    state.isRecovery = false;
    state.user = data.user || state.user;
    notify();
    return { ok: true, user: data.user };
  } catch (error) {
    return { ok: false, error: formatAuthError(error) };
  }
}

export async function signOut() {
  const client = await getSupabaseClient();
  if (!client) {
    state.session = null;
    state.user = null;
    state.isRecovery = false;
    notify();
    return { ok: true };
  }
  try {
    const { error } = await client.auth.signOut();
    if (error) return { ok: false, error: formatAuthError(error) };
    state.session = null;
    state.user = null;
    state.isRecovery = false;
    state.authError = null;
    notify();
    return { ok: true };
  } catch (error) {
    return { ok: false, error: formatAuthError(error) };
  }
}

export function getDisplayName(user = state.user) {
  if (!user) return '';
  const metaName = user.user_metadata?.display_name || user.user_metadata?.full_name || user.user_metadata?.name || '';
  if (metaName) return String(metaName).trim();
  const email = String(user.email || '');
  return email.includes('@') ? email.split('@')[0] : email;
}

export function getAvatarInitial(user = state.user) {
  const name = getDisplayName(user);
  return name ? name.charAt(0).toUpperCase() : 'U';
}

export function disposeAuthListenerForTest() {
  authSubscription?.unsubscribe?.();
  authSubscription = null;
  initPromise = null;
}

import { getConfigDiagnostic, isSupabaseConfigured } from '../services/config.js';
import {
  clearAuthError,
  getAuthState,
  getDisplayName,
  requestPasswordReset,
  signInWithEmail,
  signInWithOAuth,
  signOut,
  signUpWithEmail,
  updatePassword,
  validateEmail,
  validateLoginInput,
  validatePasswordUpdate,
  validateRegistrationInput,
} from '../services/authService.js';
import { getRequestedNextRoute } from '../services/redirects.js';

const escapeHtml = (text) => String(text).replace(/[&<>"']/g, (c) => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
})[c]);

const googleIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.6 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.2.8 3.9 1.5l2.7-2.6C16.9 3.3 14.7 2.4 12 2.4A9.6 9.6 0 0 0 2.4 12a9.6 9.6 0 0 0 9.6 9.6c5.5 0 9.2-3.9 9.2-9.4 0-.6-.1-1.1-.2-1.6H12Z"/></svg>';
const githubIcon = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.8c-2.8.6-3.4-1.2-3.4-1.2-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.4 1.1 3 .8.1-.6.4-1.1.6-1.3-2.2-.2-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.2-.4-1.3.1-2.7 0 0 .8-.3 2.7 1a9.4 9.4 0 0 1 5 0c1.9-1.3 2.7-1 2.7-1 .5 1.4.2 2.5.1 2.7.6.7 1 1.6 1 2.7 0 3.9-2.4 4.7-4.6 5 .4.3.7.9.7 1.9V21c0 .3.2.6.7.5A10 10 0 0 0 12 2Z"/></svg>';

function renderSetupNotice(configured, message) {
  if (configured) return '';
  return `<div class="auth-setup-banner" role="status" data-auth-unconfigured>
    <span class="pb-eyebrow pb-eyebrow-copper">SETUP REQUIRED</span>
    <p>${escapeHtml(message)}</p>
    <small>Add public <code>SUPABASE_URL</code> and <code>SUPABASE_ANON_KEY</code> to a gitignored <code>.env.local</code> and run <code>npm run build</code> (see <code>.env.example</code>). All learning content stays accessible without an account.</small>
  </div>`;
}

function renderOAuthButtons(disabled = false) {
  return `<div class="auth-divider"><span>OR CONTINUE WITH</span></div>
  <div class="auth-oauth-grid">
    <button type="button" class="pb-btn pb-btn-secondary auth-oauth-btn" data-oauth-provider="google" ${disabled ? 'disabled' : ''}>
      ${googleIcon}<span>Google</span>
    </button>
    <button type="button" class="pb-btn pb-btn-secondary auth-oauth-btn" data-oauth-provider="github" ${disabled ? 'disabled' : ''}>
      ${githubIcon}<span>GitHub</span>
    </button>
  </div>`;
}

function renderAuthShell({ eyebrow, title, lead, body, footer, breadcrumbLabel }) {
  return `<section class="pb-wrap auth-page">
    <div class="breadcrumb"><a href="#/">Home</a><span>/</span><span>${escapeHtml(breadcrumbLabel)}</span></div>
    <div class="auth-card-wrap">
      <div class="auth-card">
        <header class="auth-card-head">
          <span class="pb-eyebrow"><i class="pb-dot" aria-hidden="true"></i> ${escapeHtml(eyebrow)}</span>
          <h1>${escapeHtml(title)}</h1>
          <p>${escapeHtml(lead)}</p>
        </header>
        ${body}
        ${footer ? `<footer class="auth-card-foot">${footer}</footer>` : ''}
      </div>
      <aside class="auth-guest-note">
        <span class="pb-eyebrow pb-eyebrow-muted">GUEST ACCESS</span>
        <p>Accounts are optional. You can browse all <strong>45 components</strong>, explore <strong>3D models</strong>, run all <strong>7 CircuitJS1 simulations</strong>, and read all <strong>30 lessons</strong> without signing in.</p>
        <a class="pb-inline-link" href="#/learn">Continue as guest <span aria-hidden="true">→</span></a>
      </aside>
    </div>
  </section>`;
}

function renderSignedInCard(user, routeLabel) {
  const name = getDisplayName(user);
  return renderAuthShell({
    breadcrumbLabel: routeLabel,
    eyebrow: 'SIGNED IN',
    title: `Signed in as ${name}`,
    lead: 'Your Supabase authentication session is active on this browser. The student dashboard and cloud progress tracking arrive in Phase 7.3+.',
    body: `<div class="auth-signed-in-box">
      <div><small>EMAIL</small><strong>${escapeHtml(user.email || '—')}</strong></div>
      <div><small>PROVIDER</small><strong>${escapeHtml(String(user.app_metadata?.provider || 'email').toUpperCase())}</strong></div>
    </div>
    <div class="auth-inline-actions">
      <a class="pb-btn pb-btn-primary" href="#/learn">Go to Learning Centre</a>
      <button type="button" class="pb-btn pb-btn-secondary" data-auth-signout>Sign out</button>
    </div>
    <div class="auth-status" data-auth-status role="status" aria-live="polite" hidden></div>`,
    footer: '<a href="#/reset-password">Update password</a> · <a href="#/">Return home</a>',
  });
}

export function renderAuthPageMarkup(route, authState = getAuthState()) {
  const configured = isSupabaseConfigured();
  const setupNotice = renderSetupNotice(configured, getConfigDiagnostic());
  const disabledAttr = configured ? '' : 'disabled';
  const initialBanner = authState.authError
    ? `<div class="auth-status" data-state="error" data-auth-status role="alert" aria-live="polite">${escapeHtml(authState.authError)}</div>`
    : '<div class="auth-status" data-auth-status role="status" aria-live="polite" hidden></div>';

  if (route === '/login') {
    if (authState.user) return renderSignedInCard(authState.user, 'Sign in');
    return renderAuthShell({
      breadcrumbLabel: 'Sign in',
      eyebrow: 'ACCOUNT ACCESS',
      title: 'Sign in to Electroverse',
      lead: 'Access your student account using email and password, Google, or GitHub.',
      body: `${setupNotice}
      <form class="auth-form" id="auth-login-form" novalidate>
        <div class="auth-field">
          <label for="login-email">Email address</label>
          <input id="login-email" name="email" type="email" autocomplete="email" placeholder="you@university.edu" ${disabledAttr} required />
          <small class="auth-field-error" data-error-for="email" hidden></small>
        </div>
        <div class="auth-field">
          <div class="auth-label-row">
            <label for="login-password">Password</label>
            <a class="auth-mini-link" href="#/forgot-password">Forgot password?</a>
          </div>
          <input id="login-password" name="password" type="password" autocomplete="current-password" placeholder="Enter your password" ${disabledAttr} required />
          <small class="auth-field-error" data-error-for="password" hidden></small>
        </div>
        ${initialBanner}
        <button type="submit" class="pb-btn pb-btn-primary auth-submit" data-auth-submit ${disabledAttr}>Sign in</button>
      </form>
      ${renderOAuthButtons(!configured)}`,
      footer: 'New to Electroverse? <a href="#/register">Create an account</a>',
    });
  }

  if (route === '/register') {
    if (authState.user) return renderSignedInCard(authState.user, 'Register');
    return renderAuthShell({
      breadcrumbLabel: 'Register',
      eyebrow: 'CREATE ACCOUNT',
      title: 'Create your account',
      lead: 'Optional free student account powered by Supabase Auth. Personal progress tracking follows in Phase 7.3.',
      body: `${setupNotice}
      <form class="auth-form" id="auth-register-form" novalidate>
        <div class="auth-field">
          <label for="register-name">Display name <span class="auth-opt">(optional)</span></label>
          <input id="register-name" name="displayName" type="text" autocomplete="name" maxlength="80" placeholder="Your name" ${disabledAttr} />
          <small class="auth-field-error" data-error-for="displayName" hidden></small>
        </div>
        <div class="auth-field">
          <label for="register-email">Email address</label>
          <input id="register-email" name="email" type="email" autocomplete="email" placeholder="you@university.edu" ${disabledAttr} required />
          <small class="auth-field-error" data-error-for="email" hidden></small>
        </div>
        <div class="auth-field">
          <label for="register-password">Password</label>
          <input id="register-password" name="password" type="password" autocomplete="new-password" minlength="8" placeholder="At least 8 characters" ${disabledAttr} required />
          <small class="auth-field-error" data-error-for="password" hidden></small>
        </div>
        <div class="auth-field">
          <label for="register-confirm">Confirm password</label>
          <input id="register-confirm" name="confirmPassword" type="password" autocomplete="new-password" minlength="8" placeholder="Re-enter password" ${disabledAttr} required />
          <small class="auth-field-error" data-error-for="confirmPassword" hidden></small>
        </div>
        ${initialBanner}
        <button type="submit" class="pb-btn pb-btn-primary auth-submit" data-auth-submit ${disabledAttr}>Create account</button>
      </form>
      ${renderOAuthButtons(!configured)}`,
      footer: 'Already have an account? <a href="#/login">Sign in</a>',
    });
  }

  if (route === '/forgot-password') {
    return renderAuthShell({
      breadcrumbLabel: 'Forgot password',
      eyebrow: 'PASSWORD RECOVERY',
      title: 'Reset your password',
      lead: 'Enter your account email and we will send a recovery link if an account exists.',
      body: `${setupNotice}
      <form class="auth-form" id="auth-forgot-form" novalidate>
        <div class="auth-field">
          <label for="forgot-email">Email address</label>
          <input id="forgot-email" name="email" type="email" autocomplete="email" placeholder="you@university.edu" ${disabledAttr} required />
          <small class="auth-field-error" data-error-for="email" hidden></small>
        </div>
        ${initialBanner}
        <button type="submit" class="pb-btn pb-btn-primary auth-submit" data-auth-submit ${disabledAttr}>Send reset link</button>
      </form>`,
      footer: 'Remembered it? <a href="#/login">Back to sign in</a>',
    });
  }

  // /reset-password
  const hasSession = Boolean(authState.user || authState.isRecovery);
  const recoveryWarning = configured && !hasSession
    ? '<div class="auth-setup-banner" role="status"><span class="pb-eyebrow pb-eyebrow-copper">RECOVERY LINK REQUIRED</span><p>Open the password-reset link from your email to verify your session before setting a new password.</p><a class="pb-inline-link" href="#/forgot-password">Request a new reset link <span aria-hidden="true">↗</span></a></div>'
    : '';
  const resetDisabled = !configured || !hasSession;
  return renderAuthShell({
    breadcrumbLabel: 'Reset password',
    eyebrow: 'SET NEW PASSWORD',
    title: 'Choose a new password',
    lead: 'Use a strong password with at least 8 characters.',
    body: `${setupNotice}${recoveryWarning}
    <form class="auth-form" id="auth-reset-form" novalidate>
      <div class="auth-field">
        <label for="reset-password">New password</label>
        <input id="reset-password" name="password" type="password" autocomplete="new-password" minlength="8" placeholder="At least 8 characters" ${resetDisabled ? 'disabled' : ''} required />
        <small class="auth-field-error" data-error-for="password" hidden></small>
      </div>
      <div class="auth-field">
        <label for="reset-confirm">Confirm new password</label>
        <input id="reset-confirm" name="confirmPassword" type="password" autocomplete="new-password" minlength="8" placeholder="Re-enter new password" ${resetDisabled ? 'disabled' : ''} required />
        <small class="auth-field-error" data-error-for="confirmPassword" hidden></small>
      </div>
      ${initialBanner}
      <button type="submit" class="pb-btn pb-btn-primary auth-submit" data-auth-submit ${resetDisabled ? 'disabled' : ''}>Update password</button>
    </form>`,
    footer: '<a href="#/login">Back to sign in</a>',
  });
}

function clearFieldErrors(form) {
  form.querySelectorAll('[data-error-for]').forEach((el) => {
    el.hidden = true;
    el.textContent = '';
  });
  form.querySelectorAll('input').forEach((input) => input.removeAttribute('aria-invalid'));
}

function showFieldErrors(form, errors) {
  for (const [name, msg] of Object.entries(errors)) {
    const errEl = form.querySelector(`[data-error-for="${CSS.escape(name)}"]`);
    const input = form.querySelector(`[name="${CSS.escape(name)}"]`);
    if (errEl) {
      errEl.textContent = msg;
      errEl.hidden = false;
    }
    if (input) input.setAttribute('aria-invalid', 'true');
  }
}

function setStatus(host, type, message) {
  const el = host.querySelector('[data-auth-status]');
  if (!el) return;
  el.hidden = false;
  el.dataset.state = type;
  el.setAttribute('role', type === 'error' ? 'alert' : 'status');
  el.textContent = message;
}

function setBusy(host, busy, labelText = null) {
  host.querySelectorAll('button[type="submit"], button[data-oauth-provider], button[data-auth-signout]').forEach((btn) => {
    if (busy) {
      btn.dataset.wasDisabled = String(btn.disabled);
      btn.disabled = true;
    } else if (btn.dataset.wasDisabled !== 'true') {
      btn.disabled = false;
    }
  });
  const submit = host.querySelector('[data-auth-submit]');
  if (submit && labelText !== null) {
    if (!submit.dataset.defaultLabel) submit.dataset.defaultLabel = submit.textContent;
    submit.textContent = busy ? labelText : submit.dataset.defaultLabel;
  }
}

export function mountAuthPage(host, route) {
  clearAuthError();
  const controller = new AbortController();
  const authState = getAuthState();
  host.innerHTML = renderAuthPageMarkup(route, authState);

  host.addEventListener('click', async (event) => {
    const oauthBtn = event.target.closest('[data-oauth-provider]');
    if (oauthBtn && !oauthBtn.disabled) {
      const provider = oauthBtn.dataset.oauthProvider;
      const next = getRequestedNextRoute();
      setBusy(host, true, `Connecting to ${provider === 'google' ? 'Google' : 'GitHub'}…`);
      setStatus(host, 'info', `Redirecting to ${provider === 'google' ? 'Google' : 'GitHub'} sign-in…`);
      const res = await signInWithOAuth(provider, next);
      if (!res.ok) {
        setBusy(host, false);
        setStatus(host, 'error', res.error);
      }
      return;
    }

    const outBtn = event.target.closest('[data-auth-signout]');
    if (outBtn) {
      setBusy(host, true);
      const res = await signOut();
      if (!res.ok) {
        setBusy(host, false);
        setStatus(host, 'error', res.error);
      } else {
        window.location.hash = '#/login';
      }
    }
  }, { signal: controller.signal });

  host.addEventListener('submit', async (event) => {
    const form = event.target.closest('form.auth-form');
    if (!form) return;
    event.preventDefault();
    clearFieldErrors(form);
    const data = Object.fromEntries(new FormData(form).entries());

    if (form.id === 'auth-login-form') {
      const validation = validateLoginInput(data);
      if (!validation.valid) {
        showFieldErrors(form, validation.errors);
        return;
      }
      setBusy(host, true, 'Signing in…');
      const res = await signInWithEmail(data);
      setBusy(host, false);
      if (!res.ok) {
        setStatus(host, 'error', res.error);
      } else {
        window.location.hash = getRequestedNextRoute();
      }
      return;
    }

    if (form.id === 'auth-register-form') {
      const validation = validateRegistrationInput(data);
      if (!validation.valid) {
        showFieldErrors(form, validation.errors);
        return;
      }
      setBusy(host, true, 'Creating account…');
      const res = await signUpWithEmail(data);
      setBusy(host, false);
      if (!res.ok) {
        setStatus(host, 'error', res.error);
      } else if (res.needsEmailConfirmation) {
        form.reset();
        setStatus(host, 'success', 'Account created! Please check your email inbox and click the confirmation link before signing in.');
      } else {
        window.location.hash = '#/';
      }
      return;
    }

    if (form.id === 'auth-forgot-form') {
      const emailErr = validateEmail(data.email);
      if (emailErr) {
        showFieldErrors(form, { email: emailErr });
        return;
      }
      setBusy(host, true, 'Sending reset link…');
      const res = await requestPasswordReset(data.email);
      setBusy(host, false);
      if (!res.ok) {
        setStatus(host, 'error', res.error);
      } else {
        form.reset();
        setStatus(host, 'success', 'If an account exists for that email address, a password-reset link has been sent.');
      }
      return;
    }

    if (form.id === 'auth-reset-form') {
      const validation = validatePasswordUpdate(data);
      if (!validation.valid) {
        showFieldErrors(form, validation.errors);
        return;
      }
      setBusy(host, true, 'Updating password…');
      const res = await updatePassword(data.password);
      setBusy(host, false);
      if (!res.ok) {
        setStatus(host, 'error', res.error);
      } else {
        form.reset();
        setStatus(host, 'success', 'Password updated successfully. You are signed in with your new password.');
      }
    }
  }, { signal: controller.signal });

  return () => {
    controller.abort();
    host.replaceChildren();
  };
}

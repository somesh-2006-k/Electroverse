import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { validateSupabaseConfig } from '../src/services/config.js';
import { safeRedirectTarget } from '../src/services/redirects.js';
import {
  validateEmail,
  validateLoginInput,
  validatePassword,
  validatePasswordUpdate,
  validateRegistrationInput,
} from '../src/services/authService.js';
import { renderAuthPageMarkup } from '../src/account/AuthPages.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function makeJwt(payload) {
  const encode = (obj) => Buffer.from(JSON.stringify(obj)).toString('base64url');
  return `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode(payload)}.signature`;
}

// 1. Supabase config validation & secret-key protection
{
  const missing = validateSupabaseConfig({ url: '', anonKey: '' });
  assert.equal(missing.configured, false);
  assert.equal(missing.reason, 'missing');

  const incomplete = validateSupabaseConfig({ url: 'https://demo123.supabase.co', anonKey: '' });
  assert.equal(incomplete.configured, false);
  assert.equal(incomplete.reason, 'incomplete');

  const placeholder = validateSupabaseConfig({ url: 'https://your-project-ref.supabase.co', anonKey: 'your-anon-key' });
  assert.equal(placeholder.configured, false);
  assert.equal(placeholder.reason, 'placeholder');

  const badUrl = validateSupabaseConfig({ url: 'not-a-url', anonKey: 'sb_publishable_test' });
  assert.equal(badUrl.configured, false);
  assert.equal(badUrl.reason, 'invalid_url');

  const insecure = validateSupabaseConfig({ url: 'http://remote.supabase.co', anonKey: 'sb_publishable_test' });
  assert.equal(insecure.configured, false);
  assert.equal(insecure.reason, 'insecure_url');

  const serviceRole = validateSupabaseConfig({
    url: 'https://abcxyz.supabase.co',
    anonKey: makeJwt({ role: 'service_role', iss: 'supabase' }),
  });
  assert.equal(serviceRole.configured, false);
  assert.equal(serviceRole.reason, 'secret_key_rejected');

  const sbSecret = validateSupabaseConfig({
    url: 'https://abcxyz.supabase.co',
    anonKey: 'sb_secret_abcdef123456',
  });
  assert.equal(sbSecret.configured, false);
  assert.equal(sbSecret.reason, 'secret_key_rejected');

  const validAnon = validateSupabaseConfig({
    url: 'https://abcxyz.supabase.co/extra/path',
    anonKey: makeJwt({ role: 'anon', iss: 'supabase' }),
  });
  assert.equal(validAnon.configured, true);
  assert.equal(validAnon.url, 'https://abcxyz.supabase.co');

  const validLocal = validateSupabaseConfig({
    url: 'http://127.0.0.1:54321',
    anonKey: 'sb_publishable_local_dev_key',
  });
  assert.equal(validLocal.configured, true);
  assert.equal(validLocal.url, 'http://127.0.0.1:54321');
}

// 2. Safe redirect allow-list
{
  assert.equal(safeRedirectTarget('#/'), '#/');
  assert.equal(safeRedirectTarget('/components'), '#/components');
  assert.equal(safeRedirectTarget('#/component/resistor'), '#/component/resistor');
  assert.equal(safeRedirectTarget('#/learn/circuit-analysis/kvl-and-kcl'), '#/learn/circuit-analysis/kvl-and-kcl');
  assert.equal(safeRedirectTarget('#/simulation?circuit=voltage-divider'), '#/simulation?circuit=voltage-divider');
  assert.equal(safeRedirectTarget('/about'), '#/about');
  assert.equal(safeRedirectTarget('/contact'), '#/contact');
  assert.equal(safeRedirectTarget('/circuit-lab'), '#/circuit-lab');

  // Unsafe query strings are stripped to the clean allow-listed route path.
  assert.equal(safeRedirectTarget('#/components?bad=<script>', '#/'), '#/components');

  // Blocked external, dangerous, loop, or unknown routes
  for (const bad of [
    'https://evil.example',
    'http://evil.example/phish',
    '//evil.example/path',
    'javascript:alert(1)',
    'data:text/html,<script>alert(1)</script>',
    '#/login',
    '#/register',
    '#/forgot-password',
    '#/reset-password',
    '#/unknown-route',
    '#/component/',
    '#/learn/',
    '',
    null,
  ]) {
    assert.equal(safeRedirectTarget(bad, '#/'), '#/', `Expected redirect to be blocked: ${String(bad)}`);
  }
}

// 3. Pure auth form validators
{
  assert.ok(validateEmail(''));
  assert.ok(validateEmail('not-an-email'));
  assert.equal(validateEmail('student@ece.edu'), null);

  assert.ok(validatePassword(''));
  assert.equal(validatePassword('short', { isNew: false }), null);
  assert.ok(validatePassword('short', { isNew: true }));
  assert.equal(validatePassword('strongpass123', { isNew: true }), null);

  const badLogin = validateLoginInput({ email: 'bad', password: '' });
  assert.equal(badLogin.valid, false);
  assert.ok(badLogin.errors.email);
  assert.ok(badLogin.errors.password);

  const goodLogin = validateLoginInput({ email: 'student@ece.edu', password: 'any-password' });
  assert.equal(goodLogin.valid, true);

  const badReg = validateRegistrationInput({
    displayName: 'A'.repeat(85),
    email: 'invalid',
    password: '123',
    confirmPassword: '456',
  });
  assert.equal(badReg.valid, false);
  assert.ok(badReg.errors.displayName);
  assert.ok(badReg.errors.email);
  assert.ok(badReg.errors.password);
  assert.ok(badReg.errors.confirmPassword);

  const goodReg = validateRegistrationInput({
    displayName: 'Aarav',
    email: 'aarav@ece.edu',
    password: 'password123',
    confirmPassword: 'password123',
  });
  assert.equal(goodReg.valid, true);

  const badReset = validatePasswordUpdate({ password: 'password123', confirmPassword: 'mismatch123' });
  assert.equal(badReset.valid, false);
  assert.ok(badReset.errors.confirmPassword);

  const goodReset = validatePasswordUpdate({ password: 'newpassword123', confirmPassword: 'newpassword123' });
  assert.equal(goodReset.valid, true);
}

// 4. Auth page SSR markup in unconfigured state
{
  const guestState = { user: null, session: null, isRecovery: false, authError: null, ready: true };
  for (const route of ['/login', '/register', '/forgot-password', '/reset-password']) {
    const html = renderAuthPageMarkup(route, guestState);
    assert.ok(html.includes('data-auth-unconfigured'), `Missing setup banner on ${route}`);
    assert.ok(html.includes('<h1>'), `Missing h1 on ${route}`);
    assert.ok(html.includes('aria-live="polite"'), `Missing aria-live status region on ${route}`);
    assert.ok(html.includes('<label for="'), `Missing accessible label on ${route}`);
    assert.ok(html.includes('disabled'), `Controls should be disabled when unconfigured on ${route}`);
    if (route === '/login' || route === '/register') {
      assert.ok(html.includes('data-oauth-provider="google"'), `Missing Google OAuth button on ${route}`);
      assert.ok(html.includes('data-oauth-provider="github"'), `Missing GitHub OAuth button on ${route}`);
    }
  }
}

// 5. Committed files contain no hardcoded secret keys or credentials
{
  for (const rel of [
    'src/services/env.config.js',
    'src/services/env.example.js',
    '.env.example',
    'src/account/AuthPages.js',
    'src/services/supabaseClient.js',
  ]) {
    const full = path.join(root, rel);
    assert.ok(fs.existsSync(full), `Missing expected auth file: ${rel}`);
    const content = fs.readFileSync(full, 'utf8');
    assert.equal(/sb_secret_[A-Za-z0-9_-]{8,}/.test(content), false, `Secret key pattern found in ${rel}`);
    assert.equal(/eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/.test(content), false, `Hardcoded JWT found in ${rel}`);
  }

  const { SUPABASE_ENV } = await import('../src/services/env.config.js');
  assert.equal(SUPABASE_ENV.url, '', 'Committed env.config.js must have blank url');
  assert.equal(SUPABASE_ENV.anonKey, '', 'Committed env.config.js must have blank anonKey');

  const envConfigCode = fs.readFileSync(path.join(root, 'src/services/env.config.js'), 'utf8')
    .split(/\r?\n/)
    .filter((line) => !line.trim().startsWith('//'))
    .join('\n');
  assert.equal(/service_role/i.test(envConfigCode), false, 'env.config.js code must not hold service_role');

  const umdPath = path.join(root, 'node_modules/@supabase/supabase-js/dist/umd/supabase.js');
  assert.ok(fs.existsSync(umdPath), 'Missing official @supabase/supabase-js browser UMD bundle');
}

console.log('Auth validation passed: config safety, redirect allow-list, form validators, unconfigured UI, and secret scan OK.');

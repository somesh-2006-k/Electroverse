// Committed safe defaults (no credentials).
// During `npm run build`, scripts/build.js populates dist/src/services/env.config.js
// ONLY with PUBLIC SUPABASE_URL and SUPABASE_ANON_KEY from environment variables or .env.local.
// Never place a service_role key or secret in this file.

export const SUPABASE_ENV = Object.freeze({
  url: '',
  anonKey: '',
});

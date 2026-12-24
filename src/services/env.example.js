// Example public runtime config for local development.
// Copy values into a local gitignored .env.local and run `npm run build`,
// OR set window.__ELECTROVERSE_ENV__ before /src/main.js executes.
// NEVER commit real secrets or a Supabase service_role key.

export const SUPABASE_ENV_EXAMPLE = {
  url: 'https://YOUR_PROJECT_REF.supabase.co',
  anonKey: 'YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY',
};

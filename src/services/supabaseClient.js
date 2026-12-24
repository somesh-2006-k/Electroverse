import { getSupabaseConfig } from './config.js';

const SUPABASE_SCRIPT_SRC = '/node_modules/@supabase/supabase-js/dist/umd/supabase.js';

let clientPromise = null;
let cachedClient = null;
let scriptLoadPromise = null;

function loadSupabaseScript() {
  if (globalThis.supabase && typeof globalThis.supabase.createClient === 'function') {
    return Promise.resolve(globalThis.supabase);
  }
  if (scriptLoadPromise) return scriptLoadPromise;

  scriptLoadPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${SUPABASE_SCRIPT_SRC}"]`);
    if (existing) {
      existing.addEventListener('load', () => {
        if (globalThis.supabase?.createClient) resolve(globalThis.supabase);
        else reject(new Error('Supabase SDK loaded without exposing createClient.'));
      }, { once: true });
      existing.addEventListener('error', () => reject(new Error('Failed to load local Supabase SDK bundle.')), { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = SUPABASE_SCRIPT_SRC;
    script.async = true;
    script.crossOrigin = 'same-origin';
    script.onload = () => {
      if (globalThis.supabase?.createClient) resolve(globalThis.supabase);
      else reject(new Error('Supabase SDK loaded without exposing createClient.'));
    };
    script.onerror = () => {
      scriptLoadPromise = null;
      reject(new Error('Failed to load local Supabase SDK bundle.'));
    };
    document.head.appendChild(script);
  });

  return scriptLoadPromise;
}

export function getCachedSupabaseClient() {
  return cachedClient;
}

export async function getSupabaseClient() {
  const config = getSupabaseConfig();
  if (!config.configured) return null;
  if (cachedClient) return cachedClient;
  if (clientPromise) return clientPromise;

  clientPromise = (async () => {
    try {
      const sdk = await loadSupabaseScript();
      cachedClient = sdk.createClient(config.url, config.anonKey, {
        auth: {
          flowType: 'pkce',
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
        },
      });
      return cachedClient;
    } catch (error) {
      clientPromise = null;
      throw error;
    }
  })();

  return clientPromise;
}

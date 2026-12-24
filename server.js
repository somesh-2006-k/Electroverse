import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateSupabaseConfig } from './src/services/config.js';

const root = fileURLToPath(new URL('.', import.meta.url));
const rootPrefix = root.endsWith(sep) ? root : `${root}${sep}`;
const port = Number(process.env.PORT || 5173);

function parseEnvFile(content) {
  const vars = {};
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    const value = line.slice(eq + 1).trim().replace(/^(['"])(.*)\1$/, '$2');
    if (key) vars[key] = value;
  }
  return vars;
}

async function loadPublicEnv() {
  const fileVars = {};
  for (const name of ['.env', '.env.local']) {
    try {
      const content = await readFile(join(root, name), 'utf8');
      Object.assign(fileVars, parseEnvFile(content));
    } catch {
      // Optional local env files may not exist.
    }
  }
  const raw = {
    url: process.env.SUPABASE_URL || fileVars.SUPABASE_URL || '',
    anonKey: process.env.SUPABASE_ANON_KEY || fileVars.SUPABASE_ANON_KEY || '',
  };
  if (!raw.url && !raw.anonKey) return { configured: false, reason: 'missing', url: '', anonKey: '' };
  const check = validateSupabaseConfig(raw);
  if (check.reason === 'secret_key_rejected') {
    console.error('Supabase env blocked: privileged service_role or sb_secret_* key detected. Serving unconfigured state.');
  } else if (!check.configured && check.reason) {
    console.warn(`Supabase env ignored (${check.reason}): ${check.message}`);
  }
  return check;
}

const publicSupabaseEnv = await loadPublicEnv();
const dynamicEnvConfigSource = publicSupabaseEnv.configured
  ? `// Served dynamically from validated public environment configuration.\nexport const SUPABASE_ENV = Object.freeze(${JSON.stringify({ url: publicSupabaseEnv.url, anonKey: publicSupabaseEnv.anonKey })});\n`
  : null;
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.eot': 'application/vnd.ms-fontobject',
};
const assetPrefixes = ['/vendor/', '/src/', '/assets/', '/node_modules/'];

function isAssetRequest(pathname) {
  return assetPrefixes.some((prefix) => pathname.startsWith(prefix)) || Boolean(extname(pathname));
}

createServer(async (req, res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url, `http://${req.headers.host}`).pathname);
    if (pathname === '/src/services/env.config.js' && dynamicEnvConfigSource) {
      res.writeHead(200, {
        'Content-Type': 'text/javascript; charset=utf-8',
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
      });
      res.end(req.method === 'HEAD' ? undefined : dynamicEnvConfigSource);
      return;
    }
    const requested = normalize(join(root, pathname === '/' ? 'index.html' : pathname));
    if (requested !== root && !requested.startsWith(rootPrefix)) throw new Error('Invalid path');
    let file = requested;
    try {
      const info = await stat(requested);
      if (!info.isFile()) throw new Error('Not a file');
    } catch {
      if (isAssetRequest(pathname)) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8', 'X-Content-Type-Options': 'nosniff' });
        res.end('Not found');
        return;
      }
      file = join(root, 'index.html');
    }
    const body = await readFile(file);
    res.writeHead(200, { 'Content-Type': types[extname(file).toLowerCase()] || 'application/octet-stream', 'X-Content-Type-Options': 'nosniff' });
    res.end(req.method === 'HEAD' ? undefined : body);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8', 'X-Content-Type-Options': 'nosniff' });
    res.end('Not found');
  }
}).listen(port, () => console.log(`Electroverse running at http://localhost:${port}`));

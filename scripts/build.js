import { access, cp, copyFile, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { MODEL_REGISTRY } from '../src/viewers/modelRegistry.js';
import { validateSupabaseConfig } from '../src/services/config.js';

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

async function loadPublicBuildEnv(rootUrl) {
  const fileVars = {};
  for (const name of ['.env', '.env.local']) {
    try {
      const content = await readFile(new URL(name, rootUrl), 'utf8');
      Object.assign(fileVars, parseEnvFile(content));
    } catch {
      // Optional local env files may not exist.
    }
  }
  return {
    url: process.env.SUPABASE_URL || fileVars.SUPABASE_URL || '',
    anonKey: process.env.SUPABASE_ANON_KEY || fileVars.SUPABASE_ANON_KEY || '',
  };
}

const projectRoot = new URL('../', import.meta.url);
const outputRoot = new URL('../dist/', import.meta.url);

await mkdir(outputRoot, { recursive: true });
for (const file of ['index.html', 'styles.css', 'THIRD_PARTY_NOTICES.md', 'favicon.svg', 'favicon.ico']) {
  await copyFile(new URL(file, projectRoot), new URL(file, outputRoot));
}
await cp(new URL('src/', projectRoot), new URL('src/', outputRoot), { recursive: true, force: true });
await cp(new URL('vendor/circuitjs1/', projectRoot), new URL('vendor/circuitjs1/', outputRoot), { recursive: true, force: true });
await copyFile(new URL('server.js', projectRoot), new URL('server.mjs', outputRoot));

const threeSource = new URL('node_modules/three/', projectRoot);
const threeOutput = new URL('node_modules/three/', outputRoot);
await mkdir(new URL('build/', threeOutput), { recursive: true });
await mkdir(new URL('examples/jsm/controls/', threeOutput), { recursive: true });
await copyFile(new URL('build/three.module.js', threeSource), new URL('build/three.module.js', threeOutput));
await copyFile(new URL('build/three.core.js', threeSource), new URL('build/three.core.js', threeOutput));
await copyFile(new URL('examples/jsm/controls/OrbitControls.js', threeSource), new URL('examples/jsm/controls/OrbitControls.js', threeOutput));

const supabaseSrc = new URL('node_modules/@supabase/supabase-js/dist/umd/supabase.js', projectRoot);
const supabaseOutDir = new URL('node_modules/@supabase/supabase-js/dist/umd/', outputRoot);
await mkdir(supabaseOutDir, { recursive: true });
await copyFile(supabaseSrc, new URL('supabase.js', supabaseOutDir));

const publicEnv = await loadPublicBuildEnv(projectRoot);
if (publicEnv.url || publicEnv.anonKey) {
  const check = validateSupabaseConfig(publicEnv);
  if (check.reason === 'secret_key_rejected') {
    throw new Error('Build blocked: SUPABASE_ANON_KEY must NOT be a service_role or secret key.');
  }
  if (check.configured) {
    const configSource = `// Generated at build time with PUBLIC Supabase values only.\nexport const SUPABASE_ENV = Object.freeze(${JSON.stringify({ url: check.url, anonKey: check.anonKey })});\n`;
    await writeFile(new URL('src/services/env.config.js', outputRoot), configSource, 'utf8');
  }
}

for (const requiredFile of [
  'index.html', 'styles.css', 'THIRD_PARTY_NOTICES.md', 'favicon.svg', 'favicon.ico', 'src/main.js', 'src/components.js', 'server.mjs',
  'src/circuit-lab/CircuitLab.js', 'src/circuit-lab/circuits.js',
  'src/simulation/SimulationPage.js', 'src/simulation/simulationCircuits.js',
  'src/learning/curriculum.js', 'src/learning/diagrams.js', 'src/learning/quizEngine.js', 'src/learning/LearningCentre.js',
  'src/learning/subjects/circuit-analysis.js', 'src/learning/subjects/analog-electronics.js',
  'src/learning/subjects/digital-electronics.js', 'src/learning/subjects/embedded-systems.js',
  'src/learning/subjects/vlsi-fundamentals.js', 'src/learning/subjects/practical-electronics.js',
  'vendor/circuitjs1/circuitjs.html',
  'vendor/circuitjs1/COPYING.txt',
  'vendor/circuitjs1/circuitjs/about.html',
  'vendor/circuitjs1/circuitjs/setuplist.txt',
  'vendor/circuitjs1/circuitjs/font/fontello.css',
  'vendor/circuitjs1/circuitjs/font/fontello.woff2',
  'vendor/circuitjs1/circuitjs/font/LICENSE.txt',
  'vendor/circuitjs1/circuitjs/font/webfontlicense.html',
  'src/services/env.config.js', 'src/services/config.js', 'src/services/redirects.js',
  'src/services/supabaseClient.js', 'src/services/authService.js', 'src/services/progressService.js', 'src/account/AuthPages.js', 'src/account/DashboardPage.js',
  'node_modules/@supabase/supabase-js/dist/umd/supabase.js',
  'node_modules/three/build/three.module.js',
  'node_modules/three/build/three.core.js',
  'node_modules/three/examples/jsm/controls/OrbitControls.js',
]) {
  await access(new URL(requiredFile, outputRoot));
}
const componentVisuals = (await readdir(new URL('src/assets/components/', outputRoot))).filter((file) => file.endsWith('.svg'));
if (componentVisuals.length !== 45) throw new Error(`Production output contains ${componentVisuals.length} component SVGs; expected 45.`);
if (Object.keys(MODEL_REGISTRY).length !== 45) throw new Error(`Production registry contains ${Object.keys(MODEL_REGISTRY).length} component models; expected 45.`);
for (const slug of Object.keys(MODEL_REGISTRY)) await access(new URL(`src/viewers/models/${slug}.js`, outputRoot));
for (const requiredFile of ['src/viewers/Component3DViewer.js', 'src/viewers/modelKit.js', 'src/viewers/modelRegistry.js', 'src/viewers/metadata/pins.js']) {
  await access(new URL(requiredFile, outputRoot));
}

const builtHtml = await readFile(new URL('index.html', outputRoot), 'utf8');
if (!builtHtml.includes('/styles.css') || !builtHtml.includes('/src/main.js') || !builtHtml.includes('data-route="simulation"') || !builtHtml.includes('data-route="learn"')) {
  throw new Error('Production output is missing the existing application entry points, Simulation, or Learn nav link.');
}
const builtEntry = await readFile(new URL('src/main.js', outputRoot), 'utf8');
if (!builtEntry.includes("import('./circuit-lab/CircuitLab.js')") || !builtEntry.includes("route === '/simulation'") || !builtEntry.includes("import('./learning/LearningCentre.js')")) {
  throw new Error('Production output is missing the Circuit Lab, Simulation, or Learning Centre route.');
}
const builtSimHtml = await readFile(new URL('vendor/circuitjs1/circuitjs.html', outputRoot), 'utf8');
if (/dropbox/i.test(builtSimHtml)) {
  throw new Error('Production simulator entry page must not reference the external Dropbox script.');
}
if (builtSimHtml.includes('/circuit/manifest.json')) {
  throw new Error('Production simulator entry page must not include the unused /circuit/manifest.json link.');
}
const builtSimCircuits = (await readdir(new URL('vendor/circuitjs1/circuitjs/circuits/', outputRoot))).filter((file) => file.endsWith('.txt'));
if (builtSimCircuits.length === 0) {
  throw new Error('Production simulator output is missing built-in circuit files.');
}
const builtSimLocales = (await readdir(new URL('vendor/circuitjs1/circuitjs/locale/', outputRoot))).filter((file) => file.endsWith('.txt'));
if (builtSimLocales.length === 0) {
  throw new Error('Production simulator output is missing locale files.');
}
const builtSimImages = (await readdir(new URL('vendor/circuitjs1/circuitjs/images/', outputRoot))).filter((file) => file.endsWith('.png'));
if (builtSimImages.length === 0) {
  throw new Error('Production simulator output is missing UI image assets.');
}
const simBundleRefs = [...builtSimHtml.matchAll(/(?:src|href)="\.\/(circuitjs\/[^"]+)"/g)].map((match) => match[1]);
if (simBundleRefs.length === 0) {
  throw new Error('Production simulator entry page contains no relative bundle references.');
}
for (const ref of simBundleRefs) {
  await access(new URL(`vendor/circuitjs1/${ref}`, outputRoot));
}

console.log(`Static production output ready in dist/ (${componentVisuals.length} component SVGs, ${Object.keys(MODEL_REGISTRY).length} lazy 3D models, Circuit Lab modules, local Three.js modules, CircuitJS1 simulator with ${builtSimCircuits.length} circuits, ${builtSimLocales.length} locales, ${builtSimImages.length} images, ${simBundleRefs.length} entry bundle refs).`);

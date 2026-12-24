import {
  DEFAULT_CIRCUIT_ID,
  SIMULATION_CIRCUITS,
  findSimulationCircuit,
  getDefaultSimulationCircuit,
} from './simulationCircuits.js';

export const SIMULATION_ENTRY_URL = '/vendor/circuitjs1/circuitjs.html';
export const STARTER_LED_CIRCUIT = getDefaultSimulationCircuit().netlist;

const escapeHtml = (text) => String(text).replace(/[&<>"']/g, (c) => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
})[c]);

export function getCircuitUrl(circuit) {
  const encoded = encodeURIComponent(circuit.netlist);
  return `${SIMULATION_ENTRY_URL}?cct=${encoded}`;
}

export function getStarterLedUrl() {
  return getCircuitUrl(getDefaultSimulationCircuit());
}

const ELEMENT_LABELS = {
  VoltageElm: 'Voltage Source',
  SwitchElm: 'Switch',
  Switch2Elm: 'SPDT Switch',
  ResistorElm: 'Resistor',
  LEDElm: 'LED',
  DiodeElm: 'Diode',
  CapacitorElm: 'Capacitor',
  InductorElm: 'Inductor',
  TransistorElm: 'BJT Transistor',
  OpAmpElm: 'Op-Amp',
};

const IGNORED_TELEMETRY_TYPES = new Set(['WireElm', 'GroundElm', 'OutputElm', 'TextElm', 'BoxElm']);

function formatVolts(value) {
  if (!Number.isFinite(value)) return '—';
  const abs = Math.abs(value);
  if (abs < 1e-4) return '0.00 V';
  if (abs < 1) return `${(value * 1000).toFixed(1)} mV`;
  return `${value.toFixed(3)} V`;
}

function formatCurrent(value) {
  if (!Number.isFinite(value)) return '—';
  const abs = Math.abs(value);
  if (abs < 1e-6) return '0.00 mA';
  if (abs < 1e-3) return `${(value * 1e6).toFixed(1)} µA`;
  if (abs < 1) return `${(value * 1000).toFixed(2)} mA`;
  return `${value.toFixed(3)} A`;
}

function formatSimTime(seconds) {
  if (!Number.isFinite(seconds)) return '—';
  if (seconds < 1e-3) return `${(seconds * 1e6).toFixed(0)} µs`;
  if (seconds < 1) return `${(seconds * 1000).toFixed(2)} ms`;
  return `${seconds.toFixed(3)} s`;
}

function renderCircuitSelector(activeId) {
  return SIMULATION_CIRCUITS.map((circuit) => {
    const isImplemented = circuit.status === 'implemented';
    const isActive = circuit.id === activeId;
    if (isImplemented) {
      return `<button
        type="button"
        class="sim-circuit-card${isActive ? ' is-active' : ''}"
        data-sim-circuit="${escapeHtml(circuit.id)}"
        aria-pressed="${isActive}"
      >
        <div class="sim-circuit-card-top">
          <span class="sim-circuit-num">${escapeHtml(circuit.number)}</span>
          <span class="sim-circuit-badge is-ready">${isActive ? 'ACTIVE' : 'READY'}</span>
        </div>
        <strong>${escapeHtml(circuit.name)}</strong>
        <small>${escapeHtml(circuit.shortDescription)}</small>
      </button>`;
    }
    return `<button
      type="button"
      class="sim-circuit-card is-planned"
      disabled
      aria-disabled="true"
    >
      <div class="sim-circuit-card-top">
        <span class="sim-circuit-num">${escapeHtml(circuit.number)}</span>
        <span class="sim-circuit-badge is-planned">PLANNED</span>
      </div>
      <strong>${escapeHtml(circuit.name)}</strong>
      <small>${escapeHtml(circuit.shortDescription)}</small>
    </button>`;
  }).join('');
}

function renderTelemetryRow(label, values, note = null) {
  const rows = values
    .map(({ key, val }) => `<span><small>${escapeHtml(key)}</small> <strong>${escapeHtml(val)}</strong></span>`)
    .join('');
  const noteMarkup = note ? `<p class="sim-reading-note">${escapeHtml(note)}</p>` : '';
  return `<div class="sim-reading-card">
    <span class="sim-reading-label">${escapeHtml(label)}</span>
    <div class="sim-reading-values">${rows}</div>
    ${noteMarkup}
  </div>`;
}

const SI_PREFIXES = {
  f: 1e-15,
  p: 1e-12,
  n: 1e-9,
  u: 1e-6,
  µ: 1e-6,
  μ: 1e-6,
  m: 1e-3,
  k: 1e3,
  M: 1e6,
  G: 1e9,
};

function parseElectricQuantity(text) {
  if (!text) return NaN;
  const match = String(text).trim().match(/^([+-]?\d+(?:\.\d+)?(?:e[+-]?\d+)?)\s*([fpnuµμmkMG])?[AVΩW]?/i);
  if (!match) return NaN;
  const num = Number(match[1]);
  if (!Number.isFinite(num)) return NaN;
  const prefix = match[2];
  return prefix ? num * (SI_PREFIXES[prefix] ?? 1) : num;
}

function classifyBjtOperatingRegion({ ib, ic, vce, rawState }) {
  if (Number.isFinite(ib) && Number.isFinite(ic) && Math.abs(ib) < 1e-9 && Math.abs(ic) < 1e-6) {
    const suffix = rawState && !/cutoff/i.test(rawState) ? ` (solver label: "${rawState}")` : '';
    return {
      label: 'Cutoff (OFF)',
      note: `Tiny collector current is leakage — effectively zero for LED switching${suffix}.`,
    };
  }
  if ((Number.isFinite(vce) && Math.abs(vce) < 0.35 && Number.isFinite(ib) && Math.abs(ib) >= 1e-6) || /^saturation$/i.test(rawState || '')) {
    return { label: 'Saturation (ON)', note: null };
  }
  if (/^fwd active$/i.test(rawState || '')) return { label: 'Forward active', note: null };
  if (/^rev active$/i.test(rawState || '')) return { label: 'Reverse active', note: null };
  return rawState ? { label: rawState, note: null } : null;
}

function infoLines(elm) {
  if (typeof elm?.getInfo !== 'function') return [];
  const raw = elm.getInfo();
  if (Array.isArray(raw)) return raw.map((line) => String(line).trim());
  return String(raw || '').split(/\r?\n/).map((line) => line.trim());
}

function buildElementValues(type, elm) {
  if (type === 'TransistorElm' && typeof elm.getInfo === 'function') {
    const lines = infoLines(elm);
    const pick = (name) => {
      const prefix = `${name} =`;
      const hit = lines.find((line) => line.startsWith(prefix));
      return hit ? hit.slice(prefix.length).trim() : null;
    };
    const items = [];
    const ic = pick('Ic');
    const ib = pick('Ib');
    const vbe = pick('Vbe');
    const vce = pick('Vce');
    const rawState = lines.find((line) => /^(saturation|cutoff|active|fwd active|forward active|rev active|reverse active)$/i.test(line)) || null;
    const region = classifyBjtOperatingRegion({
      ib: parseElectricQuantity(ib),
      ic: parseElectricQuantity(ic),
      vce: parseElectricQuantity(vce),
      rawState,
    });
    if (region) items.push({ key: 'State', val: region.label });
    if (ic) items.push({ key: 'Ic', val: ic });
    if (ib) items.push({ key: 'Ib', val: ib });
    if (vbe) items.push({ key: 'Vbe', val: vbe });
    if (vce) items.push({ key: 'Vce', val: vce });
    if (items.length) return { values: items, note: region?.note || null };
  }
  if (type === 'OpAmpElm' && typeof elm.getInfo === 'function') {
    const lines = infoLines(elm);
    const pick = (name) => {
      const prefix = `${name} =`;
      const hit = lines.find((line) => line.startsWith(prefix));
      return hit ? hit.slice(prefix.length).trim() : null;
    };
    const items = [];
    const vp = pick('V+');
    const vn = pick('V-');
    const vout = pick('Vout');
    const iout = pick('Iout');
    if (vp) items.push({ key: 'V+', val: vp });
    if (vn) items.push({ key: 'V−', val: vn });
    if (vout) items.push({ key: 'Vout', val: vout });
    if (iout) items.push({ key: 'Iout', val: iout });
    if (items.length) return { values: items, note: null };
  }
  const voltage = typeof elm.getVoltageDiff === 'function' ? elm.getVoltageDiff() : NaN;
  const current = typeof elm.getCurrent === 'function' ? elm.getCurrent() : NaN;
  return {
    values: [
      { key: 'ΔV', val: formatVolts(voltage) },
      { key: 'I', val: formatCurrent(current) },
    ],
    note: null,
  };
}

function renderCircuitDetails(circuit) {
  const componentItems = circuit.components
    .map((item) => `<li><strong>${escapeHtml(item.name)}</strong><span>${escapeHtml(item.role)}</span></li>`)
    .join('');

  const equationItems = circuit.equations
    .map((eq) => `<div class="sim-eq-card">
      <span class="sim-eq-label">${escapeHtml(eq.label)}</span>
      <code class="sim-eq-formula">${escapeHtml(eq.formula)}</code>
      <p>${escapeHtml(eq.note)}</p>
    </div>`)
    .join('');

  const hintItems = circuit.measurementHints
    .map((hint) => `<li>${escapeHtml(hint)}</li>`)
    .join('');

  return `<div class="sim-info-grid">
    <article class="sim-card">
      <div class="eyebrow">01 — PURPOSE &amp; COMPONENTS</div>
      <h2>${escapeHtml(circuit.number)}. ${escapeHtml(circuit.name)}</h2>
      <p>${escapeHtml(circuit.purpose)}</p>
      <ul class="sim-part-list">${componentItems}</ul>
    </article>

    <article class="sim-card">
      <div class="sim-card-header-row">
        <div class="eyebrow">02 — WORKING PRINCIPLE &amp; THEORY</div>
        <span class="sim-pill sim-pill-theory">THEORETICAL REFERENCE</span>
      </div>
      <h2>Expected behaviour</h2>
      <p>${escapeHtml(circuit.workingPrinciple)}</p>
      <div class="sim-theory-note">
        <strong>Hand-calculation reference:</strong> ${escapeHtml(circuit.theoreticalBehaviour)}
      </div>
    </article>
  </div>

  <div class="sim-info-grid sim-info-grid-bottom">
    <article class="sim-card">
      <div class="sim-card-header-row">
        <div class="eyebrow">03 — EQUATIONS &amp; CALCULATIONS</div>
        <span class="sim-pill sim-pill-theory">STATIC ESTIMATE</span>
      </div>
      <h2>Governing formulas</h2>
      <div class="sim-eq-grid">${equationItems}</div>
      <p class="sim-ref-footnote">${escapeHtml(circuit.referenceNote)}</p>
    </article>

    <article class="sim-card">
      <div class="eyebrow">04 — INSPECTING &amp; EDITING</div>
      <h2>Measure inside CircuitJS1</h2>
      <p>Every reading inside the simulator frame and live telemetry strip above comes from the real CircuitJS1 solver. Try these experiments directly on the schematic:</p>
      <ul class="sim-steps-list">${hintItems}</ul>
      <div class="sim-theory-note">
        <strong>Edit freely:</strong> Double-click any component in CircuitJS1 to modify its value, or right-click → <em>View in Scope</em> to plot waveforms. Use <strong>Reset circuit</strong> in the toolbar above to restore the reference schematic.
      </div>
    </article>
  </div>`;
}

export function renderSimulationMarkup(initialCircuit = getDefaultSimulationCircuit()) {
  const starterUrl = getCircuitUrl(initialCircuit);
  return `<section class="pb-wrap sim-page sim-page-pb">
    <div class="breadcrumb"><a href="#/">Home</a><span>/</span><span>Virtual Lab</span><span>/</span><span>Simulation</span></div>
    <nav class="vlab-switcher" aria-label="Virtual Lab tools">
      <a class="vlab-tab" href="#/circuit-lab"><strong>01 · Guided Circuit Lab</strong><span>Step-by-step LED loop</span></a>
      <a class="vlab-tab is-active" href="#/simulation" aria-current="page"><strong>02 · CircuitJS1 Simulation</strong><span>${SIMULATION_CIRCUITS.filter((c) => c.status === 'implemented').length} live electrical experiments</span></a>
    </nav>
    <div class="sim-heading">
      <div>
        <span class="pb-eyebrow pb-eyebrow-copper"><i class="pb-dot" aria-hidden="true"></i> LOCAL CIRCUITJS1 ENGINE</span>
        <h1>Simulation</h1>
        <p class="sim-intro">Select an experiment to load its real netlist into the locally hosted CircuitJS1 solver. Compare theoretical hand calculations against live solved voltages and currents.</p>
      </div>
      <div class="sim-heading-actions">
        <a class="pb-btn pb-btn-secondary" data-sim-standalone-top href="${starterUrl}" target="_blank" rel="noopener noreferrer">Open standalone <span aria-hidden="true">↗</span></a>
      </div>
    </div>

    <section class="sim-library sim-library-compact" aria-labelledby="sim-library-heading">
      <div class="sim-library-head">
        <span class="pb-eyebrow pb-eyebrow-muted" id="sim-library-heading">EXPERIMENTS · ${SIMULATION_CIRCUITS.filter((c) => c.status === 'implemented').length} OF ${SIMULATION_CIRCUITS.length} READY</span>
        <span class="sim-scroll-hint">Swipe experiments on small screens</span>
      </div>
      <div class="sim-circuit-grid sim-circuit-strip" data-sim-selector role="group" aria-label="Select simulation experiment">
        ${renderCircuitSelector(initialCircuit.id)}
      </div>
    </section>

    <div class="sim-instrument-shell">
      <div class="sim-toolbar" role="region" aria-label="Simulator controls">
        <div class="sim-status" data-sim-status data-state="loading" role="status" aria-live="polite">
          <i aria-hidden="true"></i>
          <span data-sim-status-text>Loading local CircuitJS1 simulator…</span>
        </div>
        <div class="sim-toolbar-actions">
          <span class="sim-active-label" data-sim-active-label>${escapeHtml(initialCircuit.number)} · ${escapeHtml(initialCircuit.name)}</span>
          <button class="sim-btn" type="button" data-sim-reset>Reset circuit</button>
          <a class="sim-btn sim-btn-link" data-sim-standalone href="${starterUrl}" target="_blank" rel="noopener noreferrer">Fullscreen <span aria-hidden="true">↗</span></a>
        </div>
      </div>

      <div class="sim-stage" data-sim-stage>
        <div class="sim-stage-scroll" aria-label="Scrollable simulator workspace on narrow screens">
          <iframe
            class="sim-iframe"
            data-sim-frame
            title="CircuitJS1 local electrical simulator"
            loading="eager"
          ></iframe>
        </div>

        <div class="sim-overlay sim-loading" data-sim-loading aria-live="polite">
          <div class="sim-spinner" aria-hidden="true"></div>
          <strong>Initializing CircuitJS1…</strong>
          <p data-sim-loading-detail>Loading the local solver and <code>${escapeHtml(initialCircuit.name)}</code> from <code>/vendor/circuitjs1/</code>.</p>
        </div>

        <div class="sim-overlay sim-error" data-sim-error hidden role="alert">
          <span class="eyebrow">SIMULATOR UNAVAILABLE</span>
          <strong>Could not load the local CircuitJS1 simulator.</strong>
          <p data-sim-error-detail>The simulator entry page or required local assets did not respond as expected.</p>
          <div class="sim-error-actions">
            <button class="sim-btn sim-btn-primary" type="button" data-sim-retry>Retry loading</button>
            <a class="sim-btn sim-btn-link" href="${SIMULATION_ENTRY_URL}" target="_blank" rel="noopener noreferrer">Open entry page ↗</a>
          </div>
        </div>
      </div>
      <p class="sim-mobile-hint">On narrow screens, scroll sideways inside the simulator frame or tap <strong>Fullscreen ↗</strong> for the full CircuitJS1 toolbar.</p>
    </div>

    <section class="sim-telemetry" aria-labelledby="sim-telemetry-heading">
      <div class="sim-telemetry-head">
        <div>
          <span class="sim-pill sim-pill-live"><i></i> LIVE FROM CIRCUITJS1</span>
          <h2 id="sim-telemetry-heading">Real-time solver readings</h2>
        </div>
        <div class="sim-telemetry-meta" data-sim-meta>Waiting for live solver data…</div>
      </div>
      <p class="sim-telemetry-note">Values below are read directly via <code>CircuitJS1.getElements()</code> from the active schematic. Toggle a switch or edit any component inside CircuitJS1 to see live updates.</p>
      <div class="sim-telemetry-grid" data-sim-readings>
        <div class="sim-telemetry-empty">Waiting for CircuitJS1 to report solved element values…</div>
      </div>
    </section>

    <div data-sim-details>
      ${renderCircuitDetails(initialCircuit)}
    </div>

    <footer class="sim-attribution">
      <div>
        <span class="pb-eyebrow pb-eyebrow-copper">OPEN-SOURCE ENGINE &amp; LICENSE</span>
        <p>Powered by a locally hosted build of <strong>CircuitJS1</strong> (original by Paul Falstad, JavaScript conversion by Iain Sharp), pinned at commit <code>602b43ac</code> (<code>5.0.6ts</code>) under the <strong>GPL-2.0-or-later</strong> license. No external Dropbox script is loaded.</p>
      </div>
      <div class="sim-attribution-links">
        <a href="/vendor/circuitjs1/circuitjs/about.html" target="_blank" rel="noopener noreferrer">Credits &amp; About ↗</a>
        <a href="/vendor/circuitjs1/COPYING.txt" target="_blank" rel="noopener noreferrer">GPLv2 License ↗</a>
        <a href="/THIRD_PARTY_NOTICES.md" target="_blank" rel="noopener noreferrer">Third-Party Notices ↗</a>
      </div>
    </footer>
  </section>`;
}

function resolveInitialCircuit() {
  try {
    const query = window.location.hash.split('?')[1] || '';
    const requestedId = new URLSearchParams(query).get('circuit');
    if (requestedId) {
      return findSimulationCircuit(requestedId) || findSimulationCircuit(DEFAULT_CIRCUIT_ID);
    }
  } catch {
    // Ignore malformed hash parameters and fall back to the default circuit.
  }
  return findSimulationCircuit(DEFAULT_CIRCUIT_ID);
}

export function mountSimulationPage(host) {
  let activeCircuit = resolveInitialCircuit();
  host.innerHTML = renderSimulationMarkup(activeCircuit);

  const frame = host.querySelector('[data-sim-frame]');
  const selectorHost = host.querySelector('[data-sim-selector]');
  const detailsHost = host.querySelector('[data-sim-details]');
  const activeLabel = host.querySelector('[data-sim-active-label]');
  const standaloneLink = host.querySelector('[data-sim-standalone]');
  const standaloneTopLink = host.querySelector('[data-sim-standalone-top]');
  const loadingOverlay = host.querySelector('[data-sim-loading]');
  const loadingDetail = host.querySelector('[data-sim-loading-detail]');
  const errorOverlay = host.querySelector('[data-sim-error]');
  const errorDetail = host.querySelector('[data-sim-error-detail]');
  const statusEl = host.querySelector('[data-sim-status]');
  const statusText = host.querySelector('[data-sim-status-text]');
  const resetButton = host.querySelector('[data-sim-reset]');
  const retryButton = host.querySelector('[data-sim-retry]');
  const metaHost = host.querySelector('[data-sim-meta]');
  const readingsHost = host.querySelector('[data-sim-readings]');

  const controller = new AbortController();
  let timeoutId = null;
  let readyPollId = null;
  let loadAttempt = 0;
  let lastTelemetryTime = 0;
  let hookedApi = null;
  let disposed = false;

  const clearTimers = () => {
    if (timeoutId !== null) {
      window.clearTimeout(timeoutId);
      timeoutId = null;
    }
    if (readyPollId !== null) {
      window.clearInterval(readyPollId);
      readyPollId = null;
    }
  };

  const detachApiHooks = () => {
    if (hookedApi) {
      try {
        hookedApi.onupdate = null;
        hookedApi.onanalyze = null;
      } catch {
        // Ignore teardown errors if the iframe has already navigated away.
      }
      hookedApi = null;
    }
  };

  const getSimApi = () => {
    try {
      const api = frame.contentWindow?.CircuitJS1;
      if (api && typeof api.getElements === 'function') return api;
    } catch {
      // Cross-origin or unloaded frame.
    }
    return null;
  };

  const setState = (state, message, detail) => {
    if (disposed) return;
    statusEl.dataset.state = state;
    statusText.textContent = message;
    loadingOverlay.hidden = state !== 'loading';
    errorOverlay.hidden = state !== 'error';
    if (detail && errorDetail) errorDetail.textContent = detail;
  };

  const updateCircuitUi = (circuit) => {
    selectorHost.querySelectorAll('[data-sim-circuit]').forEach((button) => {
      const isActive = button.dataset.simCircuit === circuit.id;
      button.classList.toggle('is-active', isActive);
      button.setAttribute('aria-pressed', String(isActive));
      const badge = button.querySelector('.sim-circuit-badge');
      if (badge) badge.textContent = isActive ? 'ACTIVE' : 'READY';
    });
    if (activeLabel) activeLabel.textContent = `${circuit.number} · ${circuit.name}`;
    if (standaloneLink) standaloneLink.href = getCircuitUrl(circuit);
    if (standaloneTopLink) standaloneTopLink.href = getCircuitUrl(circuit);
    if (loadingDetail) {
      loadingDetail.innerHTML = `Loading the local solver and <code>${escapeHtml(circuit.name)}</code> from <code>/vendor/circuitjs1/</code>.`;
    }
    if (detailsHost) detailsHost.innerHTML = renderCircuitDetails(circuit);
  };

  const renderTelemetry = (api, force = false) => {
    if (disposed || !api || !readingsHost || !metaHost) return;
    const now = performance.now();
    if (!force && now - lastTelemetryTime < 220) return;
    lastTelemetryTime = now;

    try {
      const running = Boolean(api.isRunning?.());
      const simTime = api.getTime?.();
      metaHost.textContent = `${running ? 'RUNNING' : 'PAUSED'} · t = ${formatSimTime(simTime)}`;

      const elements = api.getElements() || [];
      const typeCounters = new Map();
      const rows = [];

      for (const elm of elements) {
        const type = elm?.getType?.() || 'Element';
        if (IGNORED_TELEMETRY_TYPES.has(type)) continue;
        const count = (typeCounters.get(type) || 0) + 1;
        typeCounters.set(type, count);
        const baseLabel = ELEMENT_LABELS[type] || type.replace(/Elm$/, '');
        const label = `${baseLabel} ${count}`;
        const reading = buildElementValues(type, elm);
        rows.push(renderTelemetryRow(label, reading.values, reading.note));
      }

      readingsHost.innerHTML = rows.length
        ? rows.join('')
        : '<div class="sim-telemetry-empty">No measurable components found in the current schematic.</div>';
    } catch {
      metaHost.textContent = 'Live readout unavailable';
    }
  };

  const attachApiHooks = () => {
    const api = getSimApi();
    if (!api) return false;
    if (hookedApi !== api) {
      detachApiHooks();
      hookedApi = api;
      api.onupdate = (sim) => renderTelemetry(sim, false);
      api.onanalyze = (sim) => renderTelemetry(sim, true);
    }
    renderTelemetry(api, true);
    return true;
  };

  const isSimulatorDocumentReady = () => {
    try {
      const doc = frame.contentDocument;
      if (!doc || !doc.body) return false;
      const title = (doc.title || '').toLowerCase();
      if (!title.includes('circuit')) return false;
      return Boolean(getSimApi()) && [...doc.querySelectorAll('canvas')].some((c) => c.width > 100 && c.height > 100);
    } catch {
      return false;
    }
  };

  const isUnexpectedDocument = () => {
    try {
      const doc = frame.contentDocument;
      if (!doc) return true;
      const title = (doc.title || '').toLowerCase();
      return !title.includes('circuit');
    } catch {
      return true;
    }
  };

  const loadViaIframeSrc = async (circuit) => {
    if (disposed) return;
    clearTimers();
    detachApiHooks();
    const attempt = ++loadAttempt;
    activeCircuit = circuit;
    updateCircuitUi(circuit);
    setState('loading', `Loading ${circuit.name}…`);
    metaHost.textContent = 'Waiting for live solver data…';
    readingsHost.innerHTML = '<div class="sim-telemetry-empty">Waiting for CircuitJS1 to report solved element values…</div>';

    try {
      const probe = await fetch(SIMULATION_ENTRY_URL, { method: 'HEAD', signal: controller.signal });
      if (!probe.ok) {
        throw new Error(`Local simulator entry page returned HTTP ${probe.status}.`);
      }
    } catch (error) {
      if (disposed || attempt !== loadAttempt || error?.name === 'AbortError') return;
      setState(
        'error',
        'Simulator unavailable',
        error instanceof Error ? error.message : 'Unable to reach /vendor/circuitjs1/circuitjs.html.',
      );
      return;
    }

    if (disposed || attempt !== loadAttempt) return;

    timeoutId = window.setTimeout(() => {
      if (disposed || attempt !== loadAttempt) return;
      clearTimers();
      setState(
        'error',
        'Simulator timed out',
        'The local CircuitJS1 simulator took too long to initialize. Try reloading or opening it standalone.',
      );
    }, 15000);

    frame.src = getCircuitUrl(circuit);
  };

  const loadCircuit = async (circuit) => {
    if (disposed || !circuit) return;
    const api = getSimApi();
    if (api && typeof api.importCircuit === 'function' && statusEl.dataset.state === 'ready') {
      const attempt = ++loadAttempt;
      activeCircuit = circuit;
      updateCircuitUi(circuit);
      setState('loading', `Importing ${circuit.name}…`);
      try {
        await api.importCircuit(circuit.netlist, false);
        if (disposed || attempt !== loadAttempt) return;
        attachApiHooks();
        renderTelemetry(api, true);
        setState('ready', `${circuit.name} — running locally`);
        return;
      } catch (error) {
        console.warn('CircuitJS1 importCircuit failed; falling back to iframe reload.', error);
      }
    }
    await loadViaIframeSrc(circuit);
  };

  selectorHost.addEventListener('click', (event) => {
    const button = event.target.closest('[data-sim-circuit]');
    if (!button || button.disabled) return;
    const selected = findSimulationCircuit(button.dataset.simCircuit);
    if (!selected) return;
    loadCircuit(selected);
  }, { signal: controller.signal });

  frame.addEventListener('load', () => {
    if (disposed || !frame.getAttribute('src')) return;
    const attempt = loadAttempt;
    if (isUnexpectedDocument()) {
      clearTimers();
      setState(
        'error',
        'Simulator failed to load',
        'The iframe did not load the local CircuitJS1 entry page. Verify that /vendor/circuitjs1/ is served correctly.',
      );
      return;
    }

    if (isSimulatorDocumentReady()) {
      clearTimers();
      attachApiHooks();
      setState('ready', `${activeCircuit.name} — running locally`);
      return;
    }

    if (readyPollId !== null) window.clearInterval(readyPollId);
    readyPollId = window.setInterval(() => {
      if (disposed || attempt !== loadAttempt) {
        if (readyPollId !== null) window.clearInterval(readyPollId);
        return;
      }
      if (isSimulatorDocumentReady()) {
        clearTimers();
        attachApiHooks();
        setState('ready', `${activeCircuit.name} — running locally`);
      }
    }, 120);
  }, { signal: controller.signal });

  frame.addEventListener('error', () => {
    if (disposed) return;
    clearTimers();
    setState('error', 'Simulator failed to load', 'The browser reported an error while loading the local simulator frame.');
  }, { signal: controller.signal });

  resetButton.addEventListener('click', () => {
    loadCircuit(activeCircuit);
  }, { signal: controller.signal });

  retryButton.addEventListener('click', () => {
    loadViaIframeSrc(activeCircuit);
  }, { signal: controller.signal });

  loadViaIframeSrc(activeCircuit);

  return () => {
    disposed = true;
    clearTimers();
    detachApiHooks();
    controller.abort();
    frame.src = 'about:blank';
    host.replaceChildren();
  };
}

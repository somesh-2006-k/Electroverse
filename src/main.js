import { categories, components, findComponent, searchComponents } from './components.js';
import { calculateFourBandResistance, formatResistance, RESISTOR_BANDS } from './viewers/models/resistorColourCode.js';
import { getModelLoader, MODEL_REGISTRY } from './viewers/modelRegistry.js';
import { selectionsFor } from './viewers/metadata/pins.js';
import { SIMULATION_CIRCUITS } from './simulation/simulationCircuits.js';
import { LEARNING_SUBJECTS, getCurriculumSummary, getSubjectStats } from './learning/curriculum.js';
import {
  getAuthState,
  getAvatarInitial,
  getDisplayName,
  initAuth,
  signOut,
  subscribeAuth,
} from './services/authService.js';
import { syncProgressForUser } from './services/progressService.js';

const app = document.querySelector('#app');
const searchIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4 4"/></svg>';
const arrow = '<span aria-hidden="true">↗</span>';
const escapeHtml = (text) => String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function componentCard(component) {
  return `<a class="component-card" href="#/component/${component.slug}">
    <div class="card-topline"><span class="card-category">${escapeHtml(component.category)}</span><span class="card-symbol-tag">${escapeHtml(component.symbol)}</span></div>
    <div class="visual-render component-card-image">${componentVisuals[component.visualType] || componentVisuals.generic}</div>
    <h3>${escapeHtml(component.name)}</h3><p>${escapeHtml(component.whatItDoes)}</p>
    <div class="card-footer-row"><span class="card-meta-unit">${escapeHtml(component.terminalCount)} · ${escapeHtml(component.referenceUnit)}</span><span class="card-link">Inspect ${arrow}</span></div>
  </a>`;
}

function componentListRow(component) {
  return `<a class="catalog-list-row" href="#/component/${component.slug}">
    <span class="catalog-row-symbol" aria-hidden="true">${escapeHtml(component.symbol)}</span>
    <span class="catalog-row-thumb">${componentVisuals[component.visualType] || componentVisuals.generic}</span>
    <span class="catalog-row-main"><strong>${escapeHtml(component.name)}</strong><small>${escapeHtml(component.whatItDoes)}</small></span>
    <span class="catalog-row-cat">${escapeHtml(component.category)}</span>
    <span class="catalog-row-meta">${escapeHtml(component.terminalCount)} · ${escapeHtml(component.referenceUnit)}</span>
    <span class="catalog-row-go" aria-hidden="true">↗</span>
  </a>`;
}

function categoryLedgerItem(category, index) {
  const glyphs = ['Ω', '╫', '∿', '▷', '◁', '▦', '◉', '⌘', '▧', '⌁', '⊙', '✳', '↘'];
  const count = components.filter((c) => c.category === category).length;
  return `<a class="pb-ledger-item" href="#/components?category=${encodeURIComponent(category)}"><span class="pb-ledger-glyph" aria-hidden="true">${glyphs[index] || '·'}</span><strong>${escapeHtml(category)}</strong><span class="pb-ledger-count">${String(count).padStart(2, '0')}</span></a>`;
}

function homePage() {
  const featured = ['resistor', 'ceramic-capacitor', 'bjt', 'op-amp'].map(findComponent);
  const previewParts = ['resistor', 'n-channel-mosfet', 'op-amp', 'esp32-dev-board'].map(findComponent).filter(Boolean);
  const implementedSims = SIMULATION_CIRCUITS.filter((c) => c.status === 'implemented');
  const learningSummary = getCurriculumSummary();
  const modelCount = Object.keys(MODEL_REGISTRY).length;
  const partCount = components.length;

  const previewStrip = previewParts.map((part) => `<a class="pb-part-mini" href="#/component/${part.slug}">
    <div class="pb-part-mini-art">${componentVisuals[part.visualType] || componentVisuals.generic}</div>
    <strong>${escapeHtml(part.name)}</strong>
    <small>${escapeHtml(part.symbol)} · 3D</small>
  </a>`).join('');

  const simRows = implementedSims.map((sim) => `<a class="pb-sim-row" href="#/simulation?circuit=${encodeURIComponent(sim.id)}">
    <span>${escapeHtml(sim.number)}</span>
    <strong>${escapeHtml(sim.name)}</strong>
    <em aria-hidden="true">↗</em>
  </a>`).join('');

  const subjectCells = LEARNING_SUBJECTS.map((subject, idx) => {
    const stats = getSubjectStats(subject);
    return `<a class="pb-subject-cell" href="#/learn/${encodeURIComponent(subject.id)}">
      <div class="pb-subject-cell-top"><span>${String(idx + 1).padStart(2, '0')}</span><span>${stats.lessonCount} lessons</span></div>
      <strong>${escapeHtml(subject.title)}</strong>
      <small>${stats.problemCount} examples · ${stats.quizCount} quiz</small>
    </a>`;
  }).join('');

  return `<section class="pb-hero">
    <div class="pb-wrap pb-hero-grid">
      <div>
        <div class="pb-hero-meta">
          <span class="pb-eyebrow"><i class="pb-dot" aria-hidden="true"></i> ELECTROVERSE BENCH</span>
          <span class="pb-hero-stats-inline">${partCount} parts · ${implementedSims.length} live sims · ${learningSummary.lessonCount} lessons</span>
        </div>
        <h1>Understand how circuits<br><span>actually behave.</span></h1>
        <p class="pb-hero-lead">An educational electronics reference uniting component datasheets, interactive 3D models, live CircuitJS1 simulation, and structured ECE lessons in one calm workspace.</p>
        <form class="pb-hero-search" id="home-search">
          ${searchIcon}
          <input name="q" aria-label="Search components" placeholder="Search ${partCount} components — e.g. MOSFET, LM317, ESP32…" autocomplete="off">
          <button type="submit" class="pb-btn pb-btn-primary" aria-label="Search"><span class="pb-search-btn-label">Search</span> <span aria-hidden="true">→</span></button>
        </form>
        <div class="pb-hero-actions">
          <a class="pb-btn pb-btn-secondary" href="#/components">Browse components <span aria-hidden="true">↗</span></a>
          <a class="pb-btn pb-btn-ghost" href="#/simulation">Open CircuitJS1 <span aria-hidden="true">→</span></a>
        </div>
      </div>

      <figure class="pb-hero-schematic" aria-label="Technical signal path schematic overview">
        <div class="pb-schematic-bar">
          <span>FIG 01 · SIGNAL PATH</span>
          <strong>LOCAL · NO ACCOUNT</strong>
        </div>
        <svg class="pb-schematic-canvas" viewBox="0 0 460 270" fill="none" aria-hidden="true">
          <g class="trace-aux">
            <path d="M26 70h80M26 212h408M190 70v142M310 70v56M310 164v48M388 126v86"/>
            <path d="M88 32v38M250 32v38M388 32v44"/>
          </g>
          <g class="trace-main">
            <path d="M26 126h118M190 126h60M302 126h86M388 126h46"/>
            <path d="M144 126V70h46"/>
          </g>
          <g class="trace-copper">
            <path d="M144 126h8l6-12 10 24 10-24 10 24 6-12h8"/>
            <path d="M298 110v32m12-32v32"/>
            <path d="M374 162h28l-14 26-14-26Zm0 26h28"/>
          </g>
          <rect class="ic-body" x="234" y="102" width="60" height="48" rx="3"/>
          <path class="trace-main" d="M244 102v-8m14 8v-8m14 8v-8m14 8v-8m-42 64v-8m14 8v-8m14 8v-8m14 8v-8"/>
          <g class="pad">
            <circle cx="26" cy="126" r="3.5"/><circle cx="144" cy="126" r="3.5"/><circle cx="434" cy="126" r="3.5"/><circle cx="388" cy="126" r="3.5"/>
          </g>
          <g class="pad-copper">
            <circle cx="190" cy="70" r="3.5"/><circle cx="388" cy="212" r="3.5"/>
          </g>
          <text class="schem-label" x="26" y="114">VIN 5V</text>
          <text class="schem-label" x="151" y="96">R1 · 330Ω</text>
          <text class="schem-label" x="241" y="130">U1 · IC</text>
          <text class="schem-label" x="303" y="98">C1 · 100n</text>
          <text class="schem-label" x="398" y="114">VOUT</text>
          <text class="schem-dim" x="342" y="196">LED</text>
          <text class="schem-dim" x="26" y="232">GND REF · 0.00 V</text>
          <text class="schem-dim" x="330" y="232">REAL-TIME SOLVER</text>
        </svg>
        <figcaption class="pb-schematic-foot">
          <div><span>Catalog</span><strong>${partCount} Parts</strong></div>
          <div><span>Simulations</span><strong>${implementedSims.length} Live</strong></div>
          <div><span>Curriculum</span><strong>${learningSummary.lessonCount} Lessons</strong></div>
        </figcaption>
      </figure>
    </div>
  </section>

  <section class="pb-section">
    <div class="pb-wrap">
      <div class="pb-section-head">
        <div>
          <span class="pb-eyebrow">WORKSPACE OVERVIEW</span>
          <h2>Four tools, one engineering reference</h2>
          <p>Jump straight from datasheet theory to 3D geometry, interactive current flow, or live electrical simulation.</p>
        </div>
      </div>

      <div class="pb-bento-grid">
        <article class="pb-bento-card pb-span-7">
          <div class="pb-bento-top">
            <span class="pb-badge pb-badge-accent">Catalog + 3D</span>
            <span class="pb-hero-stats-inline">${partCount} parts · ${modelCount} 3D models</span>
          </div>
          <h3>Components &amp; interactive 3D models</h3>
          <p>Inspect specifications, pin configurations, practical applications, troubleshooting notes, SVG diagrams, and rotatable 3D packages across ${categories.length} categories.</p>
          <div class="pb-part-preview-row">${previewStrip}</div>
          <div class="pb-bento-footer">
            <a class="pb-inline-link" href="#/components">Explore components <span aria-hidden="true">↗</span></a>
          </div>
        </article>

        <article class="pb-bento-card pb-span-5">
          <div class="pb-bento-top">
            <span class="pb-badge pb-badge-copper">Live Solver</span>
            <span class="pb-hero-stats-inline">CircuitJS1 · Local</span>
          </div>
          <h3>${implementedSims.length} real electrical simulations</h3>
          <p>Edit components, toggle switches, and inspect oscilloscope waveforms locally inside an embedded CircuitJS1 engine.</p>
          <div class="pb-sim-list">${simRows}</div>
          <div class="pb-bento-footer">
            <a class="pb-inline-link" href="#/simulation">Open Simulation <span aria-hidden="true">↗</span></a>
          </div>
        </article>

        <article class="pb-bento-card pb-span-4">
          <div class="pb-bento-top">
            <span class="pb-badge">Guided Lab</span>
            <span class="pb-hero-stats-inline">6 steps · 1 loop</span>
          </div>
          <h3>Circuit Lab walkthrough</h3>
          <p>Step through a beginner series LED loop with switch safety, conventional vs. electron flow, and Ohm’s law math.</p>
          <div class="pb-lab-preview">
            <svg viewBox="0 0 280 104" fill="none" aria-hidden="true">
              <path d="M28 84V26h66m42 0h44m42 0h30v58H28" stroke="#34D399" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <rect x="14" y="42" width="28" height="26" rx="3" fill="#16191D" stroke="#7E8896" stroke-width="1.5"/>
              <text x="28" y="59" text-anchor="middle" fill="#EEF1F4" font-family="Geist Mono, monospace" font-size="9">5V</text>
              <circle cx="94" cy="26" r="3" fill="#EEF1F4"/><circle cx="136" cy="26" r="3" fill="#EEF1F4"/>
              <path d="M94 26 130 14" stroke="#E09F5A" stroke-width="2" stroke-linecap="round"/>
              <path d="M180 26l6-9 8 18 8-18 8 18 6-9" stroke="#E09F5A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M242 54l10-12m-10 12h20" stroke="#34D399" stroke-width="1.8" stroke-linecap="round"/>
            </svg>
            <div class="pb-lab-meta"><span>R = 330 Ω</span><span>I ≈ 9.1 mA (est.)</span></div>
          </div>
          <div class="pb-bento-footer">
            <a class="pb-inline-link" href="#/circuit-lab">Launch Circuit Lab <span aria-hidden="true">↗</span></a>
          </div>
        </article>

        <article class="pb-bento-card pb-span-8">
          <div class="pb-bento-top">
            <span class="pb-badge pb-badge-accent">Curriculum</span>
            <span class="pb-hero-stats-inline">${learningSummary.publishedSubjectCount} subjects · ${learningSummary.lessonCount} lessons · ${learningSummary.quizCount} quiz questions</span>
          </div>
          <h3>Structured Learning Centre</h3>
          <p>Progressive ECE lessons combining theory, original SVG diagrams, ${learningSummary.problemCount} worked numerical examples, and stateless session-only quizzes — zero accounts or stored scores.</p>
          <div class="pb-subject-matrix">${subjectCells}</div>
          <div class="pb-bento-footer">
            <a class="pb-inline-link" href="#/learn">Open Learning Centre <span aria-hidden="true">↗</span></a>
          </div>
        </article>
      </div>
    </div>
  </section>

  <section class="pb-section pb-section-alt">
    <div class="pb-wrap">
      <div class="pb-section-head">
        <div>
          <span class="pb-eyebrow pb-eyebrow-muted">CATEGORY INDEX</span>
          <h2>Browse all ${categories.length} component categories</h2>
        </div>
        <a class="pb-inline-link" href="#/components">View full catalog <span aria-hidden="true">↗</span></a>
      </div>
      <div class="pb-ledger">${categories.map(categoryLedgerItem).join('')}<a class="pb-ledger-cta" href="#/components"><span>Browse all ${partCount} components <span aria-hidden="true">↗</span></span><small>${categories.length} CATEGORIES · ${modelCount} 3D MODELS</small></a></div>
    </div>
  </section>

  <section class="pb-section">
    <div class="pb-wrap">
      <div class="pb-section-head">
        <div>
          <span class="pb-eyebrow">FUNDAMENTALS</span>
          <h2>Core bench components</h2>
        </div>
        <a class="pb-inline-link" href="#/components">All ${partCount} components <span aria-hidden="true">↗</span></a>
      </div>
      <div class="component-grid">${featured.map(componentCard).join('')}</div>
    </div>
  </section>

  <section class="pb-section" style="padding-top:0">
    <div class="pb-wrap">
      <div class="pb-closing">
        <div>
          <span class="pb-eyebrow">START BUILDING</span>
          <h2>From first resistor to real simulation.</h2>
          <p>Everything runs locally in the browser with no sign-up, no tracking, and clear separation between textbook estimates and live solver measurements.</p>
        </div>
        <div class="pb-closing-actions">
          <a class="pb-btn pb-btn-primary" href="#/components">Explore components <span aria-hidden="true">→</span></a>
          <a class="pb-btn pb-btn-secondary" href="#/learn">Start learning <span aria-hidden="true">↗</span></a>
        </div>
      </div>
    </div>
  </section>`;
}

function componentsPage() {
  const params = new URLSearchParams(location.hash.split('?')[1] || '');
  const query = params.get('q') || '';
  const active = params.get('category') || 'All';
  const modelCount = Object.keys(MODEL_REGISTRY).length;
  return `<section class="pb-wrap catalog-page">
    <div class="breadcrumb"><a href="#/">Home</a><span>/</span><span>Components</span></div>
    <header class="catalog-header">
      <div>
        <span class="pb-eyebrow"><i class="pb-dot" aria-hidden="true"></i> COMPONENT LIBRARY</span>
        <h1>Components</h1>
        <p class="catalog-intro">Search technical datasheets, pinout diagrams, electrical specifications, and interactive 3D packages across ${categories.length} engineering categories.</p>
      </div>
      <dl class="catalog-stats" aria-label="Catalog summary">
        <div><dt>Components</dt><dd>${components.length}</dd></div>
        <div><dt>Categories</dt><dd>${categories.length}</dd></div>
        <div><dt>3D Models</dt><dd>${modelCount}</dd></div>
      </dl>
    </header>

    <div class="catalog-toolbar" role="region" aria-label="Component search and display controls">
      <label class="catalog-search">${searchIcon}<input id="component-search" type="search" placeholder="Search by name, alias (e.g. op amp, motion), category, or function…" value="${escapeHtml(query)}" aria-label="Search by name or function"><kbd>/</kbd></label>
      <div class="catalog-toolbar-right">
        <span class="result-count" id="result-count" aria-live="polite"></span>
        <div class="catalog-view-toggle" role="group" aria-label="Results view mode">
          <button type="button" class="catalog-view-btn" data-view-mode="grid" aria-pressed="true" title="Grid view">
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><rect x="2" y="2" width="5" height="5" rx="1"/><rect x="9" y="2" width="5" height="5" rx="1"/><rect x="2" y="9" width="5" height="5" rx="1"/><rect x="9" y="9" width="5" height="5" rx="1"/></svg>
            <span>Grid</span>
          </button>
          <button type="button" class="catalog-view-btn" data-view-mode="list" aria-pressed="false" title="Compact list view">
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" aria-hidden="true"><path d="M2.5 4h11M2.5 8h11M2.5 12h11"/></svg>
            <span>List</span>
          </button>
        </div>
      </div>
    </div>

    <div class="filter-layout catalog-layout">
      <aside class="filter-sidebar catalog-rail" aria-label="Filter by category">
        <div class="filter-label">CATEGORIES</div>
        <button class="filter-option ${active === 'All' ? 'selected' : ''}" type="button" data-category="All" aria-pressed="${active === 'All'}">All components <span>${components.length}</span></button>
        ${categories.map((c) => `<button class="filter-option ${active === c ? 'selected' : ''}" type="button" data-category="${escapeHtml(c)}" aria-pressed="${active === c}">${escapeHtml(c)} <span>${components.filter((x) => x.category === c).length}</span></button>`).join('')}
      </aside>
      <div class="library-results">
        <div class="active-filter-row">
          <span>SHOWING</span>
          <span class="pb-badge pb-badge-accent" id="active-filter-label">${escapeHtml(active.toUpperCase())}</span>
          <span class="catalog-active-query" id="active-query-badge" hidden></span>
          <button type="button" id="clear-filter" ${active === 'All' && !query ? 'hidden' : ''}>Clear filters ×</button>
        </div>
        <div class="component-grid library-grid" id="component-grid" data-view="grid"></div>
        <div class="empty-state" id="empty-state" hidden>
          <span>⌕</span>
          <h3>No matching components found</h3>
          <p>Try a broader term such as “MOSFET”, “op amp”, “temperature”, “ultrasonic”, or “voltage regulator”.</p>
          <button type="button" class="pb-btn pb-btn-secondary" id="reset-search">Clear search and filters</button>
        </div>
      </div>
    </div>
  </section>`;
}

function detailListSection(number, title, entries, className = 'detail-list', tone = '') {
  const toneClass = tone ? ` detail-section-${tone}` : '';
  return `<section class="detail-section${toneClass}" id="ds-sec-${number}" aria-labelledby="detail-section-${number}"><div class="eyebrow">${number} — COMPONENT GUIDE</div><h2 id="detail-section-${number}">${title}</h2><ul class="${className}">${entries.map((entry) => `<li>${escapeHtml(entry)}</li>`).join('')}</ul></section>`;
}

function detailTextSection(number, title, text) {
  return `<section class="detail-section" id="ds-sec-${number}" aria-labelledby="detail-section-${number}"><div class="eyebrow">${number} — COMPONENT GUIDE</div><h2 id="detail-section-${number}">${title}</h2><p>${escapeHtml(text)}</p></section>`;
}

const componentVisuals = {
  resistor: '<svg viewBox="0 0 240 110" role="img"><title>Axial resistor illustration</title><path class="wire" d="M10 55h55m110 0h55"/><rect class="body" x="65" y="34" width="110" height="42" rx="18"/><path class="band" d="M91 35v40m18-40v40m43-40v40"/></svg>',
  capacitor: '<svg viewBox="0 0 240 110" role="img"><title>Capacitor illustration</title><path class="wire" d="M15 55h88m34 0h88"/><path class="plate" d="M103 25v60m34-60v60"/><path class="detail" d="M108 33h24m-24 44h24"/></svg>',
  inductor: '<svg viewBox="0 0 240 110" role="img"><title>Inductor coil illustration</title><path class="wire" d="M10 62h42m136 0h42"/><path class="coil" d="M52 62c0-33 20-33 20 0s20 33 20 0 20-33 20 0 20 33 20 0 20-33 20 0 20 33 20 0 20-33 20 0"/></svg>',
  diode: '<svg viewBox="0 0 240 110" role="img"><title>Diode illustration with anode and cathode</title><path class="wire" d="M10 55h70m80 0h70"/><path class="body" d="m80 27 60 28-60 28z"/><path class="plate" d="M148 26v58"/><text x="70" y="102">A</text><text x="145" y="102">K</text></svg>',
  led: '<svg viewBox="0 0 240 110" role="img"><title>LED illustration with light rays</title><path class="wire" d="M83 63v30m74-30v30"/><path class="body" d="M72 56a38 38 0 0 1 76 0v9H72z"/><path class="detail" d="M86 72h48"/><path class="ray" d="m151 30 17-17m-5 29 25-6"/><path class="ray-head" d="m163 11 5 2-1-5m6 44 2-5 5 4"/><text x="72" y="105">A</text><text x="150" y="105">K</text></svg>',
  transistor: '<svg viewBox="0 0 240 110" role="img"><title>Three-terminal transistor package illustration</title><path class="lead" d="M100 62v38m20-38v38m20-38v38"/><path class="body" d="M88 22q32-15 64 0v39q-32 15-64 0z"/><text x="94" y="49">BJT</text><text x="94" y="108">B&nbsp;&nbsp; C&nbsp;&nbsp; E</text></svg>',
  ic: '<svg viewBox="0 0 240 110" role="img"><title>Eight-pin integrated circuit package illustration</title><rect class="body" x="73" y="21" width="94" height="68" rx="5"/><path class="notch" d="M108 21a12 12 0 0 0 24 0"/><circle class="dot" cx="88" cy="37" r="3"/><path class="lead" d="M91 21V9m20 12V9m18 12V9m20 12V9M91 89v12m20-12v12m18-12v12m20-12v12"/><text x="120" y="61">IC</text></svg>',
  sensor: '<svg viewBox="0 0 240 110" role="img"><title>General electronic sensor illustration</title><rect class="body" x="74" y="18" width="92" height="74" rx="7"/><circle class="detail" cx="120" cy="51" r="16"/><path class="lead" d="M92 92v10m18-10v10m20-10v10m18-10v10"/><text x="120" y="56">SENSE</text></svg>',
  thermistor: '<svg viewBox="0 0 240 110" role="img"><title>Thermistor resistor symbol</title><path class="wire" d="M10 55h74m72 0h74"/><rect class="body" x="84" y="35" width="72" height="40"/><path class="detail" d="m95 67 40-24"/><text x="120" y="27">T°</text></svg>',
  ldr: '<svg viewBox="0 0 240 110" role="img"><title>Photoresistor with incident light arrows</title><path class="wire" d="M20 66h52m96 0h52"/><rect class="body" x="72" y="46" width="96" height="40"/><path class="band" d="M94 47v38m45-38v38"/><path class="ray" d="m45 22 31 17m-22-27 24 30"/><path class="ray-head" d="m70 34 6 5-1-8m-1 8-8-1"/><text x="120" y="72">LDR</text></svg>',
  'polarized-capacitor': '<svg viewBox="0 0 240 110" role="img"><title>Polarized capacitor illustration</title><path class="wire" d="M15 55h88m34 0h88"/><path class="plate" d="M103 25v60m34-60v60"/><text x="91" y="29">+</text><text x="143" y="29">−</text></svg>',
  'ferrite-bead': '<svg viewBox="0 0 240 110" role="img"><title>Ferrite bead on a conductor</title><path class="wire" d="M10 55h220"/><rect class="body" x="87" y="38" width="66" height="34" rx="9"/><path class="detail" d="M101 40v30m38-30v30"/></svg>',
  photodiode: '<svg viewBox="0 0 240 110" role="img"><title>Photodiode with light directed toward the junction</title><path class="wire" d="M10 62h70m80 0h70"/><path class="body" d="m80 34 60 28-60 28z"/><path class="plate" d="M148 33v58"/><path class="ray" d="m99 13 21 18m7-23 5 25"/><path class="ray-head" d="m113 27 7 4-1-8m9 0 1 9 6-5"/><text x="70" y="105">A</text><text x="145" y="105">K</text></svg>',
  mosfet: '<svg viewBox="0 0 240 110" role="img"><title>Field-effect transistor with gate, drain, and source</title><path class="wire" d="M53 55h41m70 0h27m-48-31v62"/><path class="plate" d="M117 25v60m-14-30h14"/><path class="lead" d="M143 24V10m0 76v14"/><path class="detail" d="M121 39h17m-17 32h17"/><text x="51" y="48">G</text><text x="143" y="9">D</text><text x="143" y="108">S</text></svg>',
  logic: '<svg viewBox="0 0 240 110" role="img"><title>Logic gate symbol</title><path class="wire" d="M10 39h45m-45 34h45m101-17h29"/><path class="body" d="M55 22h40a36 36 0 0 1 0 72H55z"/><text x="87" y="62">AND</text></svg>',
  pir: '<svg viewBox="0 0 240 110" role="img"><title>Passive infrared sensor with Fresnel lens</title><path class="body" d="M69 83a51 51 0 0 1 102 0z"/><path class="detail" d="M78 68h84m-72-13h60m-47-13h34"/><path class="lead" d="M93 84v17m54-17v17"/></svg>',
  imu: '<svg viewBox="0 0 240 110" role="img"><title>Inertial measurement unit with three motion axes</title><rect class="body" x="77" y="23" width="86" height="64" rx="4"/><path class="lead" d="M90 23V11m20 12V11m20 12V11m20 12V11M90 87v12m20-12v12m20-12v12m20-12v12"/><path class="ray" d="M120 56h23m-23 0V37m0 19-15 14"/><text x="121" y="66">IMU</text></svg>',
  'wireless-module': '<svg viewBox="0 0 240 110" role="img"><title>Generic wireless receiver module board</title><rect class="body" x="52" y="21" width="136" height="70" rx="5"/><rect class="chip" x="91" y="39" width="58" height="34" rx="3"/><path class="lead" d="M66 91v11m22-11v11m64-11v11m22-11v11"/><path class="ray" d="M171 36q17 19 0 38m-9-29q10 10 0 20"/><text x="120" y="60">RF</text></svg>',
  'relay-module': '<svg viewBox="0 0 240 110" role="img"><title>Relay module with coil and switched contacts</title><rect class="body" x="49" y="19" width="142" height="72" rx="5"/><path class="coil" d="M72 58c0-20 14-20 14 0s14 20 14 0 14-20 14 0"/><path class="detail" d="M139 71V45m0 0h25m-25 0 20-12"/><path class="lead" d="M68 91v11m24-11v11m48-11v11m24-11v11"/><text x="158" y="82">COM</text></svg>',
  header: '<svg viewBox="0 0 240 110" role="img"><title>Pin header connector</title><rect class="body" x="54" y="66" width="132" height="25" rx="3"/><path class="lead" d="M68 66V20m24 46V20m24 46V20m24 46V20m24 46V20"/><path class="detail" d="M60 19h16m8 0h16m8 0h16m8 0h16m8 0h16"/></svg>',
  terminal: '<svg viewBox="0 0 240 110" role="img"><title>Screw terminal block</title><rect class="body" x="47" y="20" width="146" height="72" rx="4"/><circle class="port" cx="91" cy="43" r="14"/><circle class="port" cx="149" cy="43" r="14"/><path class="lead" d="M91 36v14m-7-7h14m44-7v14m-7-7h14M91 57v35m58-35v35"/></svg>',
  regulator: '<svg viewBox="0 0 240 110" role="img"><title>Voltage regulator block illustration</title><rect class="body" x="71" y="23" width="98" height="64" rx="4"/><path class="lead" d="M26 43h45m98 0h45M26 70h45m98 0h45"/><path class="detail" d="M93 55h18l8-13 12 26 8-13h9"/><text x="29" y="34">IN</text><text x="180" y="34">OUT</text></svg>',
  bridge: '<svg viewBox="0 0 240 110" role="img"><title>Four-diode bridge rectifier diagram</title><path class="wire" d="M23 55h46m102 0h46M69 55V20h102v35m-102 0v35h102V55"/><path class="body" d="m91 20 13-8v16zm58 0 13-8v16zM91 90l13-8v16zm58 0 13-8v16z"/><text x="22" y="48">~</text><text x="211" y="48">~</text><text x="112" y="17">+</text><text x="112" y="105">−</text></svg>',
  board: '<svg viewBox="0 0 240 110" role="img"><title>Microcontroller development board illustration</title><rect class="body" x="57" y="14" width="126" height="83" rx="5"/><rect class="chip" x="97" y="37" width="47" height="36" rx="2"/><path class="lead" d="M66 23h-9m9 13h-9m9 13h-9m9 13h-9m9 13h-9m117-52h9m-9 13h9m-9 13h9m-9 13h9m-9 13h9"/><rect class="port" x="83" y="79" width="23" height="12" rx="2"/><text x="107" y="59">MCU</text></svg>',
  module: '<svg viewBox="0 0 240 110" role="img"><title>Ultrasonic sensor module illustration</title><rect class="body" x="38" y="20" width="164" height="70" rx="5"/><circle class="transducer" cx="90" cy="55" r="25"/><circle class="transducer" cx="150" cy="55" r="25"/><circle class="detail" cx="90" cy="55" r="17"/><circle class="detail" cx="150" cy="55" r="17"/><path class="lead" d="M73 90v12m31-12v12m31-12v12m31-12v12"/></svg>',
  connector: '<svg viewBox="0 0 240 110" role="img"><title>USB-C receptacle illustration</title><path class="body" d="M47 36q0-12 14-12h118q14 0 14 12v38q0 12-14 12H61q-14 0-14-12z"/><rect class="port" x="70" y="39" width="100" height="32" rx="15"/><path class="lead" d="M81 46v18m12-18v18m12-18v18m12-18v18m12-18v18m12-18v18m12-18v18"/></svg>',
  switch: '<svg viewBox="0 0 240 110" role="img"><title>Momentary push-button switch illustration</title><path class="wire" d="M35 75h52m66 0h52"/><path class="lead" d="M87 75V54m66 21V54"/><rect class="body" x="79" y="25" width="82" height="31" rx="4"/><path class="detail" d="M95 25V16h50v9"/><path class="lead" d="M95 16V8m50 8V8"/></svg>',
  power: '<svg viewBox="0 0 240 110" role="img"><title>DC buck converter block illustration</title><rect class="body" x="71" y="23" width="98" height="64" rx="4"/><path class="lead" d="M26 43h45m98 0h45M26 70h45m98 0h45"/><path class="detail" d="M93 55h18l8-13 12 26 8-13h9"/><text x="29" y="34">IN</text><text x="180" y="34">OUT</text></svg>',
  potentiometer: '<svg viewBox="0 0 240 110" role="img"><title>Potentiometer divider symbol</title><path class="wire" d="M17 55h37m135 0h34"/><path class="body" d="m54 55 24-18 24 36 24-36 24 36 18-18"/><path class="detail" d="M120 13v35m-8-8 8 8 8-8"/><text x="113" y="9">W</text></svg>',
  breadboard: '<svg viewBox="0 0 240 110" role="img"><title>Solderless breadboard contact layout illustration</title><rect class="body" x="32" y="15" width="176" height="82" rx="4"/><path class="detail" d="M43 29h154m-154 9h154m-154 9h154m-154 9h154m-154 9h154m-154 9h154m-154 9h154"/><path class="hole-row" d="M62 29v54m15-54v54m15-54v54m15-54v54m15-54v54m28-54v54m15-54v54m15-54v54"/></svg>',
  generic: '<svg viewBox="0 0 240 110" role="img"><title>Generic component identification diagram</title><rect class="body" x="76" y="22" width="88" height="66" rx="4"/><path class="lead" d="M55 37h21m88 0h21M55 55h21m88 0h21M55 73h21m88 0h21"/><text x="101" y="61">PART</text></svg>',
};

function renderComponentVisual(component) {
  return `<div class="visual-card"><div class="visual-render">${componentVisuals[component.visualType] || componentVisuals.generic}</div><div class="visual-caption"><span>LOCAL TECHNICAL ILLUSTRATION</span><span>REFERENCE MARK · ${escapeHtml(component.symbol)}</span></div></div>`;
}

function renderConnectionDiagram(component) {
  const visual = component.pinVisual?.type === 'svg' && component.pinVisual.asset
    ? `<img class="pinout-image" src="${escapeHtml(component.pinVisual.asset)}" alt="${escapeHtml(component.pinVisual.alt || `${component.name} connection diagram`)}" onerror="this.hidden=true;this.parentElement.querySelector('.pinout-fallback').hidden=false">`
    : '';
  const fallback = `<div class="pinout-fallback" ${visual ? 'hidden' : ''}><span class="pinout-placeholder-mark" aria-hidden="true">⌁</span><strong>Connection reference</strong><b>${escapeHtml(component.name)}</b><span>Use the connection labels and notes below, then confirm the exact package or board datasheet before wiring.</span></div>`;
  return `<figure class="connection-diagram"><figcaption>PIN / CONNECTION DIAGRAM <span>${visual ? 'COMPONENT-SPECIFIC VISUAL' : 'PINOUT VARIES BY MODEL'}</span></figcaption><div class="pinout-image-wrap">${visual}${fallback}</div></figure>`;
}

function renderPinoutWarning(component) {
  return component.pinoutWarning
    ? '<p class="pinout-warning">Pin configuration may vary by part number/package. Check the datasheet before wiring.</p>'
    : '';
}

function componentViewerSection(component) {
  const selections = selectionsFor(component.slug);
  const options = selections.map((entry, index) => {
    if (entry.kind === 'band') {
      const bandIndex = Number(entry.id.slice(-1)) - 1;
      const band = RESISTOR_BANDS[bandIndex];
      return `<button class="resistor-band-option" type="button" data-model-selection="${escapeHtml(entry.id)}" aria-pressed="${index === 0}" aria-label="Select ${escapeHtml(entry.name)}: ${escapeHtml(band.role)}, ${escapeHtml(band.name)}, ${escapeHtml(band.valueText)}"><span class="resistor-band-swatch" style="--band-color:${escapeHtml(band.hex)}" aria-hidden="true"></span><span><strong>${escapeHtml(entry.name)}</strong><small>${escapeHtml(band.role)}</small></span></button>`;
    }
    return `<button class="model-selection-option" type="button" data-model-selection="${escapeHtml(entry.id)}" aria-pressed="false"><strong>${escapeHtml(entry.name)}</strong><small>${escapeHtml(entry.function)}</small></button>`;
  }).join('');
  let calculation = '';
  if (component.slug === 'resistor') {
    const values = calculateFourBandResistance();
    calculation = `<div class="resistor-calculation"><h3>Four-band resistance calculation</h3><p class="resistor-code-note">First band: first digit · Second band: second digit · Third band: multiplier · Fourth band: tolerance.</p><ol>
      <li><strong>First band — first digit:</strong> Brown = ${RESISTOR_BANDS[0].digit}</li>
      <li><strong>Second band — second digit:</strong> Black = ${RESISTOR_BANDS[1].digit}; together they form ${values.significantDigits}</li>
      <li><strong>Third band — multiplier:</strong> Red = ×${values.multiplier} (10²)</li>
      <li><strong>Nominal resistance:</strong> ${values.significantDigits} × ${values.multiplier} = ${values.nominalOhms} Ω (${formatResistance(values.nominalOhms)})</li>
      <li><strong>Fourth band — tolerance:</strong> Gold = ±${values.tolerancePercent}%; expected range ${formatResistance(values.minimumOhms)} to ${formatResistance(values.maximumOhms)}</li>
    </ol></div>`;
  }
  const initial = selections[0];
  const initialBand = initial?.kind === 'band' ? RESISTOR_BANDS[0] : null;
  return `<section class="detail-section component-3d-section" id="ds-sec-3d" aria-labelledby="component-3d-heading">
    <div class="eyebrow">INTERACTIVE 3D STUDIO</div><h2 id="component-3d-heading">Explore ${escapeHtml(component.name)} in 3D</h2>
    <p class="resistor-viewer-intro">Drag or touch the model to rotate it, scroll or pinch to zoom, and select any highlighted terminal or band directly on the geometry or in the inspector panel. Package layouts are representative; verify exact pinouts against the part datasheet.</p>
    <div class="resistor-viewer-shell cad-studio-shell" data-component-viewer="${escapeHtml(component.slug)}">
      <div class="cad-studio-workspace">
        <div class="component-3d-stage cad-stage">
          <div class="cad-viewport-hud" aria-hidden="true">
            <span class="cad-hud-dot"></span>
            <span>3D STUDIO · ${escapeHtml(component.symbol)}</span>
            <span class="cad-hud-hint">DRAG TO ORBIT · SCROLL TO ZOOM</span>
          </div>
          <div class="component-3d-canvas-host" data-model-canvas></div>
          <div class="component-3d-camera-controls" role="group" aria-label="3D camera controls">
            <button type="button" data-camera-action="zoom-in" aria-label="Zoom in" title="Zoom in">+</button>
            <button type="button" data-camera-action="zoom-out" aria-label="Zoom out" title="Zoom out">−</button>
            <button type="button" data-camera-action="reset" aria-label="Reset camera" title="Reset view">Reset view</button>
          </div>
        </div>
        <div class="resistor-band-picker cad-inspector">
          <div class="cad-inspector-head">
            <span class="pb-eyebrow pb-eyebrow-muted">INSPECTOR</span>
            <h3>${component.slug === 'resistor' ? 'Colour bands & leads' : 'Terminals & features'}</h3>
          </div>
          <p class="cad-inspector-hint">Click a feature on the model or select a control below to highlight and read its role.</p>
          <div class="model-selection-options" role="group" aria-label="Select a model terminal or feature">${options}</div>
          <div class="resistor-band-explanation" aria-live="polite" aria-atomic="true">
            <span data-model-selection-name>${escapeHtml(initial?.name || component.name)}</span>
            <strong data-model-selection-value>${escapeHtml(initialBand ? `${initialBand.name}: ${initialBand.valueText}` : (initial?.function || 'Select a model feature.'))}</strong>
            <p data-model-selection-function>${escapeHtml(initialBand?.explanation || initial?.function || '')}</p>
          </div>
        </div>
      </div>
      ${calculation ? `<div class="cad-calculation-bar">${calculation}</div>` : ''}
    </div>
  </section>`;
}

let activeComponentViewer = null;
let componentViewerGeneration = 0;
let fallbackSelection = null;
let activeCircuitLabDisposer = null;
let circuitLabGeneration = 0;
let activeSimulationDisposer = null;
let simulationGeneration = 0;
let activeLearningDisposer = null;
let learningGeneration = 0;
let activeAuthDisposer = null;
let authGeneration = 0;
let activeDashboardDisposer = null;
let dashboardGeneration = 0;
const AUTH_ROUTES = new Set(['/login', '/register', '/forgot-password', '/reset-password']);

function disposeActiveComponentViewer() {
  componentViewerGeneration += 1;
  if (fallbackSelection) {
    fallbackSelection.host.removeEventListener('click', fallbackSelection.handler);
    fallbackSelection = null;
  }
  activeComponentViewer?.dispose();
  activeComponentViewer = null;
}

function disposeActiveCircuitLab() {
  circuitLabGeneration += 1;
  activeCircuitLabDisposer?.();
  activeCircuitLabDisposer = null;
}

function disposeActiveSimulation() {
  simulationGeneration += 1;
  activeSimulationDisposer?.();
  activeSimulationDisposer = null;
}

function disposeActiveLearning() {
  learningGeneration += 1;
  activeLearningDisposer?.();
  activeLearningDisposer = null;
}

function disposeActiveAuth() {
  authGeneration += 1;
  activeAuthDisposer?.();
  activeAuthDisposer = null;
}

function disposeActiveDashboard() {
  dashboardGeneration += 1;
  activeDashboardDisposer?.();
  activeDashboardDisposer = null;
}

async function mountDashboardRoute() {
  const host = app.querySelector('[data-dashboard-root]');
  if (!host) return;
  const generation = dashboardGeneration;
  try {
    const { mountDashboardPage } = await import('./account/DashboardPage.js');
    if (generation !== dashboardGeneration || !host.isConnected) return;
    activeDashboardDisposer = mountDashboardPage(host);
  } catch (error) {
    if (generation !== dashboardGeneration || !host.isConnected) return;
    host.innerHTML = '<section class="lab-load-error"><strong>Learning dashboard could not be loaded.</strong><p>Reload the page and try again.</p></section>';
    console.error('Unable to load learning dashboard.', error);
  }
}

async function mountAuthRoute(route) {
  const host = app.querySelector('[data-auth-root]');
  if (!host) return;
  const generation = authGeneration;
  try {
    const { mountAuthPage } = await import('./account/AuthPages.js');
    if (generation !== authGeneration || !host.isConnected) return;
    activeAuthDisposer = mountAuthPage(host, route);
  } catch (error) {
    if (generation !== authGeneration || !host.isConnected) return;
    host.innerHTML = '<section class="lab-load-error"><strong>Authentication page could not be loaded.</strong><p>Reload the page and try again.</p></section>';
    console.error('Unable to load authentication view.', error);
  }
}

function closeAccountMenu(returnFocus = false) {
  const trigger = document.querySelector('#account-menu-trigger');
  const menu = document.querySelector('#account-menu');
  if (!trigger || !menu || menu.hidden) return;
  trigger.setAttribute('aria-expanded', 'false');
  menu.hidden = true;
  if (returnFocus) trigger.focus();
}

function syncHeaderAuthActive() {
  const [path] = location.hash.slice(1).split('?');
  const route = path || '/';
  const activeRouteKey = route.startsWith('/component') ? 'components' : (route === '/learn' || route.startsWith('/learn/')) ? 'learn' : route === '/' ? 'home' : route.slice(1);
  document.querySelectorAll('#header-auth-slot a').forEach((link) => link.classList.toggle('active', link.dataset.route === activeRouteKey));
}

function renderHeaderAuth(authState = getAuthState()) {
  const slot = document.querySelector('#header-auth-slot');
  if (!slot) return;
  const nav = document.querySelector('#main-nav');
  let mobileAuth = document.querySelector('#mobile-nav-auth');
  if (nav && !mobileAuth) {
    mobileAuth = document.createElement('div');
    mobileAuth.id = 'mobile-nav-auth';
    mobileAuth.className = 'mobile-nav-auth';
    nav.appendChild(mobileAuth);
  }

  if (authState.user) {
    const name = getDisplayName(authState.user);
    const initial = getAvatarInitial(authState.user);
    const email = authState.user.email || '';
    slot.innerHTML = `<div class="nav-dropdown account-dropdown" data-account-dropdown>
      <button type="button" class="account-avatar-btn" id="account-menu-trigger" aria-expanded="false" aria-haspopup="true" aria-controls="account-menu" aria-label="Account menu for ${escapeHtml(name)}">
        <span class="account-avatar" aria-hidden="true">${escapeHtml(initial)}</span>
        <span class="account-name">${escapeHtml(name)}</span>
        <svg class="nav-chevron" viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </button>
      <div class="nav-dropdown-menu account-dropdown-menu" id="account-menu" aria-label="Account options" hidden>
        <div class="account-menu-meta">
          <strong>${escapeHtml(name)}</strong>
          <small>${escapeHtml(email)}</small>
        </div>
        <a class="nav-dropdown-item" href="#/dashboard"><span class="nav-item-copy"><strong>Learning dashboard</strong><small>Progress &amp; saved quiz history</small></span></a>
        <a class="nav-dropdown-item" href="#/reset-password"><span class="nav-item-copy"><strong>Update password</strong><small>Change account credentials</small></span></a>
        <button type="button" class="nav-dropdown-item account-signout-btn" data-header-signout><span class="nav-item-copy"><strong>Sign out</strong><small>End this session</small></span></button>
      </div>
    </div>`;
    if (mobileAuth) {
      mobileAuth.innerHTML = `<div class="mobile-account-card"><strong>${escapeHtml(name)}</strong><small>${escapeHtml(email)}</small><div class="mobile-account-actions mobile-account-actions-3"><a class="pb-btn pb-btn-primary" href="#/dashboard">Dashboard</a><a class="pb-btn pb-btn-secondary" href="#/reset-password">Password</a><button type="button" class="pb-btn pb-btn-ghost" data-header-signout>Sign out</button></div></div>`;
    }
  } else {
    slot.innerHTML = `<a class="header-auth-link" href="#/login" data-route="login">Log in</a><a class="header-auth-btn" href="#/register" data-route="register">Register</a>`;
    if (mobileAuth) {
      mobileAuth.innerHTML = `<a class="pb-btn pb-btn-secondary" href="#/login">Log in</a><a class="pb-btn pb-btn-primary" href="#/register">Register</a>`;
    }
  }
  syncHeaderAuthActive();
}

function safeDecodeSegment(value) {
  if (!value) return null;
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function parseLearningRoute(route) {
  if (route === '/learn' || route === '/learn/') return { subjectId: null, lessonId: null };
  const parts = route.slice('/learn/'.length).split('/').filter(Boolean);
  return {
    subjectId: safeDecodeSegment(parts[0]),
    lessonId: safeDecodeSegment(parts[1]),
  };
}

async function mountLearningRoute(params) {
  const host = app.querySelector('[data-learning-root]');
  if (!host) return;
  const generation = learningGeneration;
  try {
    const { mountLearningCentre } = await import('./learning/LearningCentre.js');
    if (generation !== learningGeneration || !host.isConnected) return;
    activeLearningDisposer = mountLearningCentre(host, params);
  } catch (error) {
    if (generation !== learningGeneration || !host.isConnected) return;
    host.innerHTML = '<section class="lab-load-error"><strong>Learning Centre could not be loaded.</strong><p>Reload the page and try again.</p></section>';
    console.error('Unable to start the Learning Centre.', error);
  }
}

async function mountSimulationRoute() {
  const host = app.querySelector('[data-simulation-root]');
  if (!host) return;
  const generation = simulationGeneration;
  try {
    const { mountSimulationPage } = await import('./simulation/SimulationPage.js');
    if (generation !== simulationGeneration || !host.isConnected) return;
    activeSimulationDisposer = mountSimulationPage(host);
  } catch (error) {
    if (generation !== simulationGeneration || !host.isConnected) return;
    host.innerHTML = '<section class="lab-load-error"><strong>Simulation page could not be loaded.</strong><p>Reload the page and try again.</p></section>';
    console.error('Unable to start the Simulation page.', error);
  }
}

async function mountCircuitLabPage() {
  const host = app.querySelector('[data-circuit-lab-root]');
  if (!host) return;
  const generation = circuitLabGeneration;
  try {
    const { mountCircuitLab } = await import('./circuit-lab/CircuitLab.js');
    if (generation !== circuitLabGeneration || !host.isConnected) return;
    activeCircuitLabDisposer = mountCircuitLab(host);
  } catch (error) {
    if (generation !== circuitLabGeneration || !host.isConnected) return;
    host.innerHTML = '<section class="lab-load-error"><strong>Circuit Lab could not be loaded.</strong><p>Reload the page and try again.</p></section>';
    console.error('Unable to start the Circuit Lab.', error);
  }
}

function updateModelSelectionInfo(host, selection) {
  if (!selection) return;
  const bandIndex = selection.kind === 'band' ? Number(selection.id.slice(-1)) - 1 : -1;
  const band = bandIndex >= 0 ? RESISTOR_BANDS[bandIndex] : null;
  host.querySelectorAll('[data-model-selection]').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.modelSelection === selection.id));
  });
  const name = host.querySelector('[data-model-selection-name]');
  const value = host.querySelector('[data-model-selection-value]');
  const explanation = host.querySelector('[data-model-selection-function]');
  if (name) name.textContent = band ? `${selection.name} · ${band.role}` : selection.name;
  if (value) value.textContent = band ? `${band.name}: ${band.valueText}` : selection.function;
  if (explanation) explanation.textContent = band ? band.explanation : selection.function;
}

async function mountCatalogModelViewer(component) {
  const host = app.querySelector(`[data-component-viewer="${CSS.escape(component.slug)}"]`);
  if (!host) return;
  const generation = componentViewerGeneration;
  const fallbackHandler = (event) => {
    const button = event.target.closest('[data-model-selection]');
    if (!button || !host.contains(button) || activeComponentViewer) return;
    const selection = selectionsFor(component.slug).find((entry) => entry.id === button.dataset.modelSelection);
    updateModelSelectionInfo(host, selection);
  };
  host.addEventListener('click', fallbackHandler);
  fallbackSelection = { host, handler: fallbackHandler };
  try {
    const loadModel = getModelLoader(component.slug);
    if (!loadModel) throw new Error(`No 3D model is registered for ${component.slug}.`);
    const [{ Component3DViewer }, modelModule] = await Promise.all([
      import('./viewers/Component3DViewer.js'),
      loadModel(),
    ]);
    if (generation !== componentViewerGeneration || !host.isConnected) return;
    activeComponentViewer = new Component3DViewer(host, {
      modelFactory: modelModule.createModel,
      label: component.name,
      onSelection(selection) { updateModelSelectionInfo(host, selection); },
    });
  } catch (error) {
    if (generation !== componentViewerGeneration || !host.isConnected) return;
    const canvasHost = host.querySelector('[data-model-canvas]');
    if (canvasHost) canvasHost.innerHTML = '<div class="component-3d-fallback"><strong>3D view is unavailable in this browser.</strong><p>Accessible pin and terminal information remains available below.</p></div>';
    host.querySelector('.component-3d-camera-controls')?.setAttribute('hidden', '');
    console.error(`Unable to start the ${component.slug} 3D viewer.`, error);
  }
}

function specificationCards(specifications) {
  const source = specifications.find((specification) => specification.source)?.source;
  const cards = specifications.map(({ label, value, unit, explanation }) => `<article class="specification-card"><span class="spec-label">${escapeHtml(label)}</span><div class="spec-value-row"><strong>${escapeHtml(value)}</strong><span class="spec-unit">${escapeHtml(unit || '—')}</span></div><p class="spec-explanation">${escapeHtml(explanation)}</p></article>`).join('');
  const sourceLink = source
    ? `<a class="specification-source" href="${escapeHtml(source.url)}" target="_blank" rel="noopener noreferrer">Manufacturer / standards reference: ${escapeHtml(source.label)} ↗</a>`
    : '<p class="specification-source-note">For model-dependent values, use the datasheet for the exact manufacturer part and package.</p>';
  return `<div class="specification-grid">${cards}</div>${sourceLink}`;
}

let activeDetailTocObserver = null;
let catalogViewMode = 'grid';

function disposeDetailTocObserver() {
  activeDetailTocObserver?.disconnect();
  activeDetailTocObserver = null;
}

function mountDetailTocObserver() {
  disposeDetailTocObserver();
  const links = [...app.querySelectorAll('[data-ds-jump]')];
  if (!links.length || !('IntersectionObserver' in window)) return;
  const targets = links
    .map((el) => document.getElementById(el.dataset.dsJump))
    .filter(Boolean);
  if (!targets.length) return;
  const setCurrent = (id) => {
    links.forEach((link) => link.classList.toggle('is-active', link.dataset.dsJump === id));
  };
  setCurrent(targets[0].id);
  activeDetailTocObserver = new IntersectionObserver((entries) => {
    const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
    if (visible[0]) setCurrent(visible[0].target.id);
  }, { rootMargin: '-84px 0px -65% 0px', threshold: 0.01 });
  targets.forEach((target) => activeDetailTocObserver.observe(target));
}

function detailPage(slug) {
  const c = findComponent(slug);
  if (!c) return `<section class="subpage pb-wrap not-found"><div class="eyebrow">NOT IN THE FIELD GUIDE</div><h1>Component not found</h1><p>That component isn’t in this reference yet.</p><a class="button-primary" href="#/components">Browse components →</a></section>`;
  const related = c.related.map((name) => ({ name, component: components.find((x) => x.name.toLowerCase() === name.toLowerCase()) }));
  const relatedMarkup = related.map(({ name, component }) => component
      ? `<a class="related-chip" href="#/component/${component.slug}">${escapeHtml(name)} ${arrow}</a>`
      : `<span class="related-chip" title="This component does not have a detail page yet">${escapeHtml(name)}</span>`).join('')
    || '<p class="related-empty">No related components are listed for this part.</p>';
  const relatedQuickLinks = related.filter(({ component }) => Boolean(component)).slice(0, 4)
    .map(({ name, component }) => `<a href="#/component/${component.slug}">${escapeHtml(name)} <span aria-hidden="true">↗</span></a>`).join('');

  const tocItems = [
    { id: 'ds-sec-01', label: 'Overview' },
    { id: 'ds-sec-03', label: 'How it works' },
    { id: 'ds-sec-3d', label: '3D Studio' },
    { id: 'ds-sec-04', label: 'Identification' },
    { id: 'ds-sec-05', label: 'Pinout & wiring' },
    { id: 'ds-sec-06', label: 'Specifications' },
    { id: 'ds-sec-07', label: 'Applications' },
    { id: 'ds-sec-08', label: 'Pros & cons' },
    { id: 'ds-sec-11', label: 'Troubleshooting' },
    { id: 'ds-sec-13', label: 'Safety' },
    { id: 'ds-sec-14', label: 'Related' },
  ];
  const tocLinks = tocItems.map(({ id, label }) => `<button type="button" class="ds-toc-link" data-ds-jump="${id}">${label}</button>`).join('');

  return `<section class="pb-wrap detail-page ds-page">
    <div class="breadcrumb"><a href="#/">Home</a><span>/</span><a href="#/components">Components</a><span>/</span><span>${escapeHtml(c.name)}</span></div>

    <header class="detail-hero ds-hero">
      <div class="detail-symbol" aria-label="Field guide symbol ${escapeHtml(c.symbol)}">
        <span>${escapeHtml(c.symbol)}</span>
        <small>${escapeHtml(c.category.toUpperCase())}</small>
      </div>
      <div class="ds-hero-copy">
        <div class="ds-hero-eyebrow-row">
          <span class="pb-badge pb-badge-accent">${escapeHtml(c.category)}</span>
          <span class="pb-badge">${escapeHtml(c.componentType)}</span>
        </div>
        <h1>${escapeHtml(c.name)}</h1>
        <p>${escapeHtml(c.whatItDoes)}</p>
        <div class="ds-hero-meta">
          <span><small>Terminals</small> <strong>${escapeHtml(c.terminalCount)}</strong></span>
          <span><small>Unit</small> <strong>${escapeHtml(c.referenceUnit)}</strong></span>
          <button type="button" class="pb-inline-link ds-hero-jump" data-ds-jump="ds-sec-3d">Inspect 3D model <span aria-hidden="true">↓</span></button>
        </div>
      </div>
    </header>

    <nav class="ds-section-pills" aria-label="Datasheet section navigation">${tocLinks}</nav>

    <div class="ds-layout">
      <aside class="ds-toc-rail" aria-label="On this datasheet">
        <span class="ds-toc-title">SECTIONS</span>
        <div class="ds-toc-list">${tocLinks}</div>
        <a class="ds-back-link" href="#/components">← All components</a>
      </aside>

      <div class="detail-content">
        ${detailTextSection('01', 'Overview', c.overview)}
        ${detailTextSection('02', 'What it does', c.whatItDoes)}
        ${detailTextSection('03', 'How it works', c.workingPrinciple)}
        ${componentViewerSection(c)}
        <section class="detail-section" id="ds-sec-04" aria-labelledby="detail-section-04"><div class="eyebrow">04 — COMPONENT GUIDE</div><h2 id="detail-section-04">Symbol / visual identification</h2><div class="identification-layout">${renderComponentVisual(c)}<div class="identification-copy"><span class="visual-ref">FIELD GUIDE MARK · ${escapeHtml(c.symbol)}</span><p>${escapeHtml(c.visualIdentification)}</p></div></div></section>
        <section class="detail-section" id="ds-sec-05" aria-labelledby="detail-section-05"><div class="eyebrow">05 — COMPONENT GUIDE</div><h2 id="detail-section-05">Pin configuration or connections</h2>${renderConnectionDiagram(c)}<ul class="detail-list">${c.connections.map((entry) => `<li>${escapeHtml(entry)}</li>`).join('')}</ul>${renderPinoutWarning(c)}</section>
        <section class="detail-section" id="ds-sec-06" aria-labelledby="detail-section-06"><div class="eyebrow">06 — COMPONENT GUIDE</div><h2 id="detail-section-06">Important specifications</h2>${specificationCards(c.specifications)}</section>
        ${detailListSection('07', 'Applications', c.applications)}
        <div class="ds-compare-grid" id="ds-sec-08">
          ${detailListSection('08', 'Advantages', c.advantages, 'detail-list', 'good')}
          ${detailListSection('09', 'Limitations', c.limitations, 'detail-list', 'warn')}
        </div>
        ${detailListSection('10', 'Common mistakes', c.commonMistakes, 'detail-list', 'warn')}
        ${detailListSection('11', 'Troubleshooting', c.troubleshooting, 'detail-list', 'info')}
        ${detailListSection('12', 'Practical examples', c.practicalExamples)}
        ${detailListSection('13', 'Safety precautions', c.safetyPrecautions, 'detail-list', 'danger')}
        <section class="detail-section related-section" id="ds-sec-14" aria-labelledby="detail-section-14"><div class="eyebrow">14 — COMPONENT GUIDE</div><h2 id="detail-section-14">Related components</h2><div class="related-components">${relatedMarkup}</div></section>
      </div>

      <aside class="detail-aside ds-quick-rail">
        <div class="aside-card quick-reference">
          <span class="pb-eyebrow pb-eyebrow-muted">QUICK REFERENCE</span>
          <strong class="quick-name">${escapeHtml(c.name)}</strong>
          <dl class="quick-facts">
            <div><dt>Component type</dt><dd>${escapeHtml(c.componentType)}</dd></div>
            <div><dt>Terminals / pins</dt><dd>${escapeHtml(c.terminalCount)}</dd></div>
            <div><dt>Unit</dt><dd>${escapeHtml(c.referenceUnit)}</dd></div>
            <div><dt>Category</dt><dd>${escapeHtml(c.category)}</dd></div>
          </dl>
        </div>
        ${relatedQuickLinks ? `<div class="aside-card related-card"><span class="pb-eyebrow pb-eyebrow-muted">RELATED PARTS</span>${relatedQuickLinks}</div>` : ''}
      </aside>
    </div>
  </section>`;
}

function aboutPage() {
  const partCount = components.length;
  const modelCount = Object.keys(MODEL_REGISTRY).length;
  const simCount = SIMULATION_CIRCUITS.filter((c) => c.status === 'implemented').length;
  const learning = getCurriculumSummary();
  return `<section class="pb-wrap pb-editorial-page">
    <div class="breadcrumb"><a href="#/">Home</a><span>/</span><span>About</span></div>
    <header class="pb-editorial-header">
      <span class="pb-eyebrow"><i class="pb-dot" aria-hidden="true"></i> ABOUT ELECTROVERSE</span>
      <h1>Clear engineering reference, built for the bench.</h1>
      <p>Electroverse brings structured component guides, interactive 3D packages, guided circuit walkthroughs, live CircuitJS1 simulation, and ECE lessons together in a single local-first web application.</p>
    </header>

    <div class="pb-principles-grid">
      <article class="pb-principle-card">
        <span class="pb-eyebrow">01 · TECHNICAL HONESTY</span>
        <h2>Theory kept distinct from measurement</h2>
        <p>Hand-calculated estimates and datasheet approximations are labeled separately from live CircuitJS1 solver readouts. No fabricated telemetry, progress percentages, or marketing statistics appear anywhere on the platform.</p>
      </article>
      <article class="pb-principle-card">
        <span class="pb-eyebrow">02 · LOCAL-FIRST EXECUTION</span>
        <h2>No accounts, no backend lock-in</h2>
        <p>Component guides, 3D models, CircuitJS1 simulation, and Learning Centre quizzes run directly in your browser. Quizzes are stateless and session-only, with zero stored personal data.</p>
      </article>
      <article class="pb-principle-card">
        <span class="pb-eyebrow pb-eyebrow-copper">03 · VERIFY AT THE DATASHEET</span>
        <h2>Built for learning and safe prototyping</h2>
        <p>Pinouts and typical ratings help you understand how a device behaves, while explicit warnings remind builders to confirm exact manufacturer part numbers and package variants before powering hardware.</p>
      </article>
      <article class="pb-principle-card">
        <span class="pb-eyebrow pb-eyebrow-copper">04 · LIGHTWEIGHT ARCHITECTURE</span>
        <h2>Vanilla ES modules and semantic markup</h2>
        <p>Electroverse runs without heavy frontend frameworks, lazily loading 3D models, Circuit Lab, the simulator, and curriculum views only when requested for responsive performance across desktop and mobile.</p>
      </article>
    </div>

    <section class="pb-inventory-panel" aria-labelledby="inventory-heading">
      <div class="pb-inventory-head">
        <h2 id="inventory-heading">Published platform inventory</h2>
        <span class="pb-badge pb-badge-accent">Derived live from source data</span>
      </div>
      <dl class="pb-inventory-grid" style="margin:0">
        <div class="pb-inventory-cell"><dt>Components</dt><dd>${partCount}</dd><small>${modelCount} lazy-loaded 3D models</small></div>
        <div class="pb-inventory-cell"><dt>Virtual Lab</dt><dd>${simCount + 1}</dd><small>${simCount} CircuitJS1 sims · 1 guided lab</small></div>
        <div class="pb-inventory-cell"><dt>Lessons</dt><dd>${learning.lessonCount}</dd><small>${learning.publishedSubjectCount} of ${learning.subjectCount} subjects published</small></div>
        <div class="pb-inventory-cell"><dt>Practice</dt><dd>${learning.quizCount}</dd><small>Quiz questions · ${learning.problemCount} examples</small></div>
      </dl>
    </section>

    <section class="pb-license-panel" aria-labelledby="license-heading">
      <span class="pb-eyebrow pb-eyebrow-copper">OPEN-SOURCE ATTRIBUTION</span>
      <h2 id="license-heading">Third-party components &amp; licenses</h2>
      <p>The live electrical simulator is a locally hosted build of <strong>CircuitJS1</strong> (<code>5.0.6ts</code>, commit <code>602b43ac2c3b17ca7afcd6a2649ead84bec6054f</code>), original Java applet by Paul Falstad with JavaScript conversion by Iain Sharp, redistributed under the <strong>GNU General Public License v2 or later (GPL-2.0-or-later)</strong>. Full license text is preserved at <code>vendor/circuitjs1/COPYING.txt</code>.</p>
      <p>Interactive 3D component viewers are built with <strong>Three.js</strong> (<code>0.187.0</code>) under the <strong>MIT License</strong>. Complete source-availability notes and bundled icon/solver credits are documented in <code>THIRD_PARTY_NOTICES.md</code>.</p>
      <div class="pb-license-links">
        <a class="pb-btn pb-btn-secondary" href="/THIRD_PARTY_NOTICES.md" target="_blank" rel="noopener noreferrer">Third-Party Notices <span aria-hidden="true">↗</span></a>
        <a class="pb-btn pb-btn-ghost" href="/vendor/circuitjs1/circuitjs/about.html" target="_blank" rel="noopener noreferrer">CircuitJS1 About &amp; Credits <span aria-hidden="true">↗</span></a>
      </div>
    </section>

    <div class="pb-hero-actions">
      <a class="pb-btn pb-btn-primary" href="#/components">Explore the component library <span aria-hidden="true">→</span></a>
      <a class="pb-btn pb-btn-secondary" href="#/learn">Open Learning Centre <span aria-hidden="true">↗</span></a>
    </div>
  </section>`;
}

function contactPage() {
  return `<section class="pb-wrap pb-editorial-page">
    <div class="breadcrumb"><a href="#/">Home</a><span>/</span><span>Contact</span></div>
    <header class="pb-editorial-header">
      <span class="pb-eyebrow"><i class="pb-dot" aria-hidden="true"></i> CONTACT</span>
      <h1>Help keep the reference accurate.</h1>
      <p>Spotted a specification error, pinout variation, broken diagram, or want to request a new component guide or CircuitJS1 experiment? Send a note directly.</p>
    </header>

    <div class="pb-contact-grid">
      <div>
        <a class="pb-contact-card" href="mailto:kulkarnisomesh22@gmail.com">
          <span class="pb-eyebrow">DIRECT EMAIL</span>
          <strong>kulkarnisomesh22@gmail.com</strong>
          <p>Use your email client to send technical corrections, suggestions, or GPL corresponding-source requests for the bundled CircuitJS1 commit.</p>
          <span class="pb-inline-link">Open email app <span aria-hidden="true">↗</span></span>
        </a>
        <p class="pb-contact-privacy">Privacy notice: Electroverse does not collect, store, or submit contact forms on any server. Clicking the address opens your device’s default email application.</p>
      </div>

      <aside class="pb-checklist-card" aria-labelledby="contact-checklist-heading">
        <span class="pb-eyebrow pb-eyebrow-copper">WHAT TO INCLUDE</span>
        <h2 id="contact-checklist-heading">Helpful details for faster fixes</h2>
        <ul class="pb-checklist">
          <li><strong>Technical or datasheet corrections</strong><span>Share the page route (for example <code>#/component/lm317-regulator</code>) and the manufacturer datasheet reference.</span></li>
          <li><strong>Simulation &amp; calculation feedback</strong><span>Include the experiment number (01–07), any component values you changed, and what differed from expected behavior.</span></li>
          <li><strong>Component or lesson requests</strong><span>Tell us which part, package variant, or ECE topic would help most at the bench.</span></li>
          <li><strong>CircuitJS1 source requests</strong><span>Reference pinned commit <code>602b43ac2c3b17ca7afcd6a2649ead84bec6054f</code> as documented in <code>THIRD_PARTY_NOTICES.md</code>.</span></li>
        </ul>
      </aside>
    </div>
  </section>`;
}

function renderLibrary() {
  const input = document.querySelector('#component-search');
  if (!input) return;
  const category = document.querySelector('.filter-option.selected')?.dataset.category || 'All';
  const q = input.value.trim().toLowerCase();
  const results = searchComponents(q, categories.includes(category) || category === 'All' ? category : 'All');
  const grid = document.querySelector('#component-grid');
  grid.dataset.view = catalogViewMode;
  grid.classList.toggle('is-list-view', catalogViewMode === 'list');
  grid.innerHTML = catalogViewMode === 'list'
    ? results.map(componentListRow).join('')
    : results.map(componentCard).join('');
  document.querySelectorAll('[data-view-mode]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.viewMode === catalogViewMode));
  });
  document.querySelector('#result-count').textContent = `${String(results.length).padStart(2, '0')} ${results.length === 1 ? 'COMPONENT' : 'COMPONENTS'}`;
  document.querySelector('#active-filter-label').textContent = category.toUpperCase();
  const queryBadge = document.querySelector('#active-query-badge');
  if (queryBadge) {
    queryBadge.hidden = !q;
    queryBadge.textContent = q ? `“${input.value.trim()}”` : '';
  }
  document.querySelector('#empty-state').hidden = results.length > 0;
  grid.hidden = results.length === 0;
  document.querySelector('#clear-filter').hidden = category === 'All' && !q;
}

function render() {
  disposeActiveComponentViewer();
  disposeDetailTocObserver();
  disposeActiveCircuitLab();
  disposeActiveSimulation();
  disposeActiveLearning();
  disposeActiveAuth();
  disposeActiveDashboard();
  const [path] = location.hash.slice(1).split('?');
  const route = path || '/';
  const isLearningRoute = route === '/learn' || route.startsWith('/learn/');
  const isAuthRoute = AUTH_ROUTES.has(route);
  const isDashboardRoute = route === '/dashboard';
  window.scrollTo(0, 0);
  if (route === '/' || route === '') app.innerHTML = homePage();
  else if (route === '/components') app.innerHTML = componentsPage();
  else if (route.startsWith('/component/')) app.innerHTML = detailPage(route.slice('/component/'.length));
  else if (route === '/circuit-lab') app.innerHTML = '<div data-circuit-lab-root></div>';
  else if (route === '/simulation') app.innerHTML = '<div data-simulation-root></div>';
  else if (isLearningRoute) app.innerHTML = '<div data-learning-root></div>';
  else if (isDashboardRoute) app.innerHTML = '<div data-dashboard-root></div>';
  else if (isAuthRoute) app.innerHTML = '<div data-auth-root></div>';
  else if (route === '/about') app.innerHTML = aboutPage();
  else if (route === '/contact') app.innerHTML = contactPage();
  else app.innerHTML = `<section class="subpage page-wrap not-found"><div class="eyebrow">PAGE NOT FOUND</div><h1>Let’s get you back to the bench.</h1><a class="button-primary" href="#/">Back to home →</a></section>`;
  const activeRouteKey = route.startsWith('/component') ? 'components' : isLearningRoute ? 'learn' : route === '/' ? 'home' : route.slice(1);
  const isLabRoute = activeRouteKey === 'circuit-lab' || activeRouteKey === 'simulation';
  document.querySelectorAll('.main-nav a').forEach((link) => link.classList.toggle('active', link.dataset.route === activeRouteKey));
  document.querySelectorAll('#header-auth-slot a').forEach((link) => link.classList.toggle('active', link.dataset.route === activeRouteKey));
  const labTrigger = document.querySelector('#virtual-lab-trigger');
  if (labTrigger) labTrigger.classList.toggle('active', isLabRoute);
  closeLabDropdown(false);
  closeAccountMenu(false);
  closeMobileMenu(false);
  if (route === '/components') {
    const params = new URLSearchParams(location.hash.split('?')[1] || '');
    const category = params.get('category') || 'All';
    document.querySelectorAll('.filter-option').forEach((button) => { const selected = button.dataset.category === category; button.classList.toggle('selected', selected); button.setAttribute('aria-pressed', String(selected)); });
    document.querySelector('#component-search').value = params.get('q') || '';
    renderLibrary();
  }
  if (route.startsWith('/component/')) {
    const component = findComponent(route.slice('/component/'.length));
    if (component) {
      mountCatalogModelViewer(component);
      mountDetailTocObserver();
    }
  }
  if (route === '/circuit-lab') mountCircuitLabPage();
  if (route === '/simulation') mountSimulationRoute();
  if (isLearningRoute) mountLearningRoute(parseLearningRoute(route));
  if (isDashboardRoute) mountDashboardRoute();
  if (isAuthRoute) mountAuthRoute(route);
}

function setLabDropdownOpen(open, focusFirst = false) {
  const trigger = document.querySelector('#virtual-lab-trigger');
  const menu = document.querySelector('#virtual-lab-menu');
  if (!trigger || !menu) return;
  trigger.setAttribute('aria-expanded', String(open));
  menu.hidden = !open;
  if (open && focusFirst) menu.querySelector('a')?.focus();
}

function closeLabDropdown(returnFocus = false) {
  const trigger = document.querySelector('#virtual-lab-trigger');
  const menu = document.querySelector('#virtual-lab-menu');
  if (!trigger || !menu || menu.hidden) return;
  setLabDropdownOpen(false);
  if (returnFocus) trigger.focus();
}

function closeMobileMenu(returnFocus = false) {
  const header = document.querySelector('#site-header');
  const nav = document.querySelector('.main-nav');
  const toggle = document.querySelector('.menu-toggle');
  if (!nav || !toggle || !nav.classList.contains('open')) return;
  nav.classList.remove('open');
  header?.classList.remove('menu-open');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-label', 'Open navigation');
  if (returnFocus) toggle.focus();
}

function focusComponentSearch() {
  const focusInput = () => {
    const input = document.querySelector('#component-search');
    if (input) {
      input.focus();
      input.select();
    }
  };
  const [path] = location.hash.slice(1).split('?');
  if ((path || '/') === '/components') {
    focusInput();
  } else {
    location.hash = '/components';
    requestAnimationFrame(() => requestAnimationFrame(focusInput));
  }
}

document.querySelector('#virtual-lab-trigger')?.addEventListener('click', (event) => {
  event.stopPropagation();
  const menu = document.querySelector('#virtual-lab-menu');
  setLabDropdownOpen(Boolean(menu?.hidden));
});

document.querySelector('#virtual-lab-trigger')?.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowDown') {
    event.preventDefault();
    setLabDropdownOpen(true, true);
  }
});

document.querySelector('#virtual-lab-menu')?.addEventListener('keydown', (event) => {
  const items = [...event.currentTarget.querySelectorAll('a')];
  const idx = items.indexOf(document.activeElement);
  if (event.key === 'ArrowDown') {
    event.preventDefault();
    items[(idx + 1) % items.length]?.focus();
  } else if (event.key === 'ArrowUp') {
    event.preventDefault();
    items[(idx - 1 + items.length) % items.length]?.focus();
  }
});

document.querySelector('#header-search-btn')?.addEventListener('click', () => {
  closeLabDropdown(false);
  closeMobileMenu(false);
  focusComponentSearch();
});

document.addEventListener('click', (event) => {
  if (!event.target.closest('[data-nav-dropdown]')) closeLabDropdown(false);
  if (!event.target.closest('[data-account-dropdown]')) closeAccountMenu(false);
  const accountTrigger = event.target.closest('#account-menu-trigger');
  if (accountTrigger) {
    event.stopPropagation();
    const menu = document.querySelector('#account-menu');
    if (menu) {
      const open = menu.hidden;
      menu.hidden = !open;
      accountTrigger.setAttribute('aria-expanded', String(open));
    }
    return;
  }
  if (event.target.closest('[data-header-signout]')) {
    closeAccountMenu(false);
    closeMobileMenu(false);
    signOut().then(() => {
      if (AUTH_ROUTES.has((location.hash.slice(1).split('?')[0]) || '/')) render();
    });
    return;
  }
  const viewModeBtn = event.target.closest('[data-view-mode]');
  if (viewModeBtn) {
    catalogViewMode = viewModeBtn.dataset.viewMode === 'list' ? 'list' : 'grid';
    renderLibrary();
    return;
  }
  const jumpBtn = event.target.closest('[data-ds-jump]');
  if (jumpBtn) {
    const target = document.getElementById(jumpBtn.dataset.dsJump);
    if (target) {
      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    }
    return;
  }
  const categoryButton = event.target.closest('.filter-option');
  if (categoryButton) { document.querySelectorAll('.filter-option').forEach((b) => { const selected = b === categoryButton; b.classList.toggle('selected', selected); b.setAttribute('aria-pressed', String(selected)); }); renderLibrary(); }
  if (event.target.closest('#clear-filter')) { document.querySelectorAll('.filter-option').forEach((b) => { const selected = b.dataset.category === 'All'; b.classList.toggle('selected', selected); b.setAttribute('aria-pressed', String(selected)); }); document.querySelector('#component-search').value = ''; renderLibrary(); }
  if (event.target.closest('#reset-search')) { document.querySelectorAll('.filter-option').forEach((b) => { const selected = b.dataset.category === 'All'; b.classList.toggle('selected', selected); b.setAttribute('aria-pressed', String(selected)); }); document.querySelector('#component-search').value = ''; renderLibrary(); }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    const menu = document.querySelector('#virtual-lab-menu');
    const accountMenu = document.querySelector('#account-menu');
    const nav = document.querySelector('.main-nav');
    if (accountMenu && !accountMenu.hidden) {
      closeAccountMenu(true);
    } else if (menu && !menu.hidden) {
      closeLabDropdown(true);
    } else if (nav?.classList.contains('open')) {
      closeMobileMenu(true);
    }
    return;
  }
  if (event.key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const target = event.target;
    const isTyping = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable);
    if (!isTyping) {
      event.preventDefault();
      focusComponentSearch();
    }
  }
});

document.addEventListener('input', (event) => { if (event.target.id === 'component-search') renderLibrary(); });
document.addEventListener('submit', (event) => {
  if (event.target.id === 'home-search') { event.preventDefault(); const query = new FormData(event.target).get('q').trim(); location.hash = `/components${query ? `?q=${encodeURIComponent(query)}` : ''}`; }
});
document.querySelector('.menu-toggle').addEventListener('click', (event) => {
  const header = document.querySelector('#site-header');
  const nav = document.querySelector('.main-nav');
  const open = nav.classList.toggle('open');
  header?.classList.toggle('menu-open', open);
  event.currentTarget.setAttribute('aria-expanded', String(open));
  event.currentTarget.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  if (!open) closeLabDropdown(false);
});
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.addEventListener('hashchange', render);
let prevAuthSnapshot = {
  configured: getAuthState().configured,
  userId: getAuthState().user?.id || '',
  isRecovery: Boolean(getAuthState().isRecovery),
  authError: getAuthState().authError || '',
};

subscribeAuth((authState) => {
  renderHeaderAuth(authState);
  syncProgressForUser(authState.user);
  const nextSnapshot = {
    configured: Boolean(authState.configured),
    userId: authState.user?.id || '',
    isRecovery: Boolean(authState.isRecovery),
    authError: authState.authError || '',
  };
  const changed = nextSnapshot.configured !== prevAuthSnapshot.configured
    || nextSnapshot.userId !== prevAuthSnapshot.userId
    || nextSnapshot.isRecovery !== prevAuthSnapshot.isRecovery
    || nextSnapshot.authError !== prevAuthSnapshot.authError;
  const sameUserRecoveryCleared = Boolean(
    nextSnapshot.userId
    && nextSnapshot.userId === prevAuthSnapshot.userId
    && nextSnapshot.configured === prevAuthSnapshot.configured
    && !nextSnapshot.isRecovery
    && !nextSnapshot.authError,
  );
  const userChanged = nextSnapshot.userId !== prevAuthSnapshot.userId;
  prevAuthSnapshot = nextSnapshot;

  const [path] = location.hash.slice(1).split('?');
  const route = path || '/';
  if (userChanged && (route === '/learn' || route.startsWith('/learn/'))) {
    disposeActiveLearning();
    mountLearningRoute(parseLearningRoute(route));
    return;
  }
  if (!AUTH_ROUTES.has(route) || !changed) return;
  if (route === '/reset-password' && sameUserRecoveryCleared) return;

  disposeActiveAuth();
  mountAuthRoute(route);
});
renderHeaderAuth(getAuthState());
render();
initAuth();

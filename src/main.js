import { categories, components, findComponent, searchComponents } from './components.js';

const app = document.querySelector('#app');
const searchIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4 4"/></svg>';
const arrow = '<span aria-hidden="true">↗</span>';
const escapeHtml = (text) => String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function componentCard(component) {
  return `<a class="component-card" href="#/component/${component.slug}">
    <div class="card-topline"><span class="card-category">${escapeHtml(component.category)}</span></div>
    <div class="visual-render component-card-image">${componentVisuals[component.visualType] || componentVisuals.generic}</div>
    <h3>${escapeHtml(component.name)}</h3><p>${escapeHtml(component.whatItDoes)}</p>
    <span class="card-link">View component ${arrow}</span>
  </a>`;
}

function categoryTile(category, index) {
  const glyphs = ['Ω', '╫', '∿', '▷', '◁', '▦', '◉', '⌘', '▧', '⌁', '⊙', '✳', '↘'];
  const count = components.filter((c) => c.category === category).length;
  return `<a class="category-tile" href="#/components?category=${encodeURIComponent(category)}"><span class="category-glyph">${glyphs[index]}</span><span>${category}</span><small>${String(count).padStart(2, '0')} ${count === 1 ? 'part' : 'parts'}</small></a>`;
}

function homePage() {
  const featured = ['resistor', 'ceramic-capacitor', 'bjt', 'op-amp'].map(findComponent);
  return `<section class="hero page-wrap">
    <div class="hero-copy"><div class="eyebrow"><i></i> THE ELECTRONICS FIELD GUIDE</div><h1>Understand the<br><span>parts that make</span><br>things work.</h1>
      <p class="hero-description">An educational electronics reference for learning component functions, working principles, pin connections, specifications, and practical applications.</p>
      <form class="hero-search" id="home-search">${searchIcon}<input name="q" aria-label="Search components" placeholder="Try “MOSFET” or “voltage regulator”…" autocomplete="off"><button aria-label="Search">Search <span>→</span></button></form>
      <div class="hero-footnote"><span>BUILT FOR LEARNING &amp; MAKING</span><span>01 / COMPONENTS</span></div>
    </div>
    <div class="hero-art" aria-label="A technical circuit schematic illustration" role="img"><div class="art-label">FIG 01 <span>— SIGNAL PATH</span></div><svg class="circuit-art" viewBox="0 0 520 480" fill="none" aria-hidden="true"><g class="trace"><path d="M32 118h106v76h76m0 0h64l36-36h108"/><path d="M32 348h128l42-42h92l35 35h125"/><path d="M270 194v112M376 158v-53h75M329 341v56h74"/><path d="M108 118V57h79m-27 291v53h-82"/><path d="M420 158v-30m0 184v-40"/></g><g class="nodes"><circle cx="32" cy="118" r="5"/><circle cx="32" cy="348" r="5"/><circle cx="451" cy="105" r="5"/><circle cx="451" cy="341" r="5"/><circle cx="187" cy="57" r="5"/></g><g class="parts"><path d="M200 180v28l12 10-24 16 24 16-24 16 24 16-12 12v12"/><path d="M350 142h20m12 0h20m-40-9v18m20-18v18"/><path d="M249 278v27m42-27v27m-42-14h42"/><circle cx="108" cy="118" r="20"/><path d="M108 98v40m-20-20h40M403 341h22m-11-11v22"/></g><g class="chips"><rect x="267" y="179" width="75" height="30" rx="3"/><path d="M277 179v-8m14 8v-8m14 8v-8m14 8v-8m-42 38v-8m14 8v-8m14 8v-8m14 8v-8"/></g><g class="labels"><text x="183" y="172">R1 · 10K</text><text x="350" y="130">C2 · 100N</text><text x="276" y="173">U1 · LM358</text><text x="55" y="161">VCC</text><text x="390" y="384">GND</text><text x="204" y="337">SIGNAL</text></g></svg><div class="art-coordinate">PINOUTS&nbsp; / &nbsp;PRINCIPLES&nbsp; / &nbsp;APPLICATIONS</div><div class="art-caption"><span>01</span><span>A CIRCUIT, DECODED.</span></div></div>
  </section>
  <section class="section page-wrap categories-section"><div class="section-heading"><div><div class="eyebrow">FIND YOUR STARTING POINT</div><h2>Explore by category</h2></div><a class="text-link" href="#/components">All components ${arrow}</a></div><div class="category-grid">${categories.map(categoryTile).join('')}</div></section>
  <section class="section featured-section"><div class="page-wrap"><div class="section-heading"><div><div class="eyebrow">A FEW ESSENTIALS</div><h2>Start with the fundamentals</h2></div><a class="text-link" href="#/components">Browse the library ${arrow}</a></div><div class="component-grid">${featured.map(componentCard).join('')}</div></div></section>
  <section class="closing-cta page-wrap"><div><div class="eyebrow">FROM FIRST CIRCUIT TO NEXT PROJECT</div><h2>Curiosity is a good place to start.</h2></div><a class="button-primary" href="#/components">Explore components <span>→</span></a></section>`;
}

function componentsPage() {
  const query = new URLSearchParams(location.hash.split('?')[1] || '').get('q') || '';
  const active = new URLSearchParams(location.hash.split('?')[1] || '').get('category') || 'All';
  return `<section class="subpage page-wrap"><div class="breadcrumb"><a href="#/">Home</a><span>/</span><span>Components</span></div><div class="page-title-row"><div><div class="eyebrow">THE COMPONENT LIBRARY</div><h1>Components</h1><p>Look up a part, get the essentials, and keep building.</p></div><span class="library-index">REFERENCE / 001</span></div>
    <div class="library-tools"><label class="library-search">${searchIcon}<input id="component-search" type="search" placeholder="Search by name or function…" value="${escapeHtml(query)}" aria-label="Search by name or function"><kbd>/</kbd></label><span class="result-count" id="result-count"></span></div>
    <div class="filter-layout"><aside class="filter-sidebar"><div class="filter-label">CATEGORIES</div><button class="filter-option ${active === 'All' ? 'selected' : ''}" data-category="All">All components <span>${components.length}</span></button>${categories.map((c) => `<button class="filter-option ${active === c ? 'selected' : ''}" data-category="${escapeHtml(c)}">${escapeHtml(c)} <span>${components.filter((x) => x.category === c).length}</span></button>`).join('')}</aside><div class="library-results"><div class="active-filter-row"><span>SHOWING</span><span id="active-filter-label">${escapeHtml(active.toUpperCase())}</span><button id="clear-filter" ${active === 'All' ? 'hidden' : ''}>Clear filter ×</button></div><div class="component-grid library-grid" id="component-grid"></div><div class="empty-state" id="empty-state" hidden><span>⌕</span><h3>No components found</h3><p>Try a different search term or category.</p><button class="text-link" id="reset-search">Clear search and filters ↗</button></div></div></div></section>`;
}

function detailListSection(number, title, entries, className = 'detail-list') {
  return `<section class="detail-section" aria-labelledby="detail-section-${number}"><div class="eyebrow">${number} — COMPONENT GUIDE</div><h2 id="detail-section-${number}">${title}</h2><ul class="${className}">${entries.map((entry) => `<li>${escapeHtml(entry)}</li>`).join('')}</ul></section>`;
}

function detailTextSection(number, title, text) {
  return `<section class="detail-section" aria-labelledby="detail-section-${number}"><div class="eyebrow">${number} — COMPONENT GUIDE</div><h2 id="detail-section-${number}">${title}</h2><p>${escapeHtml(text)}</p></section>`;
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
  generic: '<svg viewBox="0 0 240 110" role="img"><title>Component identification placeholder diagram</title><rect class="body" x="76" y="22" width="88" height="66" rx="4"/><path class="lead" d="M55 37h21m88 0h21M55 55h21m88 0h21M55 73h21m88 0h21"/><text x="101" y="61">PART</text></svg>',
};

function renderComponentVisual(component) {
  return `<div class="visual-card"><div class="visual-render">${componentVisuals[component.visualType] || componentVisuals.generic}</div><div class="visual-caption"><span>LOCAL TECHNICAL ILLUSTRATION</span><span>REFERENCE MARK · ${escapeHtml(component.symbol)}</span></div></div>`;
}

function renderConnectionDiagram(component) {
  const visual = component.pinVisual?.type === 'svg' && component.pinVisual.asset
    ? `<img class="pinout-image" src="${escapeHtml(component.pinVisual.asset)}" alt="${escapeHtml(component.pinVisual.alt || `${component.name} connection diagram`)}" onerror="this.hidden=true;this.parentElement.querySelector('.pinout-fallback').hidden=false">`
    : '';
  const fallback = `<div class="pinout-fallback" ${visual ? 'hidden' : ''}><span class="pinout-placeholder-mark" aria-hidden="true">⌁</span><strong>Component Technical Visual</strong><b>${escapeHtml(component.name)}</b><span>Pin configuration visual unavailable.</span></div>`;
  return `<figure class="connection-diagram"><figcaption>PIN / CONNECTION DIAGRAM <span>${visual ? 'COMPONENT-SPECIFIC VISUAL' : 'VISUAL PENDING'}</span></figcaption><div class="pinout-image-wrap">${visual}${fallback}</div></figure>`;
}

function renderPinoutWarning(component) {
  return component.pinoutWarning
    ? '<p class="pinout-warning">Pin configuration may vary by part number/package. Check the datasheet before wiring.</p>'
    : '';
}

function specificationCards(specifications) {
  return `<div class="specification-grid">${specifications.map(({ label, value, unit }) => `<article class="specification-card"><span class="spec-label">${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong>${unit ? `<span class="spec-unit">${escapeHtml(unit)}</span>` : ''}</article>`).join('')}</div>`;
}

function detailPage(slug) {
  const c = findComponent(slug);
  if (!c) return `<section class="subpage page-wrap not-found"><div class="eyebrow">NOT IN THE FIELD GUIDE</div><h1>Component not found</h1><p>That component isn’t in this reference yet.</p><a class="button-primary" href="#/components">Browse components →</a></section>`;
  const related = c.related.map((name) => ({ name, component: components.find((x) => x.name.toLowerCase() === name.toLowerCase()) }));
  const relatedMarkup = c.related[0] === 'Information to be added'
    ? `<p class="related-empty">Information to be added</p>`
    : related.map(({ name, component }) => component
      ? `<a class="related-chip" href="#/component/${component.slug}">${escapeHtml(name)} ${arrow}</a>`
      : `<span class="related-chip" title="This component does not have a detail page yet">${escapeHtml(name)}</span>`).join('');
  return `<section class="subpage page-wrap detail-page"><div class="breadcrumb"><a href="#/">Home</a><span>/</span><a href="#/components">Components</a><span>/</span><span>${escapeHtml(c.name)}</span></div>
    <header class="detail-hero"><div class="detail-symbol" aria-label="Field guide symbol ${escapeHtml(c.symbol)}">${escapeHtml(c.symbol)}<span>${escapeHtml(c.category.toUpperCase())}</span></div><div><div class="eyebrow">COMPONENT REFERENCE / ${escapeHtml(c.category.toUpperCase())}</div><h1>${escapeHtml(c.name)}</h1><p>${escapeHtml(c.whatItDoes)}</p></div></header>
    <div class="detail-layout"><div class="detail-content">
      ${detailTextSection('01', 'Overview', c.overview)}
      ${detailTextSection('02', 'What it does', c.whatItDoes)}
      ${detailTextSection('03', 'How it works', c.workingPrinciple)}
      <section class="detail-section" aria-labelledby="detail-section-04"><div class="eyebrow">04 — COMPONENT GUIDE</div><h2 id="detail-section-04">Symbol / visual identification</h2><div class="identification-layout">${renderComponentVisual(c)}<div class="identification-copy"><span class="visual-ref">FIELD GUIDE MARK · ${escapeHtml(c.symbol)}</span><p>${escapeHtml(c.visualIdentification)}</p></div></div></section>
      <section class="detail-section" aria-labelledby="detail-section-05"><div class="eyebrow">05 — COMPONENT GUIDE</div><h2 id="detail-section-05">Pin configuration or connections</h2>${renderConnectionDiagram(c)}<ul class="detail-list">${c.connections.map((entry) => `<li>${escapeHtml(entry)}</li>`).join('')}</ul>${renderPinoutWarning(c)}</section>
      <section class="detail-section" aria-labelledby="detail-section-06"><div class="eyebrow">06 — COMPONENT GUIDE</div><h2 id="detail-section-06">Important specifications</h2>${specificationCards(c.specifications)}</section>
      ${detailListSection('07', 'Applications', c.applications)}
      ${detailListSection('08', 'Advantages', c.advantages)}
      ${detailListSection('09', 'Limitations', c.limitations)}
      ${detailListSection('10', 'Common mistakes', c.commonMistakes)}
      ${detailListSection('11', 'Troubleshooting', c.troubleshooting)}
      <section class="detail-section related-section" aria-labelledby="detail-section-12"><div class="eyebrow">12 — COMPONENT GUIDE</div><h2 id="detail-section-12">Related components</h2><div class="related-components">${relatedMarkup}</div></section>
    </div><aside class="detail-aside"><div class="aside-card quick-reference"><span class="eyebrow">QUICK REFERENCE</span><strong class="quick-name">${escapeHtml(c.name)}</strong><dl class="quick-facts"><div><dt>Component type</dt><dd>${escapeHtml(c.componentType)}</dd></div><div><dt>Terminals / pins</dt><dd>${escapeHtml(c.terminalCount)}</dd></div><div><dt>Unit</dt><dd>${escapeHtml(c.referenceUnit)}</dd></div><div><dt>Category</dt><dd>${escapeHtml(c.category)}</dd></div></dl></div></aside></div></section>`;
}

function aboutPage() { return `<section class="subpage page-wrap simple-page"><div class="breadcrumb"><a href="#/">Home</a><span>/</span><span>About</span></div><div class="eyebrow">ABOUT ELECTROVERSE</div><h1>Electronics, made easier to understand.</h1><p class="simple-intro">Electroverse is a practical reference for people who work with electronics. It brings component explanations, pin information, key specifications, and real-world use cases together in one place.</p><div class="about-note"><span class="eyebrow">OUR APPROACH</span><p>Clear explanations. Useful details. No assumed expertise. Each component guide is designed to help you make a more informed choice at the bench, in the lab, or in the classroom.</p></div><a class="button-primary" href="#/components">Explore the library →</a></section>`; }
function contactPage() { return `<section class="subpage page-wrap simple-page"><div class="breadcrumb"><a href="#/">Home</a><span>/</span><span>Contact</span></div><div class="eyebrow">GET IN TOUCH</div><h1>Help make the reference better.</h1><p class="simple-intro">Found an error, have a component suggestion, or want to share feedback? We’d like to hear from you.</p><a class="contact-card" href="mailto:hello@electroverse.dev"><span class="eyebrow">EMAIL</span><strong>hello@electroverse.dev</strong><span>Send a message ↗</span></a><p class="contact-note">This opens your email app. No contact form submissions are stored on this site.</p></section>`; }

function renderLibrary() {
  const input = document.querySelector('#component-search');
  if (!input) return;
  const category = document.querySelector('.filter-option.selected')?.dataset.category || 'All';
  const q = input.value.trim().toLowerCase();
  const results = searchComponents(q, categories.includes(category) || category === 'All' ? category : 'All');
  document.querySelector('#component-grid').innerHTML = results.map(componentCard).join('');
  document.querySelector('#result-count').textContent = `${String(results.length).padStart(2, '0')} ${results.length === 1 ? 'COMPONENT' : 'COMPONENTS'}`;
  document.querySelector('#active-filter-label').textContent = category.toUpperCase();
  document.querySelector('#empty-state').hidden = results.length > 0;
  document.querySelector('#component-grid').hidden = results.length === 0;
  document.querySelector('#clear-filter').hidden = category === 'All' && !q;
}

function render() {
  const [path] = location.hash.slice(1).split('?');
  const route = path || '/';
  window.scrollTo(0, 0);
  if (route === '/' || route === '') app.innerHTML = homePage();
  else if (route === '/components') app.innerHTML = componentsPage();
  else if (route.startsWith('/component/')) app.innerHTML = detailPage(route.slice('/component/'.length));
  else if (route === '/about') app.innerHTML = aboutPage();
  else if (route === '/contact') app.innerHTML = contactPage();
  else app.innerHTML = `<section class="subpage page-wrap not-found"><div class="eyebrow">PAGE NOT FOUND</div><h1>Let’s get you back to the bench.</h1><a class="button-primary" href="#/">Back to home →</a></section>`;
  document.querySelectorAll('.main-nav a').forEach((link) => link.classList.toggle('active', link.dataset.route === (route.startsWith('/component') ? 'components' : route === '/' ? 'home' : route.slice(1))));
  document.querySelector('.main-nav').classList.remove('open');
  document.querySelector('.menu-toggle').setAttribute('aria-expanded', 'false');
  if (route === '/components') {
    const params = new URLSearchParams(location.hash.split('?')[1] || '');
    const category = params.get('category') || 'All';
    document.querySelectorAll('.filter-option').forEach((button) => { const selected = button.dataset.category === category; button.classList.toggle('selected', selected); button.setAttribute('aria-pressed', String(selected)); });
    document.querySelector('#component-search').value = params.get('q') || '';
    renderLibrary();
  }
}

document.addEventListener('click', (event) => {
  const categoryButton = event.target.closest('.filter-option');
  if (categoryButton) { document.querySelectorAll('.filter-option').forEach((b) => { const selected = b === categoryButton; b.classList.toggle('selected', selected); b.setAttribute('aria-pressed', String(selected)); }); renderLibrary(); }
  if (event.target.closest('#clear-filter')) { document.querySelectorAll('.filter-option').forEach((b) => { const selected = b.dataset.category === 'All'; b.classList.toggle('selected', selected); b.setAttribute('aria-pressed', String(selected)); }); document.querySelector('#component-search').value = ''; renderLibrary(); }
  if (event.target.closest('#reset-search')) { document.querySelectorAll('.filter-option').forEach((b) => { const selected = b.dataset.category === 'All'; b.classList.toggle('selected', selected); b.setAttribute('aria-pressed', String(selected)); }); document.querySelector('#component-search').value = ''; renderLibrary(); }
});
document.addEventListener('input', (event) => { if (event.target.id === 'component-search') renderLibrary(); });
document.addEventListener('submit', (event) => {
  if (event.target.id === 'home-search') { event.preventDefault(); const query = new FormData(event.target).get('q').trim(); location.hash = `/components${query ? `?q=${encodeURIComponent(query)}` : ''}`; }
});
document.querySelector('.menu-toggle').addEventListener('click', (event) => { const nav = document.querySelector('.main-nav'); const open = nav.classList.toggle('open'); event.currentTarget.setAttribute('aria-expanded', String(open)); });
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.addEventListener('hashchange', render);
render();

import { isLocalImageAsset, validateConnection, validateProject } from './project-schema.js';
import { PhysicalWiringGuide } from './physical-wiring.js';

const escapeHtml = (text) => String(text).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);

const componentDrawings = {
  'arduino-board': '<rect x="24" y="14" width="110" height="72" rx="8"/><rect x="59" y="30" width="40" height="31" rx="3"/><path d="M31 23h15v10H31zm0 46h18v10H31zm92-45h7v14h-7zm0 39h7v14h-7zM50 20v-5m12 5v-5m12 5v-5m12 5v-5m12 5v-5m12 5v-5M50 86v5m12-5v5m12-5v5m12-5v5m12-5v5m12-5v5"/><circle cx="112" cy="31" r="3"/>',
  led: '<path d="M51 53h17m30 0h20M68 41h30v24H68zM76 65v28m14-28v28M104 38l13-12m-7 0h7v7M104 48l13-12m-7 0h7v7"/>',
  resistor: '<path d="M20 53h24m72 0h24M44 53l8-13 12 26 12-26 12 26 12-26 8 13"/><path d="M61 42v22m18-22v22m18-22v22"/>',
  breadboard: '<rect x="20" y="24" width="142" height="56" rx="6"/><path d="M32 36h118M32 68h118M45 44v16m14-16v16m14-16v16m14-16v16m14-16v16m14-16v16m14-16v16m14-16v16"/><circle cx="33" cy="36" r="2"/><circle cx="150" cy="68" r="2"/>',
  'jumper-wire': '<path d="M24 69c18-48 37-48 59-16s41 32 59-16"/><rect x="18" y="63" width="12" height="13" rx="2"/><rect x="136" y="31" width="12" height="13" rx="2"/>',
  'usb-cable': '<path d="M28 51h26c15 0 19-25 38-25h18m-8-8h18v16h-18zM26 44v14m8-14v14"/><rect x="18" y="41" width="20" height="20" rx="3"/>',
  'push-button': '<path d="M34 70h94m-75 0V53h57v17M67 53V38m22 15V38M59 35h38"/><rect x="57" y="19" width="42" height="17" rx="3"/><path d="M47 76v10m72-10v10"/>',
};
export const componentVisualTypes = Object.keys(componentDrawings);

export function ComponentVisual({ component }) {
  const drawing = componentDrawings[component.visualType];
  const placeholder = `<div class="component-visual-placeholder"><span class="visual-placeholder-mark">${escapeHtml(component.visualType || 'part')}</span><strong>${escapeHtml(component.name)}</strong><small>LOCAL TECHNICAL VISUAL</small></div>`;
  if (isLocalImageAsset(component.image)) {
    return `<div class="component-visual"><img src="${escapeHtml(component.image)}" alt="${escapeHtml(component.name)}" onerror="this.remove();this.nextElementSibling.hidden=false"><div class="component-visual-fallback" hidden>${placeholder}</div></div>`;
  }
  return `<div class="component-visual">${drawing ? `<svg viewBox="0 0 180 100" role="img" aria-label="Technical illustration of ${escapeHtml(component.name)}" class="component-visual-svg"><g>${drawing}</g></svg>` : placeholder}</div>`;
}

export function CircuitLabel({ x, y, text, className = '' }) {
  return `<text class="circuit-text ${className}" x="${x}" y="${y}" text-anchor="middle">${escapeHtml(text)}</text>`;
}

export function CircuitPin({ x, y, label }) {
  return `<circle class="circuit-pin-dot" cx="${x}" cy="${y}" r="4"/>${label ? CircuitLabel({ x, y: y - 8, text: label, className: 'circuit-pin-label' }) : ''}`;
}

export function CircuitWire({ connection, source, destination, sourceX, destinationX, laneY, index }) {
  const wireClass = `wire-${String(connection.wireType).toLowerCase().replace(/[^a-z0-9_-]/g, '')}`;
  const path = `M ${sourceX} 128 V ${laneY} H ${destinationX} V 128`;
  const sourcePin = source.pins.find((pin) => pin.id === connection.sourcePin)?.label || connection.sourcePin;
  const destinationPin = destination.pins.find((pin) => pin.id === connection.destinationPin)?.label || connection.destinationPin;
  const title = `${source.name} ${sourcePin} to ${destination.name} ${destinationPin}`;
  const rowLabel = `${sourcePin} → ${destinationPin} · ${connection.wireType}${connection.label ? ` · ${connection.label}` : ''}`;
  return `<g class="circuit-wire ${wireClass}" data-connection-index="${index}"><title>${escapeHtml(title)}</title><path d="${path}"/>${CircuitPin({ x: sourceX, y: 128 })}${CircuitPin({ x: destinationX, y: 128 })}${CircuitLabel({ x: (sourceX + destinationX) / 2, y: laneY - 6, text: rowLabel, className: 'circuit-wire-label' })}</g>`;
}

export function CircuitComponentVisual({ component, x, width = 148 }) {
  const drawing = componentDrawings[component.visualType];
  const image = isLocalImageAsset(component.image)
    ? `<image x="${x + 25}" y="35" width="98" height="52" preserveAspectRatio="xMidYMid meet" href="${escapeHtml(component.image)}"/>`
    : drawing ? `<svg x="${x + 25}" y="33" width="98" height="54" viewBox="0 0 180 100" aria-hidden="true"><g class="component-symbol">${drawing}</g></svg>` : '';
  const unavailable = drawing || component.image ? '' : `<text class="circuit-unknown" x="${x + width / 2}" y="69" text-anchor="middle">SYMBOL VARIES BY MODEL</text>`;
  const title = `${component.name}${component.quantity > 1 ? ` × ${component.quantity}` : ''}`;
  return `<g class="circuit-component"><rect class="circuit-component-card" x="${x}" y="18" width="${width}" height="110" rx="3"/><text class="circuit-component-name" x="${x + width / 2}" y="35" text-anchor="middle">${escapeHtml(title)}</text>${image}${unavailable}</g>`;
}

export function CircuitBoardVisual({ component, x, width }) {
  return `<g class="circuit-board-visual">${CircuitComponentVisual({ component, x, width })}</g>`;
}

export function CircuitDiagram({ project }) {
  if (project?.physicalLayout) return PhysicalWiringGuide({ project, view: 'circuit' });
  const validationErrors = validateProject(project);
  const projectComponents = Array.isArray(project.components) ? project.components.filter((component) => component && typeof component === 'object' && component.id) : [];
  const projectConnections = Array.isArray(project.connections) ? project.connections : [];
  const validConnections = projectConnections.map((connection, index) => ({ connection, index }))
    .filter(({ connection, index }) => validateConnection(project, connection, index).length === 0);
  const components = projectComponents;
  const positions = new Map(components.map((component, index) => [component.id, { x: 24 + index * 172, center: 98 + index * 172 }]));
  const width = Math.max(360, 48 + components.length * 172);
  const height = Math.max(230, 165 + validConnections.length * 38);
  const componentMarkup = components.map((component) => {
    const position = positions.get(component.id);
    const renderer = component.visualType === 'arduino-board' ? CircuitBoardVisual : CircuitComponentVisual;
    return renderer({ component, x: position.x, width: 148 });
  }).join('');
  const wires = validConnections.map(({ connection, index }) => {
    const source = components.find((component) => component.id === connection.sourceComponent);
    const destination = components.find((component) => component.id === connection.destinationComponent);
    return CircuitWire({ connection, source, destination, sourceX: positions.get(source.id).center, destinationX: positions.get(destination.id).center, laneY: 174 + index * 38, index });
  }).join('');
  const warningMarkup = validationErrors.length
    ? `<div class="circuit-validation-warning" role="alert"><strong>Connection data needs attention</strong><ul>${validationErrors.map((error) => `<li>${escapeHtml(error)}</li>`).join('')}</ul><p>Valid components and connections are still shown below.</p></div>`
    : '';
  const visual = project.circuitVisual === 'connection-map'
    ? `<svg class="circuit-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Data-driven connection diagram for ${escapeHtml(project.name)}"><rect class="circuit-canvas" x="1" y="1" width="${width - 2}" height="${height - 2}" rx="3"/>${componentMarkup}${wires}</svg>`
    : `<div class="visualization-fallback"><strong>${escapeHtml(project.name)} circuit view</strong><p>No supported local circuit renderer is selected for this project.</p></div>`;
  return `<div class="visualization-frame circuit-frame">${warningMarkup}${visual}<p class="visualization-caption">Diagram nodes and wires are rendered from the selected project's component IDs, pin IDs, and connection records.</p></div>`;
}

export function ThreeDConnectionView({ project }) {
  if (project?.physicalLayout) return PhysicalWiringGuide({ project, view: '3d' });
  const components = Array.isArray(project.components) ? project.components.filter((component) => component && typeof component === 'object') : [];
  const connections = Array.isArray(project.connections) ? project.connections : [];
  const componentList = components.map((component) => `${component.name}${component.quantity > 1 ? ` × ${component.quantity}` : ''}`).join(' · ');
  const connectionCount = connections.length;
  const boardName = components.find((component) => component.visualType === 'arduino-board')?.name || 'Development board';
  return `<div class="visualization-frame three-d-frame"><div class="three-d-project-summary"><span class="eyebrow">STATIC EDUCATIONAL VIEW</span><p>${escapeHtml(componentList)}</p><small>${connectionCount} structured connection records supplied to this view</small></div><svg class="three-d-svg" viewBox="0 0 820 330" role="img" aria-label="Static isometric educational breadboard illustration for ${escapeHtml(project.name)}; not a simulator">
    <path class="shadow-shape" d="m108 226 218-106 181 88-218 106z"/><path class="board-3d" d="m115 208 214-105 173 83-214 106z"/><path class="board-edge" d="m115 208 173 84v15l-173-84zM288 292l214-106v15L288 307z"/><path class="board-detail" d="m180 196 128-63 92 44-128 63z"/><text class="board-label" x="294" y="187" transform="rotate(-26 294 187)">${escapeHtml(boardName)}</text><rect class="pin-strip" x="347" y="148" width="82" height="23" transform="rotate(26 347 148)"/><circle class="mount-hole" cx="141" cy="212" r="7"/><circle class="mount-hole" cx="469" cy="208" r="7"/>
    <path class="shadow-shape" d="m399 240 173-85 156 75-174 87z"/><path class="breadboard-3d" d="m404 218 174-85 151 72-174 86z"/><path class="breadboard-side" d="m404 218 151 73v14l-151-73zM555 291l174-86v14l-174 86z"/><path class="hole-field" d="m434 214 127-62 111 53-127 63z"/><path class="rail-line" d="m430 204 127-62m-102 80 127-62"/>
    <path class="wire3d wire-red" d="M376 150c-38-53 22-89 88-62s66 31 74 65"/><path class="wire3d wire-black" d="M402 166c-47 44 46 88 108 41s78-9 91 5"/><path class="wire3d wire-green" d="M449 161c23-76 76-91 122-44"/><path class="resistor-3d" d="m555 217 6-14 9 18 9-18 10 18 9-18 6 14"/><path class="resistor-lead" d="m555 217-24 12m67-12 24-12"/><path class="led-lead" d="m628 216v-36m14 43v-36"/><path class="led-body" d="m619 179 26 7-14 20z"/><path class="led-rays" d="m648 175 9-9m-5 0h5v5m-1 16 9-9m-5 0h5v5"/><text class="diagram-footnote" x="410" y="320" text-anchor="middle">LOCAL STATIC ILLUSTRATION · NOT AN INTERACTIVE SIMULATOR</text>
  </svg><p class="visualization-caption">This static illustration receives the selected project's components and connections as renderer input. It is not an interactive simulator.</p></div>`;
}

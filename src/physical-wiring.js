import { validateConnection, validateProject } from './project-schema.js';

const esc = (value) => String(value).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);

function holePoint(layout, hole) {
  if (!hole || !Number.isFinite(hole.column) || !layout.breadboard.rows[hole.row]) return null;
  return { x: layout.breadboard.firstHoleX + (hole.column - 1) * layout.breadboard.columnPitch, y: layout.breadboard.rows[hole.row] };
}

function buildPinPoints(project, layout) {
  const points = new Map();
  const board = project.components.find((component) => component.id === layout.board.componentId);
  for (const [pinId, point] of Object.entries(layout.board.pins || {})) points.set(`${board?.id}:${pinId}`, point);
  for (const placement of Object.values(layout.placements || {})) {
    for (const [pinId, hole] of Object.entries(placement.pins || {})) {
      const point = holePoint(layout, hole);
      if (point) points.set(`${placement.componentId}:${pinId}`, point);
    }
  }
  return points;
}

export function PinMarker({ x, y, number, label, className = '' }) {
  return `<g class="physical-step-marker ${className}" transform="translate(${x} ${y})"><circle r="13"/><text class="marker-number" y="4">${esc(number)}</text><text class="marker-label" x="19" y="4">${esc(label)}</text></g>`;
}

export function ConnectionStepMarker({ x, y, number, label }) {
  return PinMarker({ x, y, number, label, className: 'connection-step-marker' });
}

export function ArduinoBoardVisual({ component, layout }) {
  const b = layout.board;
  const digital = Object.entries(b.pins || {}).filter(([id]) => id.startsWith('d'));
  const power = Object.entries(b.pins || {}).filter(([id]) => id === 'gnd' || id === '5v');
  const pads = [...digital, ...power].map(([id, point]) => {
    const pin = component.pins?.find((entry) => entry.id === id);
    return `<g class="board-pin" data-pin="${esc(id)}"><circle cx="${point.x}" cy="${point.y}" r="7"/><text x="${point.x - 15}" y="${point.y + 4}" text-anchor="end">${esc(pin?.label || id.toUpperCase())}</text></g>`;
  }).join('');
  return `<g class="uno-visual"><path class="uno-shadow" d="M${b.x + 12} ${b.y + 16}h${b.width}v${b.height}h-${b.width}z"/><path class="uno-board" d="M${b.x + 14} ${b.y}h${b.width - 28}l14 20v${b.height - 38}h-${b.width}v-${b.height - 18}l14-20z"/><rect class="uno-usb" x="${b.x - 10}" y="${b.y + 65}" width="46" height="54" rx="5"/><rect class="uno-barrel" x="${b.x - 8}" y="${b.y + 160}" width="42" height="50" rx="16"/><rect class="uno-mcu" x="${b.x + 110}" y="${b.y + 125}" width="94" height="83" rx="5"/><path class="uno-chip-notch" d="M${b.x + 145} ${b.y + 125}a12 8 0 0 0 24 0"/><text class="uno-name" x="${b.x + b.width / 2}" y="${b.y + 38}" text-anchor="middle">${esc(component.name)}</text><text class="uno-detail" x="${b.x + b.width / 2}" y="${b.y + 58}" text-anchor="middle">DIGITAL I/O HEADER</text>${pads}<text class="uno-detail" x="${b.x + b.width / 2}" y="${b.y + b.height - 16}" text-anchor="middle">USB · ATmega328P</text></g>`;
}

export function BreadboardVisual({ component, layout }) {
  const b = layout.breadboard;
  const top = b.rows.A - 50;
  const bottom = b.rows.J + 48;
  const width = b.lastHoleX - b.x + 30;
  const rows = Object.entries(b.rows).map(([row, y]) => `<text class="breadboard-row" x="${b.x + 17}" y="${y + 3}">${row}</text>`).join('');
  const holes = [];
  for (let column = 1; column <= b.columns; column += 1) {
    const x = b.firstHoleX + (column - 1) * b.columnPitch;
    for (const y of Object.values(b.rows)) holes.push(`<circle class="breadboard-hole" cx="${x}" cy="${y}" r="2.8"/>`);
    if (column === 1 || column % 5 === 0) holes.push(`<text class="breadboard-number" x="${x}" y="${top + 40}" text-anchor="middle">${String(column).padStart(2, '0')}</text><text class="breadboard-number" x="${x}" y="${bottom - 8}" text-anchor="middle">${String(column).padStart(2, '0')}</text>`);
    for (const railY of [top + 17, top + 31, bottom - 36, bottom - 22]) holes.push(`<circle class="rail-hole" cx="${x}" cy="${railY}" r="2.2"/>`);
  }
  const powerMarks = `<text class="rail-plus" x="${b.x + 15}" y="${top + 20}">+</text><text class="rail-minus" x="${b.x + 15}" y="${top + 34}">−</text><text class="rail-plus" x="${b.x + 15}" y="${bottom - 33}">+</text><text class="rail-minus" x="${b.x + 15}" y="${bottom - 19}">−</text>`;
  return `<g class="breadboard-visual"><rect class="breadboard-shadow" x="${b.x + 9}" y="${top + 12}" width="${width}" height="${bottom - top + 8}" rx="12"/><rect class="breadboard-base" x="${b.x}" y="${top}" width="${width}" height="${bottom - top}" rx="12"/><text class="breadboard-name" x="${b.x + 36}" y="${top + 15}">${esc(component.name)}</text><path class="breadboard-rail rail-positive" d="M${b.firstHoleX} ${top + 17}H${b.lastHoleX}M${b.firstHoleX} ${bottom - 36}H${b.lastHoleX}"/><path class="breadboard-rail rail-negative" d="M${b.firstHoleX} ${top + 31}H${b.lastHoleX}M${b.firstHoleX} ${bottom - 22}H${b.lastHoleX}"/><rect class="breadboard-trench" x="${b.x + 36}" y="${b.rows.E + 13}" width="${width - 48}" height="${b.rows.F - b.rows.E - 13}"/>${rows}${holes.join('')}${powerMarks}<text class="breadboard-note" x="${b.x + 36}" y="${b.rows.E + 28}">CENTER CHANNEL</text></g>`;
}

export function JumperWireVisual({ connection, source, destination, sourcePoint, destinationPoint, index, waypoints = [] }) {
  const points = [sourcePoint, ...waypoints, destinationPoint].filter(Boolean);
  const path = points.map((point, pointIndex) => `${pointIndex ? 'L' : 'M'}${point.x} ${point.y}`).join(' ');
  const kind = String(connection.wireType || 'signal').toLowerCase().replace(/[^a-z0-9_-]/g, '');
  const sourceLabel = source?.pins?.find((pin) => pin.id === connection.sourcePin)?.label || connection.sourcePin;
  const destinationLabel = destination?.pins?.find((pin) => pin.id === connection.destinationPin)?.label || connection.destinationPin;
  return `<g class="physical-wire wire-${kind}" data-connection-index="${index}"><title>${esc(connection.label || `${source?.name} ${sourceLabel} to ${destination?.name} ${destinationLabel}`)}</title><path class="wire-underlay" d="${path}"/><path class="wire-path" d="${path}"/><circle class="wire-end" cx="${sourcePoint.x}" cy="${sourcePoint.y}" r="5"/><circle class="wire-end" cx="${destinationPoint.x}" cy="${destinationPoint.y}" r="5"/><text class="physical-wire-label" x="${points[Math.floor(points.length / 2)].x}" y="${points[Math.floor(points.length / 2)].y - 8}" text-anchor="middle">${esc(connection.label || `${sourceLabel} → ${destinationLabel}`)}</text></g>`;
}

export function ResistorVisual({ component, placement, layout }) {
  const first = holePoint(layout, placement.pins['lead-a']);
  const second = holePoint(layout, placement.pins['lead-b']);
  const centerX = (first.x + second.x) / 2;
  const bodyY = first.y - 43;
  return `<g class="placed-resistor"><title>${esc(component.name)} physical axial body</title><path class="component-lead" d="M${first.x} ${first.y}v-34m${second.x - first.x} 34v-34"/><rect class="resistor-body" x="${centerX - 25}" y="${bodyY}" width="50" height="24" rx="8"/><path class="resistor-band" d="M${centerX - 9} ${bodyY + 1}v22m10-22v22m10-22v22"/><text class="part-label" x="${centerX}" y="${bodyY - 8}" text-anchor="middle">${esc(placement.label || component.name)}</text></g>`;
}

export function LEDVisual({ component, placement, layout }) {
  const anode = holePoint(layout, placement.pins.anode);
  const cathode = holePoint(layout, placement.pins.cathode);
  const centerX = (anode.x + cathode.x) / 2;
  const bodyY = Math.min(anode.y, cathode.y) - 48;
  return `<g class="placed-led"><title>${esc(component.name)} physical Anode (+) and Cathode (−) leads</title><path class="led-lead led-anode" d="M${anode.x} ${anode.y}V${bodyY + 32}"/><path class="led-lead led-cathode" d="M${cathode.x} ${cathode.y}V${bodyY + 32}"/><path class="led-lens" d="M${centerX - 17} ${bodyY + 24}a17 17 0 0 1 34 0v8h-34z"/><path class="led-flat" d="M${centerX - 17} ${bodyY + 27}v5h34v-5"/><text class="part-label" x="${centerX}" y="${bodyY - 7}" text-anchor="middle">${esc(component.name)}</text></g>`;
}

export function PlacedComponentVisual({ component, placement, layout }) {
  const terminals = Object.entries(placement.pins || {}).map(([pinId, hole]) => ({
    pinId,
    pin: component.pins?.find((entry) => entry.id === pinId),
    point: holePoint(layout, hole),
  })).filter((terminal) => terminal.point);
  if (!terminals.length) return '';
  const minX = Math.min(...terminals.map(({ point }) => point.x));
  const maxX = Math.max(...terminals.map(({ point }) => point.x));
  const minY = Math.min(...terminals.map(({ point }) => point.y));
  const centerX = (minX + maxX) / 2;
  const bodyWidth = Math.max(48, maxX - minX + 32);
  const bodyY = minY - 62;
  const bodyHeight = 34;
  const leads = terminals.map(({ point }) => `<path class="component-lead" d="M${point.x} ${point.y}V${bodyY + bodyHeight}"/><circle class="generic-lead-end" cx="${point.x}" cy="${point.y}" r="4"/>`).join('');
  const name = placement.label || component.name;
  const packageVisual = component.visualType === 'push-button'
    ? `<rect class="generic-component-body button-body" x="${centerX - bodyWidth / 2}" y="${bodyY}" width="${bodyWidth}" height="${bodyHeight}" rx="3"/><rect class="button-cap" x="${centerX - 13}" y="${bodyY - 14}" width="26" height="14" rx="3"/>`
    : component.visualType === 'sensor' || component.visualType === 'module' || component.visualType === 'wireless-module'
      ? `<rect class="generic-component-body module-body" x="${centerX - bodyWidth / 2}" y="${bodyY}" width="${bodyWidth}" height="${bodyHeight}" rx="5"/><rect class="module-chip" x="${centerX - 12}" y="${bodyY + 9}" width="24" height="16" rx="2"/>`
      : `<rect class="generic-component-body" x="${centerX - bodyWidth / 2}" y="${bodyY}" width="${bodyWidth}" height="${bodyHeight}" rx="5"/>`;
  const labels = terminals.map(({ point, pin }, index) => `<text class="generic-pin-label" x="${point.x + (index % 2 ? 7 : -7)}" y="${point.y + 17}" text-anchor="${index % 2 ? 'start' : 'end'}">${esc(pin?.label || 'Pin')}</text>`).join('');
  return `<g class="placed-generic-component"><title>${esc(component.name)} placed at the pin holes defined by project data</title>${leads}${packageVisual}<text class="part-label" x="${centerX}" y="${bodyY - 8}" text-anchor="middle">${esc(name)}</text>${labels}</g>`;
}

function renderScene(project, view) {
  const layout = project.physicalLayout;
  const errors = validateProject(project);
  const components = new Map(project.components.map((component) => [component.id, component]));
  const pinPoints = buildPinPoints(project, layout);
  const breadboardComponent = components.get(layout.breadboard.componentId);
  const breadboard = BreadboardVisual({ component: breadboardComponent, layout });
  const arduino = ArduinoBoardVisual({ component: components.get(layout.board.componentId), layout });
  const placements = Object.values(layout.placements || {});
  const parts = placements.map((placement) => {
    const component = components.get(placement.componentId);
    if (!component) return '';
    if (component.visualType === 'resistor') return ResistorVisual({ component, placement, layout });
    if (component.visualType === 'led') return LEDVisual({ component, placement, layout });
    return PlacedComponentVisual({ component, placement, layout });
  }).join('');
  const validConnections = project.connections.map((connection, index) => ({ connection, index }))
    .filter(({ connection, index }) => validateConnection(project, connection, index).length === 0);
  const wires = validConnections.map(({ connection, index }) => {
    const source = components.get(connection.sourceComponent);
    const destination = components.get(connection.destinationComponent);
    const sourcePoint = holePoint(layout, connection.wireRoute?.sourceHole) || pinPoints.get(`${source.id}:${connection.sourcePin}`);
    const destinationPoint = holePoint(layout, connection.wireRoute?.destinationHole) || pinPoints.get(`${destination.id}:${connection.destinationPin}`);
    if (!sourcePoint || !destinationPoint) return '';
    return JumperWireVisual({ connection, source, destination, sourcePoint, destinationPoint, index, waypoints: connection.wireRoute?.waypoints || [] });
  }).join('');
  const markers = (layout.markers || []).map((marker) => {
    const point = pinPoints.get(`${marker.componentId}:${marker.pinId}`) || holePoint(layout, marker.hole);
    return point ? ConnectionStepMarker({ x: point.x + (marker.offsetX ?? 17), y: point.y + (marker.offsetY ?? -18), number: marker.number, label: marker.label }) : '';
  }).join('');
  const notices = errors.length ? `<div class="circuit-validation-warning" role="alert"><strong>Connection data needs attention</strong><ul>${errors.map((error) => `<li>${esc(error)}</li>`).join('')}</ul></div>` : '';
  const viewClass = view === '3d' ? 'three-d-svg physical-assembly-svg' : 'circuit-svg physical-assembly-svg';
  const depth = view === '3d' ? `<path class="physical-board-depth" d="M${layout.board.x + 14} ${layout.board.y + layout.board.height - 18}l16 12h${layout.board.width - 28}l-16-12z"/><path class="physical-breadboard-depth" d="M${layout.breadboard.x} ${layout.breadboard.rows.J + 48}l13 12h${layout.breadboard.lastHoleX - layout.breadboard.x + 17}l-13-12z"/>` : '';
  const title = view === '3d' ? '3D Wiring Guide' : 'Physical Wiring Guide';
  const description = view === '3d' ? 'Educational visualization — follow the connection steps before powering the circuit.' : 'Physical component placement and wire routing from the project connection data.';
  const labels = layout.markers?.map((marker) => `<li><b>${marker.number}</b> ${esc(marker.label)}</li>`).join('') || '';
  const connectionSteps = project.connections.map((connection, index) => {
    const source = components.get(connection.sourceComponent);
    const destination = components.get(connection.destinationComponent);
    const sourcePin = source?.pins?.find((pin) => pin.id === connection.sourcePin)?.label || connection.sourcePin;
    const destinationPin = destination?.pins?.find((pin) => pin.id === connection.destinationPin)?.label || connection.destinationPin;
    return `<li><b>${index + 1}.</b> ${esc(source?.name || connection.sourceComponent)} ${esc(sourcePin)} → ${esc(destination?.name || connection.destinationComponent)} ${esc(destinationPin)}</li>`;
  }).join('');
  return `${notices}<div class="physical-guide-heading"><strong>${title}</strong><span>${description}</span></div><div class="physical-svg-scroll"><svg class="${viewClass}" viewBox="0 0 ${layout.canvas.width} ${layout.canvas.height}" role="img" aria-label="${esc(title)} for ${esc(project.name)} showing an Arduino Uno, breadboard, placed resistor and LED, and routed wires"><title>${title}: ${esc(project.name)}</title><rect class="physical-canvas" x="1" y="1" width="${layout.canvas.width - 2}" height="${layout.canvas.height - 2}" rx="5"/>${depth}${breadboard}${arduino}${wires}${parts}${markers}<text class="physical-scale-note" x="${layout.canvas.width - 22}" y="${layout.canvas.height - 18}" text-anchor="end">${view === '3d' ? 'EDUCATIONAL ASSEMBLY VIEW · NOT A SIMULATOR' : 'PHYSICAL PLACEMENT GUIDE · NOT TO SCALE'}</text></svg></div><div class="physical-guide-legend"><div><strong>Connection markers</strong><ol>${labels}</ol></div><div><strong>Wire path</strong><ol>${connectionSteps}</ol></div></div>${view === '3d' ? '' : '<p class="visualization-caption">Use the numbered markers and hole coordinates to place each part. Disconnect USB power while wiring.</p>'}`;
}

export function PhysicalWiringGuide({ project, view = 'circuit' }) {
  if (!project?.physicalLayout || !Array.isArray(project.components) || !Array.isArray(project.connections)) return '';
  return `<div class="visualization-frame ${view === '3d' ? 'three-d-frame' : 'circuit-frame'} physical-guide-frame">${renderScene(project, view)}</div>`;
}

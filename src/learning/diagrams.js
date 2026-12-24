const escapeXml = (text) => String(text).replace(/[&<>"']/g, (c) => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
})[c]);

export function svgFrame({ viewBox = '0 0 480 220', title, description = '', body, className = 'learn-diagram-svg' }) {
  const desc = description ? `<desc>${escapeXml(description)}</desc>` : '';
  return `<svg class="${escapeXml(className)}" viewBox="${escapeXml(viewBox)}" role="img" aria-label="${escapeXml(title)}" xmlns="http://www.w3.org/2000/svg">
    <title>${escapeXml(title)}</title>${desc}
    <rect x="0" y="0" width="100%" height="100%" fill="#090B0E" rx="3" />
    ${body}
  </svg>`;
}

export function svgWire(d, color = '#34D399', width = 2.2) {
  return `<path d="${escapeXml(d)}" fill="none" stroke="${escapeXml(color)}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" />`;
}

export function svgDashed(d, color = '#8A94A3', width = 1.4, dash = '5 4') {
  return `<path d="${escapeXml(d)}" fill="none" stroke="${escapeXml(color)}" stroke-width="${width}" stroke-dasharray="${escapeXml(dash)}" stroke-linecap="round" />`;
}

export function svgLabel(x, y, text, { anchor = 'middle', color = '#DCE2EA', size = 11, mono = true } = {}) {
  const family = mono ? 'var(--mono)' : 'var(--sans)';
  return `<text x="${x}" y="${y}" text-anchor="${escapeXml(anchor)}" fill="${escapeXml(color)}" font-family="${family}" font-size="${size}">${escapeXml(text)}</text>`;
}

export function svgNode(cx, cy, r = 3.5, color = '#34D399') {
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${escapeXml(color)}" stroke="#090B0E" stroke-width="1.5" />`;
}

export function svgBlock(x, y, width, height, label, { stroke = '#3B6E5B', fill = '#15191F', color = '#EEF1F4', size = 11 } = {}) {
  return `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="3" fill="${escapeXml(fill)}" stroke="${escapeXml(stroke)}" stroke-width="1.8" />
    ${svgLabel(x + width / 2, y + height / 2 + 4, label, { color, size })}`;
}

export function svgArrow(d, color = '#E09F5A') {
  return `<path d="${escapeXml(d)}" fill="none" stroke="${escapeXml(color)}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />`;
}

export const DIAGRAM_TEMPLATES = Object.freeze({
  'basic-circuit': ({ title = 'Basic closed DC circuit showing conventional current and electron flow' } = {}) => svgFrame({
    viewBox: '0 0 500 230',
    title,
    body: [
      svgWire('M95 168 V60 H185 M225 60 H285 M345 60 H415 V168 H95'),
      '<circle cx="95" cy="114" r="22" fill="#15191F" stroke="#34D399" stroke-width="1.9" />',
      svgLabel(95, 111, '+', { color: '#34D399', size: 13 }),
      svgLabel(95, 127, '−', { color: '#9AA4B2', size: 13 }),
      svgLabel(54, 118, 'Vs', { color: '#DCE2EA' }),
      // SPST switch symbol
      svgNode(185, 60, 3, '#DCE2EA'),
      svgNode(225, 60, 3, '#DCE2EA'),
      svgWire('M185 60 L221 47', '#EEF1F4', 2.2),
      svgLabel(205, 36, 'Switch', { color: '#9AA4B2', size: 9.5 }),
      // Resistor load
      svgBlock(285, 44, 60, 32, 'Load R', { stroke: '#E09F5A', fill: '#1E1912', color: '#F2CFA0', size: 10 }),
      // Ground symbol
      svgWire('M95 168 V186 M80 186 H110 M85 193 H105 M90 200 H100', '#5B9A82', 1.7),
      // Conventional current arrow (top)
      svgArrow('M368 42 H404 M398 37 L405 42 L398 47', '#34D399'),
      svgLabel(356, 45, 'I (conv.)', { anchor: 'end', color: '#34D399', size: 9.5 }),
      // Electron flow arrow (bottom)
      svgArrow('M300 188 H240 M246 183 L239 188 L246 193', '#E09F5A'),
      svgLabel(308, 191, 'e− flow (opposite)', { anchor: 'start', color: '#E09F5A', size: 9.5 }),
      svgLabel(255, 122, 'Closed loop required for steady current', { color: '#8A94A3', size: 10 }),
    ].join(''),
  }),

  'series-parallel': ({ title = 'Series resistor network compared with parallel resistor network' } = {}) => svgFrame({
    viewBox: '0 0 520 220',
    title,
    body: [
      svgLabel(128, 26, 'SERIES  (R_eq = R1 + R2)', { color: '#34D399', size: 10 }),
      svgWire('M28 112 H58 M108 112 H148 M198 112 H228'),
      svgBlock(58, 96, 50, 32, 'R1', { stroke: '#34D399' }),
      svgBlock(148, 96, 50, 32, 'R2', { stroke: '#34D399' }),
      svgNode(28, 112),
      svgNode(228, 112),
      svgLabel(128, 160, 'Same current I flows', { color: '#9AA4B2', size: 9.5 }),
      svgLabel(128, 176, 'Voltages add: V = V1 + V2', { color: '#8A94A3', size: 9.5 }),
      // Divider line
      svgDashed('M260 20 V198', '#282E36', 1.2, '4 4'),
      // Parallel side
      svgLabel(390, 26, 'PARALLEL  (1/R_eq = 1/R1 + 1/R2)', { color: '#E09F5A', size: 10 }),
      svgWire('M292 112 H330 M330 74 V150 M330 74 H365 M415 74 H450 M330 150 H365 M415 150 H450 M450 74 V150 M450 112 H488'),
      svgBlock(365, 58, 50, 32, 'R1', { stroke: '#E09F5A', fill: '#1E1912', color: '#F2CFA0' }),
      svgBlock(365, 134, 50, 32, 'R2', { stroke: '#E09F5A', fill: '#1E1912', color: '#F2CFA0' }),
      svgNode(330, 112, 3.5, '#E09F5A'),
      svgNode(450, 112, 3.5, '#E09F5A'),
      svgLabel(390, 192, 'Same voltage V · I = I1 + I2', { color: '#9AA4B2', size: 9.5 }),
    ].join(''),
  }),

  'kvl-loop': ({ title = 'Closed series loop showing Kirchhoff’s Voltage Law' } = {}) => svgFrame({
    viewBox: '0 0 480 215',
    title,
    body: [
      svgWire('M90 155 V55 H165 M225 55 H265 M325 55 H390 V155 H90'),
      svgNode(90, 155),
      svgNode(390, 55),
      svgBlock(165, 39, 60, 32, 'R1', { stroke: '#E09F5A', fill: '#1E1912', color: '#F2CFA0' }),
      svgBlock(265, 39, 60, 32, 'R2', { stroke: '#E09F5A', fill: '#1E1912', color: '#F2CFA0' }),
      '<circle cx="90" cy="105" r="20" fill="#15191F" stroke="#34D399" stroke-width="1.8" />',
      svgLabel(90, 102, '+', { color: '#34D399', size: 12 }),
      svgLabel(90, 117, '−', { color: '#9AA4B2', size: 12 }),
      svgLabel(52, 109, 'Vs', { color: '#DCE2EA' }),
      svgLabel(195, 28, '+ V1 −', { color: '#E09F5A', size: 9.5 }),
      svgLabel(295, 28, '+ V2 −', { color: '#E09F5A', size: 9.5 }),
      svgArrow('M212 108 A34 26 0 1 1 268 108', '#34D399'),
      svgLabel(240, 112, 'Loop', { color: '#34D399', size: 9.5 }),
      svgLabel(240, 184, 'KVL: +Vs − V1 − V2 = 0  ⇒  Vs = V1 + V2', { color: '#B2BAC5', size: 10 }),
    ].join(''),
  }),

  'kcl-node': ({ title = 'Electrical node showing Kirchhoff’s Current Law' } = {}) => svgFrame({
    viewBox: '0 0 480 215',
    title,
    body: [
      svgWire('M90 105 H240 M240 105 L360 50 M240 105 H380 M240 105 L360 160'),
      svgNode(240, 105, 7, '#34D399'),
      svgArrow('M148 93 H196 M189 88 L197 93 L189 98', '#34D399'),
      svgLabel(150, 82, 'I_in', { color: '#34D399', size: 10.5 }),
      svgArrow('M292 67 L328 50 M320 49 L329 50 L324 58', '#E09F5A'),
      svgLabel(372, 54, 'I1', { anchor: 'start', color: '#E09F5A' }),
      svgArrow('M300 94 H340 M333 89 L341 94 L333 99', '#E09F5A'),
      svgLabel(392, 109, 'I2', { anchor: 'start', color: '#E09F5A' }),
      svgArrow('M292 142 L328 159 M324 151 L329 159 L320 160', '#E09F5A'),
      svgLabel(372, 164, 'I3', { anchor: 'start', color: '#E09F5A' }),
      svgLabel(232, 134, 'Node A', { anchor: 'end', color: '#DCE2EA', size: 9.5 }),
      svgLabel(240, 195, 'KCL: ΣI_in = ΣI_out  ⇒  I_in = I1 + I2 + I3', { color: '#B2BAC5', size: 10 }),
    ].join(''),
  }),

  'voltage-divider': ({ title = 'Unloaded and loaded resistive voltage divider diagram' } = {}) => svgFrame({
    viewBox: '0 0 520 235',
    title,
    body: [
      svgWire('M100 38 H220 V66 M220 110 V142 M220 186 V202 M100 202 H390 M220 126 H370'),
      svgNode(220, 126, 4, '#E09F5A'),
      svgBlock(195, 66, 50, 44, 'R1', { stroke: '#34D399' }),
      svgBlock(195, 142, 50, 44, 'R2', { stroke: '#34D399' }),
      svgDashed('M370 126 V142 M370 186 V202', '#E09F5A', 1.5, '4 3'),
      '<rect x="342" y="142" width="56" height="44" rx="3" fill="#1C1812" stroke="#E09F5A" stroke-width="1.5" stroke-dasharray="4 3" />',
      svgLabel(370, 168, 'R_L?', { color: '#F2CFA0', size: 10.5 }),
      svgLabel(88, 42, 'Vin', { anchor: 'end', color: '#34D399' }),
      svgLabel(88, 205, 'GND', { anchor: 'end', color: '#9AA4B2' }),
      svgLabel(298, 117, 'Vout', { color: '#E09F5A', size: 10 }),
      svgLabel(408, 168, 'Optional load', { anchor: 'start', color: '#9AA4B2', size: 9 }),
      svgLabel(260, 224, 'Unloaded: Vout = Vin·R2/(R1+R2)   ·   Loaded: R2 ∥ R_L lowers Vout', { color: '#9BA5B4', size: 9.5 }),
    ].join(''),
  }),

  'rc-curve': ({ title = 'RC capacitor charging and discharging exponential curves' } = {}) => svgFrame({
    viewBox: '0 0 520 225',
    title,
    body: [
      svgWire('M58 182 H470 M58 182 V30', '#414854', 1.6),
      svgDashed('M58 46 H465', '#353C46', 1.2, '4 4'),
      svgDashed('M132 182 V46', '#353C46', 1.2, '4 4'),
      // Charging curve
      '<path d="M58 182 C 88 122, 114 96, 132 95 C 188 64, 270 49, 455 46" fill="none" stroke="#34D399" stroke-width="2.5" stroke-linecap="round" />',
      // Discharging curve
      '<path d="M58 46 C 88 106, 114 132, 132 133 C 188 164, 270 179, 455 182" fill="none" stroke="#E09F5A" stroke-width="2.2" stroke-dasharray="6 4" stroke-linecap="round" />',
      svgNode(132, 95, 4, '#34D399'),
      svgNode(132, 133, 4, '#E09F5A'),
      svgLabel(50, 50, 'Vs', { anchor: 'end', color: '#9AA4B2', size: 10 }),
      svgLabel(50, 99, '63.2%', { anchor: 'end', color: '#34D399', size: 9.5 }),
      svgLabel(50, 137, '36.8%', { anchor: 'end', color: '#E09F5A', size: 9.5 }),
      svgLabel(132, 199, '1τ', { color: '#DCE2EA', size: 10 }),
      svgLabel(445, 199, '5τ →', { color: '#9AA4B2', size: 10 }),
      svgLabel(310, 34, 'Charging: Vs(1 − e^(−t/τ))', { color: '#34D399', size: 9.5 }),
      svgLabel(310, 162, 'Discharging: V0·e^(−t/τ)', { color: '#E09F5A', size: 9.5 }),
      svgLabel(265, 217, 'Time constant  τ = R × C', { color: '#9AA4B2', size: 9.5 }),
    ].join(''),
  }),

  'rl-curve': ({ title = 'RL inductor current rise and voltage decay transient curves' } = {}) => svgFrame({
    viewBox: '0 0 520 225',
    title,
    body: [
      svgWire('M58 182 H470 M58 182 V30', '#414854', 1.6),
      svgDashed('M58 46 H465', '#353C46', 1.2, '4 4'),
      svgDashed('M132 182 V46', '#353C46', 1.2, '4 4'),
      // IL(t) rising
      '<path d="M58 182 C 88 122, 114 96, 132 95 C 188 64, 270 49, 455 46" fill="none" stroke="#34D399" stroke-width="2.5" stroke-linecap="round" />',
      // VL(t) decaying
      '<path d="M58 46 C 88 106, 114 132, 132 133 C 188 164, 270 179, 455 182" fill="none" stroke="#E09F5A" stroke-width="2.2" stroke-dasharray="6 4" stroke-linecap="round" />',
      svgNode(132, 95, 4, '#34D399'),
      svgNode(132, 133, 4, '#E09F5A'),
      svgLabel(50, 50, '100%', { anchor: 'end', color: '#9AA4B2', size: 9.5 }),
      svgLabel(50, 99, '63.2%', { anchor: 'end', color: '#34D399', size: 9.5 }),
      svgLabel(50, 137, '36.8%', { anchor: 'end', color: '#E09F5A', size: 9.5 }),
      svgLabel(132, 199, '1τ', { color: '#DCE2EA', size: 10 }),
      svgLabel(445, 199, '5τ →', { color: '#9AA4B2', size: 10 }),
      svgLabel(310, 34, 'I_L(t) = (Vs/R)(1 − e^(−t/τ))', { color: '#34D399', size: 9.5 }),
      svgLabel(310, 162, 'V_L(t) = Vs·e^(−t/τ)', { color: '#E09F5A', size: 9.5 }),
      svgLabel(265, 217, 'Time constant  τ = L / R', { color: '#9AA4B2', size: 9.5 }),
    ].join(''),
  }),

  'pn-diode-iv': ({ title = 'PN junction symbol and silicon diode I-V characteristic curve' } = {}) => svgFrame({
    viewBox: '0 0 520 225',
    title,
    body: [
      // Left: PN junction block
      svgLabel(108, 30, 'PN JUNCTION', { color: '#34D399', size: 10 }),
      '<rect x="44" y="54" width="64" height="46" fill="#1E1912" stroke="#E09F5A" stroke-width="1.6" />',
      '<rect x="108" y="54" width="64" height="46" fill="#15191F" stroke="#34D399" stroke-width="1.6" />',
      '<rect x="98" y="54" width="20" height="46" fill="#111418" opacity="0.72" />',
      svgLabel(70, 81, 'P (+)', { color: '#F2CFA0', size: 10 }),
      svgLabel(144, 81, 'N (−)', { color: '#34D399', size: 10 }),
      svgLabel(108, 118, 'Depletion zone', { color: '#8A94A3', size: 9 }),
      // Diode schematic symbol underneath
      svgWire('M42 158 H88 M128 158 H174'),
      '<polygon points="88,140 88,176 124,158" fill="#15191F" stroke="#34D399" stroke-width="2" />',
      svgWire('M124 140 V176', '#34D399', 2.4),
      svgLabel(58, 150, 'A', { color: '#DCE2EA', size: 9.5 }),
      svgLabel(156, 150, 'K', { color: '#DCE2EA', size: 9.5 }),
      svgDashed('M205 22 V202', '#282E36', 1.2, '4 4'),
      // Right: I-V curve
      svgLabel(365, 28, 'DIODE I–V CURVE', { color: '#E09F5A', size: 10 }),
      svgWire('M235 152 H488 M352 198 V40', '#4A525F', 1.5),
      // Curve: reverse breakdown, tiny leakage, forward knee around Vf ~0.7V
      '<path d="M254 198 L260 156 L352 154 C 388 153, 412 150, 424 134 C 436 114, 444 82, 452 44" fill="none" stroke="#34D399" stroke-width="2.5" stroke-linecap="round" />',
      svgNode(420, 140, 3.5, '#E09F5A'),
      svgLabel(486, 166, '+V', { anchor: 'end', color: '#9AA4B2', size: 9 }),
      svgLabel(238, 166, '−V', { anchor: 'start', color: '#9AA4B2', size: 9 }),
      svgLabel(344, 48, '+I', { anchor: 'end', color: '#9AA4B2', size: 9 }),
      svgLabel(422, 166, 'Vf ≈ 0.7V*', { color: '#E09F5A', size: 9 }),
      svgLabel(286, 182, 'Breakdown', { color: '#F07178', size: 8.5 }),
      svgLabel(365, 214, '*Si knee varies with current & temp', { color: '#8A94A3', size: 8.5 }),
    ].join(''),
  }),

  'bridge-rectifier': ({ title = 'Four-diode full-wave bridge rectifier connected to AC source and load' } = {}) => svgFrame({
    viewBox: '0 0 520 235',
    title,
    body: [
      // AC source left
      svgWire('M80 185 V50 H220 V74 M80 185 H220 V174'),
      '<circle cx="80" cy="118" r="22" fill="#15191F" stroke="#34D399" stroke-width="1.8" />',
      '<path d="M68 118 Q74 106 80 118 T92 118" fill="none" stroke="#34D399" stroke-width="1.8" />',
      svgLabel(40, 122, 'AC In', { color: '#DCE2EA', size: 9.5 }),
      // Diamond bridge lines
      svgWire('M220 74 L285 124 L220 174 L155 124 Z', '#34D399', 2),
      svgNode(220, 74, 3.5, '#34D399'),
      svgNode(220, 174, 3.5, '#34D399'),
      svgNode(155, 124, 3.5, '#E09F5A'),
      svgNode(285, 124, 3.5, '#E09F5A'),
      // Diode direction markers on diamond edges
      svgLabel(258, 92, 'D1 ↘', { color: '#E09F5A', size: 9 }),
      svgLabel(258, 160, 'D2 ↗', { color: '#E09F5A', size: 9 }),
      svgLabel(180, 92, 'D3 ↗', { color: '#7FE7BE', size: 9 }),
      svgLabel(180, 160, 'D4 ↘', { color: '#7FE7BE', size: 9 }),
      // Load output right
      svgWire('M285 124 H400 V150 M400 194 V206 H155 V124', '#E09F5A', 2),
      svgBlock(376, 150, 48, 44, 'R_L', { stroke: '#E09F5A', fill: '#1E1912', color: '#F2CFA0' }),
      svgLabel(344, 114, '+DC', { color: '#E09F5A', size: 9.5 }),
      svgLabel(344, 198, '−DC', { color: '#9AA4B2', size: 9.5 }),
      svgLabel(260, 224, '+ half-cycle: D1 & D4 conduct  ·  − half-cycle: D2 & D3 conduct', { color: '#9BA5B4', size: 9.5 }),
    ].join(''),
  }),

  'filter-waveform': ({ title = 'Unfiltered pulsating DC compared with capacitor-smoothed DC ripple' } = {}) => svgFrame({
    viewBox: '0 0 520 220',
    title,
    body: [
      svgWire('M52 174 H478 M52 174 V28', '#4A525F', 1.5),
      // Unfiltered full-wave rectified pulses (dashed)
      '<path d="M52 174 Q 90 12, 128 174 Q 166 12, 204 174 Q 242 12, 280 174 Q 318 12, 356 174 Q 394 12, 432 174" fill="none" stroke="#8A94A3" stroke-width="1.6" stroke-dasharray="4 4" />',
      // Smoothed DC with ripple (solid teal)
      '<path d="M52 174 Q 72 82, 90 92 L 154 114 Q 160 92, 166 92 L 230 114 Q 236 92, 242 92 L 306 114 Q 312 92, 318 92 L 382 114 Q 388 92, 394 92 L 458 114" fill="none" stroke="#34D399" stroke-width="2.5" stroke-linecap="round" />',
      svgDashed('M434 92 H472 M434 114 H472', '#E09F5A', 1.2, '3 3'),
      svgLabel(472, 106, 'ΔV', { anchor: 'end', color: '#E09F5A', size: 9.5 }),
      svgLabel(42, 94, 'Vp', { anchor: 'end', color: '#9AA4B2', size: 9.5 }),
      svgLabel(42, 177, '0 V', { anchor: 'end', color: '#9AA4B2', size: 9.5 }),
      svgLabel(185, 34, 'Dashed: unfiltered pulsating DC (2f)', { color: '#9BA5B4', size: 9.5 }),
      svgLabel(250, 199, 'Solid: with parallel filter capacitor (ΔV ≈ I_load / (2fC))', { color: '#34D399', size: 9.5 }),
    ].join(''),
  }),

  'bjt-regions': ({ title = 'NPN BJT output characteristic curves showing cutoff, active, and saturation regions' } = {}) => svgFrame({
    viewBox: '0 0 520 225',
    title,
    body: [
      svgWire('M72 180 H468 M72 180 V28', '#4A525F', 1.6),
      // Shaded saturation region
      '<rect x="73" y="34" width="38" height="145" fill="#34D399" opacity="0.12" />',
      // Family of Ib curves
      '<path d="M72 180 L 96 146 H440" fill="none" stroke="#34D399" stroke-width="1.8" />',
      '<path d="M72 180 L 102 104 H440" fill="none" stroke="#34D399" stroke-width="2" />',
      '<path d="M72 180 L 108 62 H440" fill="none" stroke="#34D399" stroke-width="2.2" />',
      // Ib = 0 cutoff line
      svgDashed('M72 178 H440', '#F07178', 1.7, '4 4'),
      // Load line
      svgWire('M102 48 L412 180', '#E09F5A', 1.8),
      svgNode(99, 62, 4, '#E09F5A'),
      svgNode(412, 180, 4, '#F07178'),
      svgLabel(91, 44, 'SAT', { color: '#34D399', size: 8.5 }),
      svgLabel(275, 44, 'ACTIVE REGION (I_C ≈ β·I_B)', { color: '#9AA4B2', size: 9.5 }),
      svgLabel(330, 170, 'CUTOFF (I_B = 0, I_C ≈ 0)', { color: '#F49A9F', size: 9 }),
      svgLabel(460, 198, 'V_CE', { anchor: 'end', color: '#DCE2EA', size: 10 }),
      svgLabel(62, 38, 'I_C', { anchor: 'end', color: '#DCE2EA', size: 10 }),
      svgLabel(444, 65, 'High I_B', { anchor: 'end', color: '#34D399', size: 8.5 }),
      svgLabel(444, 142, 'Low I_B', { anchor: 'end', color: '#34D399', size: 8.5 }),
      svgLabel(270, 214, 'Yellow line: DC load line connecting ON (saturation) and OFF (cutoff)', { color: '#E09F5A', size: 9 }),
    ].join(''),
  }),

  'mosfet-switch': ({ title = 'Low-side N-channel enhancement MOSFET switching a load' } = {}) => svgFrame({
    viewBox: '0 0 500 225',
    title,
    body: [
      // Load branch
      svgWire('M310 34 V60 M310 104 V126 M310 162 V190'),
      svgBlock(280, 60, 60, 44, 'Load', { stroke: '#E09F5A', fill: '#1E1912', color: '#F2CFA0' }),
      svgLabel(310, 24, '+VDD (e.g. 12 V)', { color: '#E09F5A', size: 9.5 }),
      svgWire('M295 190 H325 M300 197 H320 M305 204 H315', '#5B9A82', 1.6),
      // Simplified N-channel MOSFET symbol
      svgWire('M272 126 V162', '#34D399', 2.4), // gate plate
      svgDashed('M282 122 V166', '#34D399', 2.6, '10 4'), // channel
      svgWire('M282 126 H310 M282 162 H310 M282 144 H310 V162', '#34D399', 2),
      // Gate drive + pull-down resistor
      svgWire('M90 144 H140 M188 144 H272 M224 144 V156 M224 188 V196'),
      svgNode(224, 144, 3.5, '#34D399'),
      svgBlock(140, 130, 48, 28, 'R_G', { stroke: '#34D399', size: 10 }),
      svgBlock(206, 156, 36, 32, 'R_PD', { stroke: '#3B6E5B', size: 8.5 }),
      svgWire('M212 196 H236 M216 202 H232', '#5B9A82', 1.4),
      svgLabel(82, 148, 'V_GS', { anchor: 'end', color: '#DCE2EA', size: 10 }),
      svgLabel(334, 126, 'D', { anchor: 'start', color: '#E09F5A', size: 9.5 }),
      svgLabel(256, 132, 'G', { anchor: 'end', color: '#34D399', size: 9.5 }),
      svgLabel(334, 166, 'S', { anchor: 'start', color: '#9AA4B2', size: 9.5 }),
      svgLabel(122, 186, 'R_PD keeps gate LOW when floating', { color: '#8A94A3', size: 8.5 }),
      svgLabel(355, 86, 'Turn ON: V_GS > V_th', { anchor: 'start', color: '#34D399', size: 9 }),
    ].join(''),
  }),

  'opamp-configs': ({ title = 'Non-inverting and inverting op-amp closed-loop amplifier circuits' } = {}) => svgFrame({
    viewBox: '0 0 540 230',
    title,
    body: [
      // Left: Non-inverting
      svgLabel(132, 24, 'NON-INVERTING   Av = 1 + Rf/Rin', { color: '#34D399', size: 9.5 }),
      '<polygon points="104,68 104,132 162,100" fill="#15191F" stroke="#34D399" stroke-width="1.9" />',
      svgLabel(114, 90, '+', { color: '#34D399', size: 11 }),
      svgLabel(114, 118, '−', { color: '#E09F5A', size: 11 }),
      svgWire('M42 84 H104 M162 100 H226 M192 100 V158 H160 M112 158 H74 V116 H104 M74 158 V170 M50 183 H38 V192'), // feedback loop
      svgWire('M28 192 H48 M32 198 H44 M35 204 H41', '#5B9A82', 1.5),
      svgBlock(112, 144, 48, 28, 'Rf', { stroke: '#E09F5A', fill: '#1E1912', color: '#F2CFA0', size: 9.5 }),
      svgBlock(50, 170, 48, 26, 'Rin', { stroke: '#34D399', size: 9.5 }),
      svgNode(192, 100, 3.5, '#34D399'),
      svgNode(74, 158, 3.5, '#E09F5A'),
      svgLabel(34, 88, 'Vin', { anchor: 'end', color: '#DCE2EA', size: 9.5 }),
      svgLabel(230, 104, 'Vout', { anchor: 'start', color: '#34D399', size: 9.5 }),
      svgLabel(126, 208, 'In phase with input', { color: '#8A94A3', size: 9 }),
      // Divider
      svgDashed('M270 18 V214', '#282E36', 1.2, '4 4'),
      // Right: Inverting
      svgLabel(406, 24, 'INVERTING   Av = −Rf/Rin', { color: '#E09F5A', size: 9.5 }),
      '<polygon points="378,68 378,132 436,100" fill="#15191F" stroke="#E09F5A" stroke-width="1.9" />',
      svgLabel(388, 90, '−', { color: '#E09F5A', size: 11 }),
      svgLabel(388, 118, '+', { color: '#34D399', size: 11 }),
      svgWire('M292 84 H314 M362 84 H378 M370 84 V52 H388 M436 52 H460 V100 M436 100 H490 M378 116 H356 V140'),
      svgWire('M344 140 H368 M348 146 H364', '#5B9A82', 1.5),
      svgBlock(314, 70, 48, 28, 'Rin', { stroke: '#34D399', size: 9.5 }),
      svgBlock(388, 38, 48, 28, 'Rf', { stroke: '#E09F5A', fill: '#1E1912', color: '#F2CFA0', size: 9.5 }),
      svgNode(370, 84, 3.5, '#E09F5A'),
      svgNode(460, 100, 3.5, '#E09F5A'),
      svgLabel(288, 88, 'Vin', { anchor: 'end', color: '#DCE2EA', size: 9.5 }),
      svgLabel(494, 104, 'Vout', { anchor: 'start', color: '#E09F5A', size: 9.5 }),
      svgLabel(406, 208, '180° phase inverted', { color: '#8A94A3', size: 9 }),
    ].join(''),
  }),

  'cmos-inverter': ({ title = 'CMOS inverter block showing PMOS pull-up and NMOS pull-down' } = {}) => svgFrame({
    viewBox: '0 0 480 220',
    title,
    body: [
      svgWire('M240 28 V55 M240 95 V125 M240 165 V192 M115 110 H185 M185 75 V145 M240 110 H365'),
      svgBlock(198, 55, 84, 40, 'PMOS', { stroke: '#34D399' }),
      svgBlock(198, 125, 84, 40, 'NMOS', { stroke: '#E09F5A', fill: '#1E1912', color: '#F2CFA0' }),
      svgNode(240, 110, 4, '#34D399'),
      svgLabel(240, 20, 'VDD', { color: '#34D399', size: 10 }),
      svgLabel(240, 208, 'GND', { color: '#9AA4B2', size: 10 }),
      svgLabel(104, 114, 'IN', { anchor: 'end', color: '#DCE2EA' }),
      svgLabel(375, 114, 'OUT = ¬IN', { anchor: 'start', color: '#34D399' }),
    ].join(''),
  }),

  'binary-weights': ({ title = '8-bit binary positional weights grouped into two 4-bit hexadecimal nibbles' } = {}) => svgFrame({
    viewBox: '0 0 540 210',
    title,
    body: [
      svgLabel(270, 26, '8-BIT UNSIGNED BYTE  (1010 0101₂ = 0xA5 = 165₁₀)', { color: '#34D399', size: 10 }),
      // Upper nibble group box
      '<rect x="34" y="42" width="224" height="106" rx="4" fill="#12161B" stroke="#2F6F58" stroke-width="1.4" stroke-dasharray="4 3" />',
      svgLabel(146, 58, 'Upper nibble = A₁₆ (10)', { color: '#34D399', size: 9 }),
      // Lower nibble group box
      '<rect x="282" y="42" width="224" height="106" rx="4" fill="#1C1812" stroke="#7A5831" stroke-width="1.4" stroke-dasharray="4 3" />',
      svgLabel(394, 58, 'Lower nibble = 5₁₆ (5)', { color: '#E09F5A', size: 9 }),
      // Bit boxes
      ...[
        [44, '1', '128', '2⁷'], [98, '0', '64', '2⁶'], [152, '1', '32', '2⁵'], [206, '0', '16', '2⁴'],
        [292, '0', '8', '2³'], [346, '1', '4', '2²'], [400, '0', '2', '2¹'], [454, '1', '1', '2⁰'],
      ].map(([x, bit, weight, pow], i) => {
        const stroke = i < 4 ? '#34D399' : '#E09F5A';
        return [
          svgBlock(x, 70, 44, 34, bit, { stroke, fill: bit === '1' ? '#162620' : '#0B0C0E', color: bit === '1' ? '#EEF1F4' : '#7E8896', size: 14 }),
          svgLabel(x + 22, 122, weight, { color: '#DCE2EA', size: 9.5 }),
          svgLabel(x + 22, 138, pow, { color: '#8A94A3', size: 8.5 }),
        ].join('');
      }).join(''),
      svgLabel(270, 174, 'Sum of active weights: 128 + 32 + 4 + 1 = 165₁₀', { color: '#DCE2EA', size: 10 }),
      svgLabel(270, 194, 'MSB (bit 7, left)  ←  4 bits = 1 hex digit  →  LSB (bit 0, right)', { color: '#8A94A3', size: 9 }),
    ].join(''),
  }),

  'logic-gates-basic': ({ title = 'Fundamental logic gates: AND, OR, NOT, NAND, NOR, and XOR with Boolean expressions' } = {}) => svgFrame({
    viewBox: '0 0 540 245',
    title,
    body: [
      // Row 1: AND, OR, NOT
      svgWire('M28 52 H50 M28 70 H50 M92 61 H118', '#34D399', 1.8),
      '<path d="M50 42 H70 A19 19 0 0 1 70 80 H50 Z" fill="#15191F" stroke="#34D399" stroke-width="1.8" />',
      svgLabel(74, 98, 'AND: A·B', { color: '#34D399', size: 9.5 }),

      svgWire('M198 52 H224 M198 70 H224 M268 61 H292', '#34D399', 1.8),
      '<path d="M218 42 Q232 61 218 80 Q252 80 268 61 Q252 42 218 42 Z" fill="#15191F" stroke="#34D399" stroke-width="1.8" />',
      svgLabel(246, 98, 'OR: A+B', { color: '#34D399', size: 9.5 }),

      svgWire('M378 61 H404 M448 61 H478', '#E09F5A', 1.8),
      '<polygon points="404,44 404,78 438,61" fill="#1E1912" stroke="#E09F5A" stroke-width="1.8" />',
      '<circle cx="443" cy="61" r="4.5" fill="#090B0E" stroke="#E09F5A" stroke-width="1.8" />',
      svgLabel(428, 98, 'NOT: ¬A', { color: '#E09F5A', size: 9.5 }),

      // Row 2: NAND, NOR, XOR
      svgWire('M28 160 H50 M28 178 H50 M101 169 H124', '#34D399', 1.8),
      '<path d="M50 150 H70 A19 19 0 0 1 70 188 H50 Z" fill="#15191F" stroke="#34D399" stroke-width="1.8" />',
      '<circle cx="95" cy="169" r="4.5" fill="#090B0E" stroke="#34D399" stroke-width="1.8" />',
      svgLabel(76, 208, 'NAND: ¬(A·B)', { color: '#34D399', size: 9.5 }),

      svgWire('M198 160 H224 M198 178 H224 M277 169 H298', '#34D399', 1.8),
      '<path d="M218 150 Q232 169 218 188 Q252 188 268 169 Q252 150 218 150 Z" fill="#15191F" stroke="#34D399" stroke-width="1.8" />',
      '<circle cx="273" cy="169" r="4.5" fill="#090B0E" stroke="#34D399" stroke-width="1.8" />',
      svgLabel(248, 208, 'NOR: ¬(A+B)', { color: '#34D399', size: 9.5 }),

      svgWire('M374 160 H402 M374 178 H402 M448 169 H478', '#E09F5A', 1.8),
      '<path d="M394 150 Q408 169 394 188" fill="none" stroke="#E09F5A" stroke-width="1.8" />',
      '<path d="M402 150 Q416 169 402 188 Q434 188 448 169 Q434 150 402 150 Z" fill="#1E1912" stroke="#E09F5A" stroke-width="1.8" />',
      svgLabel(426, 208, 'XOR: A⊕B', { color: '#E09F5A', size: 9.5 }),

      svgLabel(270, 232, 'NAND and NOR are universal gates — any Boolean function can be built from either alone.', { color: '#9BA5B4', size: 9 }),
    ].join(''),
  }),

  'half-full-adder': ({ title = 'Half-adder and full-adder combinational logic block diagram' } = {}) => svgFrame({
    viewBox: '0 0 540 230',
    title,
    body: [
      svgLabel(122, 24, 'HALF ADDER (2 inputs)', { color: '#34D399', size: 9.5 }),
      svgWire('M36 74 H82 M36 122 H82 M58 74 V134 H82 M68 122 V86 H82 M146 80 H200 M146 128 H200'),
      svgNode(58, 74, 3, '#34D399'),
      svgNode(68, 122, 3, '#34D399'),
      svgBlock(82, 62, 64, 36, 'XOR', { stroke: '#34D399', size: 10.5 }),
      svgBlock(82, 110, 64, 36, 'AND', { stroke: '#E09F5A', fill: '#1E1912', color: '#F2CFA0', size: 10.5 }),
      svgLabel(30, 78, 'A', { anchor: 'end', color: '#DCE2EA' }),
      svgLabel(30, 126, 'B', { anchor: 'end', color: '#DCE2EA' }),
      svgLabel(206, 84, 'Sum', { anchor: 'start', color: '#34D399', size: 9.5 }),
      svgLabel(206, 132, 'Carry', { anchor: 'start', color: '#E09F5A', size: 9.5 }),
      svgLabel(122, 174, 'Sum = A ⊕ B', { color: '#9BA5B4', size: 9 }),
      svgLabel(122, 190, 'Cout = A · B', { color: '#9BA5B4', size: 9 }),

      svgDashed('M260 18 V208', '#282E36', 1.2, '4 4'),

      svgLabel(400, 24, 'FULL ADDER (with C_in)', { color: '#E09F5A', size: 9.5 }),
      svgWire('M280 68 H306 M280 94 H306 M370 74 H400 M370 90 H384 V142 H470 M280 124 H390 V94 H400 M464 82 H502 M464 98 H478 V156 H502'),
      svgBlock(306, 56, 64, 48, 'HA 1', { stroke: '#34D399', size: 10 }),
      svgBlock(400, 66, 64, 48, 'HA 2', { stroke: '#34D399', size: 10 }),
      svgWire('M450 142 H470 M470 156 H478'),
      svgBlock(414, 132, 56, 36, 'OR', { stroke: '#E09F5A', fill: '#1E1912', color: '#F2CFA0', size: 10 }),
      svgWire('M384 142 H414 M464 98 H456 M470 150 H498'),
      svgLabel(276, 72, 'A', { anchor: 'end', size: 9.5 }),
      svgLabel(276, 98, 'B', { anchor: 'end', size: 9.5 }),
      svgLabel(276, 128, 'Cin', { anchor: 'end', color: '#E09F5A', size: 9.5 }),
      svgLabel(506, 86, 'S', { anchor: 'start', color: '#34D399', size: 9.5 }),
      svgLabel(506, 154, 'Cout', { anchor: 'start', color: '#E09F5A', size: 9.5 }),
      svgLabel(400, 198, 'Chain N full adders → N-bit ripple-carry adder', { color: '#9BA5B4', size: 9 }),
    ].join(''),
  }),

  'd-flipflop-timing': ({ title = 'Rising-edge-triggered D flip-flop symbol and timing diagram' } = {}) => svgFrame({
    viewBox: '0 0 540 235',
    title,
    body: [
      // Left: DFF symbol
      svgWire('M34 78 H64 M34 128 H64 M134 78 H164 M134 128 H158'),
      '<rect x="64" y="54" width="70" height="98" rx="3" fill="#15191F" stroke="#34D399" stroke-width="1.9" />',
      '<path d="M64 118 L76 128 L64 138" fill="none" stroke="#E09F5A" stroke-width="1.8" />',
      svgLabel(78, 82, 'D', { anchor: 'start', color: '#DCE2EA', size: 10.5 }),
      svgLabel(122, 82, 'Q', { anchor: 'end', color: '#34D399', size: 10.5 }),
      svgLabel(122, 132, 'Q̄', { anchor: 'end', color: '#9AA4B2', size: 10.5 }),
      svgLabel(99, 172, 'Positive-edge DFF', { color: '#9BA5B4', size: 9 }),
      svgLabel(99, 188, 'Q(next) = D at ↑CLK', { color: '#E09F5A', size: 9 }),

      // Right: timing waveforms
      svgLabel(198, 60, 'CLK', { anchor: 'end', color: '#E09F5A', size: 9.5 }),
      svgWire('M210 66 H250 V42 H295 V66 H340 V42 H385 V66 H430 V42 H475 V66 H510', '#E09F5A', 2),
      svgDashed('M250 38 V186 M340 38 V186 M430 38 V186', '#3B424D', 1.2, '3 3'),

      svgLabel(198, 112, 'D', { anchor: 'end', color: '#DCE2EA', size: 9.5 }),
      svgWire('M210 118 H234 V94 H316 V118 H406 V94 H492 V118 H510', '#DCE2EA', 2),

      svgLabel(198, 166, 'Q', { anchor: 'end', color: '#34D399', size: 9.5 }),
      svgWire('M210 172 H250 V148 H340 V172 H430 V148 H510', '#34D399', 2.4),

      // Setup/hold bracket around first rising edge
      '<rect x="234" y="88" width="28" height="36" fill="#34D399" opacity="0.16" />',
      svgLabel(248, 206, 't_su / t_h', { color: '#34D399', size: 8.5 }),
      svgLabel(390, 206, 'Q updates only on rising clock edges (↑)', { color: '#9AA4B2', size: 9 }),
      svgLabel(390, 222, 'Violating setup or hold time risks metastability.', { color: '#F49A9F', size: 8.5 }),
    ].join(''),
  }),

  'counter-fsm': ({ title = '3-state Moore finite state machine transition diagram and binary counter sequence' } = {}) => svgFrame({
    viewBox: '0 0 540 220',
    title,
    body: [
      svgLabel(270, 26, 'MOORE FINITE STATE MACHINE  (Output depends only on current state)', { color: '#34D399', size: 9.5 }),
      '<circle cx="104" cy="108" r="36" fill="#15191F" stroke="#34D399" stroke-width="2" />',
      svgLabel(104, 105, 'IDLE', { color: '#EEF1F4', size: 10.5 }),
      svgLabel(104, 121, '00 · OFF', { color: '#34D399', size: 8.5 }),

      '<circle cx="270" cy="108" r="36" fill="#1E1912" stroke="#E09F5A" stroke-width="2" />',
      svgLabel(270, 105, 'RUN', { color: '#F2CFA0', size: 10.5 }),
      svgLabel(270, 121, '01 · ON', { color: '#E09F5A', size: 8.5 }),

      '<circle cx="436" cy="108" r="36" fill="#211517" stroke="#F07178" stroke-width="2" />',
      svgLabel(436, 105, 'WARN', { color: '#F6C8CB', size: 10.5 }),
      svgLabel(436, 121, '10 · BLINK', { color: '#F49A9F', size: 8 }),

      // Forward arrows
      svgArrow('M144 108 H228 M221 103 L229 108 L221 113', '#34D399'),
      svgLabel(186, 98, 'start = 1', { color: '#34D399', size: 8.5 }),
      svgArrow('M310 108 H394 M387 103 L395 108 L387 113', '#E09F5A'),
      svgLabel(352, 98, 'fault = 1', { color: '#E09F5A', size: 8.5 }),

      // Reset arc back to IDLE
      svgArrow('M436 148 Q270 202 104 148 M112 146 L103 148 L108 156', '#8A94A3'),
      svgLabel(270, 192, 'reset = 1  →  return to IDLE', { color: '#9BA5B4', size: 9 }),
      svgLabel(270, 210, 'N flip-flops encode up to 2ᴺ distinct states (e.g. mod-10 counter needs 4 FFs).', { color: '#8A94A3', size: 8.5 }),
    ].join(''),
  }),

  'mcu-block': ({ title = 'Internal microcontroller block diagram linking CPU, memory, clock, GPIO, ADC, timers, and serial buses' } = {}) => svgFrame({
    viewBox: '0 0 540 230',
    title,
    body: [
      '<rect x="28" y="26" width="484" height="178" rx="5" fill="#0F1216" stroke="#3C544B" stroke-width="1.8" stroke-dasharray="5 3" />',
      svgLabel(270, 44, 'SINGLE-CHIP MICROCONTROLLER (MCU)', { color: '#34D399', size: 9.5 }),
      svgBlock(206, 86, 128, 48, 'CPU Core (ALU)', { stroke: '#34D399', fill: '#15231E', size: 10.5 }),
      // Left: memories
      svgBlock(54, 62, 110, 38, 'Flash (Code)', { stroke: '#3B6E5B', size: 9.5 }),
      svgBlock(54, 112, 110, 38, 'SRAM (Data)', { stroke: '#3B6E5B', size: 9.5 }),
      svgBlock(54, 160, 110, 30, 'Clock / Osc', { stroke: '#E09F5A', fill: '#1E1912', color: '#F2CFA0', size: 9 }),
      // Right: peripherals
      svgBlock(376, 60, 114, 30, 'GPIO / PWM', { stroke: '#E09F5A', fill: '#1E1912', color: '#F2CFA0', size: 9 }),
      svgBlock(376, 98, 114, 30, 'ADC / Timers', { stroke: '#34D399', size: 9 }),
      svgBlock(376, 136, 114, 30, 'UART / I²C / SPI', { stroke: '#34D399', size: 8.5 }),
      // Bus lines
      svgWire('M164 81 H184 V131 H164 M184 110 H206 M164 175 H270 V134 M334 110 H356 M356 75 V151 M356 75 H376 M356 113 H376 M356 151 H376', '#8A94A3', 1.6),
      svgLabel(270, 178, 'System bus & interrupt controller', { color: '#9BA5B4', size: 9 }),
      svgLabel(270, 218, 'Unlike a desktop CPU, an MCU integrates memory and I/O peripherals on one die.', { color: '#8A94A3', size: 9 }),
    ].join(''),
  }),

  'arduino-esp32-compare': ({ title = 'Hardware comparison block diagram of Arduino Uno ATmega328P versus ESP32' } = {}) => svgFrame({
    viewBox: '0 0 540 225',
    title,
    body: [
      // Left: Arduino Uno
      '<rect x="26" y="30" width="230" height="164" rx="4" fill="#12161B" stroke="#34D399" stroke-width="1.6" />',
      svgLabel(141, 52, 'ARDUINO UNO (ATmega328P)', { color: '#34D399', size: 10 }),
      svgLabel(42, 78, '• 8-bit AVR · 16 MHz', { anchor: 'start', color: '#DCE2EA', size: 9.5 }),
      svgLabel(42, 98, '• 32 KB Flash · 2 KB SRAM', { anchor: 'start', color: '#DCE2EA', size: 9.5 }),
      svgLabel(42, 118, '• 5.0 V logic level', { anchor: 'start', color: '#E09F5A', size: 9.5 }),
      svgLabel(42, 138, '• 10-bit ADC (0–1023)', { anchor: 'start', color: '#DCE2EA', size: 9.5 }),
      svgLabel(42, 158, '• No built-in Wi-Fi / BLE', { anchor: 'start', color: '#9AA4B2', size: 9.5 }),
      svgLabel(42, 178, '• Great for deterministic 5 V labs', { anchor: 'start', color: '#34D399', size: 9 }),

      // Right: ESP32
      '<rect x="284" y="30" width="230" height="164" rx="4" fill="#1C1812" stroke="#E09F5A" stroke-width="1.6" />',
      svgLabel(399, 52, 'ESP32 (TYPICAL DEV BOARD)', { color: '#E09F5A', size: 10 }),
      svgLabel(300, 78, '• 32-bit dual-core · up to 240 MHz', { anchor: 'start', color: '#DCE2EA', size: 9.5 }),
      svgLabel(300, 98, '• MB-class Flash · ~520 KB SRAM*', { anchor: 'start', color: '#DCE2EA', size: 9.5 }),
      svgLabel(300, 118, '• 3.3 V logic (NOT 5 V tolerant!)', { anchor: 'start', color: '#F49A9F', size: 9.5 }),
      svgLabel(300, 138, '• 12-bit ADC (0–4095, non-linear)', { anchor: 'start', color: '#DCE2EA', size: 9.5 }),
      svgLabel(300, 158, '• Integrated Wi-Fi + Bluetooth', { anchor: 'start', color: '#34D399', size: 9.5 }),
      svgLabel(300, 178, '• Suited for IoT & multitasking', { anchor: 'start', color: '#E09F5A', size: 9 }),

      svgLabel(270, 212, '*Exact Flash/SRAM depends on board module variant; confirm exact datasheet.', { color: '#8A94A3', size: 8.5 }),
    ].join(''),
  }),

  'gpio-pullup-pwm': ({ title = 'GPIO button with pull-up resistor next to PWM duty-cycle waveforms' } = {}) => svgFrame({
    viewBox: '0 0 540 225',
    title,
    body: [
      // Left: Pull-up button
      svgLabel(122, 24, 'INPUT_PULLUP BUTTON', { color: '#34D399', size: 9.5 }),
      svgWire('M90 46 V64 M90 100 V134 M90 166 V186 M90 118 H186'),
      svgBlock(72, 64, 36, 36, 'Rpu', { stroke: '#34D399', size: 9 }),
      svgNode(90, 118, 3.5, '#E09F5A'),
      svgNode(90, 134, 3, '#DCE2EA'),
      svgNode(90, 166, 3, '#DCE2EA'),
      svgWire('M90 134 L78 162', '#EEF1F4', 2.2),
      svgWire('M76 186 H104 M80 192 H100', '#5B9A82', 1.5),
      svgLabel(90, 38, 'VCC (3.3 V / 5 V)', { color: '#34D399', size: 8.5 }),
      svgLabel(192, 121, 'GPIO', { anchor: 'start', color: '#E09F5A', size: 9.5 }),
      svgLabel(122, 210, 'Idle = HIGH · Pressed = LOW', { color: '#9BA5B4', size: 9 }),

      svgDashed('M260 18 V208', '#282E36', 1.2, '4 4'),

      // Right: PWM waveforms
      svgLabel(398, 24, 'PWM DUTY CYCLE  (V_avg = D × VCC)', { color: '#E09F5A', size: 9.5 }),
      svgLabel(298, 68, '25%', { anchor: 'end', color: '#9AA4B2', size: 9 }),
      svgWire('M312 72 V48 H344 V72 H440 V48 H472 V72 H510', '#34D399', 2),
      svgLabel(298, 122, '50%', { anchor: 'end', color: '#9AA4B2', size: 9 }),
      svgWire('M312 126 V102 H376 V126 H440 V102 H504 V126 H510', '#E09F5A', 2),
      svgLabel(298, 176, '75%', { anchor: 'end', color: '#9AA4B2', size: 9 }),
      svgWire('M312 180 V156 H408 V180 H440 V156 H510', '#34D399', 2),
      svgLabel(398, 208, 'Fixed period T = 1/f · Vary t_on / T', { color: '#9BA5B4', size: 9 }),
    ].join(''),
  }),

  'serial-protocols': ({ title = 'Wiring overview comparing UART, I2C, and SPI embedded serial protocols' } = {}) => svgFrame({
    viewBox: '0 0 540 225',
    title,
    body: [
      // UART
      svgLabel(92, 28, 'UART (Async, 2-wire)', { color: '#34D399', size: 9.5 }),
      svgBlock(28, 50, 52, 120, 'MCU', { stroke: '#34D399', size: 10 }),
      svgBlock(108, 50, 52, 120, 'DEV', { stroke: '#3B6E5B', size: 10 }),
      svgWire('M80 86 H108 M80 132 H108', '#E09F5A', 1.8),
      svgLabel(94, 78, 'TX→RX', { color: '#E09F5A', size: 7.5 }),
      svgLabel(94, 124, 'RX←TX', { color: '#E09F5A', size: 7.5 }),
      svgLabel(94, 192, 'Point-to-point', { color: '#8A94A3', size: 8.5 }),

      // I2C
      svgLabel(270, 28, 'I²C (2-wire + pull-ups)', { color: '#E09F5A', size: 9.5 }),
      svgBlock(204, 58, 50, 112, 'MCU', { stroke: '#E09F5A', fill: '#1E1912', color: '#F2CFA0', size: 10 }),
      svgBlock(286, 58, 50, 112, 'BUS', { stroke: '#3B6E5B', size: 10 }),
      svgWire('M254 88 H286 M254 130 H286', '#34D399', 1.8),
      svgLabel(270, 80, 'SCL', { color: '#34D399', size: 8 }),
      svgLabel(270, 122, 'SDA', { color: '#34D399', size: 8 }),
      svgLabel(270, 192, '7-bit addressed bus', { color: '#8A94A3', size: 8.5 }),

      // SPI
      svgLabel(448, 28, 'SPI (Fast, 4-wire)', { color: '#34D399', size: 9.5 }),
      svgBlock(380, 50, 50, 120, 'MCU', { stroke: '#34D399', size: 10 }),
      svgBlock(464, 50, 50, 120, 'PER', { stroke: '#3B6E5B', size: 10 }),
      svgWire('M430 70 H464 M430 96 H464 M430 122 H464 M430 148 H464', '#DCE2EA', 1.6),
      svgLabel(447, 64, 'SCLK', { color: '#34D399', size: 7 }),
      svgLabel(447, 90, 'MOSI', { color: '#E09F5A', size: 7 }),
      svgLabel(447, 116, 'MISO', { color: '#E09F5A', size: 7 }),
      svgLabel(447, 142, 'CS', { color: '#9AA4B2', size: 7 }),
      svgLabel(447, 192, '1 CS line per slave', { color: '#8A94A3', size: 8.5 }),

      svgLabel(270, 214, 'All three protocols require a shared GND reference between devices.', { color: '#9BA5B4', size: 9 }),
    ].join(''),
  }),

  'embedded-rt-loop': ({ title = 'Event-driven real-time firmware architecture with fast ISR and bounded main tasks' } = {}) => svgFrame({
    viewBox: '0 0 540 215',
    title,
    body: [
      svgLabel(270, 26, 'INTERRUPT + SUPERLOOP / RTOS TIMELINE', { color: '#34D399', size: 9.5 }),
      // Main loop lane
      svgLabel(74, 82, 'Main Loop', { anchor: 'end', color: '#DCE2EA', size: 9.5 }),
      svgBlock(88, 62, 108, 34, 'Read Sensor', { stroke: '#3B6E5B', size: 9 }),
      svgBlock(206, 62, 92, 34, 'Control Law', { stroke: '#3B6E5B', size: 9 }),
      svgBlock(352, 62, 102, 34, 'Update Comms', { stroke: '#3B6E5B', size: 9 }),
      svgWire('M196 79 H206 M454 79 H496', '#34D399', 1.6),
      // ISR lane
      svgLabel(74, 148, 'Timer ISR', { anchor: 'end', color: '#E09F5A', size: 9.5 }),
      svgDashed('M298 96 V130 M352 96 V130', '#E09F5A', 1.4, '3 3'),
      svgBlock(298, 128, 54, 34, 'ISR', { stroke: '#E09F5A', fill: '#1E1912', color: '#F2CFA0', size: 9.5 }),
      svgArrow('M325 112 V128', '#E09F5A'),
      svgLabel(325, 178, 'Keep ISRs short — set flag only', { color: '#E09F5A', size: 8.5 }),
      svgLabel(270, 202, 'Avoid blocking delay() calls when deterministic response time matters.', { color: '#9BA5B4', size: 9 }),
    ].join(''),
  }),

  'vlsi-design-flow': ({ title = 'ASIC VLSI design flow from specification through RTL, synthesis, place and route, to GDSII tape-out' } = {}) => svgFrame({
    viewBox: '0 0 540 205',
    title,
    body: [
      svgLabel(270, 26, 'SIMPLIFIED RTL-TO-GDSII VLSI DESIGN FLOW', { color: '#34D399', size: 9.5 }),
      svgBlock(22, 54, 76, 40, 'Spec', { stroke: '#3B6E5B', size: 9.5 }),
      svgBlock(110, 54, 76, 40, 'RTL (HDL)', { stroke: '#34D399', size: 9 }),
      svgBlock(198, 54, 76, 40, 'Synthesis', { stroke: '#34D399', size: 9 }),
      svgBlock(286, 54, 76, 40, 'Floorplan', { stroke: '#E09F5A', fill: '#1E1912', color: '#F2CFA0', size: 9 }),
      svgBlock(374, 54, 70, 40, 'P & R', { stroke: '#E09F5A', fill: '#1E1912', color: '#F2CFA0', size: 9.5 }),
      svgBlock(456, 54, 62, 40, 'GDSII', { stroke: '#34D399', size: 9.5 }),
      svgWire('M98 74 H110 M186 74 H198 M274 74 H286 M362 74 H374 M444 74 H456', '#8A94A3', 1.8),
      // Verification & sign-off bar
      svgBlock(72, 126, 176, 34, 'Simulation & Verification', { stroke: '#3B6E5B', size: 9 }),
      svgBlock(288, 126, 180, 34, 'STA · DRC · LVS Sign-off', { stroke: '#E09F5A', fill: '#1E1912', color: '#F2CFA0', size: 9 }),
      svgDashed('M148 94 V126 M236 94 V126 M324 94 V126 M409 94 V126 M487 94 V126', '#3B424D', 1.3, '3 3'),
      svgLabel(270, 186, 'Front-end defines behaviour (RTL); back-end turns netlists into verified silicon masks.', { color: '#9BA5B4', size: 9 }),
    ].join(''),
  }),

  'nmos-cross-section': ({ title = 'Planar NMOS transistor cross-section showing P-substrate, N+ source/drain, gate oxide, and inversion channel' } = {}) => svgFrame({
    viewBox: '0 0 520 220',
    title,
    body: [
      // P-type substrate
      '<rect x="64" y="106" width="392" height="80" rx="2" fill="#14191E" stroke="#3B6E5B" stroke-width="1.8" />',
      svgLabel(260, 166, 'P-type Silicon Substrate (Body)', { color: '#9BA5B4', size: 10 }),
      // N+ Source and Drain wells
      '<rect x="92" y="106" width="96" height="36" fill="#1E1912" stroke="#E09F5A" stroke-width="1.6" />',
      '<rect x="332" y="106" width="96" height="36" fill="#1E1912" stroke="#E09F5A" stroke-width="1.6" />',
      svgLabel(140, 129, 'n+ Source', { color: '#F2CFA0', size: 9.5 }),
      svgLabel(380, 129, 'n+ Drain', { color: '#F2CFA0', size: 9.5 }),
      // Inversion channel
      '<rect x="188" y="106" width="144" height="12" fill="#34D399" opacity="0.38" />',
      svgLabel(260, 132, 'Induced n-channel', { color: '#34D399', size: 8.5 }),
      svgLabel(260, 144, '(V_GS > V_th)', { color: '#34D399', size: 8 }),
      // Gate oxide (SiO2)
      '<rect x="186" y="92" width="148" height="14" fill="#2A3038" stroke="#9AA4B2" stroke-width="1.2" />',
      svgLabel(448, 102, 'Oxide', { anchor: 'end', color: '#9AA4B2', size: 8 }),
      // Gate electrode
      '<rect x="196" y="62" width="128" height="30" fill="#162B23" stroke="#34D399" stroke-width="1.8" />',
      svgLabel(260, 81, 'Gate (Poly / Metal)', { color: '#EEF1F4', size: 9.5 }),
      // Contacts
      svgWire('M140 106 V44 M260 62 V38 M380 106 V44', '#DCE2EA', 1.8),
      svgLabel(140, 36, 'Source (S)', { color: '#E09F5A', size: 9.5 }),
      svgLabel(260, 28, 'Gate (G)', { color: '#34D399', size: 9.5 }),
      svgLabel(380, 36, 'Drain (D)', { color: '#E09F5A', size: 9.5 }),
      svgLabel(260, 206, 'Higher W/L widens current path; shorter channel L raises speed and leakage.', { color: '#8A94A3', size: 9 }),
    ].join(''),
  }),

  'cmos-nand-nor': ({ title = '2-input CMOS NAND gate showing parallel PMOS pull-up and series NMOS pull-down networks' } = {}) => svgFrame({
    viewBox: '0 0 520 235',
    title,
    body: [
      svgLabel(260, 22, '2-INPUT CMOS NAND GATE  (Y = ¬(A·B))', { color: '#34D399', size: 9.5 }),
      // VDD rail
      svgWire('M150 40 H310', '#34D399', 2.2),
      svgLabel(322, 44, 'VDD', { anchor: 'start', color: '#34D399', size: 9.5 }),
      // Pull-up parallel PMOS
      svgWire('M188 40 V54 M272 40 V54 M188 92 V108 H272 V92 M230 108 H366'),
      svgBlock(154, 54, 68, 38, 'PMOS A', { stroke: '#34D399', size: 8.5 }),
      svgBlock(238, 54, 68, 38, 'PMOS B', { stroke: '#34D399', size: 8.5 }),
      svgNode(230, 108, 4, '#34D399'),
      svgLabel(374, 112, 'Y = ¬(A·B)', { anchor: 'start', color: '#E09F5A', size: 10 }),
      // Pull-down series NMOS
      svgWire('M230 108 V124 M230 160 V172 M230 206 V220'),
      svgBlock(196, 124, 68, 36, 'NMOS A', { stroke: '#E09F5A', fill: '#1E1912', color: '#F2CFA0', size: 8.5 }),
      svgBlock(196, 172, 68, 34, 'NMOS B', { stroke: '#E09F5A', fill: '#1E1912', color: '#F2CFA0', size: 8.5 }),
      svgWire('M216 220 H244', '#5B9A82', 2),
      svgLabel(256, 224, 'GND', { anchor: 'start', color: '#9AA4B2', size: 9 }),
      // Annotations
      svgLabel(44, 68, 'Pull-Up:', { anchor: 'start', color: '#34D399', size: 8.5 }),
      svgLabel(44, 82, 'Parallel', { anchor: 'start', color: '#34D399', size: 8.5 }),
      svgLabel(44, 168, 'Pull-Down: Series', { anchor: 'start', color: '#E09F5A', size: 8.5 }),
      svgLabel(374, 152, 'Y = 0 only when', { anchor: 'start', color: '#9BA5B4', size: 8.5 }),
      svgLabel(374, 166, 'BOTH A=1 and B=1.', { anchor: 'start', color: '#9BA5B4', size: 8.5 }),
    ].join(''),
  }),

  'cmos-fab-steps': ({ title = 'Core planar CMOS wafer fabrication steps from oxidation to metallization' } = {}) => svgFrame({
    viewBox: '0 0 540 190',
    title,
    body: [
      svgLabel(270, 26, 'CORE CMOS WAFER FABRICATION SEQUENCE', { color: '#34D399', size: 9.5 }),
      svgBlock(18, 56, 86, 56, '1. Oxidation', { stroke: '#3B6E5B', size: 8.5 }),
      svgBlock(120, 56, 86, 56, '2. Lithography', { stroke: '#34D399', size: 8.5 }),
      svgBlock(222, 56, 86, 56, '3. Etching', { stroke: '#E09F5A', fill: '#1E1912', color: '#F2CFA0', size: 8.5 }),
      svgBlock(324, 56, 86, 56, '4. Ion Implant', { stroke: '#34D399', size: 8.5 }),
      svgBlock(426, 56, 96, 56, '5. Metallization', { stroke: '#E09F5A', fill: '#1E1912', color: '#F2CFA0', size: 8.5 }),
      svgWire('M104 84 H120 M206 84 H222 M308 84 H324 M410 84 H426', '#8A94A3', 1.8),
      svgLabel(61, 134, 'Grow SiO₂', { color: '#9BA5B4', size: 8 }),
      svgLabel(163, 134, 'UV mask pattern', { color: '#9BA5B4', size: 8 }),
      svgLabel(265, 134, 'Remove oxide/Si', { color: '#9BA5B4', size: 8 }),
      svgLabel(367, 134, 'Dope n+ / p+', { color: '#9BA5B4', size: 8 }),
      svgLabel(474, 134, 'Cu/Al layers', { color: '#9BA5B4', size: 8 }),
      svgLabel(270, 168, 'Repeated dozens of times across stacked metal layers (M1–M10+) on silicon wafers.', { color: '#8A94A3', size: 8.5 }),
    ].join(''),
  }),

  'cmos-ppa-timing': ({ title = 'VLSI Power-Performance-Area trade-off triangle and timing slack relation' } = {}) => svgFrame({
    viewBox: '0 0 540 215',
    title,
    body: [
      // Left: PPA triangle
      '<polygon points="146,42 56,174 236,174" fill="#13181D" stroke="#34D399" stroke-width="1.9" />',
      svgLabel(146, 32, 'PERFORMANCE (Speed / f_max)', { color: '#34D399', size: 9 }),
      svgLabel(56, 194, 'POWER', { color: '#E09F5A', size: 9.5 }),
      svgLabel(236, 194, 'AREA', { color: '#DCE2EA', size: 9.5 }),
      svgLabel(146, 136, 'PPA', { color: '#EEF1F4', size: 12 }),
      svgLabel(146, 152, 'trade-off', { color: '#8A94A3', size: 8.5 }),
      svgDashed('M280 22 V198', '#282E36', 1.2, '4 4'),
      // Right: Timing slack & power equation summary
      svgLabel(410, 44, 'TIMING SLACK & POWER', { color: '#E09F5A', size: 9.5 }),
      svgBlock(304, 62, 212, 34, 'Slack = Required − Arrival', { stroke: '#34D399', size: 9 }),
      svgBlock(304, 108, 212, 34, 'P_dyn = α · C_L · VDD² · f', { stroke: '#E09F5A', fill: '#1E1912', color: '#F2CFA0', size: 9 }),
      svgBlock(304, 154, 212, 34, 't_pd ≈ 0.69 · R_on · C_L', { stroke: '#3B6E5B', size: 9 }),
      svgLabel(410, 204, 'Negative slack = timing violation.', { color: '#F49A9F', size: 8.5 }),
    ].join(''),
  }),

  'meter-hookup': ({ title = 'Safe multimeter hookup: voltmeter connected in parallel and ammeter connected in series' } = {}) => svgFrame({
    viewBox: '0 0 540 220',
    title,
    body: [
      // Left: Voltmeter (Parallel)
      svgLabel(132, 24, 'VOLTMETER — PARALLEL', { color: '#34D399', size: 9.5 }),
      svgWire('M52 158 V66 H208 V158 H52'),
      svgBlock(102, 50, 56, 32, 'Load', { stroke: '#3B6E5B', size: 9.5 }),
      svgWire('M80 66 V118 H108 M152 118 H180 V66', '#34D399', 1.8),
      '<circle cx="130" cy="118" r="22" fill="#15191F" stroke="#34D399" stroke-width="2" />',
      svgLabel(130, 122, 'V', { color: '#34D399', size: 12 }),
      svgLabel(132, 182, 'High Z (≈ 10 MΩ) — minimal load', { color: '#9BA5B4', size: 8.5 }),
      svgLabel(132, 198, 'Measure across two nodes.', { color: '#34D399', size: 8.5 }),

      svgDashed('M270 18 V204', '#282E36', 1.2, '4 4'),

      // Right: Ammeter (Series)
      svgLabel(406, 24, 'AMMETER — SERIES', { color: '#E09F5A', size: 9.5 }),
      svgWire('M324 158 V66 H344 M388 66 H408 M464 66 H484 V158 H324'),
      '<circle cx="366" cy="66" r="22" fill="#1E1912" stroke="#E09F5A" stroke-width="2" />',
      svgLabel(366, 70, 'A', { color: '#E09F5A', size: 12 }),
      svgBlock(408, 50, 56, 32, 'Load', { stroke: '#3B6E5B', size: 9.5 }),
      svgLabel(406, 182, 'Very low R — break loop to insert!', { color: '#9BA5B4', size: 8.5 }),
      svgLabel(406, 198, 'Never connect across supply (shorts!)', { color: '#F49A9F', size: 8.5 }),
    ].join(''),
  }),

  'psu-block-diagram': ({ title = 'Complete regulated DC power supply chain from AC input through rectification, filtering, regulation, and decoupling' } = {}) => svgFrame({
    viewBox: '0 0 540 185',
    title,
    body: [
      svgLabel(270, 26, 'REGULATED DC POWER SUPPLY ARCHITECTURE', { color: '#34D399', size: 9.5 }),
      svgBlock(18, 60, 82, 48, 'AC / Transf.', { stroke: '#3B6E5B', size: 8.5 }),
      svgBlock(116, 60, 88, 48, 'Bridge Rect.', { stroke: '#E09F5A', fill: '#1E1912', color: '#F2CFA0', size: 8.5 }),
      svgBlock(220, 60, 82, 48, 'Bulk Cap C', { stroke: '#34D399', size: 8.5 }),
      svgBlock(318, 60, 96, 48, 'Linear / Buck', { stroke: '#34D399', size: 8.5 }),
      svgBlock(430, 60, 92, 48, 'Decoupling + Load', { stroke: '#E09F5A', fill: '#1E1912', color: '#F2CFA0', size: 7.5 }),
      svgWire('M100 84 H116 M204 84 H220 M302 84 H318 M414 84 H430', '#8A94A3', 1.8),
      svgLabel(59, 128, 'Step down', { color: '#9BA5B4', size: 8 }),
      svgLabel(160, 128, 'Pulsating DC', { color: '#9BA5B4', size: 8 }),
      svgLabel(261, 128, 'Smoothed + ΔV', { color: '#9BA5B4', size: 8 }),
      svgLabel(366, 128, 'Steady rail', { color: '#9BA5B4', size: 8 }),
      svgLabel(476, 128, '100 nF local', { color: '#9BA5B4', size: 8 }),
      svgLabel(270, 162, 'Always fuse mains inputs and keep high-voltage AC isolated from low-voltage logic.', { color: '#F49A9F', size: 8.5 }),
    ].join(''),
  }),

  'ce-amplifier': ({ title = 'Practical voltage-divider-biased common-emitter NPN amplifier stage' } = {}) => svgFrame({
    viewBox: '0 0 520 230',
    title,
    body: [
      svgWire('M120 34 H320 M120 34 V72 M120 110 V142 M120 180 V206 M320 34 V64 M320 100 V116 M320 156 V170 M320 202 V206 M120 206 H320'),
      // Coupling caps
      svgWire('M36 126 H66 M74 126 H120 M66 112 V140 M74 112 V140', '#34D399', 1.8),
      svgWire('M320 108 H382 M390 108 H438 M382 94 V122 M390 94 V122', '#E09F5A', 1.8),
      // Resistors
      svgBlock(102, 72, 36, 38, 'R1', { stroke: '#3B6E5B', size: 9 }),
      svgBlock(102, 142, 36, 38, 'R2', { stroke: '#3B6E5B', size: 9 }),
      svgBlock(302, 64, 36, 36, 'RC', { stroke: '#E09F5A', fill: '#1E1912', color: '#F2CFA0', size: 9 }),
      svgBlock(302, 170, 36, 32, 'RE', { stroke: '#3B6E5B', size: 9 }),
      // BJT block
      svgWire('M120 126 H286'),
      '<circle cx="312" cy="136" r="22" fill="#15191F" stroke="#34D399" stroke-width="1.8" />',
      svgLabel(312, 140, 'NPN', { color: '#34D399', size: 8.5 }),
      svgNode(120, 126, 3.5, '#34D399'),
      svgNode(320, 108, 3.5, '#E09F5A'),
      svgLabel(32, 130, 'V_in', { anchor: 'end', color: '#34D399', size: 9.5 }),
      svgLabel(70, 104, 'C_in', { color: '#34D399', size: 8.5 }),
      svgLabel(386, 86, 'C_out', { color: '#E09F5A', size: 8.5 }),
      svgLabel(444, 112, 'V_out', { anchor: 'start', color: '#E09F5A', size: 9.5 }),
      svgLabel(220, 24, '+VCC', { color: '#E09F5A', size: 9.5 }),
      svgLabel(220, 222, 'AC gain Av ≈ −RC / RE (unbypassed) · 180° inverted', { color: '#9BA5B4', size: 9 }),
    ].join(''),
  }),

  'pcb-layout-decoupling': ({ title = 'Practical PCB decoupling capacitor placement close to IC power and ground pins' } = {}) => svgFrame({
    viewBox: '0 0 540 205',
    title,
    body: [
      svgLabel(270, 24, 'PCB LAYOUT: DECOUPLING CAPACITOR PLACEMENT', { color: '#34D399', size: 9.5 }),
      // Good side
      '<rect x="28" y="40" width="230" height="136" rx="4" fill="#12161B" stroke="#34D399" stroke-width="1.5" />',
      svgLabel(143, 58, 'GOOD — Tight low-inductance loop', { color: '#34D399', size: 9 }),
      svgBlock(154, 80, 76, 68, 'IC', { stroke: '#34D399', size: 11 }),
      svgBlock(72, 96, 48, 34, '100nF', { stroke: '#E09F5A', fill: '#1E1912', color: '#F2CFA0', size: 8.5 }),
      svgWire('M120 104 H154 M120 122 H154 M52 104 H72 M52 122 H72', '#34D399', 2),
      svgLabel(143, 166, 'Short traces right next to VCC/GND pins', { color: '#9BA5B4', size: 8.5 }),
      // Poor side
      '<rect x="282" y="40" width="230" height="136" rx="4" fill="#211517" stroke="#F07178" stroke-width="1.5" />',
      svgLabel(397, 58, 'POOR — Long trace inductance', { color: '#F49A9F', size: 9 }),
      svgBlock(418, 80, 70, 68, 'IC', { stroke: '#F07178', fill: '#1D1415', size: 11 }),
      svgBlock(298, 96, 46, 34, '100nF', { stroke: '#8A94A3', size: 8.5 }),
      svgWire('M344 104 H368 V74 H406 V104 H418 M344 122 H374 V154 H408 V122 H418', '#F07178', 1.8),
      svgLabel(397, 166, 'Long detours add ringing & EMI noise', { color: '#F5C4C7', size: 8.5 }),
      svgLabel(270, 194, 'Keep high-current return paths short over a continuous ground plane.', { color: '#8A94A3', size: 8.5 }),
    ].join(''),
  }),

  'fault-diagnosis-flow': ({ title = 'Systematic bench circuit troubleshooting flowchart from visual check to fault isolation' } = {}) => svgFrame({
    viewBox: '0 0 540 190',
    title,
    body: [
      svgLabel(270, 26, 'SYSTEMATIC BENCH TROUBLESHOOTING SEQUENCE', { color: '#34D399', size: 9.5 }),
      svgBlock(18, 60, 88, 52, '1. Visual', { stroke: '#3B6E5B', size: 8.5 }),
      svgBlock(122, 60, 88, 52, '2. Power-Off', { stroke: '#34D399', size: 8.5 }),
      svgBlock(226, 60, 88, 52, '3. DC Rails', { stroke: '#E09F5A', fill: '#1E1912', color: '#F2CFA0', size: 8.5 }),
      svgBlock(330, 60, 92, 52, '4. Signal Trace', { stroke: '#34D399', size: 8.5 }),
      svgBlock(438, 60, 84, 52, '5. Fix & Retest', { stroke: '#E09F5A', fill: '#1E1912', color: '#F2CFA0', size: 8.5 }),
      svgWire('M106 86 H122 M210 86 H226 M314 86 H330 M422 86 H438', '#8A94A3', 1.8),
      svgLabel(62, 134, 'Polarity/burn', { color: '#9BA5B4', size: 8 }),
      svgLabel(166, 134, 'Short/continuity', { color: '#9BA5B4', size: 8 }),
      svgLabel(270, 134, 'VCC / GND check', { color: '#9BA5B4', size: 8 }),
      svgLabel(376, 134, 'Scope / split', { color: '#9BA5B4', size: 8 }),
      svgLabel(480, 134, 'Confirm root', { color: '#9BA5B4', size: 8 }),
      svgLabel(270, 168, 'Change ONE thing at a time — never swap parts blindly before finding the root cause.', { color: '#34D399', size: 8.5 }),
    ].join(''),
  }),
});

export function renderDiagram(id, options = {}) {
  const template = DIAGRAM_TEMPLATES[id];
  if (!template) return null;
  return template(options);
}

export function listDiagramIds() {
  return Object.keys(DIAGRAM_TEMPLATES);
}

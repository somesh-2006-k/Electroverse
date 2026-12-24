import { ModelBuilder } from '../modelKit.js';
export function createModel() {
  const b = new ModelBuilder('P-channel power MOSFET, TO-220 reference package');
  b.box('TO-220 molded body', [0, 0.1, 0], [0.84, 0.82, 0.34], '#252829', { roughness: 0.38 });
  b.box('Metal mounting tab', [0, 0.67, -0.01], [0.88, 0.36, 0.12], '#aab3b2', { metalness: 0.78, roughness: 0.26 });
  b.cylinder('Mounting hole', [0, 0.7, 0.055], 0.105, 0.025, '#343b3b', 'z');
  b.box('Package model marker', [0, 0.1, 0.18], [0.25, 0.12, 0.025], '#7d3940');
  ['pmos-gate', 'pmos-drain', 'pmos-source'].forEach((id, i) => b.terminal('p-channel-mosfet', id, [-0.25 + i * 0.25, -0.58, 0], { length: 0.64, radius: 0.035 }));
  return b.finish();
}

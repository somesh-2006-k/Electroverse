import { ModelBuilder } from '../modelKit.js';
export function createModel() {
  const b = new ModelBuilder('Single-row 1×6 through-hole pin header reference');
  b.box('Molded header strip', [0, 0, 0], [1.42, 0.14, 0.24], '#202727', { roughness: 0.5 });
  for (let i = 0; i < 6; i += 1) {
    const x = -0.6 + i * 0.24;
    b.terminal('pin-header', `header-pin-${i + 1}`, [x, 0.19, 0], { length: 0.5, radius: 0.045 });
    b.cylinder(`Solder tail ${i + 1}`, [x, -0.34, 0], 0.035, 0.5, '#b9c3c2', 'y', { metalness: 0.72 });
  }
  return b.finish();
}

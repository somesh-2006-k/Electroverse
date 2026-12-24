import { ModelBuilder } from '../modelKit.js';
export function createModel() {
  const b = new ModelBuilder('Red through-hole LED');
  b.cylinder('LED flange', [0, -0.03, 0], 0.29, 0.13, '#8b2425', 'y');
  b.sphere('Red diffused LED lens', [0, 0.22, 0], 0.29, '#e33337', [1, 1.13, 1], { roughness: 0.18, metalness: 0.03 });
  b.terminal('red-led', 'led-anode', [-0.12, -0.53, 0], { length: 0.76, radius: 0.025 });
  b.terminal('red-led', 'led-cathode', [0.12, -0.53, 0], { length: 0.6, radius: 0.025 });
  return b.finish();
}

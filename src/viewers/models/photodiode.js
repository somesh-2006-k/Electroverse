import { ModelBuilder } from '../modelKit.js';
export function createModel() {
  const b = new ModelBuilder('Light-sensitive photodiode package');
  b.cylinder('Photodiode package rim', [0, 0.05, 0], 0.34, 0.17, '#343d3e', 'y', { roughness: 0.3 });
  b.sphere('Optical window', [0, 0.19, 0], 0.27, '#426d6a', [1, 0.62, 1], { roughness: 0.11, metalness: 0.13 });
  b.terminal('photodiode', 'photo-anode', [-0.12, -0.48, 0], { length: 0.66, radius: 0.024 });
  b.terminal('photodiode', 'photo-cathode', [0.12, -0.48, 0], { length: 0.66, radius: 0.024 });
  return b.finish();
}

import { ModelBuilder } from '../modelKit.js';
export function createModel() {
  const b = new ModelBuilder('Cadmium-sulfide photoresistor, LDR');
  b.cylinder('Ceramic disc base', [0, 0.05, 0], 0.42, 0.13, '#dfbd69', 'y');
  b.torus('Photoresistor serpentine track', [0, 0.125, 0], 0.27, 0.055, '#6c4930', [0, 0, 0]);
  b.cylinder('Protective transparent coating', [0, 0.145, 0], 0.34, 0.045, '#8d9b92', 'y', { roughness: 0.12, metalness: 0.08 });
  b.terminal('ldr', 'ldr-lead-1', [-0.17, -0.48, 0], { length: 0.68, radius: 0.025 });
  b.terminal('ldr', 'ldr-lead-2', [0.17, -0.48, 0], { length: 0.68, radius: 0.025 });
  return b.finish();
}

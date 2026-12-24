import { ModelBuilder } from '../modelKit.js';
export function createModel() {
  const b = new ModelBuilder('Radial ceramic disc capacitor');
  b.cylinder('Glazed ceramic disc', [0, 0.05, 0], 0.48, 0.16, '#a94739', 'y', { roughness: 0.34 });
  b.cylinder('Printed disc face', [0, 0.137, 0], 0.39, 0.018, '#c86652', 'y');
  b.terminal('ceramic-capacitor', 'ceramic-lead-1', [-0.14, -0.51, 0], { length: 0.68 });
  b.terminal('ceramic-capacitor', 'ceramic-lead-2', [0.14, -0.51, 0], { length: 0.68 });
  return b.finish();
}

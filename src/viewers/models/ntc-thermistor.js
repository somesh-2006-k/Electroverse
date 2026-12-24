import { ModelBuilder } from '../modelKit.js';
export function createModel() {
  const b = new ModelBuilder('Epoxy bead NTC thermistor');
  b.sphere('NTC sensing bead', [0, 0.12, 0], 0.31, '#262b2c', [1, 0.9, 0.82], { roughness: 0.25 });
  b.terminal('ntc-thermistor', 'ntc-lead-1', [-0.12, -0.36, 0], { length: 0.72, radius: 0.025 });
  b.terminal('ntc-thermistor', 'ntc-lead-2', [0.12, -0.36, 0], { length: 0.72, radius: 0.025 });
  return b.finish();
}

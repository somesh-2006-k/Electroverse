import { ModelBuilder } from '../modelKit.js';
export function createModel() {
  const b = new ModelBuilder('Axial rectifier diode');
  b.cylinder('Black epoxy diode body', [0, 0, 0], 0.2, 0.94, '#25292a', 'x', { roughness: 0.28 });
  b.cylinder('Cathode polarity band', [0.39, 0, 0], 0.204, 0.12, '#dedbd0', 'x', { roughness: 0.35 });
  b.terminal('rectifier-diode', 'diode-anode', [-0.93, 0, 0], { axis: 'x', length: 0.78, radius: 0.025 });
  b.terminal('rectifier-diode', 'diode-cathode', [0.93, 0, 0], { axis: 'x', length: 0.78, radius: 0.025 });
  return b.finish();
}

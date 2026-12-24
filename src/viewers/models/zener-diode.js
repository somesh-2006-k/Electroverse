import { ModelBuilder } from '../modelKit.js';
export function createModel() {
  const b = new ModelBuilder('Axial Zener reference diode');
  b.cylinder('Zener glass or epoxy body', [0, 0, 0], 0.18, 0.82, '#25292c', 'x');
  b.cylinder('Cathode identification band', [0.34, 0, 0], 0.185, 0.1, '#d4d0c3', 'x');
  b.terminal('zener-diode', 'zener-anode', [-0.87, 0, 0], { axis: 'x', length: 0.78, radius: 0.024 });
  b.terminal('zener-diode', 'zener-cathode', [0.87, 0, 0], { axis: 'x', length: 0.78, radius: 0.024 });
  return b.finish();
}

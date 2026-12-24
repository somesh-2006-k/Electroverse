import { ModelBuilder } from '../modelKit.js';
export function createModel() {
  const b = new ModelBuilder('Axial Schottky diode');
  b.cylinder('Molded Schottky package', [0, 0, 0], 0.23, 0.87, '#222728', 'x', { roughness: 0.32 });
  b.cylinder('Cathode silver band', [0.35, 0, 0], 0.235, 0.11, '#d9dedc', 'x', { metalness: 0.36, roughness: 0.25 });
  b.terminal('schottky-diode', 'schottky-anode', [-0.92, 0, 0], { axis: 'x', length: 0.78, radius: 0.026 });
  b.terminal('schottky-diode', 'schottky-cathode', [0.92, 0, 0], { axis: 'x', length: 0.78, radius: 0.026 });
  return b.finish();
}

import { ModelBuilder, addBoard } from '../modelKit.js';
export function createModel() {
  const b = new ModelBuilder('HC-05 Bluetooth serial module');
  addBoard(b, 'HC-05 carrier', { width: 1.55, depth: 1.02, color: '#1a644e', thickness: 0.13 });
  b.box('Bluetooth RF can', [0, 0.2, -0.18], [1.15, 0.22, 0.64], '#b7bfbd', { metalness: 0.68, roughness: 0.3 });
  b.box('Printed antenna area', [0, 0.33, -0.47], [0.8, 0.035, 0.08], '#d7d8ce');
  b.cylinder('Status LED', [0.53, 0.2, 0.34], 0.08, 0.08, '#2c9ee3', 'y', { emissive: '#145c88' });
  ['hc05-vcc', 'hc05-gnd', 'hc05-txd', 'hc05-rxd', 'hc05-key', 'hc05-state'].forEach((id, i) => b.terminal('hc05-bluetooth-module', id, [-0.55 + i * 0.22, -0.22, 0.43], { length: 0.36, radius: 0.03 }));
  return b.finish();
}

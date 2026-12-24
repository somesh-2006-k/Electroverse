import { ModelBuilder, addBoard } from '../modelKit.js';
export function createModel() {
  const b = new ModelBuilder('PIR motion sensor module with Fresnel lens');
  addBoard(b, 'PIR sensor', { width: 1.5, depth: 1.15, color: '#b9b9a8', thickness: 0.12 });
  b.cylinder('PIR metal sensor can', [0, 0.19, -0.13], 0.3, 0.28, '#aeb8b5', 'y', { metalness: 0.7 });
  b.sphere('White Fresnel dome lens', [0, 0.48, -0.13], 0.54, '#e5e8df', [1, 0.76, 1], { roughness: 0.2 });
  b.cylinder('Sensitivity adjustment', [-0.4, 0.19, 0.32], 0.13, 0.2, '#252b2c');
  b.cylinder('Delay adjustment', [0.4, 0.19, 0.32], 0.13, 0.2, '#252b2c');
  ['pir-vcc', 'pir-out', 'pir-gnd'].forEach((id, i) => b.terminal('pir-sensor', id, [-0.3 + i * 0.3, -0.24, 0.53], { length: 0.38, radius: 0.035 }));
  return b.finish();
}

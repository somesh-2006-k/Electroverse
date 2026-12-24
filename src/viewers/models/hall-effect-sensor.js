import { ModelBuilder } from '../modelKit.js';
export function createModel() {
  const b = new ModelBuilder('Hall-effect sensor in representative TO-92 package');
  b.sphere('Hall sensor molded package', [0, 0.13, 0], 0.4, '#202729', [1, 1, 0.74]);
  b.box('Flat sensor face', [0, 0.12, 0.28], [0.58, 0.38, 0.08], '#262e30');
  ['hall-vcc', 'hall-gnd', 'hall-out'].forEach((id, i) => b.terminal('hall-effect-sensor', id, [-0.2 + i * 0.2, -0.47, 0], { length: 0.7, radius: 0.026 }));
  return b.finish();
}

import { ModelBuilder } from '../modelKit.js';
export function createModel() {
  const b = new ModelBuilder('Four-terminal bridge rectifier block');
  b.box('Molded bridge rectifier package', [0, 0.04, 0], [1.52, 0.82, 1.08], '#202729', { roughness: 0.48 });
  b.box('Metal mounting tab', [0, 0.5, 0], [0.92, 0.15, 0.56], '#aeb7b6', { metalness: 0.78, roughness: 0.25 });
  b.cylinder('Mounting hole', [0, 0.59, 0], 0.1, 0.025, '#303737', 'y');
  const ids = ['bridge-ac-1', 'bridge-ac-2', 'bridge-positive', 'bridge-negative'];
  ids.forEach((id, i) => b.terminal('bridge-rectifier', id, [-0.48 + i * 0.32, -0.55, 0], { length: 0.62, radius: 0.04 }));
  return b.finish();
}

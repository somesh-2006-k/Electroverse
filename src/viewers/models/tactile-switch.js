import { ModelBuilder } from '../modelKit.js';
export function createModel() {
  const b = new ModelBuilder('Through-hole tactile pushbutton switch');
  b.box('Switch base', [0, 0, 0], [0.82, 0.34, 0.82], '#252b2c', { roughness: 0.48 });
  b.cylinder('Metal actuator collar', [0, 0.205, 0], 0.28, 0.12, '#9ca6a6', 'y', { metalness: 0.7, roughness: 0.26 });
  b.cylinder('Push actuator', [0, 0.34, 0], 0.205, 0.18, '#24292a', 'y');
  [[-0.3, -0.24, -0.3], [-0.3, -0.24, 0.3], [0.3, -0.24, -0.3], [0.3, -0.24, 0.3]].forEach((p, i) => b.terminal('tactile-switch', `tact-${i < 2 ? '1' : '2'}${i % 2 ? 'b' : 'a'}`, p, { length: 0.34, radius: 0.035 }));
  return b.finish();
}

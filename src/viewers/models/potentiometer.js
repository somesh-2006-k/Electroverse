import { ModelBuilder } from '../modelKit.js';
export function createModel() {
  const b = new ModelBuilder('Rotary panel potentiometer');
  b.cylinder('Metal mounting bushing', [0, 0.2, 0], 0.35, 0.42, '#9ca7a7', 'y', { metalness: 0.82, roughness: 0.22 });
  b.cylinder('Threaded body', [0, -0.1, 0], 0.42, 0.48, '#242b2c', 'y');
  b.cylinder('Rotary shaft', [0, 0.58, 0], 0.13, 0.62, '#b9c1c0', 'y', { metalness: 0.82, roughness: 0.23 });
  b.torus('Shaft grip ring', [0, 0.83, 0], 0.13, 0.018, '#d1d5d2', [0, 0, 0], { metalness: 0.8 });
  ['pot-ccw', 'pot-wiper', 'pot-cw'].forEach((id, i) => b.terminal('potentiometer', id, [-0.24 + i * 0.24, -0.51, 0], { length: 0.42, radius: 0.035 }));
  return b.finish();
}

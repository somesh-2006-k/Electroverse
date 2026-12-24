import { ModelBuilder } from '../modelKit.js';
export function createModel() {
  const b = new ModelBuilder('Two-position screw terminal block');
  b.box('Green insulating terminal housing', [0, 0, 0], [1.28, 0.74, 0.82], '#25745b', { roughness: 0.55 });
  for (let i = 0; i < 2; i += 1) {
    const x = -0.32 + i * 0.64;
    b.cylinder(`Terminal screw head ${i + 1}`, [x, 0.39, 0], 0.2, 0.09, '#aeb8b7', 'y', { metalness: 0.78, roughness: 0.25 });
    b.box(`Screw slot ${i + 1}`, [x, 0.44, 0], [0.2, 0.02, 0.04], '#515b5a');
    b.terminal('terminal-block', `terminal-${i + 1}`, [x, -0.41, 0], { axis: 'y', length: 0.16, radius: 0.12, color: '#d4d8d6' });
  }
  return b.finish();
}

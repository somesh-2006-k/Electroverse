import { ModelBuilder } from '../modelKit.js';
export function createModel() {
  const b = new ModelBuilder('LM317 adjustable regulator, common TO-220 package');
  b.box('TO-220 molded regulator body', [0, 0.05, 0], [0.78, 0.72, 0.32], '#202627');
  b.box('Metal heat-sink tab', [0, 0.58, 0], [0.82, 0.38, 0.1], '#adb5b4', { metalness: 0.79, roughness: 0.25 });
  b.cylinder('Tab mounting hole', [0, 0.61, 0.06], 0.105, 0.025, '#323a3a', 'z');
  ['lm317-adjust', 'lm317-out', 'lm317-in'].forEach((id, i) => b.terminal('lm317-regulator', id, [-0.24 + i * 0.24, -0.55, 0], { length: 0.62, radius: 0.035 }));
  return b.finish();
}

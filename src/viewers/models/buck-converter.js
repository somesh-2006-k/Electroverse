import { ModelBuilder, addBoard } from '../modelKit.js';
export function createModel() {
  const b = new ModelBuilder('Buck converter module');
  addBoard(b, 'Buck converter', { width: 2.22, depth: 1.24, color: '#11614c', thickness: 0.13 });
  b.cylinder('Shielded power inductor', [-0.18, 0.24, -0.12], 0.34, 0.32, '#323b3a', 'y');
  b.torus('Inductor top rim', [-0.18, 0.42, -0.12], 0.29, 0.035, '#727c79');
  b.box('Switching regulator IC', [0.48, 0.17, 0.04], [0.36, 0.14, 0.36], '#252b2c');
  b.cylinder('Output capacitor', [0.78, 0.25, -0.36], 0.17, 0.32, '#1c2526');
  ['buck-vin', 'buck-gnd-in', 'buck-vout', 'buck-gnd-out'].forEach((id, i) => b.terminal('buck-converter', id, [-0.8 + (i % 2) * 1.6, -0.22, i < 2 ? -0.45 : 0.45], { length: 0.38, radius: 0.045 }));
  return b.finish();
}

import { ModelBuilder, addBoard } from '../modelKit.js';
export function createModel() {
  const b = new ModelBuilder('Boost converter module');
  addBoard(b, 'Boost converter', { width: 2.16, depth: 1.26, color: '#176348', thickness: 0.14 });
  b.cylinder('Boost inductor', [-0.18, 0.25, -0.12], 0.34, 0.34, '#353c3b', 'y');
  b.torus('Inductor cap seam', [-0.18, 0.43, -0.12], 0.29, 0.035, '#737b78');
  b.box('Boost switching IC', [0.48, 0.18, 0.1], [0.34, 0.14, 0.34], '#222829');
  b.cylinder('Input electrolytic capacitor', [-0.72, 0.25, 0.38], 0.16, 0.32, '#263a3c');
  ['boost-vin', 'boost-gnd-in', 'boost-vout', 'boost-gnd-out'].forEach((id, i) => b.terminal('boost-converter', id, [-0.82 + (i % 2) * 1.64, -0.23, i < 2 ? -0.46 : 0.46], { length: 0.38, radius: 0.045 }));
  return b.finish();
}

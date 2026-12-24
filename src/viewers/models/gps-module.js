import { ModelBuilder, addBoard } from '../modelKit.js';
export function createModel() {
  const b = new ModelBuilder('GNSS GPS receiver module with patch antenna');
  addBoard(b, 'GPS receiver', { width: 1.72, depth: 1.62, color: '#b5a553', thickness: 0.12 });
  b.box('Ceramic patch antenna', [0, 0.2, -0.2], [1.18, 0.22, 1.02], '#ddd8c5', { roughness: 0.62 });
  b.box('GNSS receiver shield', [0.52, 0.18, 0.51], [0.38, 0.16, 0.34], '#b9c1bf', { metalness: 0.65 });
  b.cylinder('U.FL antenna socket', [-0.52, 0.2, 0.54], 0.12, 0.12, '#d7d9d4', 'y', { metalness: 0.78 });
  ['gps-vcc', 'gps-gnd', 'gps-tx', 'gps-rx'].forEach((id, i) => b.terminal('gps-module', id, [-0.36 + i * 0.24, -0.23, 0.68], { length: 0.35, radius: 0.032 }));
  b.selectableObject('gps-antenna', b.box('Patch antenna selection surface', [0, 0.33, -0.2], [1.2, 0.05, 1.04], '#d5d0be'));
  return b.finish();
}

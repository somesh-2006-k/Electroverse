import { ModelBuilder, addBoard } from '../modelKit.js';
export function createModel() {
  const b = new ModelBuilder('Single-channel electromechanical relay module');
  addBoard(b, 'Relay module', { width: 2.12, depth: 1.38, color: '#1b684d', thickness: 0.14 });
  b.box('Blue relay housing', [0, 0.28, -0.1], [1.2, 0.65, 0.86], '#24599b', { roughness: 0.48 });
  b.box('Input optocoupler', [-0.72, 0.2, 0.42], [0.32, 0.18, 0.28], '#252b2c');
  b.box('Flyback diode', [-0.45, 0.2, 0.42], [0.24, 0.13, 0.17], '#202729');
  ['relay-vcc', 'relay-gnd', 'relay-in'].forEach((id, i) => b.terminal('relay-module', id, [-0.72 + i * 0.22, -0.22, 0.57], { length: 0.34, radius: 0.035 }));
  ['relay-com', 'relay-no', 'relay-nc'].forEach((id, i) => {
    b.box(`Screw terminal position ${i + 1}`, [0.65, 0.22, -0.48 + i * 0.38], [0.48, 0.42, 0.32], '#273837');
    b.terminal('relay-module', id, [0.65, -0.26, -0.48 + i * 0.38], { length: 0.3, radius: 0.04 });
  });
  return b.finish();
}

import { ModelBuilder, addBoard } from '../modelKit.js';
export function createModel() {
  const b = new ModelBuilder('HC-SR04 ultrasonic ranging module');
  addBoard(b, 'HC-SR04', { width: 2.2, depth: 1.23, color: '#235c9c', thickness: 0.12 });
  for (const x of [-0.58, 0.58]) {
    b.cylinder('Ultrasonic transducer metal can', [x, 0.18, -0.12], 0.46, 0.25, '#aeb8ba', 'y', { metalness: 0.76, roughness: 0.25 });
    b.cylinder('Transducer acoustic mesh', [x, 0.32, -0.12], 0.39, 0.045, '#263033', 'y', { metalness: 0.3, roughness: 0.7 });
    b.torus('Transducer rim', [x, 0.35, -0.12], 0.38, 0.025, '#d2d6d4');
  }
  ['hcsr-vcc', 'hcsr-trig', 'hcsr-echo', 'hcsr-gnd'].forEach((id, i) => b.terminal('hc-sr04', id, [-0.45 + i * 0.3, -0.25, 0.56], { length: 0.38, radius: 0.035 }));
  return b.finish();
}

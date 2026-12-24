import { ModelBuilder } from '../modelKit.js';
export function createModel() {
  const b = new ModelBuilder('PNP transistor in TO-92 package');
  b.sphere('Moulded PNP TO-92 case', [0, 0.12, 0], 0.43, '#252b2d', [1, 1, 0.77], { roughness: 0.32 });
  b.box('Flat package face', [0, 0.12, 0.295], [0.64, 0.42, 0.1], '#303638');
  b.terminal('pnp-transistor', 'pnp-emitter', [-0.2, -0.49, 0], { length: 0.72, radius: 0.027 });
  b.terminal('pnp-transistor', 'pnp-base', [0, -0.49, 0], { length: 0.72, radius: 0.027 });
  b.terminal('pnp-transistor', 'pnp-collector', [0.2, -0.49, 0], { length: 0.72, radius: 0.027 });
  return b.finish();
}

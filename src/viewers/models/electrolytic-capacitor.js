import { ModelBuilder } from '../modelKit.js';
export function createModel() {
  const b = new ModelBuilder('Polarized aluminum electrolytic capacitor');
  b.cylinder('Aluminum can', [0, 0.13, 0], 0.4, 1.13, '#b7bfc0', 'y', { metalness: 0.7, roughness: 0.3 });
  b.cylinder('Rubber bung', [0, -0.46, 0], 0.37, 0.08, '#303738', 'y');
  b.box('Negative polarity stripe', [0.22, 0.15, 0.28], [0.1, 0.84, 0.09], '#e3e6e2');
  b.torus('Can crimp rim', [0, 0.71, 0], 0.36, 0.035, '#d4d9d7', [0, 0, 0], { metalness: 0.82 });
  b.terminal('electrolytic-capacitor', 'electrolytic-positive', [-0.13, -0.72, 0], { length: 0.4, radius: 0.03 });
  b.terminal('electrolytic-capacitor', 'electrolytic-negative', [0.13, -0.72, 0], { length: 0.32, radius: 0.03 });
  return b.finish();
}

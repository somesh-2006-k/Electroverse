import { ModelBuilder } from '../modelKit.js';
export function createModel() {
  const b = new ModelBuilder('Axial wire-wound inductor');
  b.cylinder('Ferrite core', [0, 0, 0], 0.24, 1.12, '#433b32', 'x', { roughness: 0.73 });
  for (let i = 0; i < 7; i += 1) b.torus('Copper winding', [-0.48 + i * 0.16, 0, 0], 0.245, 0.045, '#b87333', [0, Math.PI / 2, 0], { metalness: 0.72, roughness: 0.3 });
  b.terminal('inductor', 'inductor-lead-1', [-1.06, 0, 0], { axis: 'x', length: 0.82, radius: 0.025 });
  b.terminal('inductor', 'inductor-lead-2', [1.06, 0, 0], { axis: 'x', length: 0.82, radius: 0.025 });
  return b.finish();
}

import { ModelBuilder } from '../modelKit.js';
export function createModel() {
  const b = new ModelBuilder('Axial ferrite suppression bead');
  b.cylinder('Ferrite suppression body', [0, 0, 0], 0.19, 0.62, '#313638', 'x', { roughness: 0.66 });
  b.terminal('ferrite-bead', 'ferrite-lead-1', [-0.84, 0, 0], { axis: 'x', length: 0.66, radius: 0.025 });
  b.terminal('ferrite-bead', 'ferrite-lead-2', [0.84, 0, 0], { axis: 'x', length: 0.66, radius: 0.025 });
  return b.finish();
}

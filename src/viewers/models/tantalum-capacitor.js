import { ModelBuilder } from '../modelKit.js';
export function createModel() {
  const b = new ModelBuilder('Molded polarized tantalum chip capacitor');
  b.box('Molded tantalum body', [0, 0, 0], [1.06, 0.42, 0.68], '#b7a63c', { roughness: 0.62 });
  b.box('Positive polarity bar', [-0.37, 0.222, 0], [0.1, 0.025, 0.64], '#e4e4cf');
  b.box('Positive end termination', [-0.55, 0, 0], [0.12, 0.45, 0.72], '#9da7a7', { metalness: 0.74, roughness: 0.25 });
  b.box('Negative end termination', [0.55, 0, 0], [0.12, 0.45, 0.72], '#9da7a7', { metalness: 0.74, roughness: 0.25 });
  b.terminal('tantalum-capacitor', 'tantalum-positive', [-0.55, -0.25, 0], { axis: 'y', length: 0.1, shape: 'contact' });
  b.terminal('tantalum-capacitor', 'tantalum-negative', [0.55, -0.25, 0], { axis: 'y', length: 0.1, shape: 'contact' });
  return b.finish();
}

import { ModelBuilder } from '../modelKit.js';
export function createModel() {
  const b = new ModelBuilder('USB Type-C receptacle, 24-contact reference');
  b.box('Receptacle shield', [0, 0, 0], [1.52, 0.56, 0.82], '#b8c0c0', { metalness: 0.82, roughness: 0.23 });
  b.box('Dark receptacle opening', [0, 0.03, 0.423], [1.1, 0.28, 0.035], '#111719');
  b.box('Insulator tongue', [0, 0.025, 0.46], [0.76, 0.08, 0.12], '#253944');
  for (let i = 1; i <= 12; i += 1) {
    b.terminal('usb-c-connector', `usbc-a${i}`, [-0.385 + (i - 1) * 0.07, 0.09, 0.5], { axis: 'z', length: 0.12, radius: 0.022, color: '#d7b967', shape: 'contact' });
    b.terminal('usb-c-connector', `usbc-b${i}`, [0.385 - (i - 1) * 0.07, -0.045, 0.5], { axis: 'z', length: 0.12, radius: 0.022, color: '#d7b967', shape: 'contact' });
  }
  return b.finish();
}

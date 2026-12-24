import { ModelBuilder, addBoard } from '../modelKit.js';
export function createModel() {
  const b = new ModelBuilder('Arduino Uno Rev3 reference development board');
  addBoard(b, 'Arduino Uno', { width: 2.45, depth: 1.72, color: '#08705b', thickness: 0.13 });
  b.box('ATmega328P DIP microcontroller', [0.18, 0.18, 0.04], [0.46, 0.25, 0.68], '#202628');
  b.box('USB type-B connector', [-0.88, 0.2, -0.57], [0.45, 0.34, 0.48], '#b9c1c0', { metalness: 0.72, roughness: 0.24 });
  b.cylinder('DC barrel jack', [-0.88, 0.18, 0.48], 0.23, 0.36, '#161c1d', 'x');
  const powerPins = ['uno-ioref', 'uno-reset', 'uno-3v3', 'uno-5v', 'uno-gnd1', 'uno-gnd2', 'uno-vin'];
  powerPins.forEach((id, i) => b.terminal('arduino-uno', id, [-0.78 + i * 0.13, -0.23, 0.68], { length: 0.34, radius: 0.032 }));
  for (let i = 0; i < 6; i += 1) b.terminal('arduino-uno', `uno-a${i}`, [0.22 + i * 0.13, -0.23, 0.68], { length: 0.34, radius: 0.032 });
  for (let i = 0; i < 8; i += 1) b.terminal('arduino-uno', `uno-d${i}`, [-1.02 + i * 0.13, -0.23, -0.71], { length: 0.34, radius: 0.032 });
  for (let i = 0; i < 6; i += 1) b.terminal('arduino-uno', `uno-d${i + 8}`, [0.2 + i * 0.13, -0.23, -0.71], { length: 0.34, radius: 0.032 });
  b.terminal('arduino-uno', 'uno-aref', [0.98, -0.23, -0.71], { length: 0.34, radius: 0.032 });
  b.terminal('arduino-uno', 'uno-digital-gnd', [1.11, -0.23, -0.71], { length: 0.34, radius: 0.032 });
  b.selectableObject('uno-usb', b.box('USB connector selection surface', [-0.88, 0.2, -0.57], [0.48, 0.36, 0.5], '#263133'));
  b.selectableObject('uno-barrel', b.cylinder('DC jack selection surface', [-0.9, 0.19, 0.48], 0.24, 0.38, '#242b2c', 'x'));
  return b.finish();
}

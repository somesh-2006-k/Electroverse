import { ModelBuilder, addBoard } from '../modelKit.js';
export function createModel() {
  const b = new ModelBuilder('ESP32 DevKit reference development board');
  addBoard(b, 'ESP32 DevKit', { width: 1.02, depth: 2.24, color: '#1c272a', thickness: 0.13 });
  b.box('ESP32 module RF shield', [0, 0.18, -0.53], [0.68, 0.16, 0.82], '#b8c0be', { metalness: 0.66, roughness: 0.3 });
  b.box('Antenna keepout region', [0, 0.28, -1.06], [0.48, 0.04, 0.25], '#d2d4cb');
  b.box('USB micro-B connector', [0, 0.21, 1.21], [0.46, 0.32, 0.34], '#aab4b4', { metalness: 0.7 });
  b.box('USB-UART bridge', [0, 0.18, 0.43], [0.32, 0.14, 0.38], '#252b2c');
  for (const x of [-0.4, 0.4]) {
    for (let i = 0; i < 15; i += 1) {
      if (i === 7) continue;
      b.cylinder('Gold-plated ESP32 header contact', [x, 0.19, -0.88 + i * 0.126], 0.027, 0.36, '#c7b878', 'y', { metalness: 0.55, roughness: 0.3, segments: 10 });
    }
  }
  b.terminal('esp32-dev-board', 'esp32-left', [-0.4, -0.19, 0], { length: 0.36, radius: 0.03 });
  b.terminal('esp32-dev-board', 'esp32-right', [0.4, -0.19, 0], { length: 0.36, radius: 0.03 });
  b.selectableObject('esp32-usb', b.box('USB connector selection surface', [0, 0.21, 1.21], [0.49, 0.34, 0.36], '#253033'));
  b.selectableObject('esp32-antenna', b.box('Antenna selection surface', [0, 0.31, -1.06], [0.51, 0.06, 0.27], '#b4b8ad'));
  return b.finish();
}

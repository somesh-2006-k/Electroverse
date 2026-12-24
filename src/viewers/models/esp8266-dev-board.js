import { ModelBuilder, addBoard } from '../modelKit.js';
export function createModel() {
  const b = new ModelBuilder('ESP8266 NodeMCU reference development board');
  addBoard(b, 'ESP8266 NodeMCU', { width: 1.02, depth: 2.28, color: '#1e2b28', thickness: 0.13 });
  b.box('ESP-12E metal RF shield', [0, 0.18, -0.44], [0.64, 0.17, 0.78], '#b7bfbd', { metalness: 0.68, roughness: 0.3 });
  b.box('Printed antenna region', [0, 0.28, -0.96], [0.46, 0.03, 0.21], '#d5d6ce');
  b.box('Micro USB connector', [0, 0.2, 1.15], [0.43, 0.32, 0.32], '#abb5b5', { metalness: 0.7 });
  b.box('USB serial IC', [0, 0.17, 0.43], [0.32, 0.14, 0.35], '#242a2b');
  for (const x of [-0.39, 0.39]) {
    for (let i = 0; i < 15; i += 1) {
      if (i === 7) continue;
      b.cylinder('Gold-plated NodeMCU header contact', [x, 0.19, -0.9 + i * 0.129], 0.027, 0.36, '#c7b878', 'y', { metalness: 0.55, roughness: 0.3, segments: 10 });
    }
  }
  b.terminal('esp8266-dev-board', 'esp8266-left', [-0.39, -0.2, 0], { length: 0.36, radius: 0.03 });
  b.terminal('esp8266-dev-board', 'esp8266-right', [0.39, -0.2, 0], { length: 0.36, radius: 0.03 });
  b.selectableObject('esp8266-usb', b.box('USB connector selection surface', [0, 0.2, 1.15], [0.46, 0.34, 0.34], '#253033'));
  b.selectableObject('esp8266-antenna', b.box('Antenna selection surface', [0, 0.31, -0.96], [0.48, 0.06, 0.23], '#b8bbb2'));
  return b.finish();
}

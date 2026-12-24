import { ModelBuilder, addBoard } from '../modelKit.js';
export function createModel() {
  const b = new ModelBuilder('STM32 Blue Pill style reference development board');
  addBoard(b, 'STM32 board', { width: 0.96, depth: 2.58, color: '#176eb1', thickness: 0.14 });
  b.box('STM32F103 LQFP microcontroller', [0, 0.19, 0.02], [0.62, 0.2, 0.62], '#252b2c');
  b.box('Micro USB connector', [0, 0.2, 1.34], [0.46, 0.32, 0.32], '#b4bcbc', { metalness: 0.7 });
  b.cylinder('Crystal can', [0.22, 0.22, -0.56], 0.11, 0.38, '#9da8a7', 'x', { metalness: 0.7 });
  for (const x of [-0.38, 0.38]) {
    for (let i = 0; i < 20; i += 1) {
      if (i === 9) continue;
      b.cylinder('Gold-plated STM32 header contact', [x, 0.2, -1.14 + i * 0.12], 0.027, 0.36, '#c7b878', 'y', { metalness: 0.55, roughness: 0.3, segments: 10 });
    }
  }
  b.terminal('stm32-dev-board', 'stm32-left', [-0.38, -0.2, 0], { length: 0.36, radius: 0.03 });
  b.terminal('stm32-dev-board', 'stm32-right', [0.38, -0.2, 0], { length: 0.36, radius: 0.03 });
  b.selectableObject('stm32-usb', b.box('USB connector selection surface', [0, 0.2, 1.34], [0.49, 0.34, 0.35], '#293436'));
  b.selectableObject('stm32-debug', b.box('SWD debug header selection', [0, -0.19, -1.08], [0.5, 0.3, 0.24], '#202a2a'));
  return b.finish();
}

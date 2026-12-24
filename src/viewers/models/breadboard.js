import { ModelBuilder } from '../modelKit.js';
export function createModel() {
  const b = new ModelBuilder('Solderless prototyping breadboard');
  b.root.rotation.x = Math.PI / 2;
  b.box('White ABS breadboard base', [0, 0, 0], [2.55, 0.19, 1.72], '#d7d9d2', { roughness: 0.62 });
  b.box('Center IC channel', [0, 0.103, 0], [2.38, 0.025, 0.22], '#aeb4ae');
  for (let row = 0; row < 5; row += 1) for (let col = 0; col < 17; col += 1) {
    const x = -1.08 + col * 0.135; const z = -0.57 + row * 0.105;
    b.cylinder('Breadboard terminal hole', [x, 0.12, z], 0.027, 0.018, '#454c4a', 'y', { segments: 8 });
    b.cylinder('Breadboard terminal hole', [x, 0.12, z + 0.62], 0.027, 0.018, '#454c4a', 'y', { segments: 8 });
  }
  b.box('Positive power rail stripe', [0, 0.108, -0.77], [2.35, 0.012, 0.025], '#bd554c');
  b.box('Ground power rail stripe', [0, 0.108, 0.77], [2.35, 0.012, 0.025], '#4775a5');
  b.selectableObject('breadboard-plus', b.box('Positive rail selection', [0, 0.13, -0.77], [2.38, 0.025, 0.07], '#c6534a'));
  b.selectableObject('breadboard-minus', b.box('Ground rail selection', [0, 0.13, 0.77], [2.38, 0.025, 0.07], '#4775a5'));
  b.selectableObject('breadboard-row', b.box('Terminal strip selection', [0, 0.132, -0.43], [2.38, 0.025, 0.11], '#77817d'));
  b.selectableObject('breadboard-center', b.box('Center channel selection', [0, 0.14, 0], [2.38, 0.025, 0.22], '#3a4341'));
  return b.finish();
}

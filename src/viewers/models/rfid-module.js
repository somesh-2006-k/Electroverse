import { ModelBuilder, addBoard } from '../modelKit.js';
export function createModel() {
  const b = new ModelBuilder('MFRC522 RFID reader breakout module');
  addBoard(b, 'RFID reader', { width: 1.72, depth: 1.22, color: '#20568e', thickness: 0.13 });
  b.torus('Printed 13.56 MHz antenna loop', [0, 0.09, -0.08], 0.43, 0.035, '#d2a34c', [Math.PI / 2, 0, 0], { metalness: 0.55 });
  b.torus('Printed antenna inner turn', [0, 0.1, -0.08], 0.32, 0.025, '#d2a34c', [Math.PI / 2, 0, 0], { metalness: 0.55 });
  b.box('MFRC522 controller', [0.43, 0.18, 0.27], [0.36, 0.16, 0.34], '#252b2c');
  const ids = ['rfid-vcc', 'rfid-rst', 'rfid-gnd', 'rfid-miso', 'rfid-mosi', 'rfid-sck', 'rfid-ss', 'rfid-irq'];
  ids.forEach((id, i) => b.terminal('rfid-module', id, [-0.54 + i * 0.155, -0.23, 0.54], { length: 0.37, radius: 0.027 }));
  return b.finish();
}

import { ModelBuilder, addBoard } from '../modelKit.js';
export function createModel() {
  const b = new ModelBuilder('MPU-6050 six-axis IMU breakout board');
  addBoard(b, 'MPU-6050 breakout', { width: 1.35, depth: 1.22, color: '#27634b', thickness: 0.12 });
  b.box('MPU-6050 QFN24 package', [0, 0.19, 0], [0.38, 0.2, 0.38], '#222a2b');
  b.box('Decoupling capacitor', [0.43, 0.18, -0.32], [0.2, 0.12, 0.17], '#a5b5af');
  b.box('Breakout regulator', [-0.42, 0.18, 0.33], [0.25, 0.14, 0.29], '#252c2d');
  const ids = ['mpu-vdd', 'mpu-gnd', 'mpu-scl', 'mpu-sda', 'mpu-int', 'mpu-xda', 'mpu-xcl', 'mpu-ad0', 'mpu-clk'];
  ids.forEach((id, i) => b.terminal('mpu6050', id, [-0.52 + i * 0.13, -0.24, 0.54], { length: 0.35, radius: 0.027 }));
  return b.finish();
}

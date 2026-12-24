import { ModelBuilder, addBoard } from '../modelKit.js';
export function createModel() {
  const b = new ModelBuilder('DHT11 temperature and humidity sensor module');
  addBoard(b, 'DHT11 sensor module', { width: 1.2, depth: 0.82, color: '#176c56', thickness: 0.12 });
  b.box('DHT11 blue vented sensor housing', [0, 0.31, -0.03], [0.78, 0.52, 0.62], '#326fa7', { roughness: 0.55 });
  for (let i = 0; i < 4; i += 1) b.box('Sensor air vent', [-0.27 + i * 0.18, 0.32, 0.29], [0.06, 0.26, 0.02], '#203d58');
  ['dht11-vcc', 'dht11-data', 'dht11-nc', 'dht11-gnd'].forEach((id, i) => b.terminal('dht11', id, [-0.36 + i * 0.24, -0.24, 0.34], { length: 0.36, radius: 0.034 }));
  return b.finish();
}

import { ModelBuilder } from '../modelKit.js';
export function createModel() {
  const b = new ModelBuilder('DHT22 / AM2302 temperature and humidity sensor');
  b.box('DHT22 white vented housing', [0, 0.05, 0], [1.08, 0.86, 0.72], '#d9ddd8', { roughness: 0.55 });
  b.box('Sensor front panel', [0, 0.1, 0.37], [0.82, 0.55, 0.035], '#e8eae4');
  for (let i = 0; i < 5; i += 1) b.box('Humidity intake slot', [-0.3 + i * 0.15, 0.1, 0.394], [0.045, 0.34, 0.012], '#98a09b');
  ['dht22-vcc', 'dht22-data', 'dht22-nc', 'dht22-gnd'].forEach((id, i) => b.terminal('dht22', id, [-0.36 + i * 0.24, -0.56, 0], { length: 0.38, radius: 0.035 }));
  return b.finish();
}

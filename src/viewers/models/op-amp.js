import { ModelBuilder, addDipPackage } from '../modelKit.js';
export function createModel() { const b = new ModelBuilder('Dual operational amplifier, DIP-8 reference package'); addDipPackage(b, { slug: 'op-amp', prefix: 'opamp', pinCount: 8, width: 0.68, length: 1.22, bodyColor: '#202829' }); return b.finish(); }

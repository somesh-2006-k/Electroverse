import { ModelBuilder, addDipPackage } from '../modelKit.js';
export function createModel() { const b = new ModelBuilder('Generic 14-pin logic gate IC, DIP-14 reference'); addDipPackage(b, { slug: 'logic-gate-ic', prefix: 'logic', pinCount: 14, width: 0.76, length: 1.72, bodyColor: '#242a2b' }); return b.finish(); }

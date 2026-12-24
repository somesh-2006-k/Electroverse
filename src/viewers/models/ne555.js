import { ModelBuilder, addDipPackage } from '../modelKit.js';
export function createModel() { const b = new ModelBuilder('NE555 timer in DIP-8 package'); addDipPackage(b, { slug: 'ne555', prefix: 'ne555', pinCount: 8, width: 0.68, length: 1.22, bodyColor: '#252c2d' }); return b.finish(); }

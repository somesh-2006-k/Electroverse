import { mkdir, writeFile } from 'node:fs/promises';
import { components } from '../src/components.js';

const output = new URL('../src/assets/components/', import.meta.url);
await mkdir(output, { recursive: true });
const esc = (value) => String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]);

function makeSvg(component) {
  const diagram = component.connectionDiagram;
  const exact = !Array.isArray(diagram) && Array.isArray(diagram?.left) && Array.isArray(diagram?.right);
  const left = exact ? diagram.left : (Array.isArray(diagram) ? diagram : []).slice(0, Math.ceil(diagram.length / 2));
  const right = exact ? diagram.right : (Array.isArray(diagram) ? diagram : []).slice(Math.ceil(diagram.length / 2));
  const rows = Math.max(left.length, right.length, 1);
  const height = Math.max(260, 110 + rows * 42);
  const top = (height - (rows - 1) * 42) / 2;
  const center = height / 2;
  const drawPins = (pins, side) => pins.map((pin, i) => {
    const y = top + i * 42;
    const isLeft = side === 'left';
    const x0 = isLeft ? 285 : 615;
    const x1 = isLeft ? 350 : 550;
    const labelX = isLeft ? 266 : 634;
    const anchor = isLeft ? 'end' : 'start';
    return `<path class="wire" d="M${x0} ${y}H${x1}"/><circle class="node" cx="${x0}" cy="${y}" r="4"/><text class="pin" x="${labelX}" y="${y + 5}" text-anchor="${anchor}">${esc(pin)}</text>`;
  }).join('');
  let symbol = `<rect class="body" x="350" y="${center - 44}" width="200" height="88" rx="7"/><text class="part" x="450" y="${center + 5}" text-anchor="middle">${esc(component.symbol)}</text>`;
  if (exact) {
    symbol = `<rect class="body" x="350" y="${center - 82}" width="200" height="164" rx="7"/><path class="notch" d="M420 ${center - 82}a30 16 0 0 0 60 0"/><circle class="node" cx="367" cy="${center - 65}" r="4"/><text class="part" x="450" y="${center + 7}" text-anchor="middle">${esc(component.name)}</text>`;
  } else if (component.visualType === 'resistor') {
    symbol = `<path class="wire" d="M350 ${center}h20m160 0h20"/><path class="body" d="M370 ${center}l18-26 28 52 28-52 28 52 18-26"/>`;
  } else if (component.visualType === 'led' || component.visualType === 'diode' || component.visualType === 'photodiode') {
    symbol = `<path class="body" d="m390 ${center - 38} 70 38-70 38z"/><path class="wire" d="M350 ${center}h40m70 0h50"/><path class="notch" d="M465 ${center - 38}v76"/>${component.visualType === 'led' || component.visualType === 'photodiode' ? `<path class="accent" d="m425 ${center - 55} 16-16m-7 22 20-4"/>` : ''}`;
  } else if (component.visualType === 'ic') {
    symbol = `<rect class="body" x="350" y="${center - 48}" width="200" height="96" rx="5"/><path class="notch" d="M420 ${center - 48}a30 15 0 0 0 60 0"/><text class="part" x="450" y="${center + 6}" text-anchor="middle">${esc(component.name)}</text>`;
  } else if (component.visualType === 'board' || component.visualType === 'module' || component.visualType === 'wireless-module' || component.visualType === 'relay-module') {
    symbol = `<rect class="body board" x="350" y="${center - 52}" width="200" height="104" rx="7"/><rect class="chip" x="407" y="${center - 22}" width="86" height="44" rx="3"/><text class="part" x="450" y="${center + 6}" text-anchor="middle">${esc(component.symbol)}</text>`;
  } else if (component.visualType === 'transistor' || component.visualType === 'mosfet') {
    symbol = `<circle class="body" cx="450" cy="${center}" r="44"/><text class="part" x="450" y="${center + 6}" text-anchor="middle">${component.visualType === 'mosfet' ? 'FET' : 'BJT'}</text>`;
  }
  const note = exact ? 'NUMBERED PACKAGE PINS · VERIFY PACKAGE DATASHEET' : 'FUNCTIONAL CONNECTIONS · POSITIONS MAY VARY';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 ${height}" role="img" aria-labelledby="title desc"><title id="title">${esc(component.name)} connection diagram</title><desc id="desc">${esc(component.name)} connections: ${esc([...left, ...right].join(', '))}. ${esc(note)}.</desc><rect class="canvas" x="1" y="1" width="898" height="${height - 2}" rx="7"/><text class="heading" x="32" y="37">${esc(component.name)}</text><text class="note" x="868" y="37" text-anchor="end">${note}</text>${drawPins(left, 'left')}${drawPins(right, 'right')}${symbol}<style>.canvas{fill:#141e20;stroke:#2b393a;stroke-width:2}.body{fill:#20332f;stroke:#72d0b2;stroke-width:3;stroke-linejoin:round}.board{fill:#182b27}.chip{fill:#101719;stroke:#72d0b2;stroke-width:2}.wire,.notch{fill:none;stroke:#72d0b2;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}.accent{fill:none;stroke:#edb96c;stroke-width:3;stroke-linecap:round}.node{fill:#edb96c}.heading{fill:#e8efeb;font:600 22px Arial,sans-serif}.note{fill:#a0afaa;font:12px monospace}.pin{fill:#e8efeb;font:16px monospace}.part{fill:#72d0b2;font:600 17px monospace}</style></svg>`;
}

for (const component of components) {
  if (!component.connectionDiagram) continue;
  await writeFile(new URL(`${component.slug}.svg`, output), makeSvg(component), 'utf8');
}
console.log(`Generated technical SVGs for ${components.filter((component) => component.connectionDiagram).length} catalog entries.`);

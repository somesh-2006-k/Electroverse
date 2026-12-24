export const RESISTOR_BANDS = Object.freeze([
  Object.freeze({
    name: 'Brown',
    hex: '#8b4c2d',
    role: 'First digit',
    valueText: '1',
    digit: 1,
    explanation: 'The first band gives the first significant digit: brown means 1.',
  }),
  Object.freeze({
    name: 'Black',
    hex: '#1c2021',
    role: 'Second digit',
    valueText: '0',
    digit: 0,
    explanation: 'The second band gives the second significant digit: black means 0. Together, the first two bands form 10.',
  }),
  Object.freeze({
    name: 'Red',
    hex: '#b64b47',
    role: 'Multiplier',
    valueText: '×100',
    multiplier: 100,
    explanation: 'The third band is the multiplier: red means multiply the two-digit value by 100 (10²).',
  }),
  Object.freeze({
    name: 'Gold',
    hex: '#c6a55a',
    role: 'Tolerance',
    valueText: '±5%',
    tolerancePercent: 5,
    explanation: 'The fourth band is tolerance: gold means the actual resistance can be 5% above or below the nominal value.',
  }),
]);

export const RESISTOR_DEMO = RESISTOR_BANDS;

export function calculateFourBandResistance(bands = RESISTOR_DEMO) {
  if (!Array.isArray(bands) || bands.length !== 4 || bands.some((band) => !band || typeof band !== 'object')) {
    throw new TypeError('A four-band resistor calculation requires exactly four band records.');
  }

  const significantDigits = Number(`${bands[0].digit}${bands[1].digit}`);
  const nominalOhms = significantDigits * bands[2].multiplier;
  const tolerancePercent = bands[3].tolerancePercent;
  const toleranceOhms = nominalOhms * tolerancePercent / 100;

  return Object.freeze({
    significantDigits,
    multiplier: bands[2].multiplier,
    nominalOhms,
    tolerancePercent,
    minimumOhms: nominalOhms - toleranceOhms,
    maximumOhms: nominalOhms + toleranceOhms,
  });
}

export function formatResistance(ohms) {
  if (ohms >= 1_000_000) return `${Number((ohms / 1_000_000).toFixed(2))} MΩ`;
  if (ohms >= 1_000) return `${Number((ohms / 1_000).toFixed(2))} kΩ`;
  return `${Number(ohms.toFixed(2))} Ω`;
}

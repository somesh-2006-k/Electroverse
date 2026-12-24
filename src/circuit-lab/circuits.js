export const CIRCUITS = Object.freeze([
  Object.freeze({
    id: 'series-led-indicator',
    title: 'Series LED indicator',
    level: 'FOUNDATION',
    summary: 'A DC source, switch, series resistor, and LED form one complete loop.',
    learningGoal: 'Trace the path, identify polarity, and relate source voltage, LED forward voltage, resistance, and current.',
    components: Object.freeze([
      Object.freeze({
        id: 'battery',
        name: 'DC battery',
        kind: 'Source',
        description: 'Provides the example 5.0 V potential difference that can drive charge around a closed circuit.',
        terminals: Object.freeze([
          Object.freeze({ id: 'positive', name: 'Positive (+)', function: 'Higher-potential source terminal. Conventional current leaves this terminal in the external circuit.' }),
          Object.freeze({ id: 'negative', name: 'Negative (−)', function: 'Lower-potential return terminal. Conventional current returns here through the external circuit.' }),
        ]),
      }),
      Object.freeze({
        id: 'switch',
        name: 'Normally open switch',
        kind: 'Control',
        description: 'Opens or completes the series path. An open switch breaks the loop; a closed switch allows current in this example circuit.',
        terminals: Object.freeze([
          Object.freeze({ id: 'input', name: 'Input', function: 'Connected to the battery positive side in this example.' }),
          Object.freeze({ id: 'output', name: 'Output', function: 'Connected to the resistor side when the switch is closed.' }),
        ]),
      }),
      Object.freeze({
        id: 'resistor',
        name: 'Current-limiting resistor',
        kind: 'Passive',
        description: 'Drops the part of the source voltage not across the LED and limits the series current according to Ohm’s law.',
        terminals: Object.freeze([
          Object.freeze({ id: 'lead-1', name: 'Lead 1', function: 'One end of a non-polarized resistor; connected to the switch output here.' }),
          Object.freeze({ id: 'lead-2', name: 'Lead 2', function: 'The other end; connected to the LED anode here. A resistor has no polarity.' }),
        ]),
      }),
      Object.freeze({
        id: 'led',
        name: 'Red LED',
        kind: 'Semiconductor',
        description: 'Emits light when forward biased. In this circuit conventional current enters the anode and leaves the cathode.',
        terminals: Object.freeze([
          Object.freeze({ id: 'anode', name: 'Anode (A)', function: 'The forward-current entry terminal in this example; connected to the resistor.' }),
          Object.freeze({ id: 'cathode', name: 'Cathode (K)', function: 'The forward-current exit terminal in this example; connected to battery negative.' }),
        ]),
      }),
    ]),
    connections: Object.freeze([
      Object.freeze({
        id: 'positive-to-switch',
        label: 'Battery positive to switch input',
        from: Object.freeze({ component: 'battery', terminal: 'positive' }),
        to: Object.freeze({ component: 'switch', terminal: 'input' }),
        explanation: 'This wire brings the battery’s positive-side potential to the switch. Opening the switch interrupts the series path here.',
        path: 'M150 112 H278',
      }),
      Object.freeze({
        id: 'switch-to-resistor',
        label: 'Switch output to resistor lead 1',
        from: Object.freeze({ component: 'switch', terminal: 'output' }),
        to: Object.freeze({ component: 'resistor', terminal: 'lead-1' }),
        explanation: 'When closed, the switch connects this section so current can reach the current-limiting resistor.',
        path: 'M378 112 H482',
      }),
      Object.freeze({
        id: 'resistor-to-led',
        label: 'Resistor lead 2 to LED anode',
        from: Object.freeze({ component: 'resistor', terminal: 'lead-2' }),
        to: Object.freeze({ component: 'led', terminal: 'anode' }),
        explanation: 'The resistor is in series with the LED. This connection feeds the LED anode while the resistor limits current.',
        path: 'M582 112 H680',
      }),
      Object.freeze({
        id: 'led-to-negative',
        label: 'LED cathode to battery negative',
        from: Object.freeze({ component: 'led', terminal: 'cathode' }),
        to: Object.freeze({ component: 'battery', terminal: 'negative' }),
        explanation: 'This return wire completes the loop from the LED cathode to the battery negative terminal.',
        path: 'M750 112 H812 V300 H150',
      }),
    ]),
    calculation: Object.freeze({
      sourceVolts: 5.0,
      ledForwardVolts: 2.0,
      ledForwardVoltsNote: 'Illustrative assumption for a red LED; forward voltage varies with the exact LED, current, and temperature.',
      resistorOhms: 330,
      resistorNote: 'Nominal example value. Confirm actual resistance and power rating for the selected part.',
    }),
    steps: Object.freeze([
      Object.freeze({ title: 'Identify the source', text: 'The example DC source is 5.0 V. Its positive and negative terminals are labelled on the diagram.', component: 'battery' }),
      Object.freeze({ title: 'Close the series loop', text: 'Close the switch to connect the source to the resistor, LED, and return wire. With the switch open there is no complete loop.', component: 'switch', connection: 'positive-to-switch' }),
      Object.freeze({ title: 'Limit the LED current', text: 'The resistor is in series. Its voltage drop and resistance set the example current using Ohm’s law.', component: 'resistor', connection: 'switch-to-resistor' }),
      Object.freeze({ title: 'Check LED polarity', text: 'For forward operation, conventional current enters the anode (A) and leaves the cathode (K). Reversing the LED blocks the intended current in this simple model.', component: 'led', connection: 'resistor-to-led' }),
      Object.freeze({ title: 'Trace the return path', text: 'The return wire connects the LED cathode to battery negative, completing the loop.', component: 'battery', connection: 'led-to-negative' }),
      Object.freeze({ title: 'Compare current directions', text: 'Conventional current is shown from positive to negative through the external circuit. Electron flow is opposite, from negative toward positive.', component: 'battery' }),
    ]),
  }),
]);

export function findCircuit(id) {
  return CIRCUITS.find((circuit) => circuit.id === id) || null;
}

export function calculateLedExample(circuit) {
  const { sourceVolts, ledForwardVolts, resistorOhms } = circuit.calculation;
  const resistorVolts = sourceVolts - ledForwardVolts;
  const currentAmps = resistorVolts / resistorOhms;
  const powerWatts = currentAmps ** 2 * resistorOhms;
  return { resistorVolts, currentAmps, currentMilliamps: currentAmps * 1000, powerWatts, powerMilliwatts: powerWatts * 1000 };
}

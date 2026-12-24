import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { calculateLedExample, CIRCUITS } from '../src/circuit-lab/circuits.js';
import { mountCircuitLab } from '../src/circuit-lab/CircuitLab.js';

assert.equal(CIRCUITS.length, 1, 'The first release should contain one implemented circuit.');
const [circuit] = CIRCUITS;
assert.equal(circuit.id, 'series-led-indicator');

const componentIds = circuit.components.map((component) => component.id);
assert.deepEqual(componentIds, ['battery', 'switch', 'resistor', 'led']);
assert.equal(new Set(componentIds).size, componentIds.length, 'Component IDs must be unique.');

for (const component of circuit.components) {
  assert.ok(component.name, `${component.id} needs a readable name.`);
  assert.ok(component.description, `${component.id} needs an explanation.`);
  assert.ok(component.terminals.length >= 2, `${component.id} needs terminal metadata.`);
  assert.equal(new Set(component.terminals.map((terminal) => terminal.id)).size, component.terminals.length, `${component.id} terminal IDs must be unique.`);
}

assert.deepEqual(circuit.components.find((component) => component.id === 'battery').terminals.map((terminal) => terminal.id), ['positive', 'negative']);
assert.deepEqual(circuit.components.find((component) => component.id === 'led').terminals.map((terminal) => terminal.id), ['anode', 'cathode']);
assert.equal(circuit.connections.length, 4, 'The series path should contain four documented wire sections.');
assert.equal(new Set(circuit.connections.map((connection) => connection.id)).size, circuit.connections.length, 'Connection IDs must be unique.');

for (const connection of circuit.connections) {
  for (const endpoint of [connection.from, connection.to]) {
    const component = circuit.components.find((item) => item.id === endpoint.component);
    assert.ok(component, `${connection.id} references an unknown component.`);
    assert.ok(component.terminals.some((terminal) => terminal.id === endpoint.terminal), `${connection.id} references an unknown terminal.`);
  }
  assert.ok(connection.path.startsWith('M'), `${connection.id} needs a local SVG path.`);
  assert.ok(connection.explanation, `${connection.id} needs an explanation.`);
}

const values = calculateLedExample(circuit);
assert.ok(circuit.calculation.sourceVolts > circuit.calculation.ledForwardVolts, 'The example supply must exceed the assumed LED forward voltage.');
assert.ok(circuit.calculation.resistorOhms > 0, 'The current-limiting resistance must be positive.');
assert.ok(Math.abs(values.currentMilliamps - 9.090909) < 0.001, 'The documented example LED current calculation is incorrect.');
assert.ok(Math.abs(values.powerMilliwatts - 27.272727) < 0.001, 'The documented resistor power calculation is incorrect.');
assert.ok(circuit.calculation.ledForwardVoltsNote.toLowerCase().includes('varies'), 'Variable LED forward voltage must be disclosed.');

assert.ok(circuit.steps.length >= 5, 'The circuit should include a guided learning sequence.');
for (const step of circuit.steps) {
  assert.ok(circuit.components.some((component) => component.id === step.component), `${step.title} references an unknown component.`);
  if (step.connection) assert.ok(circuit.connections.some((connection) => connection.id === step.connection), `${step.title} references an unknown connection.`);
}

const css = await readFile(new URL('../styles.css', import.meta.url), 'utf8');
assert.ok(css.includes('@media(prefers-reduced-motion:reduce)'), 'Circuit Lab must disable motion for reduced-motion users.');
assert.ok(css.includes('.circuit-svg.flow-active .circuit-wire'), 'Circuit Lab current-path animation styles are missing.');

class TestContainer {
  listeners = new Map();
  html = '';
  innerHTML = '';

  addEventListener(type, handler, options = {}) {
    this.listeners.set(type, { handler, signal: options.signal });
  }

  querySelectorAll() { return []; }
  querySelector() { return null; }
  contains() { return true; }
  replaceChildren() { this.innerHTML = ''; }

  dispatch(type, target, key) {
    const listener = this.listeners.get(type);
    if (!listener || listener.signal?.aborted) return;
    listener.handler({ target, key, preventDefault() {} });
  }
}

let reducedMotion = false;
globalThis.window = {
  matchMedia: () => ({ get matches() { return reducedMotion; }, addEventListener() {} }),
};

const host = new TestContainer();
const dispose = mountCircuitLab(host);
assert.ok(host.innerHTML.includes('Switch is open.'), 'The initial state should explain the open switch.');
assert.ok(host.innerHTML.includes('aria-label="DC battery, Positive (+).'), 'Battery positive polarity should be labelled.');
assert.ok(host.innerHTML.includes('aria-label="DC battery, Negative (−).'), 'Battery negative polarity should be labelled.');
assert.ok(host.innerHTML.includes('Anode (A)') && host.innerHTML.includes('Cathode (K)'), 'LED polarity labels should be present.');
assert.match(host.innerHTML, /<g class="circuit-component[^>]*role="button" tabindex="0"/, 'SVG components must be keyboard reachable.');
assert.match(host.innerHTML, /<g class="circuit-terminal[^>]*role="button" tabindex="0"/, 'SVG terminals must be keyboard reachable.');
assert.match(host.innerHTML, /<path class="circuit-wire[^>]*role="button" tabindex="0"/, 'SVG wire connections must be keyboard reachable.');

function control(dataset) {
  const target = {
    dataset,
    closest() { return this; },
    click() { host.dispatch('click', this); },
  };
  return target;
}

host.dispatch('click', control({ action: 'start', controlKey: 'action:start' }));
assert.ok(host.innerHTML.includes('switch is open, so the loop is broken'), 'Start must explain why an open circuit has no intended current.');
assert.ok(!host.innerHTML.includes('class="circuit-svg flow-active"'), 'An open switch must never animate the path.');

host.dispatch('click', control({ action: 'toggle-switch', controlKey: 'action:toggle-switch' }));
assert.ok(host.innerHTML.includes('aria-pressed="true" aria-label="Open series switch"'), 'The switch control should reflect a closed switch.');
host.dispatch('click', control({ action: 'start', controlKey: 'action:start' }));
assert.ok(host.innerHTML.includes('class="circuit-svg flow-active"'), 'Start should highlight the complete path when closed.');
host.dispatch('click', control({ direction: 'electron', controlKey: 'direction:electron' }));
assert.ok(host.innerHTML.includes('data-direction="electron"') && host.innerHTML.includes('Electron flow path highlighted'), 'Electron flow should be labelled and selectable separately.');
host.dispatch('click', control({ action: 'stop', controlKey: 'action:stop' }));
assert.ok(!host.innerHTML.includes('class="circuit-svg flow-active"'), 'Stop should remove the active path animation.');

host.dispatch('click', control({ componentId: 'led', controlKey: 'component:led' }));
assert.ok(host.innerHTML.includes('<h2 id="lab-component-heading">Red LED</h2>'), 'Selecting an SVG or HTML component should update its information panel.');
host.dispatch('keydown', control({ componentId: 'resistor', controlKey: 'component:resistor' }), 'Enter');
assert.ok(host.innerHTML.includes('<h2 id="lab-component-heading">Current-limiting resistor</h2>'), 'Enter should activate a keyboard-focused SVG component.');
host.dispatch('click', control({ componentId: 'led', controlKey: 'component:led' }));
host.dispatch('click', control({ componentId: 'led', terminalId: 'led.anode', controlKey: 'terminal:led.anode' }));
assert.ok(host.innerHTML.includes('<strong>Anode (A)</strong>'), 'Selecting an LED terminal should show its function.');
host.dispatch('click', control({ connectionId: 'resistor-to-led', controlKey: 'connection:resistor-to-led' }));
assert.ok(host.innerHTML.includes('SELECTED CONNECTION') && host.innerHTML.includes('Resistor lead 2 to LED anode'), 'Connection selection should explain the selected wire.');

host.dispatch('click', control({ action: 'start', controlKey: 'action:start' }));
assert.ok(host.innerHTML.includes('class="circuit-svg flow-active"'), 'Closed switch should allow the path highlight to start.');
host.dispatch('click', control({ action: 'toggle-switch', controlKey: 'action:toggle-switch' }));
assert.ok(!host.innerHTML.includes('class="circuit-svg flow-active"') && host.innerHTML.includes('Switch opened.'), 'Opening the switch should stop animation and explain the broken loop.');
host.dispatch('click', control({ action: 'reset', controlKey: 'action:reset' }));
assert.ok(host.innerHTML.includes('Circuit reset: the switch is open') && host.innerHTML.includes('data-direction="conventional"'), 'Reset should restore the initial switch and direction state.');

reducedMotion = true;
host.dispatch('click', control({ action: 'toggle-switch', controlKey: 'action:toggle-switch' }));
host.dispatch('click', control({ action: 'start', controlKey: 'action:start' }));
assert.ok(host.innerHTML.includes('Movement is disabled by your reduced-motion setting.'), 'Reduced-motion users should get a static path highlight.');
const listenerSignals = [...host.listeners.values()].map((listener) => listener.signal);
dispose();
assert.equal(host.innerHTML, '', 'Circuit Lab cleanup should clear the rendered interactive view.');
assert.ok(listenerSignals.every((signal) => signal.aborted), 'Circuit Lab cleanup should remove its delegated event listeners.');

console.log('Circuit Lab controller validation passed: switch/open-path safety, start/stop, direction, component/terminal/connection selection, reset, reduced motion, keyboard-ready SVG, and cleanup.');

console.log(`Circuit Lab data valid: ${circuit.components.length} components, ${circuit.connections.length} connections, ${circuit.steps.length} learning steps; example current ${values.currentMilliamps.toFixed(1)} mA and resistor power ${values.powerMilliwatts.toFixed(1)} mW.`);

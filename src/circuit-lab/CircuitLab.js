import { calculateLedExample, findCircuit } from './circuits.js';

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[character]));

function getComponent(circuit, componentId) {
  return circuit.components.find((component) => component.id === componentId);
}

function getTerminal(circuit, componentId, terminalId) {
  return getComponent(circuit, componentId)?.terminals.find((terminal) => terminal.id === terminalId);
}

function componentControl(component, state, isSvg = false) {
  const selected = component.id === state.selectedComponent;
  const controlKey = `component:${component.id}`;
  if (!isSvg) {
    return `<button class="lab-component-option${selected ? ' is-selected' : ''}" type="button" data-component-id="${escapeHtml(component.id)}" data-control-key="${controlKey}" aria-pressed="${selected}"><span>${escapeHtml(component.kind)}</span><strong>${escapeHtml(component.name)}</strong></button>`;
  }

  const label = `${component.name}. ${selected ? 'Selected.' : 'Select component.'}`;
  let visual = '';
  if (component.id === 'battery') {
    visual = `<rect class="source-body" x="103" y="165" width="94" height="90" rx="5"/><path class="source-detail" d="M120 190h60M120 229h60"/><text class="source-label" x="150" y="215" text-anchor="middle">5.0 V DC</text><text class="part-label" x="150" y="279" text-anchor="middle">BATTERY</text>`;
  } else if (component.id === 'switch') {
    const switchLead = state.switchClosed ? 'M305 112 H376' : 'M305 112 L351 84';
    visual = `<rect class="switch-hit" x="270" y="68" width="116" height="92" rx="4"/><path class="switch-wire${state.running && state.switchClosed ? ' is-current' : ''}" d="M278 112H305 M376 112H378"/><circle class="switch-contact" cx="305" cy="112" r="4"/><circle class="switch-contact" cx="376" cy="112" r="4"/><path class="switch-lever${state.running && state.switchClosed ? ' is-current' : ''}" d="${switchLead}"/><text class="part-label" x="328" y="152" text-anchor="middle">SWITCH · ${state.switchClosed ? 'CLOSED' : 'OPEN'}</text>`;
  } else if (component.id === 'resistor') {
    visual = `<rect class="component-hit" x="475" y="77" width="114" height="83" rx="4"/><path class="resistor-symbol${state.running && state.switchClosed ? ' is-current' : ''}" d="M482 112H492L500 98L512 126L524 98L536 126L548 98L560 126L572 98L582 112"/><text class="part-label" x="532" y="152" text-anchor="middle">330 Ω · SERIES</text>`;
  } else if (component.id === 'led') {
    visual = `<rect class="component-hit" x="672" y="66" width="87" height="96" rx="4"/><path class="led-lead${state.running && state.switchClosed ? ' is-current' : ''}" d="M680 112H690M733 112H750"/><path class="led-symbol" d="M690 92L724 112L690 132Z"/><path class="led-current-path${state.running && state.switchClosed ? ' is-current' : ''}" d="M690 112H733"/><path class="led-cathode-mark" d="M733 87V137"/><path class="led-light-ray" d="M711 83L722 69M724 89L740 78"/><path class="led-ray-head" d="M718 70L722 69L721 74M736 77L740 78L739 82"/><text class="part-label" x="714" y="153" text-anchor="middle">RED LED</text>`;
  }
  return `<g class="circuit-component${selected ? ' is-selected' : ''}" role="button" tabindex="0" aria-label="${escapeHtml(label)}" aria-pressed="${selected}" data-component-id="${escapeHtml(component.id)}" data-control-key="${controlKey}">${visual}</g>`;
}

function terminalControl(component, terminal, state, x, y, labelX, labelY, anchor = 'middle') {
  const id = `${component.id}.${terminal.id}`;
  const selected = state.selectedTerminal === id;
  const label = `${component.name}, ${terminal.name}. ${terminal.function}`;
  return `<g class="circuit-terminal${selected ? ' is-selected' : ''}" role="button" tabindex="0" aria-label="${escapeHtml(label)}" aria-pressed="${selected}" data-component-id="${escapeHtml(component.id)}" data-terminal-id="${escapeHtml(id)}" data-control-key="terminal:${escapeHtml(id)}"><circle class="terminal-hit" cx="${x}" cy="${y}" r="13"/><circle class="terminal-dot" cx="${x}" cy="${y}" r="4"/><text x="${labelX}" y="${labelY}" text-anchor="${anchor}">${escapeHtml(terminal.name)}</text></g>`;
}

function connectionWire(connection, state, stepConnection) {
  const selected = state.selectedConnection === connection.id;
  const stepFocus = stepConnection === connection.id;
  const label = `${connection.label}. ${connection.explanation}`;
  return `<path class="circuit-wire${selected ? ' is-selected' : ''}${stepFocus ? ' is-step-focus' : ''}" d="${connection.path}" role="button" tabindex="0" aria-label="${escapeHtml(label)}" aria-pressed="${selected}" data-connection-id="${escapeHtml(connection.id)}" data-control-key="connection:${escapeHtml(connection.id)}"/>`;
}

function renderCircuitSvg(circuit, state) {
  const battery = getComponent(circuit, 'battery');
  const switchComponent = getComponent(circuit, 'switch');
  const resistor = getComponent(circuit, 'resistor');
  const led = getComponent(circuit, 'led');
  const step = circuit.steps[state.stepIndex];
  const flowing = state.running && state.switchClosed;
  const components = [battery, switchComponent, resistor, led];

  return `<div class="lab-diagram-scroller" tabindex="0" aria-label="Scrollable circuit diagram">
    <svg class="circuit-svg${flowing ? ' flow-active' : ''}" viewBox="0 0 900 380" role="group" aria-labelledby="lab-svg-title lab-svg-description" data-direction="${state.direction}">
      <title id="lab-svg-title">Series LED indicator circuit</title>
      <desc id="lab-svg-description">Interactive schematic. Battery positive connects through a switch, 330 ohm resistor, and LED anode. The LED cathode returns to battery negative. The switch is ${state.switchClosed ? 'closed' : 'open'}.</desc>
      <path class="circuit-rail${flowing ? ' is-current' : ''}" d="M150 112V165M150 255V300"/>
      ${circuit.connections.map((connection) => connectionWire(connection, state, step.connection)).join('')}
      ${components.map((component) => componentControl(component, state, true)).join('')}
      ${terminalControl(battery, battery.terminals[0], state, 150, 112, 150, 84)}
      ${terminalControl(battery, battery.terminals[1], state, 150, 300, 150, 331)}
      ${terminalControl(switchComponent, switchComponent.terminals[0], state, 278, 112, 278, 75)}
      ${terminalControl(switchComponent, switchComponent.terminals[1], state, 378, 112, 378, 75)}
      ${terminalControl(resistor, resistor.terminals[0], state, 482, 112, 482, 178)}
      ${terminalControl(resistor, resistor.terminals[1], state, 582, 112, 582, 178)}
      ${terminalControl(led, led.terminals[0], state, 680, 112, 672, 178, 'end')}
      ${terminalControl(led, led.terminals[1], state, 750, 112, 758, 178, 'start')}
      <text class="direction-caption" x="450" y="356" text-anchor="middle">${state.direction === 'conventional' ? 'CONVENTIONAL CURRENT: + TO −' : 'ELECTRON FLOW: − TO +'}</text>
    </svg>
  </div>`;
}

function renderSelectedComponent(circuit, state) {
  const component = getComponent(circuit, state.selectedComponent) || circuit.components[0];
  const terminalId = state.selectedTerminal?.split('.')[1];
  const terminal = terminalId ? getTerminal(circuit, component.id, terminalId) : null;
  return `<section class="lab-panel lab-component-panel" aria-labelledby="lab-component-heading">
    <div class="eyebrow">COMPONENT INFORMATION</div>
    <h2 id="lab-component-heading">${escapeHtml(component.name)}</h2>
    <span class="lab-kind">${escapeHtml(component.kind)}</span>
    <p>${escapeHtml(component.description)}</p>
    ${terminal ? `<div class="lab-terminal-detail"><strong>${escapeHtml(terminal.name)}</strong><p>${escapeHtml(terminal.function)}</p></div>` : '<p class="lab-muted">Choose a labelled terminal in the diagram or below to inspect its function.</p>'}
    <div class="lab-terminal-list" role="group" aria-label="${escapeHtml(component.name)} terminals">
      ${component.terminals.map((item) => `<button class="lab-terminal-option${state.selectedTerminal === `${component.id}.${item.id}` ? ' is-selected' : ''}" type="button" data-component-id="${escapeHtml(component.id)}" data-terminal-id="${escapeHtml(`${component.id}.${item.id}`)}" data-control-key="terminal:${escapeHtml(`${component.id}.${item.id}`)}" aria-pressed="${state.selectedTerminal === `${component.id}.${item.id}`}"><strong>${escapeHtml(item.name)}</strong><span>${escapeHtml(item.function)}</span></button>`).join('')}
    </div>
  </section>`;
}

function renderConnectionDetails(circuit, state) {
  const connection = circuit.connections.find((item) => item.id === state.selectedConnection);
  if (!connection) return '<section class="lab-panel lab-connection-focus"><div class="eyebrow">CONNECTION EXPLANATION</div><p>Select a wire in the diagram or a connection below to inspect what it joins.</p></section>';
  const fromComponent = getComponent(circuit, connection.from.component);
  const fromTerminal = getTerminal(circuit, connection.from.component, connection.from.terminal);
  const toComponent = getComponent(circuit, connection.to.component);
  const toTerminal = getTerminal(circuit, connection.to.component, connection.to.terminal);
  return `<section class="lab-panel lab-connection-focus" aria-live="polite"><div class="eyebrow">SELECTED CONNECTION</div><h3>${escapeHtml(connection.label)}</h3><p>${escapeHtml(connection.explanation)}</p><p class="lab-connection-endpoints">${escapeHtml(fromComponent.name)} · ${escapeHtml(fromTerminal.name)} <span aria-hidden="true">→</span> ${escapeHtml(toComponent.name)} · ${escapeHtml(toTerminal.name)}</p></section>`;
}

function renderCalculation(circuit) {
  const values = calculateLedExample(circuit);
  const { sourceVolts, ledForwardVolts, resistorOhms } = circuit.calculation;
  return `<section class="lab-panel lab-calculation" aria-labelledby="lab-calculation-heading">
    <div class="eyebrow">ILLUSTRATIVE DC CALCULATION</div><h2 id="lab-calculation-heading">LED current and resistor power</h2>
    <p class="lab-assumption">${escapeHtml(circuit.calculation.ledForwardVoltsNote)} ${escapeHtml(circuit.calculation.resistorNote)}</p>
    <ol class="lab-calculation-steps">
      <li><strong>Source voltage:</strong> V<sub>S</sub> = ${sourceVolts.toFixed(1)} V; assumed LED forward voltage V<sub>F</sub> = ${ledForwardVolts.toFixed(1)} V.</li>
      <li><strong>Voltage across resistor:</strong> V<sub>R</sub> = V<sub>S</sub> − V<sub>F</sub> = ${sourceVolts.toFixed(1)} − ${ledForwardVolts.toFixed(1)} = ${values.resistorVolts.toFixed(1)} V.</li>
      <li><strong>Series current (Ohm’s law):</strong> I = V<sub>R</sub> / R = ${values.resistorVolts.toFixed(1)} V / ${resistorOhms} Ω = ${values.currentAmps.toFixed(5)} A ≈ <b>${values.currentMilliamps.toFixed(1)} mA</b>.</li>
      <li><strong>Resistor power:</strong> P = I²R = (${values.currentAmps.toFixed(5)} A)² × ${resistorOhms} Ω = ${values.powerWatts.toFixed(5)} W ≈ <b>${values.powerMilliwatts.toFixed(1)} mW</b>.</li>
    </ol>
    <p class="lab-caveat">These are example calculations, not guaranteed part values. Actual current depends on source voltage, LED forward voltage, and resistor tolerance. Check the exact component ratings before building.</p>
  </section>`;
}

function renderLearningSteps(circuit, state) {
  const activeStep = circuit.steps[state.stepIndex];
  return `<section class="lab-panel lab-learning" aria-labelledby="lab-learning-heading">
    <div class="eyebrow">GUIDED WALK-THROUGH · ${String(state.stepIndex + 1).padStart(2, '0')} / ${String(circuit.steps.length).padStart(2, '0')}</div>
    <h2 id="lab-learning-heading">${escapeHtml(activeStep.title)}</h2><p>${escapeHtml(activeStep.text)}</p>
    <div class="lab-step-controls"><button type="button" data-action="previous-step" data-control-key="action:previous-step" ${state.stepIndex === 0 ? 'disabled' : ''}>Previous step</button><button type="button" data-action="next-step" data-control-key="action:next-step" ${state.stepIndex === circuit.steps.length - 1 ? 'disabled' : ''}>Next step</button></div>
    <ol class="lab-step-index" aria-label="Learning steps">${circuit.steps.map((step, index) => `<li><button type="button" data-step-index="${index}" data-control-key="step:${index}" aria-current="${index === state.stepIndex ? 'step' : 'false'}"><span>${String(index + 1).padStart(2, '0')}</span>${escapeHtml(step.title)}</button></li>`).join('')}</ol>
  </section>`;
}

function renderConnections(circuit, state) {
  return `<section class="lab-panel lab-connections" aria-labelledby="lab-connections-heading"><div class="eyebrow">WIRING REFERENCE</div><h2 id="lab-connections-heading">Connections</h2><div class="lab-connection-list">${circuit.connections.map((connection, index) => `<button class="lab-connection-option${state.selectedConnection === connection.id ? ' is-selected' : ''}" type="button" data-connection-id="${escapeHtml(connection.id)}" data-control-key="connection:${escapeHtml(connection.id)}" aria-pressed="${state.selectedConnection === connection.id}"><span>${String(index + 1).padStart(2, '0')}</span><strong>${escapeHtml(connection.label)}</strong><small>${escapeHtml(connection.explanation)}</small></button>`).join('')}</div></section>`;
}

function currentStatus(state) {
  if (state.status) return state.status;
  if (!state.switchClosed) return 'Switch is open. The series loop is broken at the switch, so no intended current can flow in this educational circuit.';
  return 'Switch is closed. The circuit path is complete; press Start to highlight the selected current direction.';
}

function renderLab(circuit, state, reducedMotion) {
  const flowing = state.running && state.switchClosed;
  const directionLabel = state.direction === 'conventional' ? 'Conventional current' : 'Electron flow';
  const status = flowing
    ? reducedMotion
      ? `${directionLabel} path highlighted. Movement is disabled by your reduced-motion setting. This is an educational path visualization, not a circuit simulation.`
      : `${directionLabel} path highlighted. The moving line illustrates the selected direction; this is not a circuit simulation.`
    : currentStatus(state);

  return `<section class="pb-wrap lab-page-pb circuit-lab-page">
    <div class="breadcrumb"><a href="#/">Home</a><span>/</span><span>Virtual Lab</span><span>/</span><span>Circuit Lab</span></div>
    <nav class="vlab-switcher" aria-label="Virtual Lab tools">
      <a class="vlab-tab is-active" href="#/circuit-lab" aria-current="page"><strong>01 · Guided Circuit Lab</strong><span>Step-by-step LED loop</span></a>
      <a class="vlab-tab" href="#/simulation"><strong>02 · CircuitJS1 Simulation</strong><span>7 live electrical experiments</span></a>
    </nav>
    <header class="circuit-lab-heading">
      <div>
        <span class="pb-eyebrow"><i class="pb-dot" aria-hidden="true"></i> GUIDED ELECTRONICS WORKBENCH</span>
        <h1>Circuit Lab</h1>
        <p>Trace a simple series circuit, inspect each terminal, and follow the current path step by step.</p>
      </div>
      <span class="pb-badge">SCHEMATIC / 001</span>
    </header>
    <p class="lab-not-simulator"><strong>Teaching demonstration:</strong> this page explains a fixed circuit and illustrates a current path. It is not connected to hardware and is not a live electrical simulator — use <a href="#/simulation">CircuitJS1 Simulation ↗</a> for solved measurements.</p>
    <div class="lab-circuit-picker"><label for="lab-circuit-select">Choose a circuit</label><select id="lab-circuit-select" data-control-key="circuit-selector">${circuitOption(circuit)}</select><p>${escapeHtml(circuit.summary)}</p></div>
    <div class="lab-main-grid">
      <section class="lab-workspace" aria-labelledby="lab-workspace-heading">
        <div class="lab-workspace-heading"><div><span class="pb-eyebrow pb-eyebrow-muted">CIRCUIT WORKSPACE</span><h2 id="lab-workspace-heading">${escapeHtml(circuit.title)}</h2></div><span class="pb-badge pb-badge-accent">DC · SERIES</span></div>
        <div class="lab-controls" role="group" aria-label="Circuit controls">
          <button class="lab-control-primary" type="button" data-action="start" data-control-key="action:start" aria-label="Start current path visualization">Start</button>
          <button type="button" data-action="stop" data-control-key="action:stop">Stop</button>
          <button type="button" class="lab-switch-toggle" data-action="toggle-switch" data-control-key="action:toggle-switch" aria-pressed="${state.switchClosed}" aria-label="${state.switchClosed ? 'Open' : 'Close'} series switch">${state.switchClosed ? 'Open switch' : 'Close switch'}</button>
          <button type="button" data-action="reset" data-control-key="action:reset">Reset circuit</button>
        </div>
        <p class="lab-status" role="status" aria-live="polite" aria-atomic="true">${escapeHtml(status)}</p>
        ${renderCircuitSvg(circuit, state)}
        <div class="lab-direction-panel"><span>Direction shown</span><div role="group" aria-label="Current direction"><button type="button" data-direction="conventional" data-control-key="direction:conventional" aria-pressed="${state.direction === 'conventional'}">Conventional current</button><button type="button" data-direction="electron" data-control-key="direction:electron" aria-pressed="${state.direction === 'electron'}">Electron flow</button></div></div>
        <p class="lab-direction-explanation"><strong>Conventional current:</strong> positive to negative through the external circuit, entering the LED anode (A) and leaving its cathode (K). <strong>Electron flow:</strong> the opposite direction, from negative toward positive.</p>
        <div class="lab-component-picker" role="group" aria-label="Select a circuit component">${circuit.components.map((component) => componentControl(component, state)).join('')}</div>
      </section>
      <aside class="lab-side-panel" aria-label="Circuit information">
        ${renderSelectedComponent(circuit, state)}
        ${renderConnectionDetails(circuit, state)}
      </aside>
    </div>
    <div class="lab-secondary-grid">${renderConnections(circuit, state)}${renderLearningSteps(circuit, state)}${renderCalculation(circuit)}</div>
    <p class="lab-learning-goal"><span class="pb-eyebrow">LEARNING GOAL</span>${escapeHtml(circuit.learningGoal)}</p>
  </section>`;
}

function circuitOption(circuit) {
  return `<option value="${escapeHtml(circuit.id)}">${escapeHtml(circuit.title)}</option>`;
}

export function mountCircuitLab(container) {
  let circuit = findCircuit('series-led-indicator');
  if (!circuit) throw new Error('The Series LED indicator circuit is missing.');

  const controller = new AbortController();
  const state = {
    selectedComponent: 'battery',
    selectedTerminal: null,
    selectedConnection: null,
    switchClosed: false,
    running: false,
    direction: 'conventional',
    stepIndex: 0,
    status: '',
  };
  const reducedMotionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');

  function render(focusKey = null) {
    container.innerHTML = renderLab(circuit, state, Boolean(reducedMotionQuery?.matches));
    if (focusKey) {
      const focusTarget = [...container.querySelectorAll('[data-control-key]')].find((element) => element.dataset.controlKey === focusKey);
      focusTarget?.focus({ preventScroll: true });
    }
  }

  function selectComponent(componentId, focusKey) {
    if (!getComponent(circuit, componentId)) return;
    state.selectedComponent = componentId;
    state.selectedTerminal = null;
    state.selectedConnection = null;
    state.status = '';
    render(focusKey);
  }

  function selectTerminal(componentId, terminalRef, focusKey) {
    const terminalId = terminalRef.includes('.') ? terminalRef.split('.')[1] : terminalRef;
    if (!getTerminal(circuit, componentId, terminalId)) return;
    state.selectedComponent = componentId;
    state.selectedTerminal = `${componentId}.${terminalId}`;
    state.selectedConnection = null;
    state.status = '';
    render(focusKey);
  }

  function selectConnection(connectionId, focusKey) {
    const connection = circuit.connections.find((item) => item.id === connectionId);
    if (!connection) return;
    state.selectedConnection = connection.id;
    state.selectedComponent = connection.from.component;
    state.selectedTerminal = null;
    state.status = '';
    render(focusKey);
  }

  function setStep(index, focusKey) {
    if (!Number.isInteger(index) || index < 0 || index >= circuit.steps.length) return;
    const step = circuit.steps[index];
    state.stepIndex = index;
    state.selectedComponent = step.component;
    state.selectedTerminal = null;
    state.selectedConnection = step.connection || null;
    state.status = `Learning step ${index + 1} of ${circuit.steps.length}: ${step.title}.`;
    render(focusKey);
  }

  function activate(target) {
    if (!target || !container.contains(target)) return;
    const focusKey = target.dataset.controlKey || null;

    if (target.dataset.action === 'start') {
      if (!state.switchClosed) {
        state.running = false;
        state.status = 'The switch is open, so the loop is broken and no intended current can flow. Close the switch before starting the complete-path highlight.';
      } else {
        state.running = true;
        state.status = '';
      }
      render(focusKey);
    } else if (target.dataset.action === 'stop') {
      state.running = false;
      state.status = 'Current-path highlighting stopped.';
      render(focusKey);
    } else if (target.dataset.action === 'toggle-switch') {
      state.switchClosed = !state.switchClosed;
      if (!state.switchClosed) {
        state.running = false;
        state.status = 'Switch opened. The series loop is broken at the switch, so no intended current can flow.';
      } else {
        state.status = 'Switch closed. The series path is complete. Press Start to highlight it.';
      }
      render(focusKey);
    } else if (target.dataset.action === 'reset') {
      state.switchClosed = false;
      state.running = false;
      state.direction = 'conventional';
      state.stepIndex = 0;
      state.selectedComponent = 'battery';
      state.selectedTerminal = null;
      state.selectedConnection = null;
      state.status = 'Circuit reset: the switch is open and the path highlight is stopped.';
      render(focusKey);
    } else if (target.dataset.action === 'previous-step') {
      setStep(Math.max(0, state.stepIndex - 1), focusKey);
    } else if (target.dataset.action === 'next-step') {
      setStep(Math.min(circuit.steps.length - 1, state.stepIndex + 1), focusKey);
    } else if (target.dataset.componentId && target.dataset.terminalId) {
      selectTerminal(target.dataset.componentId, target.dataset.terminalId, focusKey);
    } else if (target.dataset.componentId) {
      selectComponent(target.dataset.componentId, focusKey);
    } else if (target.dataset.connectionId) {
      selectConnection(target.dataset.connectionId, focusKey);
    } else if (target.dataset.direction) {
      state.direction = target.dataset.direction;
      state.status = state.direction === 'conventional'
        ? 'Conventional current selected: the highlighted direction runs from battery positive toward battery negative in the external circuit.'
        : 'Electron flow selected: this is opposite to conventional current and runs from battery negative toward battery positive.';
      render(focusKey);
    } else if (target.dataset.stepIndex !== undefined) {
      setStep(Number(target.dataset.stepIndex), focusKey);
    }
  }

  container.addEventListener('click', (event) => {
    const target = event.target.closest('[data-action], [data-component-id], [data-terminal-id], [data-connection-id], [data-direction], [data-step-index]');
    activate(target);
  }, { signal: controller.signal });

  container.addEventListener('keydown', (event) => {
    if (!['Enter', ' '].includes(event.key)) return;
    const target = event.target.closest('g[role="button"], path[role="button"]');
    if (!target || !container.contains(target)) return;
    event.preventDefault();
    activate(target);
  }, { signal: controller.signal });

  container.addEventListener('change', (event) => {
    if (event.target.id !== 'lab-circuit-select') return;
    const selectedCircuit = findCircuit(event.target.value);
    if (!selectedCircuit) return;
    circuit = selectedCircuit;
    state.selectedComponent = circuit.components[0].id;
    state.selectedTerminal = null;
    state.selectedConnection = null;
    state.switchClosed = false;
    state.running = false;
    state.direction = 'conventional';
    state.stepIndex = 0;
    state.status = `Selected ${selectedCircuit.title}.`;
    render('circuit-selector');
  }, { signal: controller.signal });

  if (reducedMotionQuery?.addEventListener) {
    reducedMotionQuery.addEventListener('change', () => {
      if (state.running && state.switchClosed) render();
    }, { signal: controller.signal });
  }

  render();
  return () => {
    state.running = false;
    container.querySelector('.circuit-svg')?.classList.remove('flow-active');
    controller.abort();
    container.replaceChildren();
  };
}

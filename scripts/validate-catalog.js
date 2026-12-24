import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { categories, components, findComponent, searchComponents } from '../src/components.js';
import { ledBlinkArduinoUno } from '../src/projects/led-blink-arduino-uno.js';
import { pushButtonLedArduinoUno } from '../src/projects/push-button-led-arduino-uno.js';
import { ProjectResult, localProjects, getLocalProject, resolveLocalProject, ComponentList, ConnectionTable } from '../src/ai-lab.js';
import { componentVisualTypes } from '../src/project-visuals.js';
import { CircuitDiagram, ThreeDConnectionView } from '../src/project-visuals.js';
import { validatePhysicalLayout, validateProject } from '../src/project-schema.js';

const mainSource = await readFile(new URL('../src/main.js', import.meta.url), 'utf8');
const aiLabSource = await readFile(new URL('../src/ai-lab.js', import.meta.url), 'utf8');
const indexSource = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const componentSource = await readFile(new URL('../src/components.js', import.meta.url), 'utf8');
const placeholderPattern = /information\s+to\s+be\s+added|^t\s*b\s*d$/i;
const visualBlock = mainSource.match(/const componentVisuals = \{([\s\S]*?)\n\};/);
assert.ok(visualBlock, 'Component illustration registry exists');
const visualTypes = new Set(
  [...visualBlock[1].matchAll(/^\s*(?:'([^']+)'|([\w-]+)):/gm)].map((match) => match[1] || match[2]),
);

const slugs = components.map((component) => component.slug);
const duplicateSlugs = slugs.filter((slug, index) => slugs.indexOf(slug) !== index);
assert.deepEqual(duplicateSlugs, [], 'Component slugs are unique');
assert.equal(components.length, 45, 'All 45 catalog component IDs remain available');

for (const component of components) {
  assert.ok(component.name?.trim(), `Component ${component.slug} has a name`);
  assert.ok(component.category, `Component ${component.slug} has a category`);
  assert.ok(categories.includes(component.category), `${component.slug} uses a listed category`);
  assert.equal(findComponent(component.slug), component, `${component.slug} resolves to a component detail route`);
  assert.ok(mainSource.includes("route.startsWith('/component/')"), 'Component detail routes are handled by the app');
  assert.ok(mainSource.includes('href="#/component/${component.slug}"'), 'Component cards link to detail routes');
  assert.ok(visualTypes.has(component.visualType), `${component.slug} has a registered illustration type`);
  assert.ok(mainSource.includes('component.pinVisual'), 'Component details render the catalog pin visual');
  assert.ok(component.pinVisual, `${component.slug} has a technical connection visual`);
  assert.equal(component.pinVisual.type, 'svg', `${component.slug} uses a local SVG visual`);
  assert.ok(component.pinVisual.alt?.trim(), `${component.slug} has meaningful pin visual alt text`);
  assert.ok(component.pinVisual.asset?.startsWith('/src/assets/components/'), `${component.slug} references a local component SVG`);
  const pinVisualSource = await readFile(new URL(`..${component.pinVisual.asset}`, import.meta.url), 'utf8');
  assert.ok(pinVisualSource.includes('<svg'), `${component.slug} SVG asset exists and is readable`);

  for (const studySection of ['connections', 'applications', 'advantages', 'limitations', 'commonMistakes', 'troubleshooting', 'practicalExamples', 'safetyPrecautions', 'related']) {
    assert.ok(component[studySection]?.length, `${component.slug} has ${studySection} content`);
    assert.ok(component[studySection].every((entry) => typeof entry === 'string' && entry.trim() && !placeholderPattern.test(entry)), `${component.slug} has complete ${studySection} content`);
  }
  for (const field of ['componentType', 'terminalCount', 'referenceUnit', 'overview', 'whatItDoes', 'workingPrinciple', 'visualIdentification']) {
    assert.equal(typeof component[field], 'string', `${component.slug} has ${field}`);
    assert.ok(component[field].trim() && !placeholderPattern.test(component[field]), `${component.slug} has usable ${field}`);
  }

  const diagramLabels = Array.isArray(component.connectionDiagram)
    ? component.connectionDiagram
    : [...(component.connectionDiagram?.left || []), ...(component.connectionDiagram?.right || [])];
  assert.ok(diagramLabels.length > 0, `${component.slug} has a connection map`);
  assert.ok(diagramLabels.every((label) => typeof label === 'string' && label.trim()), `${component.slug} connection map labels are valid`);

  for (const relatedName of component.related) {
    assert.ok(
      components.some((related) => related.name.toLowerCase() === relatedName.toLowerCase()),
      `${component.slug} related entry resolves: ${relatedName}`,
    );
  }

  for (const specification of component.specifications) {
    assert.equal(typeof specification.label, 'string', `${component.slug} specification has a label`);
    assert.equal(typeof specification.value, 'string', `${component.slug} specification has a value`);
    assert.equal(typeof specification.unit, 'string', `${component.slug} specification has a unit field`);
    assert.equal(typeof specification.explanation, 'string', `${component.slug} specification has an explanation`);
    assert.ok(specification.label.trim() && specification.value.trim() && specification.unit.trim() && specification.explanation.trim(), `${component.slug} specification fields are populated`);
    assert.ok(!placeholderPattern.test(`${specification.label} ${specification.value} ${specification.unit} ${specification.explanation}`), `${component.slug} specification contains no pending message`);
    if (specification.source) assert.match(specification.source.url, /^https:\/\//, `${component.slug} specification source is a secure URL`);
  }
}

const uncoveredCategories = categories.filter((category) => !components.some((component) => component.category === category));
assert.deepEqual(uncoveredCategories, [], 'Every listed category has catalog entries');
assert.ok(mainSource.includes('educational electronics reference'), 'Home page states the site purpose clearly');
for (const detailHeading of ['Overview', 'What it does', 'How it works', 'Symbol / visual identification', 'Pin configuration or connections', 'Important specifications', 'Applications', 'Advantages', 'Limitations', 'Common mistakes', 'Troubleshooting', 'Practical examples', 'Safety precautions', 'Related components']) {
  assert.ok(mainSource.includes(detailHeading), `Component details retain the ${detailHeading} section`);
}
assert.ok(mainSource.includes('spec-explanation') && mainSource.includes('explanation })'), 'Specification cards render an educational explanation');
assert.ok(mainSource.includes('spec-unit') && mainSource.includes('unit ||'), 'Specification cards render a unit');
assert.ok(componentSource.includes('Depends on component model'), 'Unknown exact values use an explicit model-dependent value');
assert.ok(searchComponents('op amp').some((component) => component.slug === 'op-amp'), 'Search alias resolves op amp to LM358');
assert.ok(searchComponents('motion').some((component) => component.slug === 'pir-sensor'), 'Search finds PIR by motion function');
assert.ok(searchComponents('ultrasonic').some((component) => component.slug === 'hc-sr04'), 'Search finds HC-SR04 by ultrasonic function');
assert.ok(searchComponents('temperature').some((component) => component.slug === 'ntc-thermistor'), 'Search finds thermistor by temperature function');
assert.ok(searchComponents('voltage regulator').some((component) => component.slug === '7805-regulator' || component.slug === 'lm317-regulator'), 'Search finds voltage regulators by function alias');
assert.ok(searchComponents('resistor', 'Capacitors').every((component) => component.category === 'Capacitors'), 'Search respects the selected category filter');

assert.ok(!indexSource.includes('data-route="ai-lab"'), 'AI Lab is removed from the main navigation');
assert.ok(!mainSource.includes("route === '/ai-lab'"), 'AI Lab route is no longer handled by the app');
for (const existingPageRoute of ["route === '/'", "route === '/components'", "route === '/about'", "route === '/contact'", "route.startsWith('/component/')"]) {
  assert.ok(mainSource.includes(existingPageRoute), `${existingPageRoute} remains implemented`);
}
assert.ok(mainSource.includes("event.target.id === 'component-search'"), 'Component search remains wired');
assert.ok(mainSource.includes("event.target.closest('.filter-option')"), 'Category filters remain wired');
for (const reusableView of [
  'ProjectInput', 'ProjectResult', 'ComponentList', 'ConnectionTable', 'CodeViewer',
  'BuildSteps', 'CircuitDiagramPlaceholder', 'ThreeDViewPlaceholder', 'TroubleshootingPanel',
]) {
  assert.ok(aiLabSource.includes(`function ${reusableView}`), `${reusableView} view is defined`);
}
for (const field of [
  'name', 'description', 'platform', 'difficulty', 'components', 'connections',
  'pins', 'code', 'buildSteps', 'explanation', 'troubleshooting', 'warnings',
]) {
  assert.ok(Object.hasOwn(ledBlinkArduinoUno, field), `Example project includes ${field}`);
}
assert.equal(localProjects.length, 2, 'Both local example projects are available');
assert.equal(getLocalProject(ledBlinkArduinoUno.id), ledBlinkArduinoUno, 'LED blink project can be selected');
assert.equal(getLocalProject(pushButtonLedArduinoUno.id), pushButtonLedArduinoUno, 'Pushbutton project can be selected');
assert.equal(resolveLocalProject('Push Button LED Control using Arduino Uno', 'Arduino'), pushButtonLedArduinoUno, 'Pushbutton prompt resolves');
assert.equal(resolveLocalProject('Generate LED blinking using Arduino Uno', 'Arduino'), ledBlinkArduinoUno, 'LED blink prompt resolves');
for (const project of localProjects) {
  assert.deepEqual(validateProject(project), [], `${project.name} passes structured project validation`);
  assert.ok(project.components.length > 0, `${project.name} has components`);
  for (const component of project.components) {
    for (const field of ['id', 'name', 'quantity', 'purpose', 'image', 'visualType', 'pins']) {
      assert.ok(Object.hasOwn(component, field), `${project.id} ${component.id} has ${field}`);
    }
    assert.ok(componentVisualTypes.includes(component.visualType), `${component.id} has a local renderer`);
  }
  for (const connection of project.connections) {
    for (const field of ['sourceComponent', 'sourcePin', 'destinationComponent', 'destinationPin', 'wireType', 'label']) {
      assert.ok(Object.hasOwn(connection, field), `${project.id} connection has ${field}`);
    }
  }
  assert.ok(project.code.content.trim(), `${project.name} includes source code`);
}
assert.deepEqual(validatePhysicalLayout(ledBlinkArduinoUno, ledBlinkArduinoUno.physicalLayout), [], 'LED blink physical placement and wire routes are valid');
assert.ok(ledBlinkArduinoUno.code.content.trim(), 'Example project includes source code');
assert.ok(!aiLabSource.includes('fetch('), 'AI Lab does not call an external API');
for (const sectionTitle of [
  'Project Overview', 'Components Required', 'Connection Table', 'Circuit Diagram',
  '3D Connection View', 'Source Code', 'Step-by-Step Build', 'How It Works',
  'Why These Components Were Selected', 'Troubleshooting', 'Safety / Engineering Notes',
]) {
  assert.ok(ProjectResult(ledBlinkArduinoUno).includes(sectionTitle), `Local project result renders ${sectionTitle}`);
}
for (const project of localProjects) {
  const rendered = ProjectResult(project);
  assert.ok(rendered.includes('circuit-svg'), `${project.name} has a data-driven SVG diagram`);
  assert.ok(rendered.includes('three-d-svg'), `${project.name} has a static SVG 3D view`);
  assert.ok(rendered.includes('component-visual-svg'), `${project.name} has local component illustrations`);
  assert.ok(rendered.includes(project.code.filename), `${project.name} renders its own code`);
  assert.ok(rendered.includes(project.explanation), `${project.name} renders its own explanation`);
  assert.ok(rendered.includes(project.troubleshooting[0]), `${project.name} renders its own troubleshooting`);
  assert.ok(ConnectionTable(project).includes(project.connections[0].label), `${project.name} table uses structured connection data`);
  assert.ok(ComponentList(project).includes(project.components[0].purpose), `${project.name} component list uses its structured data`);
}
assert.ok(aiLabSource.includes('project-selector'), 'Project selector is part of AI Lab input');
assert.ok(!mainSource.includes('project-selector') && !mainSource.includes('ai-lab-form'), 'AI Lab event handlers are removed from the site app');
const blinkDiagram = CircuitDiagram({ project: ledBlinkArduinoUno });
for (const label of ['Arduino Uno', 'D13 / LED_BUILTIN', '220 ohm resistor', 'Red LED', 'GND']) {
  assert.ok(blinkDiagram.includes(label), `Blink circuit diagram includes ${label}`);
}
assert.ok(blinkDiagram.indexOf('D13 output') < blinkDiagram.indexOf('Current-limited LED anode'), 'Blink diagram preserves output-resistor-LED sequence');
for (const physicalFeature of ['DIGITAL I/O HEADER', 'D13 / LED_BUILTIN', 'GND', 'Solderless breadboard', '220 Ω', 'Red LED', 'Anode (+)', 'Cathode (−)', 'physical-step-marker', 'wire-signal', 'wire-series', 'wire-ground']) {
  assert.ok(blinkDiagram.includes(physicalFeature), `Physical LED wiring guide includes ${physicalFeature}`);
}
const blinkThreeD = ThreeDConnectionView({ project: ledBlinkArduinoUno });
assert.ok(blinkThreeD.includes('3D Wiring Guide'), 'LED project 3D view has the requested educational guide label');
assert.ok(blinkThreeD.includes('Educational visualization — follow the connection steps before powering the circuit.'), '3D guide includes the power-up instruction');
assert.ok(blinkThreeD.includes('D13 output') && blinkThreeD.includes('LED cathode to GND'), '3D guide uses the same structured connection records');
assert.ok(ConnectionTable(ledBlinkArduinoUno).includes('Purpose / wire') && ConnectionTable(ledBlinkArduinoUno).includes('<strong>3</strong>'), 'Connection table shows ordered steps from project connection data');
const buttonDiagram = CircuitDiagram({ project: pushButtonLedArduinoUno });
for (const label of ['Push Button', 'D2 input', '5V', '10 kohm resistor', 'GND']) {
  assert.ok(buttonDiagram.toLowerCase().includes(label.toLowerCase()), `Pushbutton circuit diagram includes ${label}`);
}
const invalidProject = structuredClone(ledBlinkArduinoUno);
invalidProject.connections[0].sourcePin = 'not-a-real-pin';
const invalidDiagram = CircuitDiagram({ project: invalidProject });
assert.ok(invalidDiagram.includes('Connection 1 [D13 output]'), 'Invalid connection is identified with its label');
assert.ok(invalidDiagram.includes('invalid source pin'), 'Invalid pin problem is explained');
assert.ok(invalidDiagram.includes('data-connection-index="1"'), 'Valid connection still renders after invalid data');
assert.ok(!invalidDiagram.includes('data-connection-index="0"'), 'Invalid connection is omitted from rendered wires');
assert.ok(ProjectResult(invalidProject).includes('invalid source pin'), 'Invalid connection data does not crash the full project result');

console.log(`Catalog validation passed: ${components.length} components across ${categories.length} categories.`);
console.log('Project data validation passed: schemas, data-driven views, selection, and invalid-connection handling remain valid internally.');

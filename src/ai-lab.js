import { ledBlinkArduinoUno } from './projects/led-blink-arduino-uno.js';
import { pushButtonLedArduinoUno } from './projects/push-button-led-arduino-uno.js';
import { ComponentVisual, CircuitDiagram, ThreeDConnectionView } from './project-visuals.js';

const escapeHtml = (text) => String(text).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
export const localProjects = [ledBlinkArduinoUno, pushButtonLedArduinoUno];
export const getLocalProject = (id) => localProjects.find((project) => project.id === id) || null;

export function ProjectInput(projects = localProjects, selectedProject = ledBlinkArduinoUno) {
  return `<form class="project-input" id="ai-lab-form">
    <label class="project-request-label" for="project-selector">Project</label>
    <select class="project-selector" id="project-selector" name="projectId">${projects.map((project) => `<option value="${escapeHtml(project.id)}" ${project.id === selectedProject.id ? 'selected' : ''}>${escapeHtml(project.name)}</option>`).join('')}</select>
    <label class="project-request-label" for="project-request">Describe the project</label>
    <textarea id="project-request" name="request" rows="3" required placeholder="Example: LED blinking using Arduino Uno">Generate an LED blinking circuit using Arduino Uno</textarea>
    <div class="project-parameters">
      <label>Platform<select name="platform"><option>Arduino</option><option>ESP32</option><option>ESP8266</option><option>STM32</option><option>Other</option></select></label>
      <label>Difficulty<select name="difficulty"><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select></label>
      <label>Output preference<select name="outputPreference"><option>Breadboard</option><option>Schematic</option><option selected>Both</option></select></label>
    </div>
    <div class="project-submit-row"><p>No AI service is connected. Select a local example to load its structured project data.</p><button class="button-primary" type="submit">Load Project <span aria-hidden="true">→</span></button></div>
  </form>`;
}

export function ComponentList(project) {
  const components = Array.isArray(project.components) ? project.components : [];
  return `<div class="project-component-list">${components.map((component, index) => {
    if (!component || typeof component !== 'object') return `<article class="project-component-card component-data-warning" role="alert">Invalid component record ${index + 1}.</article>`;
    return `<article class="project-component-card">${ComponentVisual({ component })}<div class="project-component-info"><div class="project-component-title"><strong>${escapeHtml(component.name || 'Unnamed component')}</strong><span>× ${escapeHtml(component.quantity ?? 'Quantity not specified')}</span></div><p>${escapeHtml(component.purpose || 'Purpose not specified for this project.')}</p></div></article>`;
  }).join('')}</div>`;
}

export function ConnectionTable(project) {
  const components = Array.isArray(project.components) ? project.components : [];
  const connections = Array.isArray(project.connections) ? project.connections : [];
  const componentName = (id) => components.find((component) => component?.id === id)?.name || `Unknown component (${id || 'missing ID'})`;
  const pinLabel = (componentId, pinId) => {
    const pins = components.find((component) => component?.id === componentId)?.pins;
    return (Array.isArray(pins) ? pins : []).find((pin) => pin?.id === pinId)?.label || `Unknown pin (${pinId || 'missing ID'})`;
  };
  const rows = connections.map((connection, index) => {
    if (!connection || typeof connection !== 'object') return `<tr><td colspan="4">Invalid connection record ${index + 1}; see circuit validation warning.</td></tr>`;
    return `<tr><td><strong>${index + 1}</strong></td><td><strong>${escapeHtml(componentName(connection.sourceComponent))}</strong><br><code>${escapeHtml(pinLabel(connection.sourceComponent, connection.sourcePin))}</code></td><td><strong>${escapeHtml(componentName(connection.destinationComponent))}</strong><br><code>${escapeHtml(pinLabel(connection.destinationComponent, connection.destinationPin))}</code></td><td><code>${escapeHtml(connection.wireType || 'Invalid / missing wire type')}</code>${connection.label ? `<br><span>${escapeHtml(connection.label)}</span>` : ''}</td></tr>`;
  }).join('');
  return `<div class="project-table-wrap"><table class="project-connection-table"><thead><tr><th>Step</th><th>From</th><th>To</th><th>Purpose / wire</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}

export function CodeViewer(project) {
  return `<div class="project-code"><div class="project-code-toolbar"><span>${escapeHtml(project.code.filename)}</span><span>${escapeHtml(project.code.language)}</span></div><pre><code>${escapeHtml(project.code.content)}</code></pre></div>`;
}

export function BuildSteps(project) {
  return `<ol class="project-build-steps">${project.buildSteps.map((step) => `<li><span>${escapeHtml(step)}</span></li>`).join('')}</ol>`;
}

export function CircuitDiagramPlaceholder(project) { return CircuitDiagram({ project }); }
export function ThreeDViewPlaceholder(project) { return ThreeDConnectionView({ project }); }
export function TroubleshootingPanel(project) { return `<ul class="project-note-list">${project.troubleshooting.map((note) => `<li>${escapeHtml(note)}</li>`).join('')}</ul>`; }

function ProjectSection({ number, title, content, className = '' }) {
  return `<section class="project-result-section ${className}"><div class="eyebrow">${number} — PROJECT GUIDE</div><h3>${title}</h3>${content}</section>`;
}

export function ProjectResult(project, preferences = {}) {
  const preferenceNote = preferences.difficulty && preferences.difficulty !== project.difficulty
    ? `The available local example is ${escapeHtml(project.difficulty)} level; this prototype does not adapt its design to the selected difficulty.`
    : 'This fixed local example is shown as authored; input preferences do not alter its wiring or code.';
  return `<div class="project-result-heading"><div><span class="local-project-badge"><i></i> LOCAL REFERENCE PROJECT · NOT AI GENERATED</span><h2>${escapeHtml(project.name)}</h2><p>${escapeHtml(project.description)}</p></div><div class="project-meta"><span>${escapeHtml(project.platform)}</span><span>${escapeHtml(project.difficulty)}</span><span>${escapeHtml(preferences.outputPreference || project.outputPreference)} output</span></div></div>
    <p class="local-project-note">${preferenceNote}</p>
    <div class="project-result-grid">
      ${ProjectSection({ number: '01', title: 'Project Overview', content: `<p>${escapeHtml(project.description)}</p><dl class="project-facts"><div><dt>Platform</dt><dd>${escapeHtml(project.platform)}</dd></div><div><dt>Difficulty</dt><dd>${escapeHtml(project.difficulty)}</dd></div><div><dt>Requested output</dt><dd>${escapeHtml(preferences.outputPreference || project.outputPreference)}</dd></div></dl>` })}
      ${ProjectSection({ number: '02', title: 'Components Required', content: ComponentList(project) })}
      ${ProjectSection({ number: '03', title: 'Connection Table', content: ConnectionTable(project), className: 'project-wide' })}
      ${ProjectSection({ number: '04', title: 'Circuit Diagram', content: CircuitDiagramPlaceholder(project), className: 'project-wide' })}
      ${ProjectSection({ number: '05', title: '3D Connection View', content: ThreeDViewPlaceholder(project), className: 'project-wide' })}
      ${ProjectSection({ number: '06', title: 'Source Code', content: CodeViewer(project), className: 'project-wide' })}
      ${ProjectSection({ number: '07', title: 'Step-by-Step Build', content: BuildSteps(project) })}
      ${ProjectSection({ number: '08', title: 'How It Works', content: `<p>${escapeHtml(project.explanation)}</p>` })}
      ${ProjectSection({ number: '09', title: 'Why These Components Were Selected', content: `<ul class="project-note-list">${project.whyComponentsSelected.map((reason) => `<li>${escapeHtml(reason)}</li>`).join('')}</ul>` })}
      ${ProjectSection({ number: '10', title: 'Troubleshooting', content: TroubleshootingPanel(project) })}
      ${ProjectSection({ number: '11', title: 'Safety / Engineering Notes', content: `<ul class="project-note-list">${project.warnings.map((warning) => `<li>${escapeHtml(warning)}</li>`).join('')}</ul><a class="project-source-link" href="${escapeHtml(project.reference.url)}" target="_blank" rel="noreferrer">Reference: ${escapeHtml(project.reference.label)} ↗</a>` })}
    </div>`;
}

export function AILabPage() {
  return `<section class="subpage page-wrap ai-lab-page">
    <div class="breadcrumb"><a href="#/">Home</a><span>/</span><span>AI Lab</span></div>
    <div class="page-title-row ai-lab-title"><div><div class="eyebrow">PROJECT BUILDER · LOCAL DEMONSTRATION</div><h1>AI Lab</h1><p>Choose an example to explore its components, wiring, and build data.</p></div><span class="library-index">PROTOTYPE / NO AI CONNECTED</span></div>
    ${ProjectInput()}
    <div class="ai-lab-status" id="ai-lab-status" role="status" aria-live="polite">Showing local structured project data. No AI request was made.</div>
    <section class="project-result" id="ai-lab-result" aria-label="Local example project">${ProjectResult(ledBlinkArduinoUno)}</section>
  </section>`;
}

export function resolveLocalProject(request, platform) {
  const text = String(request).toLowerCase();
  const asksForButton = /button|pushbutton|push button/.test(text);
  if (asksForButton && /arduino|uno/.test(text) && String(platform).toLowerCase() === 'arduino') return pushButtonLedArduinoUno;
  const asksForLedBlink = text.includes('led') && /blink|blinking|flash|flashing/.test(text);
  const asksForUno = /arduino|uno/.test(text);
  return asksForLedBlink && asksForUno && String(platform).toLowerCase() === 'arduino' ? ledBlinkArduinoUno : null;
}

export function renderLocalProject(project, preferences) { return ProjectResult(project, preferences); }

/**
 * Shared contract for local examples and future validated Project JSON responses.
 * @typedef {{id:string, name:string, quantity:number, purpose:string, image:string|null, visualType:string, pins:Array<{id:string,label:string}>}} ProjectComponent
 * @typedef {{sourceComponent:string, sourcePin:string, destinationComponent:string, destinationPin:string, wireType:string, label:string}} ProjectConnection
 * @typedef {{schemaVersion:1, id:string, name:string, description:string, platform:string, difficulty:string, components:ProjectComponent[], connections:ProjectConnection[], circuitVisual:string, threeDVisual:string, code:{language:string,filename:string,content:string}, buildSteps:string[], explanation:string, troubleshooting:string[], warnings:string[]}} ElectroverseProject
 */
export const PROJECT_SCHEMA_VERSION = 1;

export const isLocalImageAsset = (image) => typeof image === 'string'
  && /^\/?assets\/[a-z0-9_./-]+\.(svg|png|webp)$/i.test(image)
  && !image.split('/').includes('..');

export function validateProject(project) {
  const errors = [];
  if (!project || typeof project !== 'object') return ['Project data must be an object.'];
  if (project.schemaVersion !== PROJECT_SCHEMA_VERSION) errors.push(`schemaVersion must be ${PROJECT_SCHEMA_VERSION}.`);
  for (const field of ['id', 'name', 'description', 'platform', 'difficulty']) {
    if (typeof project[field] !== 'string' || !project[field].trim()) errors.push(`Project is missing ${field}.`);
  }
  if (!Array.isArray(project.components)) errors.push('Project components must be an array.');
  if (!Array.isArray(project.connections)) errors.push('Project connections must be an array.');
  if (typeof project.circuitVisual !== 'string' || !project.circuitVisual) errors.push('Project circuitVisual renderer key is missing.');
  if (typeof project.threeDVisual !== 'string' || !project.threeDVisual) errors.push('Project threeDVisual renderer key is missing.');
  if (!Array.isArray(project.components) || !Array.isArray(project.connections)) return errors;

  const componentIds = new Set();
  for (const component of project.components) {
    if (!component || typeof component !== 'object') {
      errors.push('Project contains a malformed component record.');
      continue;
    }
    if (!component.id || componentIds.has(component.id)) errors.push(`Component has a missing or duplicate ID: ${component.id || '(missing)'}.`);
    componentIds.add(component.id);
    if (!component.name || !component.visualType) errors.push(`Component ${component.id || '(missing)'} needs a name and visualType.`);
    if (!Number.isInteger(component.quantity) || component.quantity < 1) errors.push(`Component ${component.id || '(missing)'} needs a positive integer quantity.`);
    if (typeof component.purpose !== 'string' || !component.purpose.trim()) errors.push(`Component ${component.id || '(missing)'} needs a purpose.`);
    if (component.image !== null && !isLocalImageAsset(component.image)) errors.push(`Component ${component.id || '(missing)'} image must be a local /assets/ SVG, PNG, or WebP path, or null.`);
  }
  project.connections.forEach((connection, index) => {
    errors.push(...validateConnection(project, connection, index));
  });
  if (project.physicalLayout) errors.push(...validatePhysicalLayout(project, project.physicalLayout));
  return errors;
}

export function validatePhysicalLayout(project, layout) {
  const errors = [];
  const components = Array.isArray(project?.components) ? project.components : [];
  const board = components.find((component) => component?.id === layout?.board?.componentId);
  const breadboard = components.find((component) => component?.id === layout?.breadboard?.componentId);
  if (!board) errors.push('Physical layout references a missing controller board component.');
  if (!breadboard) errors.push('Physical layout references a missing breadboard component.');
  if (!Number.isFinite(layout?.canvas?.width) || !Number.isFinite(layout?.canvas?.height)) errors.push('Physical layout needs finite canvas dimensions.');
  for (const [pinId, point] of Object.entries(layout?.board?.pins || {})) {
    if (!board?.pins?.some((pin) => pin.id === pinId)) errors.push(`Physical layout references unknown board pin "${pinId}".`);
    if (!Number.isFinite(point?.x) || !Number.isFinite(point?.y)) errors.push(`Physical board pin "${pinId}" needs finite coordinates.`);
  }
  const rows = layout?.breadboard?.rows || {};
  const columns = layout?.breadboard?.columns || 0;
  const validHole = (hole) => Boolean(hole && Number.isInteger(hole.column) && hole.column >= 1 && hole.column <= columns && Number.isFinite(rows[hole.row]));
  for (const [componentId, placement] of Object.entries(layout?.placements || {})) {
    const component = components.find((entry) => entry.id === placement.componentId);
    if (!component) errors.push(`Physical placement "${componentId}" references a missing component.`);
    for (const [pinId, hole] of Object.entries(placement.pins || {})) {
      if (!component?.pins?.some((pin) => pin.id === pinId)) errors.push(`Physical placement "${componentId}" references unknown pin "${pinId}".`);
      if (!validHole(hole)) errors.push(`Physical placement "${componentId}.${pinId}" references an invalid breadboard hole.`);
    }
  }
  for (const [index, connection] of (project?.connections || []).entries()) {
    const route = connection?.wireRoute;
    if (!route) continue;
    for (const endpoint of ['sourceHole', 'destinationHole']) if (route[endpoint] && !validHole(route[endpoint])) errors.push(`Connection ${index + 1} has an invalid ${endpoint} breadboard hole.`);
    for (const [pointIndex, point] of (route.waypoints || []).entries()) if (!Number.isFinite(point?.x) || !Number.isFinite(point?.y)) errors.push(`Connection ${index + 1} waypoint ${pointIndex + 1} needs finite coordinates.`);
  }
  return errors;
}

export function validateConnection(project, connection, index = 0) {
  if (!connection || typeof connection !== 'object') return [`Connection ${index + 1} [unlabeled]: malformed connection record.`];
  const prefix = `Connection ${index + 1} [${connection.label || 'unlabeled'}]`;
  const errors = [];
  const components = Array.isArray(project.components) ? project.components : [];
  const source = components.find((component) => component?.id === connection.sourceComponent);
  const destination = components.find((component) => component?.id === connection.destinationComponent);
  if (!source) errors.push(`${prefix}: unknown source component "${connection.sourceComponent || ''}".`);
  if (!destination) errors.push(`${prefix}: unknown destination component "${connection.destinationComponent || ''}".`);
  if (components.filter((component) => component?.id === connection.sourceComponent).length > 1) errors.push(`${prefix}: source component ID "${connection.sourceComponent}" is ambiguous.`);
  if (components.filter((component) => component?.id === connection.destinationComponent).length > 1) errors.push(`${prefix}: destination component ID "${connection.destinationComponent}" is ambiguous.`);
  if (source && !Array.isArray(source.pins)) errors.push(`${prefix}: source component ${source.name} has no valid pin list.`);
  else if (source && !source.pins.some((pin) => pin.id === connection.sourcePin)) errors.push(`${prefix}: invalid source pin "${connection.sourcePin || ''}" on ${source.name}.`);
  if (destination && !Array.isArray(destination.pins)) errors.push(`${prefix}: destination component ${destination.name} has no valid pin list.`);
  else if (destination && !destination.pins.some((pin) => pin.id === connection.destinationPin)) errors.push(`${prefix}: invalid destination pin "${connection.destinationPin || ''}" on ${destination.name}.`);
  if (!connection.wireType) errors.push(`${prefix}: wireType is missing.`);
  return errors;
}

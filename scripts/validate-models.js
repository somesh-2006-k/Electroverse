import { components } from '../src/components.js';
import { MODEL_REGISTRY } from '../src/viewers/modelRegistry.js';
import { MODEL_SELECTIONS } from '../src/viewers/metadata/pins.js';

const slugs = components.map((component) => component.slug);
const catalog = new Set(slugs);
const registered = Object.keys(MODEL_REGISTRY);
const metadataSlugs = Object.keys(MODEL_SELECTIONS);

if (components.length !== 45 || catalog.size !== 45) {
  throw new Error(`The component catalog contains ${components.length} rows and ${catalog.size} distinct slugs; expected 45 of each.`);
}
if (registered.length !== 45 || registered.some((slug) => !catalog.has(slug)) || slugs.some((slug) => !MODEL_REGISTRY[slug])) {
  throw new Error('3D model registry does not exactly cover all 45 catalog slugs.');
}
if (metadataSlugs.length !== 45 || metadataSlugs.some((slug) => !catalog.has(slug))) {
  throw new Error('Terminal metadata does not exactly cover all 45 catalog slugs.');
}

for (const component of components) {
  const module = await MODEL_REGISTRY[component.slug]();
  if (typeof module.createModel !== 'function') throw new Error(`${component.slug} does not export createModel().`);
  const model = module.createModel();
  if (!model.root?.isObject3D || !model.root.children.length) throw new Error(`${component.slug} produced no renderable 3D geometry.`);
  if (!Array.isArray(model.selectable) || typeof model.select !== 'function') throw new Error(`${component.slug} has no selectable terminal interface.`);

  const expected = MODEL_SELECTIONS[component.slug];
  const actualIds = model.selectable.map((selection) => selection.id);
  if (new Set(actualIds).size !== actualIds.length) throw new Error(`${component.slug} contains duplicate model selection IDs.`);
  if (expected.length !== actualIds.length || expected.some(({ id }) => !actualIds.includes(id))) {
    throw new Error(`${component.slug} model selection geometry and accessible metadata do not match.`);
  }
  for (const selection of expected) {
    if (!model.select(selection.id)) throw new Error(`${component.slug} could not select ${selection.id}.`);
  }
  if (model.select('__invalid-selection__') !== false) throw new Error(`${component.slug} accepted an unknown selection ID.`);

  const geometries = new Set();
  const materials = new Set();
  model.root.traverse((object) => {
    if (object.geometry) geometries.add(object.geometry);
    for (const material of (Array.isArray(object.material) ? object.material : [object.material])) if (material) materials.add(material);
  });
  geometries.forEach((geometry) => geometry.dispose());
  materials.forEach((material) => material.dispose());
  console.log(`Validated ${component.slug}: ${model.root.children.length} geometry objects, ${actualIds.length} selectable features.`);
}

console.log(`Validated all ${components.length} catalog models and their selectable terminal metadata.`);

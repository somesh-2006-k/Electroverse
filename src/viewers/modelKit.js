import * as THREE from 'three';
import { MODEL_SELECTIONS } from './metadata/pins.js';

const selectionById = new Map(Object.values(MODEL_SELECTIONS).flat().map((selection) => [selection.id, selection]));

export class ModelBuilder {
  constructor(name) {
    this.root = new THREE.Group();
    this.root.name = name;
    this.selectable = [];
    this.geometryCache = new Map();
  }

  geometry(key, factory) {
    if (!this.geometryCache.has(key)) this.geometryCache.set(key, factory());
    return this.geometryCache.get(key);
  }

  material(color, { metalness = 0, roughness = 0.42, emissive = '#000000' } = {}) {
    return new THREE.MeshStandardMaterial({ color, metalness, roughness, emissive, emissiveIntensity: 0 });
  }

  mesh(name, geometry, material, position = [0, 0, 0], rotation = [0, 0, 0]) {
    const object = new THREE.Mesh(geometry, material);
    object.name = name;
    object.position.set(...position);
    object.rotation.set(...rotation);
    object.castShadow = false;
    object.receiveShadow = false;
    this.root.add(object);
    return object;
  }

  box(name, position, size, color, options = {}) {
    const key = `box:${size.join(',')}`;
    return this.mesh(name, this.geometry(key, () => new THREE.BoxGeometry(...size)), this.material(color, options), position);
  }

  cylinder(name, position, radius, length, color, axis = 'y', options = {}) {
    const rotation = axis === 'x' ? [0, 0, Math.PI / 2] : axis === 'z' ? [Math.PI / 2, 0, 0] : [0, 0, 0];
    const key = `cylinder:${radius}:${length}:${options.segments || 24}`;
    return this.mesh(name, this.geometry(key, () => new THREE.CylinderGeometry(radius, radius, length, options.segments || 24)), this.material(color, options), position, rotation);
  }

  sphere(name, position, radius, color, scale = [1, 1, 1], options = {}) {
    const key = `sphere:${radius}`;
    const object = this.mesh(name, this.geometry(key, () => new THREE.SphereGeometry(radius, 24, 16)), this.material(color, options), position);
    object.scale.set(...scale);
    return object;
  }

  torus(name, position, radius, tube, color, rotation = [Math.PI / 2, 0, 0], options = {}) {
    const key = `torus:${radius}:${tube}`;
    return this.mesh(name, this.geometry(key, () => new THREE.TorusGeometry(radius, tube, 10, 40)), this.material(color, options), position, rotation);
  }

  terminal(slug, id, position, { axis = 'y', length = 0.38, radius = 0.035, color = '#b9c3c2', shape = 'pin' } = {}) {
    const info = selectionById.get(id);
    if (!info) throw new Error(`Missing terminal metadata: ${slug}/${id}`);
    const drawPosition = [...position];
    if (this.boardFacingViewer && axis === 'y') drawPosition[1] = Math.abs(drawPosition[1]);
    const object = shape === 'contact'
      ? this.box(info.name, drawPosition, axis === 'x' ? [length, 0.035, 0.045] : [0.045, 0.035, length], color, { metalness: 0.68, roughness: 0.25 })
      : this.cylinder(info.name, drawPosition, radius, length, color, axis, { metalness: 0.72, roughness: 0.25, segments: 12 });
    this.selectable.push({ ...info, object, material: object.material });
    object.userData.selectionId = id;
    return object;
  }

  selectableObject(id, object) {
    const info = selectionById.get(id);
    if (!info) throw new Error(`Missing selection metadata: ${id}`);
    object.userData.selectionId = id;
    this.selectable.push({ ...info, object, material: object.material });
    return object;
  }

  finish() {
    let selectedId = null;
    return {
      root: this.root,
      selectable: this.selectable,
      select: (id) => {
        const target = this.selectable.find((entry) => entry.id === id);
        if (!target) return false;
        for (const entry of this.selectable) {
          const active = entry.id === id;
          entry.material.emissive.set(active ? '#69d6b5' : '#000000');
          entry.material.emissiveIntensity = active ? 0.35 : 0;
        }
        selectedId = id;
        return true;
      },
      get selectedId() { return selectedId; },
    };
  }
}

export function addRowTerminals(builder, slug, ids, { x = 0, y = -0.42, z = 0, spacing = 0.22, axis = 'y', length = 0.44, radius = 0.035 } = {}) {
  const offset = (ids.length - 1) / 2;
  ids.forEach((id, index) => {
    const position = axis === 'x'
      ? [x + (index - offset) * spacing, y, z]
      : [x + (index - offset) * spacing, y, z];
    builder.terminal(slug, id, position, { axis, length, radius });
  });
}

export function addDipPackage(builder, { slug, prefix, pinCount, width = 0.72, length = 1.42, bodyColor = '#202a2b', rowSpacing = 0.92, pinSpacing = 0.24 }) {
  builder.box(`${prefix} molded DIP package`, [0, 0, 0], [width, 0.34, length], bodyColor, { roughness: 0.58 });
  builder.torus(`${prefix} orientation notch`, [0, 0.173, length / 2 - 0.08], 0.11, 0.035, '#080d0e', [0, 0, 0]);
  const sideCount = pinCount / 2;
  for (let i = 0; i < sideCount; i += 1) {
    const z = (sideCount - 1) * pinSpacing / 2 - i * pinSpacing;
    const leftIndex = i + 1;
    const rightIndex = pinCount - i;
    builder.terminal(slug, `${prefix}-${leftIndex}`, [-rowSpacing / 2, -0.23, z], { length: 0.38, radius: 0.032 });
    builder.terminal(slug, `${prefix}-${rightIndex}`, [rowSpacing / 2, -0.23, z], { length: 0.38, radius: 0.032 });
  }
}

export function addBoard(builder, name, { width = 2.3, depth = 1.45, color = '#175849', thickness = 0.12, position = [0, 0, 0] } = {}) {
  builder.boardFacingViewer = true;
  builder.root.rotation.x = Math.PI / 2;
  builder.box(`${name} PCB`, position, [width, thickness, depth], color, { roughness: 0.68 });
  builder.cylinder(`${name} mounting hole`, [position[0] - width * 0.42, position[1] + thickness * 0.51, position[2] - depth * 0.38], 0.07, 0.02, '#101719', 'y', { segments: 16 });
  builder.cylinder(`${name} mounting hole`, [position[0] + width * 0.42, position[1] + thickness * 0.51, position[2] + depth * 0.38], 0.07, 0.02, '#101719', 'y', { segments: 16 });
}

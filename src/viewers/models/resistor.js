import * as THREE from 'three';
import { RESISTOR_BANDS } from './resistorColourCode.js';
import { ModelBuilder } from '../modelKit.js';

const bandPositions = [-0.43, -0.15, 0.15, 0.43];
const bandWidth = 0.09;

export function createResistorModel() {
  const builder = new ModelBuilder('Procedural axial resistor');
  const root = builder.root;

  const bodyProfile = [
    new THREE.Vector2(0, -0.83),
    new THREE.Vector2(0.075, -0.825),
    new THREE.Vector2(0.145, -0.805),
    new THREE.Vector2(0.195, -0.77),
    new THREE.Vector2(0.215, -0.72),
    new THREE.Vector2(0.215, 0.72),
    new THREE.Vector2(0.195, 0.77),
    new THREE.Vector2(0.145, 0.805),
    new THREE.Vector2(0.075, 0.825),
    new THREE.Vector2(0, 0.83),
  ];
  const bodyGeometry = new THREE.LatheGeometry(bodyProfile, 48);
  bodyGeometry.rotateZ(-Math.PI / 2);
  const bodyMaterial = new THREE.MeshStandardMaterial({
    color: '#d4c3a2',
    roughness: 0.42,
    metalness: 0.02,
  });
  const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
  body.name = 'Moulded resistor body';
  body.castShadow = false;
  body.receiveShadow = false;
  root.add(body);

  const leftLead = builder.terminal('resistor', 'resistor-left', [-1.36, 0, 0], { axis: 'x', length: 1.15, radius: 0.026 });
  leftLead.name = 'Left metal lead';
  const rightLead = builder.terminal('resistor', 'resistor-right', [1.36, 0, 0], { axis: 'x', length: 1.15, radius: 0.026 });
  rightLead.name = 'Right metal lead';

  const bandGeometry = new THREE.CylinderGeometry(0.223, 0.223, bandWidth, 48, 1, false);
  bandGeometry.rotateZ(Math.PI / 2);
  RESISTOR_BANDS.forEach((band, index) => {
    const material = new THREE.MeshStandardMaterial({
      color: band.hex,
      roughness: 0.36,
      metalness: band.name === 'Gold' ? 0.44 : 0.08,
      emissive: '#000000',
      emissiveIntensity: 0,
    });
    const mesh = new THREE.Mesh(bandGeometry, material);
    mesh.name = `${band.name} resistor colour band`;
    mesh.position.x = bandPositions[index];
    root.add(mesh);
    builder.selectableObject(`band-${index + 1}`, mesh);
    builder.selectable.at(-1).band = band;
  });

  const model = builder.finish();
  const select = model.select;
  model.select = (id) => {
    if (!select(id)) return false;
    model.selectable.forEach(({ id: entryId, material, band }) => {
      if (!band) return;
      const selected = entryId === id;
      material.emissive.set(selected ? band.hex : '#000000');
      material.emissiveIntensity = selected ? 0.24 : 0;
    });
    return true;
  };
  return model;
}

export const createModel = createResistorModel;

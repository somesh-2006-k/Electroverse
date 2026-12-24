import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

function disposeObjectResources(root) {
  if (!root?.traverse) return;
  const geometries = new Set();
  const materials = new Set();
  const textures = new Set();
  root.traverse((object) => {
    if (object.geometry) geometries.add(object.geometry);
    const objectMaterials = Array.isArray(object.material) ? object.material : [object.material];
    objectMaterials.filter(Boolean).forEach((material) => {
      materials.add(material);
      Object.values(material).forEach((value) => {
        if (value?.isTexture) textures.add(value);
      });
    });
  });
  textures.forEach((texture) => texture.dispose());
  materials.forEach((material) => material.dispose());
  geometries.forEach((geometry) => geometry.dispose());
}

export class Component3DViewer {
  constructor(root, { modelFactory, label = 'electronic component', onSelection = () => {} } = {}) {
    if (!(root instanceof HTMLElement)) throw new TypeError('A viewer root element is required.');
    if (typeof modelFactory !== 'function') throw new TypeError('A component model factory is required.');

    this.root = root;
    this.canvasHost = root.querySelector('[data-model-canvas]');
    if (!this.canvasHost) throw new Error('The viewer canvas host is missing.');
    this.onSelection = onSelection;
    this.disposed = false;
    this.pointerStart = null;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(34, 1, 0.1, 50);
    this.camera.position.set(0, 0.08, 5.55);

    this.renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'low-power',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.domElement.className = 'component-3d-canvas';
    this.renderer.domElement.setAttribute('role', 'img');
    this.renderer.domElement.setAttribute('aria-label', `Interactive 3D ${label}. Drag to rotate, use the wheel or pinch to zoom, or use the controls below.`);
    this.renderer.domElement.tabIndex = 0;
    this.canvasHost.append(this.renderer.domElement);

    this.scene.add(new THREE.HemisphereLight('#eef2f7', '#262a31', 2.15));
    const keyLight = new THREE.DirectionalLight('#fff4e0', 3.05);
    keyLight.position.set(-2.8, 3.6, 4.5);
    this.scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight('#9ec0e0', 1.15);
    fillLight.position.set(3.3, -1.5, 2.4);
    this.scene.add(fillLight);
    const rimLight = new THREE.DirectionalLight('#f0d8ba', 1.2);
    rimLight.position.set(1.4, 2.1, -3.5);
    this.scene.add(rimLight);

    try {
      this.model = modelFactory();
    } catch (error) {
      this.renderer.forceContextLoss();
      this.renderer.dispose();
      this.renderer.domElement.remove();
      throw error;
    }
    if (!this.model?.root?.isObject3D || !Array.isArray(this.model.selectable) || typeof this.model.select !== 'function') {
      disposeObjectResources(this.model?.root);
      this.renderer.renderLists.dispose();
      this.renderer.forceContextLoss();
      this.renderer.dispose();
      this.renderer.domElement.remove();
      throw new TypeError('The model factory must return a Three.js root and selectable objects.');
    }
    this.scene.add(this.model.root);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = false;
    this.controls.enablePan = false;
    this.controls.enableZoom = true;
    this.controls.rotateSpeed = 0.72;
    this.controls.minDistance = 3.2;
    this.controls.maxDistance = 9;
    this.controls.target.set(0, 0, 0);
    this.initialCameraSaved = false;

    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.handleControlChange = () => this.render();
    this.handlePointerDown = (event) => this.onPointerDown(event);
    this.handlePointerUp = (event) => this.onPointerUp(event);
    this.handlePointerCancel = () => { this.pointerStart = null; };
    this.handleRootClick = (event) => this.onRootClick(event);
    this.controls.addEventListener('change', this.handleControlChange);
    this.renderer.domElement.addEventListener('pointerdown', this.handlePointerDown);
    this.renderer.domElement.addEventListener('pointerup', this.handlePointerUp);
    this.renderer.domElement.addEventListener('pointercancel', this.handlePointerCancel);
    this.root.addEventListener('click', this.handleRootClick);

    if ('ResizeObserver' in window) {
      this.resizeObserver = new ResizeObserver(() => this.resize());
      this.resizeObserver.observe(this.canvasHost);
    } else {
      this.handleWindowResize = () => this.resize();
      window.addEventListener('resize', this.handleWindowResize);
    }

    this.resize();
    const initialSelectionId = this.root.querySelector('[data-model-selection][aria-pressed="true"]')?.dataset.modelSelection;
    if (initialSelectionId && this.model.selectable.some(({ id }) => id === initialSelectionId)) this.select(initialSelectionId);
    else if (this.model.selectable.length > 0) this.select(this.model.selectable[0].id);
  }

  render() {
    if (!this.disposed && this.renderer) this.renderer.render(this.scene, this.camera);
  }

  resize() {
    if (this.disposed || !this.renderer) return;
    const width = Math.max(1, this.canvasHost.clientWidth);
    const height = Math.max(1, this.canvasHost.clientHeight);
    this.camera.aspect = width / height;
    if (!this.initialCameraSaved) {
      const distance = THREE.MathUtils.clamp(4.2 * Math.sqrt(2.57 / this.camera.aspect), 4.2, 5.8);
      this.camera.position.set(0, 0.08, distance);
      this.controls.update();
      this.controls.saveState();
      this.initialCameraSaved = true;
    }
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
    this.render();
  }

  select(id) {
    if (this.disposed || typeof id !== 'string' || !this.model.select(id)) return false;
    this.root.querySelectorAll('[data-model-selection]').forEach((button) => {
      const selected = button.dataset.modelSelection === id;
      button.setAttribute('aria-pressed', String(selected));
    });
    this.onSelection(this.model.selectable.find((entry) => entry.id === id));
    this.render();
    return true;
  }

  onPointerDown(event) {
    if (event.button !== 0) return;
    this.pointerStart = { x: event.clientX, y: event.clientY, pointerId: event.pointerId };
  }

  onPointerUp(event) {
    const start = this.pointerStart;
    this.pointerStart = null;
    if (!start || start.pointerId !== event.pointerId) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if ((dx * dx) + (dy * dy) > 64) return;

    const bounds = this.renderer.domElement.getBoundingClientRect();
    this.pointer.set(
      ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
      -((event.clientY - bounds.top) / bounds.height) * 2 + 1,
    );
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.model.selectable.map(({ object }) => object), false);
    const id = hits[0]?.object.userData.selectionId;
    if (id) this.select(id);
  }

  onRootClick(event) {
    const selectButton = event.target.closest('[data-model-selection]');
    if (selectButton && this.root.contains(selectButton)) {
      this.select(selectButton.dataset.modelSelection);
      return;
    }

    const cameraButton = event.target.closest('[data-camera-action]');
    if (!cameraButton || !this.root.contains(cameraButton)) return;
    const action = cameraButton.dataset.cameraAction;
    if (action === 'reset') {
      this.controls.reset();
      this.render();
      return;
    }

    const offset = this.camera.position.clone().sub(this.controls.target);
    const currentDistance = offset.length();
    const zoomFactor = action === 'zoom-in' ? 0.78 : action === 'zoom-out' ? 1.28 : 1;
    if (zoomFactor === 1) return;
    const nextDistance = THREE.MathUtils.clamp(currentDistance * zoomFactor, this.controls.minDistance, this.controls.maxDistance);
    offset.setLength(nextDistance);
    this.camera.position.copy(this.controls.target).add(offset);
    this.controls.update();
    this.render();
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.pointerStart = null;
    this.controls.removeEventListener('change', this.handleControlChange);
    this.controls.dispose();
    this.renderer.domElement.removeEventListener('pointerdown', this.handlePointerDown);
    this.renderer.domElement.removeEventListener('pointerup', this.handlePointerUp);
    this.renderer.domElement.removeEventListener('pointercancel', this.handlePointerCancel);
    this.root.removeEventListener('click', this.handleRootClick);
    this.resizeObserver?.disconnect();
    if (this.handleWindowResize) window.removeEventListener('resize', this.handleWindowResize);

    disposeObjectResources(this.scene);
    this.renderer.renderLists.dispose();
    this.renderer.forceContextLoss();
    this.renderer.dispose();
    this.renderer.domElement.remove();
    this.model = null;
    this.renderer = null;
    this.controls = null;
  }
}

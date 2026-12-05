import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import gsap from 'gsap';
import { createAutomotiveEnvMap, disposeObject3D, loadGLBModel } from '../loaders/modelLoader';
import { CarAnimationController } from '../animations/carAnimations';
import { HotspotController } from '../interactions/hotspotController';
import { CAMERA_VIEWS, SHOWROOM_HOTSPOTS_DATA } from '../cameras/cameraPresets';

/**
 * Interactive 3D Showroom Studio Scene for individual vehicle inspection.
 * Supports OrbitControls, GSAP camera preset/hotspot transitions, raycast picking,
 * dynamic exterior paint switching, articulated components, and clean resource disposal.
 */
export class ShowroomScene {
  constructor(container, car, options = {}) {
    this.container = container;
    this.car = car;
    this.options = options;
    this.disposed = false;
    this.rafId = null;
    this.isVisible = true;
    this.lastTime = performance.now();

    this.paintMaterials = [];
    this.highlightedMeshes = [];
    this.carModel = null;
    this.animController = null;
    this.hotspotController = null;
    this.bodyScaleVec = new THREE.Vector3(...(car.bodyScale || [1, 1, 1]));

    this.pointerDownPos = { x: 0, y: 0 };

    this._initRenderer();
    this._initScene();
    this._initStudioStage();
    this._initControls();
    this._loadShowroomVehicle();
    this._bindEvents();
    this._animate();
  }

  _initRenderer() {
    const width = this.container.clientWidth || 800;
    const height = this.container.clientHeight || 540;
    const maxDpr = this.options.maxDpr || 2;

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    this.renderer.setSize(width, height);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.container.appendChild(this.renderer.domElement);
  }

  _initScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x07090d);
    this.scene.fog = new THREE.Fog(0x07090d, 10, 26);

    const width = this.container.clientWidth || 800;
    const height = this.container.clientHeight || 540;
    this.camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 80);

    const heroView = CAMERA_VIEWS[0];
    this.camera.position.set(...heroView.position);

    const env = createAutomotiveEnvMap(this.renderer);
    this.envRenderTarget = env.renderTarget;
    this.pmremGenerator = env.pmremGenerator;
    this.scene.environment = env.envMap;

    const hemi = new THREE.HemisphereLight(0xdbe4f0, 0x0f1117, 0.65);
    this.scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.3);
    keyLight.position.set(5, 8, 5);
    keyLight.castShadow = true;
    const shadowSize = this.options.shadowMapSize || 1024;
    keyLight.shadow.mapSize.set(shadowSize, shadowSize);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 25;
    keyLight.shadow.camera.left = -4.5;
    keyLight.shadow.camera.right = 4.5;
    keyLight.shadow.camera.top = 4.5;
    keyLight.shadow.camera.bottom = -4.5;
    keyLight.shadow.bias = -0.0004;
    this.scene.add(keyLight);

    const orangeRim = new THREE.DirectionalLight(0xff5a2c, 1.35);
    orangeRim.position.set(-5.5, 3.2, -4.5);
    this.scene.add(orangeRim);

    const coolFill = new THREE.DirectionalLight(0x8bb4ff, 0.7);
    coolFill.position.set(4.5, 2.5, -5.0);
    this.scene.add(coolFill);
  }

  _initStudioStage() {
    // Dark graphite turntable deck
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(18, 64),
      new THREE.MeshStandardMaterial({
        color: 0x090b0f,
        roughness: 0.34,
        metalness: 0.45,
      })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(floor);

    // Subtle concentric turntable ring
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(2.85, 2.9, 96),
      new THREE.MeshBasicMaterial({
        color: 0xff4d1c,
        transparent: true,
        opacity: 0.42,
        side: THREE.DoubleSide,
      })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.004;
    this.scene.add(ring);

    const outerRing = new THREE.Mesh(
      new THREE.RingGeometry(3.4, 3.415, 96),
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.12,
        side: THREE.DoubleSide,
      })
    );
    outerRing.rotation.x = -Math.PI / 2;
    outerRing.position.y = 0.004;
    this.scene.add(outerRing);
  }

  _initControls() {
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.enablePan = true;
    this.controls.minDistance = 1.6;
    this.controls.maxDistance = 10.5;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.03;
    this.controls.target.set(...CAMERA_VIEWS[0].target);
    this.controls.update();
  }

  async _loadShowroomVehicle() {
    try {
      const { scene: carScene } = await loadGLBModel(
        this.car.modelPath,
        (pct) => this.options.onLoadProgress?.(pct)
      );

      if (this.disposed) {
        disposeObject3D(carScene);
        return;
      }

      this.carModel = carScene;
      this.carModel.scale.copy(this.bodyScaleVec);

      // Ground cleanly at Y = 0
      const box = new THREE.Box3().setFromObject(this.carModel);
      this.carModel.position.y -= box.min.y;

      this._collectPaintMaterials(this.carModel);
      this.setExteriorColor(this.car.colors[0]);

      this.carModel.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });

      this.scene.add(this.carModel);

      // Attach real SpotLights for headlights & PointLight for tail glow
      const leftHeadSpot = new THREE.SpotLight(0xfff5e4, 24, 16, Math.PI / 5, 0.65, 1.5);
      leftHeadSpot.position.set(0.68, 0.72, 2.25);
      leftHeadSpot.target.position.set(0.68, 0.0, 9.0);
      this.scene.add(leftHeadSpot, leftHeadSpot.target);

      const rightHeadSpot = new THREE.SpotLight(0xfff5e4, 24, 16, Math.PI / 5, 0.65, 1.5);
      rightHeadSpot.position.set(-0.68, 0.72, 2.25);
      rightHeadSpot.target.position.set(-0.68, 0.0, 9.0);
      this.scene.add(rightHeadSpot, rightHeadSpot.target);

      const tailPoint = new THREE.PointLight(0xff241c, 2.2, 4.5, 2);
      tailPoint.position.set(0, 0.92, -2.05);
      this.scene.add(tailPoint);

      this.animController = new CarAnimationController(this.carModel);
      this.animController.attachDynamicLights([leftHeadSpot, rightHeadSpot], tailPoint);

      this.hotspotController = new HotspotController(
        this.camera,
        this.renderer.domElement,
        SHOWROOM_HOTSPOTS_DATA
      );
      this.hotspotController.bindVehicleMeshes(this.carModel);

      this.options.onReady?.();
    } catch (err) {
      this.options.onError?.(err);
    }
  }

  _collectPaintMaterials(root) {
    this.paintMaterials = [];
    const sharedPaintMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(this.car.colors[0].hex),
      metalness: this.car.colors[0].metallic ?? 0.78,
      roughness: this.car.colors[0].roughness ?? 0.2,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    });
    this.sharedPaintMat = sharedPaintMat;

    root.traverse((child) => {
      if (!child.isMesh || !child.material) return;
      const mats = Array.isArray(child.material) ? child.material : [child.material];
      let replaced = false;
      const nextMats = mats.map((m) => {
        const matName = (m.name || '').toLowerCase();
        const meshName = (child.name || '').toLowerCase();
        if (
          matName.includes('paint 1') ||
          matName.includes('paint_1') ||
          meshName.includes('color1') ||
          meshName === 'bodyhood' ||
          meshName === 'bodyroofpanel'
        ) {
          replaced = true;
          return sharedPaintMat;
        }
        return m;
      });
      if (replaced) {
        child.material = Array.isArray(child.material) ? nextMats : nextMats[0];
      }
    });
  }

  setExteriorColor(colorConfig) {
    if (!this.sharedPaintMat || !colorConfig) return;
    const targetColor = new THREE.Color(colorConfig.hex);
    gsap.to(this.sharedPaintMat.color, {
      r: targetColor.r,
      g: targetColor.g,
      b: targetColor.b,
      duration: 0.55,
      ease: 'power2.out',
    });
    this.sharedPaintMat.metalness = colorConfig.metallic ?? 0.78;
    this.sharedPaintMat.roughness = colorConfig.roughness ?? 0.2;
  }

  focusCamera(position, target, duration = 0.95) {
    gsap.killTweensOf(this.camera.position);
    gsap.killTweensOf(this.controls.target);

    gsap.to(this.camera.position, {
      x: position[0],
      y: position[1],
      z: position[2],
      duration,
      ease: 'power3.inOut',
    });

    gsap.to(this.controls.target, {
      x: target[0],
      y: target[1],
      z: target[2],
      duration,
      ease: 'power3.inOut',
      onUpdate: () => this.controls.update(),
    });
  }

  setCameraPreset(viewId) {
    const view = CAMERA_VIEWS.find((v) => v.id === viewId) || CAMERA_VIEWS[0];
    this.clearHighlight();
    this.focusCamera(view.position, view.target, 0.9);
  }

  focusHotspot(hotspotId, autoAnimate = true) {
    const hs = SHOWROOM_HOTSPOTS_DATA.find((h) => h.id === hotspotId);
    if (!hs) return null;

    const scaledPos = [
      hs.cameraPos[0] * this.bodyScaleVec.x,
      hs.cameraPos[1] * this.bodyScaleVec.y,
      hs.cameraPos[2] * this.bodyScaleVec.z,
    ];
    const scaledTarget = [
      hs.targetPos[0] * this.bodyScaleVec.x,
      hs.targetPos[1] * this.bodyScaleVec.y,
      hs.targetPos[2] * this.bodyScaleVec.z,
    ];
    this.focusCamera(scaledPos, scaledTarget, 0.95);
    this.highlightMeshes(hs.meshNames);

    if (autoAnimate && hs.toggleKey && this.animController) {
      if (hs.toggleKey === 'headlights' || hs.toggleKey === 'taillights') {
        this.animController.setPart(hs.toggleKey, true);
      } else {
        this.animController.setPart(hs.toggleKey, true);
      }
    }

    return this.animController ? { ...this.animController.state } : null;
  }

  highlightMeshes(meshNames = []) {
    this.clearHighlight();
    if (!this.carModel) return;

    for (const name of meshNames) {
      const obj = this.carModel.getObjectByName(name);
      if (!obj) continue;
      obj.traverse((child) => {
        if (!child.isMesh || !child.material) return;
        const mat = child.material;
        if (mat && mat.emissive && !name.includes('Headlights') && !name.includes('Taillights')) {
          this.highlightedMeshes.push({
            mat,
            prevEmissive: mat.emissive.clone(),
            prevIntensity: mat.emissiveIntensity ?? 0,
          });
          mat.emissive.setHex(0xff4d1c);
          mat.emissiveIntensity = 0.28;
        }
      });
    }
  }

  clearHighlight() {
    for (const item of this.highlightedMeshes) {
      item.mat.emissive.copy(item.prevEmissive);
      item.mat.emissiveIntensity = item.prevIntensity;
    }
    this.highlightedMeshes = [];
  }

  togglePart(key) {
    if (!this.animController) return null;
    return this.animController.togglePart(key);
  }

  resetAll() {
    this.clearHighlight();
    this.setCameraPreset('hero');
    return this.animController ? this.animController.resetAll() : null;
  }

  _onPointerDown = (e) => {
    this.pointerDownPos = { x: e.clientX, y: e.clientY };
  };

  _onPointerUp = (e) => {
    const dx = e.clientX - this.pointerDownPos.x;
    const dy = e.clientY - this.pointerDownPos.y;
    if (Math.hypot(dx, dy) > 6) return; // Ignore orbit drag

    if (!this.hotspotController) return;
    const hitHotspot = this.hotspotController.pickAtClientPoint(e.clientX, e.clientY);
    if (hitHotspot) {
      this.options.onHotspotPicked?.(hitHotspot.id);
    }
  };

  _animate = () => {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(this._animate);
    if (!this.isVisible) return;

    const now = performance.now();
    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;

    this.controls?.update();
    this.animController?.update(dt);

    if (this.hotspotController && this.options.onHotspotPositions) {
      const projected = this.hotspotController.projectHotspots(this.bodyScaleVec);
      this.options.onHotspotPositions(projected);
    }

    this.renderer.render(this.scene, this.camera);
  };

  _onResize = () => {
    if (this.disposed || !this.container) return;
    const width = this.container.clientWidth || 800;
    const height = this.container.clientHeight || 540;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  };

  _onVisibilityChange = () => {
    this.isVisible = !document.hidden;
    if (this.isVisible) {
      this.lastTime = performance.now();
    }
  };

  _bindEvents() {
    window.addEventListener('resize', this._onResize);
    document.addEventListener('visibilitychange', this._onVisibilityChange);
    this.renderer.domElement.addEventListener('pointerdown', this._onPointerDown);
    this.renderer.domElement.addEventListener('pointerup', this._onPointerUp);
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    if (this.rafId) cancelAnimationFrame(this.rafId);

    window.removeEventListener('resize', this._onResize);
    document.removeEventListener('visibilitychange', this._onVisibilityChange);
    this.renderer?.domElement?.removeEventListener('pointerdown', this._onPointerDown);
    this.renderer?.domElement?.removeEventListener('pointerup', this._onPointerUp);

    gsap.killTweensOf(this.camera.position);
    gsap.killTweensOf(this.controls.target);

    this.clearHighlight();
    this.animController?.dispose();
    this.controls?.dispose();

    disposeObject3D(this.scene);
    this.sharedPaintMat?.dispose();
    this.envRenderTarget?.dispose();
    this.pmremGenerator?.dispose();
    this.renderer?.dispose();

    if (this.renderer?.domElement && this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}

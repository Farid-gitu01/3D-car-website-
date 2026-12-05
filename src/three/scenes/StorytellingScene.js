import * as THREE from 'three';
import { createAutomotiveEnvMap, disposeObject3D, loadGLBModel } from '../loaders/modelLoader';
import { CarAnimationController } from '../animations/carAnimations';

/**
 * Dedicated 10-beat ScrollTrigger-driven 3D storytelling scene.
 * Scrubs camera position, lookAt target, and real articulated car components
 * (headlights, driver door, boot hatch, roof panel) continuously with scroll progress.
 */
export const STORY_CHAPTERS = [
  {
    step: '01',
    title: 'Full Exterior Silhouette',
    subtitle: 'Sculpted Proportions & Presence',
    description: 'Balanced wheelbase, flared haunches, and studio clearcoat depth.',
    cameraPos: [4.3, 1.6, 4.3],
    targetPos: [0, 0.58, 0],
    states: { headlights: false, doorLeft: false, boot: false, sunroof: false },
  },
  {
    step: '02',
    title: 'Parametric Front Grille',
    subtitle: 'Aerodynamic Intake & Radar Array',
    description: 'Low-drag front fascia engineered for thermal airflow and Level 2 ADAS sensing.',
    cameraPos: [0.35, 0.78, 3.85],
    targetPos: [0, 0.56, 2.0],
    states: { headlights: false, doorLeft: false, boot: false, sunroof: false },
  },
  {
    step: '03',
    title: 'LED Headlights Illuminate',
    subtitle: 'Signature Night Optics',
    description: 'High-intensity LED projection beams ignite across the tarmac.',
    cameraPos: [1.55, 0.92, 3.55],
    targetPos: [0.25, 0.62, 1.9],
    states: { headlights: true, doorLeft: false, boot: false, sunroof: false },
  },
  {
    step: '04',
    title: 'Sweeping Side Profile',
    subtitle: 'Wheelbase & Alloy Precision',
    description: 'Clean character lines connecting the A-pillar to diamond-cut wheel hardware.',
    cameraPos: [4.85, 1.1, 0.25],
    targetPos: [0, 0.64, 0.05],
    states: { headlights: true, doorLeft: false, boot: false, sunroof: false },
  },
  {
    step: '05',
    title: 'Driver Door Opens',
    subtitle: 'Articulated Cabin Entry',
    description: 'A-pillar hinged door opens outward, revealing the sculpted interior trim.',
    cameraPos: [3.15, 1.25, 1.45],
    targetPos: [0.65, 0.74, 0.28],
    states: { headlights: true, doorLeft: true, boot: false, sunroof: true },
  },
  {
    step: '06',
    title: 'Cabin Transition',
    subtitle: 'Seamless Cockpit Immersion',
    description: 'Stepping inside past the sill into a driver-oriented ergonomics zone.',
    cameraPos: [1.35, 1.15, -0.35],
    targetPos: [0.05, 0.85, 0.6],
    states: { headlights: true, doorLeft: true, boot: false, sunroof: true },
  },
  {
    step: '07',
    title: 'Dashboard & Infotainment',
    subtitle: 'Connected Digital Cockpit',
    description: 'Dual-screen telemetry, tactile steering wheel controls, and tailored seating.',
    cameraPos: [0.24, 1.04, -0.22],
    targetPos: [0.05, 0.88, 0.68],
    states: { headlights: true, doorLeft: false, boot: false, sunroof: true },
  },
  {
    step: '08',
    title: 'Rear Quarter Authority',
    subtitle: 'LED Tail Signature & Stance',
    description: 'Camera glides behind the rear haunch to showcase full-width tail optics.',
    cameraPos: [-1.85, 1.25, -4.15],
    targetPos: [0, 0.74, -1.2],
    states: { headlights: true, doorLeft: false, boot: false, sunroof: false },
  },
  {
    step: '09',
    title: 'Boot Opens for Touring',
    subtitle: 'Practical Luggage Capacity',
    description: 'Rear hatch lifts cleanly upward to expose flat-loading storage versatility.',
    cameraPos: [1.75, 1.55, -3.75],
    targetPos: [0, 0.85, -1.35],
    states: { headlights: true, doorLeft: false, boot: true, sunroof: false },
  },
  {
    step: '10',
    title: 'Complete Vehicle Summary',
    subtitle: 'Engineered for Every Dimension',
    description: 'Full 3/4 stance returns — ready for live specification review or test drive.',
    cameraPos: [-4.2, 1.65, 4.3],
    targetPos: [0, 0.58, 0],
    states: { headlights: true, doorLeft: false, boot: false, sunroof: false },
  },
];

export class StorytellingScene {
  constructor(container, car, options = {}) {
    this.container = container;
    this.car = car;
    this.options = options;
    this.disposed = false;
    this.rafId = null;
    this.isVisible = true;
    this.progress = 0;
    this.activeBeatIndex = 0;

    this.bodyScaleVec = new THREE.Vector3(...(car.bodyScale || [1, 1, 1]));
    this.cameraLookTarget = new THREE.Vector3(...STORY_CHAPTERS[0].targetPos);
    this.desiredCameraPos = new THREE.Vector3(...STORY_CHAPTERS[0].cameraPos);
    this.desiredLookTarget = new THREE.Vector3(...STORY_CHAPTERS[0].targetPos);

    this._initRenderer();
    this._initScene();
    this._loadCar();
    this._bindEvents();
    this._animate();
  }

  _initRenderer() {
    const width = this.container.clientWidth || 800;
    const height = this.container.clientHeight || 520;
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.options.maxDpr || 1.75));
    this.renderer.setSize(width, height);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.container.appendChild(this.renderer.domElement);
  }

  _initScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x06070a);
    this.scene.fog = new THREE.Fog(0x06070a, 10, 24);

    const width = this.container.clientWidth || 800;
    const height = this.container.clientHeight || 520;
    this.camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 60);
    this.camera.position.copy(this.desiredCameraPos);

    const env = createAutomotiveEnvMap(this.renderer);
    this.envRenderTarget = env.renderTarget;
    this.pmremGenerator = env.pmremGenerator;
    this.scene.environment = env.envMap;

    const hemi = new THREE.HemisphereLight(0xdbe4f0, 0x101218, 0.65);
    this.scene.add(hemi);

    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(5, 8, 5);
    key.castShadow = true;
    key.shadow.mapSize.set(this.options.shadowMapSize || 1024, this.options.shadowMapSize || 1024);
    this.scene.add(key);

    const rim = new THREE.DirectionalLight(0xff4d1c, 1.4);
    rim.position.set(-5, 3, -4);
    this.scene.add(rim);

    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(16, 64),
      new THREE.MeshStandardMaterial({
        color: 0x090b10,
        roughness: 0.32,
        metalness: 0.45,
      })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(floor);
  }

  async _loadCar() {
    try {
      const { scene: carScene } = await loadGLBModel(this.car.modelPath);
      if (this.disposed) {
        disposeObject3D(carScene);
        return;
      }

      this.carModel = carScene;
      this.carModel.scale.copy(this.bodyScaleVec);
      const box = new THREE.Box3().setFromObject(this.carModel);
      this.carModel.position.y -= box.min.y;

      const colorCfg = this.car.colors[0];
      const paintMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(colorCfg.hex),
        metalness: colorCfg.metallic ?? 0.78,
        roughness: colorCfg.roughness ?? 0.2,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
      });
      this.paintMat = paintMat;

      this.carModel.traverse((child) => {
        if (!child.isMesh) return;
        child.castShadow = true;
        child.receiveShadow = true;
        const mats = Array.isArray(child.material) ? child.material : [child.material];
        let replaced = false;
        const next = mats.map((m) => {
          const matName = (m?.name || '').toLowerCase();
          const meshName = (child.name || '').toLowerCase();
          if (
            matName.includes('paint 1') ||
            meshName.includes('color1') ||
            meshName === 'bodyhood' ||
            meshName === 'bodyroofpanel'
          ) {
            replaced = true;
            return paintMat;
          }
          return m;
        });
        if (replaced) child.material = Array.isArray(child.material) ? next : next[0];
      });

      this.scene.add(this.carModel);

      const leftHeadSpot = new THREE.SpotLight(0xfff5e4, 0, 16, Math.PI / 5, 0.65, 1.5);
      leftHeadSpot.position.set(0.68, 0.72, 2.25);
      leftHeadSpot.target.position.set(0.68, 0.0, 9.0);
      this.scene.add(leftHeadSpot, leftHeadSpot.target);

      const rightHeadSpot = new THREE.SpotLight(0xfff5e4, 0, 16, Math.PI / 5, 0.65, 1.5);
      rightHeadSpot.position.set(-0.68, 0.72, 2.25);
      rightHeadSpot.target.position.set(-0.68, 0.0, 9.0);
      this.scene.add(rightHeadSpot, rightHeadSpot.target);

      this.animController = new CarAnimationController(this.carModel);
      this.animController.attachDynamicLights([leftHeadSpot, rightHeadSpot], null);
      this.animController.setHeadlights(false, 0.01);

      this.setProgress(this.progress);
      this.options.onReady?.();
    } catch (err) {
      this.options.onError?.(err);
    }
  }

  setProgress(progress) {
    this.progress = THREE.MathUtils.clamp(progress, 0, 1);
    const maxIdx = STORY_CHAPTERS.length - 1;
    const scaled = this.progress * maxIdx;
    const idxA = Math.min(maxIdx, Math.floor(scaled));
    const idxB = Math.min(maxIdx, idxA + 1);
    const localT = THREE.MathUtils.smoothstep(scaled - idxA, 0, 1);

    const a = STORY_CHAPTERS[idxA];
    const b = STORY_CHAPTERS[idxB];

    this.desiredCameraPos.set(
      THREE.MathUtils.lerp(a.cameraPos[0], b.cameraPos[0], localT) * this.bodyScaleVec.x,
      THREE.MathUtils.lerp(a.cameraPos[1], b.cameraPos[1], localT) * this.bodyScaleVec.y,
      THREE.MathUtils.lerp(a.cameraPos[2], b.cameraPos[2], localT) * this.bodyScaleVec.z
    );
    this.desiredLookTarget.set(
      THREE.MathUtils.lerp(a.targetPos[0], b.targetPos[0], localT) * this.bodyScaleVec.x,
      THREE.MathUtils.lerp(a.targetPos[1], b.targetPos[1], localT) * this.bodyScaleVec.y,
      THREE.MathUtils.lerp(a.targetPos[2], b.targetPos[2], localT) * this.bodyScaleVec.z
    );

    const nearestIdx = Math.round(scaled);
    if (nearestIdx !== this.activeBeatIndex) {
      this.activeBeatIndex = nearestIdx;
      this.options.onBeatChange?.(nearestIdx);
    }

    if (this.animController) {
      const states = STORY_CHAPTERS[nearestIdx].states;
      if (this.animController.state.headlights !== states.headlights) {
        this.animController.setHeadlights(states.headlights, 0.45);
      }
      if (this.animController.state.doorLeft !== states.doorLeft) {
        this.animController.setDoorLeft(states.doorLeft, 0.75);
      }
      if (this.animController.state.boot !== states.boot) {
        this.animController.setBoot(states.boot, 0.85);
      }
      if (this.animController.state.sunroof !== states.sunroof) {
        this.animController.setSunroof(states.sunroof, 0.75);
      }
    }
  }

  _animate = () => {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(this._animate);
    if (!this.isVisible) return;

    this.camera.position.lerp(this.desiredCameraPos, 0.1);
    this.cameraLookTarget.lerp(this.desiredLookTarget, 0.1);
    this.camera.lookAt(this.cameraLookTarget);
    this.renderer.render(this.scene, this.camera);
  };

  _onResize = () => {
    if (this.disposed || !this.container) return;
    const width = this.container.clientWidth || 800;
    const height = this.container.clientHeight || 520;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  };

  _onVisibilityChange = () => {
    this.isVisible = !document.hidden;
  };

  _bindEvents() {
    window.addEventListener('resize', this._onResize);
    document.addEventListener('visibilitychange', this._onVisibilityChange);
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    if (this.rafId) cancelAnimationFrame(this.rafId);

    window.removeEventListener('resize', this._onResize);
    document.removeEventListener('visibilitychange', this._onVisibilityChange);

    this.animController?.dispose();
    disposeObject3D(this.scene);
    this.paintMat?.dispose();
    this.envRenderTarget?.dispose();
    this.pmremGenerator?.dispose();
    this.renderer?.dispose();

    if (this.renderer?.domElement && this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}

import * as THREE from 'three';
import { createAutomotiveEnvMap, disposeObject3D, loadGLBModel } from '../loaders/modelLoader';

/**
 * Procedural asphalt road texture with center dashed markings, lane edges, and micro-grain.
 */
function createAsphaltTextures() {
  const width = 1024;
  const height = 1024;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = width;
  colorCanvas.height = height;
  const ctx = colorCanvas.getContext('2d');

  // Deep dark obsidian tarmac base
  ctx.fillStyle = '#111318';
  ctx.fillRect(0, 0, width, height);

  // Subtle asphalt aggregate noise
  for (let i = 0; i < 42000; i++) {
    const x = Math.random() * width;
    const y = Math.random() * height;
    const shade = 14 + Math.floor(Math.random() * 24);
    ctx.fillStyle = `rgb(${shade}, ${shade + 1}, ${shade + 4})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Subtle tire wear sheen tracks along left and right lanes
  const leftTrack = ctx.createLinearGradient(width * 0.25, 0, width * 0.45, 0);
  leftTrack.addColorStop(0, 'rgba(0,0,0,0)');
  leftTrack.addColorStop(0.5, 'rgba(5,6,9,0.42)');
  leftTrack.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = leftTrack;
  ctx.fillRect(width * 0.25, 0, width * 0.2, height);

  const rightTrack = ctx.createLinearGradient(width * 0.55, 0, width * 0.75, 0);
  rightTrack.addColorStop(0, 'rgba(0,0,0,0)');
  rightTrack.addColorStop(0.5, 'rgba(5,6,9,0.42)');
  rightTrack.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rightTrack;
  ctx.fillRect(width * 0.55, 0, width * 0.2, height);

  // Continuous crisp shoulder edge lines
  ctx.fillStyle = 'rgba(235, 240, 248, 0.85)';
  ctx.fillRect(width * 0.08, 0, 10, height);
  ctx.fillRect(width * 0.92 - 10, 0, 10, height);

  // Subtle electric orange safety shoulder pinstripe
  ctx.fillStyle = 'rgba(255, 77, 28, 0.55)';
  ctx.fillRect(width * 0.065, 0, 4, height);
  ctx.fillRect(width * 0.935 - 4, 0, 4, height);

  // Center highway dashed line (two segments per tile)
  ctx.fillStyle = 'rgba(245, 247, 250, 0.9)';
  ctx.fillRect(width * 0.5 - 6, 48, 12, 210);
  ctx.fillRect(width * 0.5 - 6, 560, 12, 210);

  const colorMap = new THREE.CanvasTexture(colorCanvas);
  colorMap.wrapS = THREE.RepeatWrapping;
  colorMap.wrapT = THREE.RepeatWrapping;
  colorMap.repeat.set(1, 14);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.anisotropy = 8;

  // Roughness map for realistic satin tarmac sheen
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = 512;
  roughCanvas.height = 512;
  const rCtx = roughCanvas.getContext('2d');
  rCtx.fillStyle = '#7c7c7c';
  rCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 18000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 90 + Math.floor(Math.random() * 90);
    rCtx.fillStyle = `rgb(${v},${v},${v})`;
    rCtx.fillRect(x, y, 2, 2);
  }
  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(1, 14);

  return { colorMap, roughnessMap };
}

/**
 * Manages the full-screen 3D cinematic driving hero scene on the homepage.
 * Connects scroll progress and scroll velocity directly to road motion, wheel rotation,
 * suspension pitch, and multi-beat cinematic camera choreography.
 */
export class DrivingHeroScene {
  constructor(container, options = {}) {
    this.container = container;
    this.options = options;
    this.disposed = false;
    this.rafId = null;
    this.isVisible = true;

    this.scrollProgress = 0;
    this.targetScrollProgress = 0;
    this.scrollVelocity = 0;
    this.smoothSpeed = 0;
    this.roadDistance = 0;
    this.elapsed = 0;
    this.lastTime = performance.now();

    this.wheels = [];
    this.pylonGroups = [];
    this.carGroup = null;
    this.carModel = null;
    this.cameraLookTarget = new THREE.Vector3(0, 0.72, -0.4);

    this._initRenderer();
    this._initScene();
    this._initRoadAndEnvironment();
    this._loadHeroCar();
    this._bindEvents();
    this._animate();
  }

  _initRenderer() {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    const maxDpr = this.options.maxDpr || 1.75;

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      alpha: false,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    this.renderer.setSize(width, height);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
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
    this.scene.fog = new THREE.FogExp2(0x06070a, 0.0175);

    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 220);
    this.camera.position.set(3.15, 1.32, 4.75);

    const env = createAutomotiveEnvMap(this.renderer);
    this.envRenderTarget = env.renderTarget;
    this.pmremGenerator = env.pmremGenerator;
    this.scene.environment = env.envMap;

    // Dramatic automotive twilight lighting
    const hemiLight = new THREE.HemisphereLight(0x8aa2c8, 0x161210, 0.55);
    this.scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1e0, 2.4);
    keyLight.position.set(8, 12, -10);
    keyLight.castShadow = true;
    const shadowSize = this.options.shadowMapSize || 1024;
    keyLight.shadow.mapSize.set(shadowSize, shadowSize);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 45;
    keyLight.shadow.camera.left = -8;
    keyLight.shadow.camera.right = 8;
    keyLight.shadow.camera.top = 8;
    keyLight.shadow.camera.bottom = -8;
    keyLight.shadow.bias = -0.0005;
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xff5b2e, 1.35);
    rimLight.position.set(-9, 4, 8);
    this.scene.add(rimLight);
  }

  _initRoadAndEnvironment() {
    const { colorMap, roughnessMap } = createAsphaltTextures();
    this.roadColorMap = colorMap;
    this.roadRoughnessMap = roughnessMap;

    // Main highway surface
    const roadGeo = new THREE.PlaneGeometry(14, 180);
    const roadMat = new THREE.MeshStandardMaterial({
      map: colorMap,
      roughnessMap,
      roughness: 0.58,
      metalness: 0.14,
    });
    this.roadMesh = new THREE.Mesh(roadGeo, roadMat);
    this.roadMesh.rotation.x = -Math.PI / 2;
    this.roadMesh.position.z = -30;
    this.roadMesh.receiveShadow = true;
    this.scene.add(this.roadMesh);

    // Outer shoulder terrain deck
    const terrainGeo = new THREE.PlaneGeometry(140, 180);
    const terrainMat = new THREE.MeshStandardMaterial({
      color: 0x08090d,
      roughness: 0.92,
      metalness: 0.05,
    });
    const terrain = new THREE.Mesh(terrainGeo, terrainMat);
    terrain.rotation.x = -Math.PI / 2;
    terrain.position.set(0, -0.03, -30);
    terrain.receiveShadow = true;
    this.scene.add(terrain);

    // Continuous brushed steel highway guardrails
    const railGeo = new THREE.BoxGeometry(0.14, 0.22, 180);
    const railMat = new THREE.MeshStandardMaterial({
      color: 0x3b4252,
      metalness: 0.85,
      roughness: 0.3,
    });
    const leftRail = new THREE.Mesh(railGeo, railMat);
    leftRail.position.set(-7.1, 0.52, -30);
    const rightRail = new THREE.Mesh(railGeo, railMat);
    rightRail.position.set(7.1, 0.52, -30);
    this.scene.add(leftRail, rightRail);

    // Horizon architectural glow arch / sunset backdrop
    const horizonGeo = new THREE.PlaneGeometry(90, 26);
    const horizonMat = new THREE.MeshBasicMaterial({
      color: 0x1a0c09,
      transparent: true,
      opacity: 0.55,
      fog: false,
    });
    const horizonGlow = new THREE.Mesh(horizonGeo, horizonMat);
    horizonGlow.position.set(0, 10, -110);
    this.scene.add(horizonGlow);

    // Modular repeating highway light pylons + guardrail posts + orange delineators
    const pylonSpacing = 12;
    const pylonCount = 12;
    this.pylonLoopLength = pylonSpacing * pylonCount;

    const postGeo = new THREE.BoxGeometry(0.16, 4.4, 0.16);
    const postMat = new THREE.MeshStandardMaterial({
      color: 0x1b2029,
      metalness: 0.8,
      roughness: 0.35,
    });
    const armGeo = new THREE.BoxGeometry(2.4, 0.1, 0.14);
    const lampGeo = new THREE.BoxGeometry(1.1, 0.06, 0.12);
    const lampMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xffd7ba,
      emissiveIntensity: 3.2,
    });
    const reflectorGeo = new THREE.BoxGeometry(0.06, 0.16, 0.24);
    const reflectorMat = new THREE.MeshStandardMaterial({
      color: 0xff4d1c,
      emissive: 0xff4d1c,
      emissiveIntensity: 2.2,
    });

    for (let i = 0; i < pylonCount; i++) {
      const group = new THREE.Group();
      const zPos = 24 - i * pylonSpacing;

      // Left pylon + cantilevered lamp
      const lPost = new THREE.Mesh(postGeo, postMat);
      lPost.position.set(-7.5, 2.2, 0);
      const lArm = new THREE.Mesh(armGeo, postMat);
      lArm.position.set(-6.35, 4.35, 0);
      const lLamp = new THREE.Mesh(lampGeo, lampMat);
      lLamp.position.set(-5.7, 4.28, 0);

      // Right pylon + cantilevered lamp
      const rPost = new THREE.Mesh(postGeo, postMat);
      rPost.position.set(7.5, 2.2, 0);
      const rArm = new THREE.Mesh(armGeo, postMat);
      rArm.position.set(6.35, 4.35, 0);
      const rLamp = new THREE.Mesh(lampGeo, lampMat);
      rLamp.position.set(5.7, 4.28, 0);

      // Guardrail orange reflectors
      const lRef = new THREE.Mesh(reflectorGeo, reflectorMat);
      lRef.position.set(-7.0, 0.56, 0);
      const rRef = new THREE.Mesh(reflectorGeo, reflectorMat);
      rRef.position.set(7.0, 0.56, 0);

      group.add(lPost, lArm, lLamp, rPost, rArm, rLamp, lRef, rRef);
      group.position.z = zPos;
      group.userData.baseZ = zPos;
      this.scene.add(group);
      this.pylonGroups.push(group);
    }
  }

  async _loadHeroCar() {
    this.carGroup = new THREE.Group();
    this.scene.add(this.carGroup);

    // Realistic headlight beams projecting forward along -Z onto the asphalt
    const leftBeam = new THREE.SpotLight(0xfff5e8, 28, 36, Math.PI / 5.5, 0.65, 1.4);
    leftBeam.position.set(-0.68, 0.65, -1.85);
    leftBeam.target.position.set(-0.75, 0.0, -14);
    this.carGroup.add(leftBeam, leftBeam.target);

    const rightBeam = new THREE.SpotLight(0xfff5e8, 28, 36, Math.PI / 5.5, 0.65, 1.4);
    rightBeam.position.set(0.68, 0.65, -1.85);
    rightBeam.target.position.set(0.75, 0.0, -14);
    this.carGroup.add(rightBeam, rightBeam.target);

    // Subtle crimson tail glow behind the rear diffuser
    const tailGlow = new THREE.PointLight(0xff261b, 2.6, 5.5, 2);
    tailGlow.position.set(0, 0.72, 2.25);
    this.carGroup.add(tailGlow);

    try {
      const { scene: carModel } = await loadGLBModel(
        '/models/cars/ferrari.glb',
        (pct) => this.options.onLoadProgress?.(pct)
      );
      if (this.disposed) {
        disposeObject3D(carModel);
        return;
      }

      this.carModel = carModel;

      // Apply authentic metallic automotive clearcoat materials
      const bodyMaterial = new THREE.MeshPhysicalMaterial({
        color: 0xd92616,
        metalness: 0.78,
        roughness: 0.18,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
      });
      const detailMaterial = new THREE.MeshStandardMaterial({
        color: 0xe6e9ef,
        metalness: 0.92,
        roughness: 0.18,
      });
      const glassMaterial = new THREE.MeshPhysicalMaterial({
        color: 0x0b0e14,
        metalness: 0.1,
        roughness: 0.06,
        transmission: 0.72,
        transparent: true,
        opacity: 0.85,
      });

      carModel.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });

      const bodyPart = carModel.getObjectByName('body');
      if (bodyPart) bodyPart.material = bodyMaterial;

      const rimNames = ['rim_fl', 'rim_fr', 'rim_rl', 'rim_rr', 'trim'];
      for (const name of rimNames) {
        const part = carModel.getObjectByName(name);
        if (part) part.material = detailMaterial;
      }

      const glassPart = carModel.getObjectByName('glass');
      if (glassPart) glassPart.material = glassMaterial;

      // Illuminate headlights & taillights realistically
      const headlightPart = carModel.getObjectByName('lights');
      if (headlightPart && headlightPart.material) {
        headlightPart.material = headlightPart.material.clone();
        headlightPart.material.emissive = new THREE.Color(0xfff4e0);
        headlightPart.material.emissiveIntensity = 3.0;
      }
      const tailPart = carModel.getObjectByName('lights_red');
      if (tailPart && tailPart.material) {
        tailPart.material = tailPart.material.clone();
        tailPart.material.emissive = new THREE.Color(0xff1e1e);
        tailPart.material.emissiveIntensity = 2.8;
      }

      // Grounded ambient occlusion shadow decal under chassis
      const texLoader = new THREE.TextureLoader();
      texLoader.load('/textures/ferrari_ao.png', (aoTex) => {
        if (this.disposed) {
          aoTex.dispose();
          return;
        }
        this.aoTexture = aoTex;
        const shadowMesh = new THREE.Mesh(
          new THREE.PlaneGeometry(0.655 * 4, 1.3 * 4),
          new THREE.MeshBasicMaterial({
            map: aoTex,
            blending: THREE.MultiplyBlending,
            transparent: true,
            depthWrite: false,
          })
        );
        shadowMesh.rotation.x = -Math.PI / 2;
        shadowMesh.position.y = 0.012;
        shadowMesh.renderOrder = 2;
        this.carModel.add(shadowMesh);
      });

      // Collect wheel groups for physically linked rotation
      for (const wName of ['wheel_fl', 'wheel_fr', 'wheel_rl', 'wheel_rr']) {
        const w = carModel.getObjectByName(wName);
        if (w) this.wheels.push(w);
      }

      this.carGroup.add(carModel);
      this.options.onReady?.();
    } catch (err) {
      this.options.onError?.(err);
    }
  }

  /**
   * Called by GSAP ScrollTrigger on scroll progress changes.
   * @param {number} progress Normalized 0..1 scroll progress
   * @param {number} velocity Instantaneous scroll velocity impulse
   */
  setScrollState(progress, velocity = 0) {
    this.targetScrollProgress = THREE.MathUtils.clamp(progress, 0, 1);
    const clampedImpulse = THREE.MathUtils.clamp(Math.abs(velocity) * 0.0018, 0, 1.8);
    this.scrollVelocity = Math.max(this.scrollVelocity, clampedImpulse);
  }

  _updateCamera(p) {
    // 4 smooth cinematic camera beats across scroll 0 -> 1
    const posA = new THREE.Vector3(3.15, 1.32, 4.75); // Rear 3/4 launch shot
    const posB = new THREE.Vector3(4.65, 0.92, 0.35); // Low dynamic side tracking
    const posC = new THREE.Vector3(-2.55, 1.02, -4.15); // Front 3/4 pursuit
    const posD = new THREE.Vector3(2.2, 2.35, -4.55); // Elevated reveal

    const lookA = new THREE.Vector3(0, 0.72, -0.35);
    const lookB = new THREE.Vector3(0, 0.65, 0.05);
    const lookC = new THREE.Vector3(0, 0.68, 0.15);
    const lookD = new THREE.Vector3(0, 0.65, -0.1);

    const desiredPos = new THREE.Vector3();
    const desiredLook = new THREE.Vector3();

    if (p < 0.33) {
      const t = THREE.MathUtils.smoothstep(p / 0.33, 0, 1);
      desiredPos.lerpVectors(posA, posB, t);
      desiredLook.lerpVectors(lookA, lookB, t);
    } else if (p < 0.68) {
      const t = THREE.MathUtils.smoothstep((p - 0.33) / 0.35, 0, 1);
      desiredPos.lerpVectors(posB, posC, t);
      desiredLook.lerpVectors(lookB, lookC, t);
    } else {
      const t = THREE.MathUtils.smoothstep((p - 0.68) / 0.32, 0, 1);
      desiredPos.lerpVectors(posC, posD, t);
      desiredLook.lerpVectors(lookC, lookD, t);
    }

    this.camera.position.lerp(desiredPos, 0.09);
    this.cameraLookTarget.lerp(desiredLook, 0.09);
    this.camera.lookAt(this.cameraLookTarget);

    // Subtle speed-linked FOV widening
    const targetFov = 42 + Math.min(this.smoothSpeed * 0.22, 6);
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, targetFov, 0.08);
      this.camera.updateProjectionMatrix();
    }
  }

  _animate = () => {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(this._animate);
    if (!this.isVisible) return;

    const now = performance.now();
    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;
    this.elapsed += dt;

    const prevScroll = this.scrollProgress;
    this.scrollProgress = THREE.MathUtils.lerp(this.scrollProgress, this.targetScrollProgress, 0.1);
    const scrollDelta = Math.abs(this.scrollProgress - prevScroll);

    // Decay scroll impulse smoothly
    this.scrollVelocity = THREE.MathUtils.lerp(this.scrollVelocity, 0, dt * 4.2);

    const reducedMotion = Boolean(this.options.reducedMotion);
    // Base idle cruise + strong scroll acceleration
    const baseCruise = reducedMotion ? 0 : 7.5;
    const scrollDrivenBoost = reducedMotion ? 0 : scrollDelta * 950 + this.scrollVelocity * 24;
    const targetSpeed = baseCruise + scrollDrivenBoost;
    this.smoothSpeed = THREE.MathUtils.lerp(this.smoothSpeed, targetSpeed, 0.12);

    const distanceStep = this.smoothSpeed * dt;
    this.roadDistance += distanceStep;

    // 1. Scroll asphalt texture UVs backward (+Y in plane texture) to match forward motion (-Z)
    if (this.roadColorMap && this.roadRoughnessMap) {
      const tileRepeat = 14;
      const roadLength = 180;
      const uvDelta = (distanceStep / roadLength) * tileRepeat;
      this.roadColorMap.offset.y -= uvDelta;
      this.roadRoughnessMap.offset.y -= uvDelta;
    }

    // 2. Advance roadside light pylons & reflectors toward camera (+Z) and wrap cleanly
    for (const group of this.pylonGroups) {
      group.position.z += distanceStep;
      if (group.position.z > 30) {
        group.position.z -= this.pylonLoopLength;
      }
    }

    // 3. Rotate all 4 wheels according to real wheel radius (~0.35m)
    const wheelRadius = 0.35;
    const wheelRotationDelta = distanceStep / wheelRadius;
    for (const wheel of this.wheels) {
      wheel.rotation.x -= wheelRotationDelta;
    }

    // 4. Subtle suspension squat on acceleration & lane drift
    if (this.carGroup && !reducedMotion) {
      const accelRatio = THREE.MathUtils.clamp((this.smoothSpeed - 7.5) / 28, 0, 1);
      const targetPitch = accelRatio * 0.015;
      const lateralSway = Math.sin(this.scrollProgress * Math.PI * 2) * 0.42;
      this.carGroup.position.x = THREE.MathUtils.lerp(this.carGroup.position.x, lateralSway, 0.06);
      this.carGroup.rotation.x = THREE.MathUtils.lerp(this.carGroup.rotation.x, targetPitch, 0.08);
      this.carGroup.rotation.z = THREE.MathUtils.lerp(
        this.carGroup.rotation.z,
        (lateralSway - this.carGroup.position.x) * -0.035,
        0.08
      );
      this.carGroup.position.y = Math.sin(this.elapsed * 7.5) * 0.0025;
    }

    // Telemetry callback for HUD speedometer
    if (this.options.onTelemetry) {
      const displayKmh = Math.round(68 + (this.smoothSpeed - 7.5) * 3.8);
      this.options.onTelemetry({
        speedKmh: Math.max(0, displayKmh),
        progress: this.scrollProgress,
      });
    }

    this._updateCamera(reducedMotion ? 0.12 : this.scrollProgress);
    this.renderer.render(this.scene, this.camera);
  };

  _onResize = () => {
    if (this.disposed || !this.container) return;
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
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
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    if (this.rafId) cancelAnimationFrame(this.rafId);

    window.removeEventListener('resize', this._onResize);
    document.removeEventListener('visibilitychange', this._onVisibilityChange);

    disposeObject3D(this.scene);
    this.roadColorMap?.dispose();
    this.roadRoughnessMap?.dispose();
    this.aoTexture?.dispose();
    this.envRenderTarget?.dispose();
    this.pmremGenerator?.dispose();
    this.renderer?.dispose();

    if (this.renderer?.domElement && this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}

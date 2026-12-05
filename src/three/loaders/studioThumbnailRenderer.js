import * as THREE from 'three';
import { createAutomotiveEnvMap, disposeObject3D, loadGLBModel } from './modelLoader';
import { detectWebGLSupport } from '../../utils/webgl';

const thumbnailCache = new Map();
let queuePromise = Promise.resolve();

function applyCarColorToScene(root, colorConfig) {
  const targetColor = new THREE.Color(colorConfig.hex);
  root.traverse((child) => {
    if (!child.isMesh || !child.material) return;
    const mats = Array.isArray(child.material) ? child.material : [child.material];
    const clonedMats = mats.map((m) => {
      const matName = (m.name || '').toLowerCase();
      const meshName = (child.name || '').toLowerCase();
      if (
        matName.includes('paint 1') ||
        matName.includes('paint_1') ||
        matName.includes('body_color') ||
        meshName.includes('color1') ||
        meshName === 'bodyhood' ||
        meshName === 'bodyroofpanel'
      ) {
        const nextMat = new THREE.MeshPhysicalMaterial({
          color: targetColor,
          metalness: colorConfig.metallic ?? 0.78,
          roughness: colorConfig.roughness ?? 0.2,
          clearcoat: 1.0,
          clearcoatRoughness: 0.05,
        });
        return nextMat;
      }
      return m;
    });
    child.material = Array.isArray(child.material) ? clonedMats : clonedMats[0];
  });
}

/**
 * Generates and caches a crisp 3D studio snapshot (dataURL) for a vehicle from the real GLB model,
 * avoiding multiple live WebGL contexts on the collection grid.
 * @param {object} car
 * @returns {Promise<string | null>}
 */
export function renderVehicleStudioThumbnail(car) {
  const cacheKey = `${car.id}-${car.colors?.[0]?.hex || 'default'}`;
  if (thumbnailCache.has(cacheKey)) {
    return Promise.resolve(thumbnailCache.get(cacheKey));
  }

  const webgl = detectWebGLSupport();
  if (!webgl.supported) {
    return Promise.resolve(null);
  }

  queuePromise = queuePromise.then(async () => {
    if (thumbnailCache.has(cacheKey)) return thumbnailCache.get(cacheKey);

    let renderer;
    let scene;
    let envRenderTarget;
    let pmremGenerator;
    let carScene;

    try {
      const width = 680;
      const height = 400;
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        preserveDrawingBuffer: true,
      });
      renderer.setSize(width, height);
      renderer.setPixelRatio(1);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;

      scene = new THREE.Scene();
      const env = createAutomotiveEnvMap(renderer);
      envRenderTarget = env.renderTarget;
      pmremGenerator = env.pmremGenerator;
      scene.environment = env.envMap;

      const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
      camera.position.set(3.45, 1.32, 4.15);
      camera.lookAt(0, 0.56, 0.05);

      const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
      keyLight.position.set(5, 7, 6);
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(0xff5a2c, 1.4);
      rimLight.position.set(-5, 3, -4);
      scene.add(rimLight);

      const hemi = new THREE.HemisphereLight(0xcbd5e1, 0x0f1117, 0.7);
      scene.add(hemi);

      // Subtle dark reflective studio pedestal disc
      const floor = new THREE.Mesh(
        new THREE.CircleGeometry(3.5, 48),
        new THREE.MeshStandardMaterial({
          color: 0x0b0d12,
          roughness: 0.28,
          metalness: 0.65,
        })
      );
      floor.rotation.x = -Math.PI / 2;
      floor.position.y = 0.0;
      scene.add(floor);

      const loaded = await loadGLBModel(car.modelPath);
      carScene = loaded.scene;

      // Straighten front wheel steering baked into the concept GLB
      for (const wName of ['WheelFrontL', 'WheelFrontR']) {
        const w = carScene.getObjectByName(wName);
        if (w) w.rotation.z = 0;
      }

      if (car.bodyScale) {
        carScene.scale.set(...car.bodyScale);
      }

      // Ground car cleanly on Y = 0
      const box = new THREE.Box3().setFromObject(carScene);
      carScene.position.y -= box.min.y;

      applyCarColorToScene(carScene, car.colors[0]);

      // Illuminate headlights subtly for studio hero look
      const hl = carScene.getObjectByName('BodyHeadlights');
      if (hl && hl.material) {
        hl.material = hl.material.clone();
        hl.material.emissive = new THREE.Color(0xfff4e0);
        hl.material.emissiveIntensity = 2.6;
      }

      scene.add(carScene);
      renderer.render(scene, camera);

      const dataUrl = renderer.domElement.toDataURL('image/webp', 0.9);
      thumbnailCache.set(cacheKey, dataUrl);
      return dataUrl;
    } catch {
      return null;
    } finally {
      disposeObject3D(carScene);
      disposeObject3D(scene);
      envRenderTarget?.dispose();
      pmremGenerator?.dispose();
      renderer?.dispose();
    }
  });

  return queuePromise;
}

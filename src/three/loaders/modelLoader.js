import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

let sharedDracoLoader = null;
const gltfTemplateCache = new Map();

function getDracoLoader() {
  if (!sharedDracoLoader) {
    sharedDracoLoader = new DRACOLoader();
    sharedDracoLoader.setDecoderPath('/draco/gltf/');
  }
  return sharedDracoLoader;
}

/**
 * Loads a GLB/GLTF asset with Draco support and caches parsed scene templates in memory
 * so navigating between showroom vehicles does not re-download large binaries.
 * @param {string} url
 * @param {(progress: number) => void} [onProgress]
 * @returns {Promise<{ scene: THREE.Group, animations: THREE.AnimationClip[] }>}
 */
export async function loadGLBModel(url, onProgress) {
  if (gltfTemplateCache.has(url)) {
    const cached = await gltfTemplateCache.get(url);
    if (onProgress) onProgress(100);
    return {
      scene: cached.scene.clone(true),
      animations: cached.animations,
    };
  }

  const loader = new GLTFLoader();
  loader.setDRACOLoader(getDracoLoader());

  const loadPromise = new Promise((resolve, reject) => {
    loader.load(
      url,
      (gltf) => {
        resolve({ scene: gltf.scene, animations: gltf.animations || [] });
      },
      (xhr) => {
        if (onProgress && xhr.lengthComputable) {
          const pct = Math.min(99, Math.round((xhr.loaded / xhr.total) * 100));
          onProgress(pct);
        }
      },
      (err) => {
        gltfTemplateCache.delete(url);
        reject(err);
      }
    );
  });

  gltfTemplateCache.set(url, loadPromise);
  const resolved = await loadPromise;
  if (onProgress) onProgress(100);

  return {
    scene: resolved.scene.clone(true),
    animations: resolved.animations,
  };
}

/**
 * Creates a physically-based automotive studio environment map using PMREMGenerator.
 * @param {THREE.WebGLRenderer} renderer
 * @returns {{ envMap: THREE.Texture, pmremGenerator: THREE.PMREMGenerator }}
 */
export function createAutomotiveEnvMap(renderer) {
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  pmremGenerator.compileEquirectangularShader();
  const roomEnv = new RoomEnvironment();
  const renderTarget = pmremGenerator.fromScene(roomEnv, 0.04);
  roomEnv.dispose();
  return {
    envMap: renderTarget.texture,
    renderTarget,
    pmremGenerator,
  };
}

/**
 * Recursively disposes all geometries, materials, and textures in an Object3D subtree.
 * @param {THREE.Object3D | null | undefined} root
 */
export function disposeObject3D(root) {
  if (!root) return;
  root.traverse((obj) => {
    if (obj.geometry) {
      obj.geometry.dispose();
    }
    if (obj.material) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const mat of mats) {
        if (!mat) continue;
        for (const key of Object.keys(mat)) {
          const value = mat[key];
          if (value && typeof value === 'object' && value.isTexture) {
            value.dispose();
          }
        }
        mat.dispose();
      }
    }
  });
}

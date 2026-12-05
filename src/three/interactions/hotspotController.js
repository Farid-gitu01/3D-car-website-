import * as THREE from 'three';

/**
 * Handles Three.js raycasting against vehicle meshes and projects 3D hotspot anchors
 * into 2D viewport coordinates for crisp interactive DOM HUD pins.
 */
export class HotspotController {
  constructor(camera, domElement, hotspots = []) {
    this.camera = camera;
    this.domElement = domElement;
    this.hotspots = hotspots;
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.meshToHotspot = new Map();
    this.tempVec = new THREE.Vector3();
    this.carRoot = null;
  }

  bindVehicleMeshes(carRoot) {
    this.carRoot = carRoot;
    this.meshToHotspot.clear();

    for (const hs of this.hotspots) {
      for (const meshName of hs.meshNames || []) {
        const obj = carRoot.getObjectByName(meshName);
        if (!obj) continue;
        obj.traverse((child) => {
          if (child.isMesh) {
            this.meshToHotspot.set(child.uuid, hs);
          }
        });
      }
    }
  }

  /**
   * Performs raycasting at client coordinates and returns the matching hotspot if hit.
   * @param {number} clientX
   * @param {number} clientY
   * @returns {object | null}
   */
  pickAtClientPoint(clientX, clientY) {
    if (!this.carRoot || !this.domElement) return null;
    const rect = this.domElement.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;

    this.pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObject(this.carRoot, true);

    for (const hit of hits) {
      const hs = this.meshToHotspot.get(hit.object.uuid);
      if (hs) return hs;
    }
    return null;
  }

  /**
   * Projects all 3D hotspot coordinates into 2D screen coordinates relative to the canvas.
   * @param {THREE.Vector3} scaleVec Vehicle body scale vector
   * @returns {Array<{ id: string, x: number, y: number, visible: boolean }>}
   */
  projectHotspots(scaleVec = new THREE.Vector3(1, 1, 1)) {
    const width = this.domElement.clientWidth;
    const height = this.domElement.clientHeight;
    if (!width || !height) return [];

    return this.hotspots.map((hs) => {
      this.tempVec.set(
        hs.anchorWorld[0] * scaleVec.x,
        hs.anchorWorld[1] * scaleVec.y,
        hs.anchorWorld[2] * scaleVec.z
      );
      this.tempVec.project(this.camera);

      const visible = this.tempVec.z < 1 && this.tempVec.z > -1;
      const x = (this.tempVec.x * 0.5 + 0.5) * width;
      const y = (-this.tempVec.y * 0.5 + 0.5) * height;
      return {
        id: hs.id,
        x,
        y,
        visible: visible && x >= 16 && x <= width - 16 && y >= 16 && y <= height - 16,
      };
    });
  }
}

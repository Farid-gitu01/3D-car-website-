import gsap from 'gsap';
import * as THREE from 'three';

/**
 * Controls real articulated 3D parts on the loaded CarConcept GLB assembly.
 * All pivot axes correspond to the verified local coordinate system of `BodyUnderside`
 * (X: left/right, Y: front(-)/rear(+), Z: up(+)).
 */
export class CarAnimationController {
  constructor(carRoot) {
    this.carRoot = carRoot;
    this.parts = {
      doorLeft: carRoot.getObjectByName('BodyDoorLColor1'),
      doorRight: carRoot.getObjectByName('BodyDoorRColor1'),
      bonnet: carRoot.getObjectByName('BodyHood'),
      boot: carRoot.getObjectByName('BodyRearPanelsColor1'),
      sunroof: carRoot.getObjectByName('BodyRoofPanel'),
      headlights: carRoot.getObjectByName('BodyHeadlights'),
      taillights: carRoot.getObjectByName('BodyTaillights'),
      turnSignals: carRoot.getObjectByName('BodyTurnsignalsRear'),
      wheels: [
        carRoot.getObjectByName('WheelFrontL'),
        carRoot.getObjectByName('WheelFrontR'),
        carRoot.getObjectByName('WheelRearL'),
        carRoot.getObjectByName('WheelRearR'),
      ].filter(Boolean),
    };

    // Straighten front wheels from the baked showroom steering pose so wheel spin stays true
    for (const w of this.parts.wheels) {
      w.rotation.order = 'ZYX';
      w.rotation.z = 0;
      w.rotation.y = 0;
    }

    this.baseSunroofPos = this.parts.sunroof
      ? this.parts.sunroof.position.clone()
      : new THREE.Vector3();

    this.state = {
      doorLeft: false,
      doorRight: false,
      bonnet: false,
      boot: false,
      sunroof: false,
      headlights: true,
      taillights: true,
      wheelSpin: false,
    };

    this.lightNodes = [];
    this._setupLightMaterials();
  }

  _setupLightMaterials() {
    if (this.parts.headlights?.material) {
      this.parts.headlights.material = this.parts.headlights.material.clone();
      this.parts.headlights.material.emissive = new THREE.Color(0xfff5e4);
      this.parts.headlights.material.emissiveIntensity = 2.8;
    }
    if (this.parts.taillights?.material) {
      this.parts.taillights.material = this.parts.taillights.material.clone();
      this.parts.taillights.material.emissive = new THREE.Color(0xff1e1e);
      this.parts.taillights.material.emissiveIntensity = 2.4;
    }
    if (this.parts.turnSignals?.material) {
      this.parts.turnSignals.material = this.parts.turnSignals.material.clone();
      this.parts.turnSignals.material.emissive = new THREE.Color(0xff6b1a);
      this.parts.turnSignals.material.emissiveIntensity = 0.6;
    }
  }

  attachDynamicLights(headSpotLights = [], tailPointLight = null) {
    this.headSpotLights = headSpotLights;
    this.tailPointLight = tailPointLight;
  }

  setDoorLeft(open, duration = 0.85) {
    this.state.doorLeft = open;
    if (!this.parts.doorLeft) return;
    gsap.to(this.parts.doorLeft.rotation, {
      z: open ? -1.02 : 0,
      duration,
      ease: 'power3.inOut',
    });
  }

  setDoorRight(open, duration = 0.85) {
    this.state.doorRight = open;
    if (!this.parts.doorRight) return;
    gsap.to(this.parts.doorRight.rotation, {
      z: open ? 1.02 : 0,
      duration,
      ease: 'power3.inOut',
    });
  }

  setBonnet(open, duration = 0.95) {
    this.state.bonnet = open;
    if (!this.parts.bonnet) return;
    gsap.to(this.parts.bonnet.rotation, {
      x: open ? 0.54 : 0,
      duration,
      ease: 'power3.inOut',
    });
  }

  setBoot(open, duration = 0.95) {
    this.state.boot = open;
    if (!this.parts.boot) return;
    gsap.to(this.parts.boot.rotation, {
      x: open ? -0.58 : 0,
      duration,
      ease: 'power3.inOut',
    });
  }

  setSunroof(open, duration = 0.95) {
    this.state.sunroof = open;
    if (!this.parts.sunroof) return;
    gsap.to(this.parts.sunroof.position, {
      y: open ? this.baseSunroofPos.y + 0.54 : this.baseSunroofPos.y,
      z: open ? this.baseSunroofPos.z + 0.055 : this.baseSunroofPos.z,
      duration,
      ease: 'power2.inOut',
    });
  }

  setHeadlights(on, duration = 0.45) {
    this.state.headlights = on;
    if (this.parts.headlights?.material) {
      gsap.to(this.parts.headlights.material, {
        emissiveIntensity: on ? 3.8 : 0.15,
        duration,
      });
    }
    if (this.headSpotLights) {
      for (const spot of this.headSpotLights) {
        gsap.to(spot, { intensity: on ? 26 : 0, duration });
      }
    }
  }

  setTaillights(on, duration = 0.45) {
    this.state.taillights = on;
    if (this.parts.taillights?.material) {
      gsap.to(this.parts.taillights.material, {
        emissiveIntensity: on ? 3.2 : 0.15,
        duration,
      });
    }
    if (this.parts.turnSignals?.material) {
      gsap.to(this.parts.turnSignals.material, {
        emissiveIntensity: on ? 1.4 : 0.15,
        duration,
      });
    }
    if (this.tailPointLight) {
      gsap.to(this.tailPointLight, { intensity: on ? 2.4 : 0, duration });
    }
  }

  setWheelSpin(active) {
    this.state.wheelSpin = active;
  }

  togglePart(key) {
    const next = !this.state[key];
    switch (key) {
      case 'doorLeft':
        this.setDoorLeft(next);
        break;
      case 'doorRight':
        this.setDoorRight(next);
        break;
      case 'bonnet':
        this.setBonnet(next);
        break;
      case 'boot':
        this.setBoot(next);
        break;
      case 'sunroof':
        this.setSunroof(next);
        break;
      case 'headlights':
        this.setHeadlights(next);
        break;
      case 'taillights':
        this.setTaillights(next);
        break;
      case 'wheelSpin':
        this.setWheelSpin(next);
        break;
      default:
        break;
    }
    return { ...this.state };
  }

  setPart(key, value) {
    switch (key) {
      case 'doorLeft':
        this.setDoorLeft(value);
        break;
      case 'doorRight':
        this.setDoorRight(value);
        break;
      case 'bonnet':
        this.setBonnet(value);
        break;
      case 'boot':
        this.setBoot(value);
        break;
      case 'sunroof':
        this.setSunroof(value);
        break;
      case 'headlights':
        this.setHeadlights(value);
        break;
      case 'taillights':
        this.setTaillights(value);
        break;
      case 'wheelSpin':
        this.setWheelSpin(value);
        break;
      default:
        break;
    }
    return { ...this.state };
  }

  resetAll() {
    this.setDoorLeft(false, 0.7);
    this.setDoorRight(false, 0.7);
    this.setBonnet(false, 0.7);
    this.setBoot(false, 0.7);
    this.setSunroof(false, 0.7);
    this.setHeadlights(true, 0.4);
    this.setTaillights(true, 0.4);
    this.setWheelSpin(false);
    return { ...this.state };
  }

  update(dt) {
    if (this.state.wheelSpin) {
      const delta = dt * 6.5;
      for (const w of this.parts.wheels) {
        w.rotation.x -= delta;
      }
    }
  }

  dispose() {
    for (const part of Object.values(this.parts)) {
      if (Array.isArray(part)) {
        part.forEach((p) => gsap.killTweensOf(p.rotation));
      } else if (part) {
        gsap.killTweensOf(part.rotation);
        gsap.killTweensOf(part.position);
      }
    }
  }
}

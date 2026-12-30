import * as THREE from 'three';
import { ROOM } from '../scene/architecture.js';

const EYE_HEIGHT = 1.62;

export const VIEWPOINTS = [
  {
    name: 'Stairs (Spawn)',
    pos: new THREE.Vector3(-4.28, ROOM.landingY + 1.48, -2.85),
    yaw: -2.42,
    pitch: -0.2,
  },
  {
    name: 'U-Shaped Lounge',
    pos: new THREE.Vector3(-1.35, EYE_HEIGHT, -1.35),
    yaw: -2.88,
    pitch: -0.11,
  },
  {
    name: 'Arcade Wall',
    pos: new THREE.Vector3(2.2, EYE_HEIGHT, -2.55),
    yaw: -2.42,
    pitch: -0.05,
  },
  {
    name: 'Stereo & RPG Corner',
    pos: new THREE.Vector3(0.95, EYE_HEIGHT, -0.35),
    yaw: -0.12,
    pitch: -0.05,
  },
];

/**
 * First-person walkthrough controller with:
 * - Pointer Lock WASD + mouse look
 * - Fallback click-and-drag look when not pointer-locked
 * - Smooth carpeted staircase climbing & descending
 * - Room boundary collision & instant camera viewpoint presets
 */
export class PlayerController {
  constructor(camera, domElement) {
    this.camera = camera;
    this.domElement = domElement;
    this.yaw = VIEWPOINTS[0].yaw;
    this.pitch = VIEWPOINTS[0].pitch;
    this.keys = new Set();
    this.isLocked = false;
    this.isDragging = false;
    this.lastMouse = { x: 0, y: 0 };
    this.moveSpeed = 3.1;

    this.camera.rotation.order = 'YXZ';
    this.goToViewpoint(0);

    this.bindEvents();
  }

  bindEvents() {
    window.addEventListener('keydown', (e) => {
      this.keys.add(e.code);
    });
    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });

    document.addEventListener('pointerlockchange', () => {
      this.isLocked = document.pointerLockElement === this.domElement;
    });

    window.addEventListener('mousemove', (e) => {
      if (this.isLocked) {
        this.yaw -= e.movementX * 0.0021;
        this.pitch = THREE.MathUtils.clamp(
          this.pitch - e.movementY * 0.0021,
          -Math.PI * 0.44,
          Math.PI * 0.44
        );
      } else if (this.isDragging) {
        const dx = e.clientX - this.lastMouse.x;
        const dy = e.clientY - this.lastMouse.y;
        this.lastMouse = { x: e.clientX, y: e.clientY };
        this.yaw -= dx * 0.004;
        this.pitch = THREE.MathUtils.clamp(
          this.pitch - dy * 0.004,
          -Math.PI * 0.44,
          Math.PI * 0.44
        );
      }
    });

    this.domElement.addEventListener('mousedown', (e) => {
      if (!this.isLocked && e.button === 0) {
        this.isDragging = true;
        this.lastMouse = { x: e.clientX, y: e.clientY };
      }
    });
    window.addEventListener('mouseup', () => {
      this.isDragging = false;
    });
  }

  requestLock() {
    if (this.domElement.requestPointerLock) {
      try {
        const res = this.domElement.requestPointerLock();
        if (res && typeof res.catch === 'function') {
          res.catch(() => {});
        }
      } catch {
        // Pointer lock may be unavailable in embedded frames; drag-look fallback remains active.
      }
    }
  }

  goToViewpoint(index) {
    const vp = VIEWPOINTS[index] || VIEWPOINTS[0];
    this.camera.position.copy(vp.pos);
    this.yaw = vp.yaw;
    this.pitch = vp.pitch;
    this.applyRotation();
  }

  applyRotation() {
    this.camera.rotation.y = this.yaw;
    this.camera.rotation.x = this.pitch;
    this.camera.rotation.z = 0;
  }

  getFloorHeightAt(x, z) {
    // Inside the carpeted stairwell zone?
    if (x <= ROOM.stairXMax + 0.05 && z <= ROOM.stairZEnd + 0.05) {
      if (z <= ROOM.landingZMax) {
        return ROOM.landingY;
      }
      const t = THREE.MathUtils.clamp(
        (z - ROOM.landingZMax) / (ROOM.stairZEnd - ROOM.landingZMax),
        0,
        1
      );
      return ROOM.landingY * (1 - t);
    }
    return 0;
  }

  update(dt) {
    this.applyRotation();

    const forward = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    const right = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
    const move = new THREE.Vector3();

    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) move.add(forward);
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) move.sub(forward);
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) move.add(right);
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) move.sub(right);

    if (move.lengthSq() > 0) {
      move.normalize().multiplyScalar(this.moveSpeed * dt);
      const nextX = THREE.MathUtils.clamp(this.camera.position.x + move.x, -4.65, 3.85);
      const nextZ = THREE.MathUtils.clamp(this.camera.position.z + move.z, -3.72, 3.25);

      // Prevent walking sideways through the stairwell railing wall
      const currentlyOnStairs =
        this.camera.position.x < ROOM.stairXMax && this.camera.position.z < ROOM.stairZEnd;
      const targetOnStairs = nextX < ROOM.stairXMax && nextZ < ROOM.stairZEnd;

      if (currentlyOnStairs && !targetOnStairs && nextZ < ROOM.stairZEnd - 0.15) {
        this.camera.position.z = nextZ;
      } else if (!currentlyOnStairs && targetOnStairs && this.camera.position.z < ROOM.stairZEnd - 0.15) {
        this.camera.position.z = nextZ;
      } else {
        this.camera.position.x = nextX;
        this.camera.position.z = nextZ;
      }
    }

    const targetY = this.getFloorHeightAt(this.camera.position.x, this.camera.position.z) + EYE_HEIGHT;
    this.camera.position.y = THREE.MathUtils.lerp(this.camera.position.y, targetY, Math.min(1, dt * 14));
  }
}

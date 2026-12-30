import * as THREE from 'three';
import {
  createWoodPanelingMaps,
  createCarpetMaps,
  createCeilingMaps,
} from '../textures/procedural.js';

export const ROOM = {
  width: 10.0, // X: -5.0 to +5.0
  depth: 8.4,  // Z: -4.2 to +4.2
  height: 2.85,
  stairXMin: -4.98,
  stairXMax: -3.65,
  landingZMin: -4.18,
  landingZMax: -2.95,
  stairZEnd: -0.55,
  landingY: 1.08,
};

/**
 * Builds the enclosed 1980s wood-paneled suburban basement, drop ceiling,
 * carpeted floor, carpeted staircase, closed non-functional entrance door,
 * and working wall light switches.
 */
export function buildArchitecture(scene, interactables) {
  const group = new THREE.Group();
  group.name = 'Architecture';

  const woodMaps = createWoodPanelingMaps(4.5, 1.0);
  const woodMat = new THREE.MeshStandardMaterial({
    map: woodMaps.map,
    bumpMap: woodMaps.bumpMap,
    bumpScale: 0.025,
    roughnessMap: woodMaps.roughnessMap,
    roughness: 0.72,
    metalness: 0.04,
  });

  const woodSideMaps = createWoodPanelingMaps(3.8, 1.0);
  const woodSideMat = new THREE.MeshStandardMaterial({
    map: woodSideMaps.map,
    bumpMap: woodSideMaps.bumpMap,
    bumpScale: 0.025,
    roughnessMap: woodSideMaps.roughnessMap,
    roughness: 0.72,
    metalness: 0.04,
  });

  const carpetMaps = createCarpetMaps(7, 6);
  const carpetMat = new THREE.MeshStandardMaterial({
    map: carpetMaps.map,
    bumpMap: carpetMaps.bumpMap,
    bumpScale: 0.02,
    roughness: 0.95,
    metalness: 0.0,
  });

  const ceilingMaps = createCeilingMaps(5, 4);
  const ceilingMat = new THREE.MeshStandardMaterial({
    map: ceilingMaps.map,
    bumpMap: ceilingMaps.bumpMap,
    bumpScale: 0.015,
    roughness: 0.92,
    metalness: 0.02,
  });

  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x3b2213,
    roughness: 0.62,
    metalness: 0.05,
  });

  const drywallMat = new THREE.MeshStandardMaterial({
    color: 0xd9d1c2,
    roughness: 0.9,
  });

  const hw = ROOM.width / 2;
  const hd = ROOM.depth / 2;
  const h = ROOM.height;

  // 1. Main Carpeted Floor
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(ROOM.width, ROOM.depth), carpetMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  // 2. Drop Ceiling (leaving an opening over the stairwell in the NW corner)
  // Main right ceiling section (X: -3.65 to +5.0, full depth)
  const ceilRightW = hw - ROOM.stairXMax; // 8.65
  const ceilRight = new THREE.Mesh(new THREE.PlaneGeometry(ceilRightW, ROOM.depth), ceilingMat);
  ceilRight.rotation.x = Math.PI / 2;
  ceilRight.position.set(ROOM.stairXMax + ceilRightW / 2, h, 0);
  group.add(ceilRight);

  // Front-left ceiling section south of the stairs (X: -5.0 to -3.65, Z: -0.55 to +4.2)
  const ceilLeftW = ROOM.stairXMax - -hw; // 1.35
  const ceilLeftD = hd - ROOM.stairZEnd;  // 4.75
  const ceilLeft = new THREE.Mesh(new THREE.PlaneGeometry(ceilLeftW, ceilLeftD), ceilingMat);
  ceilLeft.rotation.x = Math.PI / 2;
  ceilLeft.position.set(-hw + ceilLeftW / 2, h, ROOM.stairZEnd + ceilLeftD / 2);
  group.add(ceilLeft);

  // Upper stairwell ceiling cap (above the top landing so no void is visible)
  const upperCeilY = 3.85;
  const stairWellD = ROOM.stairZEnd - -hd; // 3.65
  const stairCeil = new THREE.Mesh(new THREE.PlaneGeometry(ceilLeftW + 0.1, stairWellD + 0.1), drywallMat);
  stairCeil.rotation.x = Math.PI / 2;
  stairCeil.position.set(-hw + ceilLeftW / 2, upperCeilY, -hd + stairWellD / 2);
  group.add(stairCeil);

  // Upper stairwell enclosure walls (from Y = h to Y = upperCeilY)
  const upperH = upperCeilY - h;
  const swEastUpper = new THREE.Mesh(new THREE.BoxGeometry(0.1, upperH, stairWellD), drywallMat);
  swEastUpper.position.set(ROOM.stairXMax, h + upperH / 2, -hd + stairWellD / 2);
  group.add(swEastUpper);

  const swSouthUpper = new THREE.Mesh(new THREE.BoxGeometry(ceilLeftW, upperH, 0.1), drywallMat);
  swSouthUpper.position.set(-hw + ceilLeftW / 2, h + upperH / 2, ROOM.stairZEnd);
  group.add(swSouthUpper);

  // 3. Perimeter Wood-Paneled Walls
  // South Wall (Media & Console Wall, Z = +hd)
  const southWall = new THREE.Mesh(new THREE.PlaneGeometry(ROOM.width, h), woodMat);
  southWall.position.set(0, h / 2, hd);
  southWall.rotation.y = Math.PI;
  southWall.receiveShadow = true;
  group.add(southWall);

  // North Wall (Bookshelves & Stereo Wall, Z = -hd) — extends higher in stairwell
  const northMainW = hw - ROOM.stairXMax;
  const northMain = new THREE.Mesh(new THREE.PlaneGeometry(northMainW, h), woodMat);
  northMain.position.set(ROOM.stairXMax + northMainW / 2, h / 2, -hd);
  northMain.receiveShadow = true;
  group.add(northMain);

  const northStairWall = new THREE.Mesh(new THREE.PlaneGeometry(ceilLeftW, upperCeilY), woodMat);
  northStairWall.position.set(-hw + ceilLeftW / 2, upperCeilY / 2, -hd);
  northStairWall.receiveShadow = true;
  group.add(northStairWall);

  // East Wall (Arcade Wall, X = +hw)
  const eastWall = new THREE.Mesh(new THREE.PlaneGeometry(ROOM.depth, h), woodSideMat);
  eastWall.position.set(hw, h / 2, 0);
  eastWall.rotation.y = -Math.PI / 2;
  eastWall.receiveShadow = true;
  group.add(eastWall);

  // West Wall (Stairs & Cassette Wall, X = -hw)
  const westWall = new THREE.Mesh(new THREE.PlaneGeometry(ROOM.depth, upperCeilY), woodSideMat);
  westWall.position.set(-hw, upperCeilY / 2, 0);
  westWall.rotation.y = Math.PI / 2;
  westWall.receiveShadow = true;
  group.add(westWall);

  // 4. Baseboards & Crown Molding
  const baseboardSpecs = [
    [ROOM.width, 0.12, 0.04, 0, 0.06, hd - 0.02],
    [northMainW, 0.12, 0.04, ROOM.stairXMax + northMainW / 2, 0.06, -hd + 0.02],
    [0.04, 0.12, ROOM.depth, hw - 0.02, 0.06, 0],
    [0.04, 0.12, ceilLeftD, -hw + 0.02, 0.06, ROOM.stairZEnd + ceilLeftD / 2],
    // Crown molding
    [ROOM.width, 0.09, 0.05, 0, h - 0.045, hd - 0.025],
    [northMainW, 0.09, 0.05, ROOM.stairXMax + northMainW / 2, h - 0.045, -hd + 0.025],
    [0.05, 0.09, ROOM.depth, hw - 0.025, h - 0.045, 0],
  ];
  baseboardSpecs.forEach(([bw, bh, bd, x, y, z]) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), trimMat);
    m.position.set(x, y, z);
    group.add(m);
  });

  // 5. Structural Wood-Paneled Support Column (classic suburban basement touch)
  const column = new THREE.Mesh(new THREE.BoxGeometry(0.26, h, 0.26), trimMat);
  column.position.set(2.75, h / 2, -0.55);
  column.castShadow = true;
  column.receiveShadow = true;
  group.add(column);

  // 6. Carpeted Staircase & Top Landing (Entry Zone)
  const stairGroup = new THREE.Group();
  const stairW = ROOM.stairXMax - ROOM.stairXMin; // 1.33
  const stairCenterX = (ROOM.stairXMin + ROOM.stairXMax) / 2;

  // Solid base under top landing
  const landingD = ROOM.landingZMax - ROOM.landingZMin; // 1.23
  const landingBox = new THREE.Mesh(
    new THREE.BoxGeometry(stairW, ROOM.landingY, landingD),
    woodMat
  );
  landingBox.position.set(stairCenterX, ROOM.landingY / 2, (ROOM.landingZMin + ROOM.landingZMax) / 2);
  landingBox.castShadow = true;
  landingBox.receiveShadow = true;
  stairGroup.add(landingBox);

  // Carpet cap on top landing
  const landingTop = new THREE.Mesh(new THREE.BoxGeometry(stairW, 0.04, landingD), carpetMat);
  landingTop.position.set(stairCenterX, ROOM.landingY + 0.01, (ROOM.landingZMin + ROOM.landingZMax) / 2);
  landingTop.receiveShadow = true;
  stairGroup.add(landingTop);

  // 10 Carpeted Steps descending south
  const stepCount = 10;
  const runLength = ROOM.stairZEnd - ROOM.landingZMax; // 2.40m
  const stepD = runLength / stepCount;
  const stepH = ROOM.landingY / stepCount;

  for (let i = 0; i < stepCount; i++) {
    const topY = ROOM.landingY - (i + 1) * stepH;
    const zCenter = ROOM.landingZMax + (i + 0.5) * stepD;
    const solidH = topY + stepH * 0.98;
    if (solidH > 0.02) {
      const riser = new THREE.Mesh(
        new THREE.BoxGeometry(stairW, solidH, stepD + 0.01),
        carpetMat
      );
      riser.position.set(stairCenterX, solidH / 2, zCenter);
      riser.castShadow = true;
      riser.receiveShadow = true;
      stairGroup.add(riser);
    }
  }

  // Wooden Handrail & Balusters along the East edge of the stairs
  const railX = ROOM.stairXMax - 0.04;
  const postMat = new THREE.MeshStandardMaterial({ color: 0x4a2915, roughness: 0.45 });

  // Newel post at bottom of stairs
  const bottomPost = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.05, 0.09), postMat);
  bottomPost.position.set(railX, 0.525, ROOM.stairZEnd - 0.04);
  bottomPost.castShadow = true;
  stairGroup.add(bottomPost);

  // Newel post at top of stairs
  const topPost = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.05, 0.09), postMat);
  topPost.position.set(railX, ROOM.landingY + 0.525, ROOM.landingZMax);
  topPost.castShadow = true;
  stairGroup.add(topPost);

  // Sloped handrail bar
  const dx = 0;
  const dy = -ROOM.landingY;
  const dz = runLength;
  const railLen = Math.hypot(dy, dz);
  const railBar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, railLen + 0.1), postMat);
  railBar.position.set(railX, ROOM.landingY / 2 + 0.96, (ROOM.landingZMax + ROOM.stairZEnd) / 2);
  railBar.rotation.x = Math.atan2(-dy, dz);
  railBar.castShadow = true;
  stairGroup.add(railBar);

  // Balusters
  for (let i = 1; i < stepCount; i++) {
    const t = i / stepCount;
    const bz = ROOM.landingZMax + t * runLength;
    const by = ROOM.landingY * (1 - t);
    const bal = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.92, 8), postMat);
    bal.position.set(railX, by + 0.48, bz);
    stairGroup.add(bal);
  }

  group.add(stairGroup);

  // 7. Non-Functional Closed Entrance Door at the Top of the Stairs (Iconic Book Detail!)
  const doorGroup = new THREE.Group();
  doorGroup.position.set(stairCenterX, ROOM.landingY, -hd + 0.04);

  const doorFrameMat = new THREE.MeshStandardMaterial({ color: 0xe6dfd3, roughness: 0.65 });
  const doorLeafMat = new THREE.MeshStandardMaterial({ color: 0xd9cfc0, roughness: 0.58 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd9aa4c, roughness: 0.25, metalness: 0.85 });

  // Trim casing
  const frameL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.08, 0.06), doorFrameMat);
  frameL.position.set(-0.46, 1.04, 0);
  const frameR = frameL.clone();
  frameR.position.x = 0.46;
  const frameTop = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.08, 0.06), doorFrameMat);
  frameTop.position.set(0, 2.06, 0);
  doorGroup.add(frameL, frameR, frameTop);

  // Door leaf
  const doorMesh = new THREE.Mesh(new THREE.BoxGeometry(0.84, 2.0, 0.045), doorLeafMat);
  doorMesh.position.set(0, 1.0, 0);
  doorMesh.castShadow = true;
  doorMesh.receiveShadow = true;
  doorGroup.add(doorMesh);

  // Recessed 6-panel molding
  const panelMat = new THREE.MeshStandardMaterial({ color: 0xcabfae, roughness: 0.65 });
  [0.42, 1.02, 1.6].forEach((py) => {
    [-0.2, 0.2].forEach((px) => {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.42, 0.055), panelMat);
      p.position.set(px, py, 0);
      doorGroup.add(p);
    });
  });

  // Brass doorknob & deadbolt
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.036, 16, 16), brassMat);
  knob.position.set(0.32, 0.94, 0.06);
  const deadbolt = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.03, 14), brassMat);
  deadbolt.rotation.x = Math.PI / 2;
  deadbolt.position.set(0.32, 1.08, 0.04);
  doorGroup.add(knob, deadbolt);

  doorMesh.userData = {
    interactable: true,
    type: 'door',
    label: 'Try Basement Entrance Door',
  };
  interactables.push(doorMesh);
  group.add(doorGroup);

  // 8. Working Wall Light Switches (Top of Stairs + Bottom of Stairs)
  const switchToggles = [];
  function createLightSwitch(pos, rotY) {
    const swGroup = new THREE.Group();
    swGroup.position.copy(pos);
    swGroup.rotation.y = rotY;

    const plate = new THREE.Mesh(
      new THREE.BoxGeometry(0.085, 0.13, 0.015),
      new THREE.MeshStandardMaterial({ color: 0xeae2d2, roughness: 0.45 })
    );
    const toggle = new THREE.Mesh(
      new THREE.BoxGeometry(0.018, 0.034, 0.032),
      new THREE.MeshStandardMaterial({ color: 0xf4eee0, roughness: 0.4 })
    );
    toggle.position.z = 0.012;
    toggle.rotation.x = 0.4; // down = dim mood

    // Subtle glowing amber locator LED so it's easy to spot in the dark
    const led = new THREE.Mesh(
      new THREE.BoxGeometry(0.012, 0.008, 0.018),
      new THREE.MeshBasicMaterial({ color: 0xff9b38 })
    );
    led.position.set(0, -0.042, 0.006);

    plate.userData = {
      interactable: true,
      type: 'lightSwitch',
      label: 'Toggle Overhead Basement Lights',
    };
    toggle.userData = plate.userData;
    interactables.push(plate, toggle);
    switchToggles.push(toggle);

    swGroup.add(plate, toggle, led);
    group.add(swGroup);
  }

  // Top of stairs (West wall next to entrance door)
  createLightSwitch(new THREE.Vector3(-hw + 0.015, ROOM.landingY + 1.12, -3.28), Math.PI / 2);
  // Bottom of stairs (West wall)
  createLightSwitch(new THREE.Vector3(-hw + 0.015, 1.25, -0.22), Math.PI / 2);

  // 9. Recessed Ceiling Light Troffers (6 classic 2x4 basement fluorescent panels)
  const trofferMats = [];
  const trofferPositions = [
    [-1.4, -2.0],
    [2.1, -2.0],
    [-1.4, 0.6],
    [2.1, 0.6],
    [-1.4, 2.8],
    [2.1, 2.8],
  ];
  const frameMat = new THREE.MeshStandardMaterial({ color: 0xbcb6aa, roughness: 0.5, metalness: 0.35 });

  trofferPositions.forEach(([tx, tz]) => {
    const f = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.04, 0.58), frameMat);
    f.position.set(tx, h - 0.02, tz);
    group.add(f);

    const diffuserMat = new THREE.MeshStandardMaterial({
      color: 0xd8d2c6,
      emissive: 0xfff0d4,
      emissiveIntensity: 0.04,
      roughness: 0.4,
    });
    trofferMats.push(diffuserMat);

    const diff = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.5), diffuserMat);
    diff.rotation.x = Math.PI / 2;
    diff.position.set(tx, h - 0.041, tz);
    group.add(diff);
  });

  scene.add(group);
  return { group, trofferMats, switchToggles };
}

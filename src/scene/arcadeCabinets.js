import * as THREE from 'three';
import {
  createArcadeMarqueeTexture,
  createArcadeScreenAnimator,
} from '../textures/procedural.js';
import { createArcadeSideArtTexture } from '../textures/authentic80s.js';

/**
 * Authentic 1980–1982 Original Arcade Cabinet Profiles (in meters, Z = front/back, Y = height):
 * Each profile traces the real blueprint side-wall silhouette (counter-clockwise in Z-Y plane),
 * extruded as left & right 2.2cm plywood side cheeks with continuous colored T-molding along the
 * entire front perimeter, recessed angled CRT monitor bays, sculpted overhanging marquee hoods,
 * angled control decks, kickplates, and authentic coin doors.
 */

// Profile coordinates: [z (back=-0.40 -> front=+0.45), y (floor=0 -> top=~1.77)]
const CABINET_PROFILES = {
  // 1. Bally Midway TRON (1982) — Tall MCR cabinet, tiered control recess, deep CRT tunnel, overhanging UV marquee
  tron: {
    width: 0.64,
    tMoldingColor: 0x22e4ff,
    tMoldingEmissive: 0x16b8e8,
    bodyColor: 0x091122,
    profile: [
      [-0.42, 0.0],   // bottom back
      [0.24, 0.0],    // bottom front kickplate
      [0.32, 0.72],   // angled lower front up to control ledge
      [0.44, 0.86],   // protruding tiered control panel front
      [0.44, 0.96],   // control panel lip
      [0.22, 1.03],   // sharp inward step into deep CRT tunnel
      [0.14, 1.48],   // recessed monitor hood top
      [0.34, 1.56],   // overhanging marquee bottom lip (UV blacklight shelf)
      [0.36, 1.76],   // marquee top front
      [0.16, 1.79],   // slanted upper crown
      [-0.42, 1.75],  // top back
    ],
    frontEdgeCount: 9, // indices 1..9 get continuous T-molding
    crt: { y: 1.25, z: 0.21, tilt: -0.34, w: 0.52, h: 0.43 },
    marquee: { y: 1.66, z: 0.355, tilt: -0.1, w: 0.58, h: 0.2 },
    cp: { y: 0.95, z: 0.33, tilt: 0.16, d: 0.28 },
    coinY: 0.44,
    coinZ: 0.295,
  },

  // 2. Williams Electronics Upright (1981–1982: Joust, Robotron: 2084, Defender)
  //    Classic steep lower front, bold horizontal protruding control box, reclined CRT, notched marquee canopy
  williams: {
    width: 0.64,
    tMoldingColor: 0xe6392e,
    tMoldingEmissive: 0x000000,
    bodyColor: 0x1a1416,
    profile: [
      [-0.38, 0.0],
      [0.26, 0.0],
      [0.26, 0.14],   // toe kick
      [0.31, 0.78],   // sloped lower front
      [0.45, 0.84],   // bold protruding Williams control box bottom
      [0.45, 0.94],   // control box front lip
      [0.25, 1.0],    // step back to CRT glass
      [0.12, 1.48],   // deep reclined CRT bay
      [0.35, 1.54],   // overhanging Williams marquee canopy bottom
      [0.38, 1.74],   // forward-leaning marquee face
      [-0.38, 1.74],  // flat roof back
    ],
    frontEdgeCount: 9,
    crt: { y: 1.24, z: 0.20, tilt: -0.36, w: 0.52, h: 0.42 },
    marquee: { y: 1.64, z: 0.368, tilt: -0.14, w: 0.58, h: 0.19 },
    cp: { y: 0.93, z: 0.34, tilt: 0.12, d: 0.26 },
    coinY: 0.46,
    coinZ: 0.292,
  },

  // 3. Bally Midway PAC-MAN (1980) — Iconic sweeping S-curve silhouette in bright Midway Yellow + Red T-Molding
  pacman: {
    width: 0.62,
    tMoldingColor: 0xd92626,
    tMoldingEmissive: 0x000000,
    bodyColor: 0xf0c419,
    profile: [
      [-0.39, 0.0],
      [0.28, 0.0],
      [0.32, 0.74],   // raked lower front
      [0.44, 0.86],   // gentle protruding control shelf
      [0.43, 0.94],   // rounded control nose
      [0.24, 1.01],   // sweeping concave cheek start
      [0.16, 1.24],   // concave cheek middle
      [0.18, 1.46],   // concave cheek top
      [0.36, 1.55],   // iconic forward-jutting peaked marquee hood
      [0.32, 1.72],   // slanted marquee top
      [-0.39, 1.70],  // back top
    ],
    frontEdgeCount: 9,
    crt: { y: 1.23, z: 0.205, tilt: -0.26, w: 0.5, h: 0.42 },
    marquee: { y: 1.635, z: 0.345, tilt: 0.22, w: 0.56, h: 0.18 },
    cp: { y: 0.93, z: 0.33, tilt: 0.15, d: 0.26 },
    coinY: 0.44,
    coinZ: 0.305,
  },

  // 4. Atari TEMPEST (1981) — Futuristic angular forward-raked Atari wedge & tall slanted crown
  tempest: {
    width: 0.64,
    tMoldingColor: 0xfacc15,
    tMoldingEmissive: 0x000000,
    bodyColor: 0x121420,
    profile: [
      [-0.41, 0.0],
      [0.22, 0.0],    // recessed base
      [0.36, 0.72],   // aggressive forward-raked Atari lower wedge
      [0.46, 0.86],   // wide angled spinner deck front
      [0.43, 0.95],   // slanted deck top
      [0.20, 1.05],   // sharp inward Atari cut
      [0.10, 1.44],   // deeply recessed vector CRT hood
      [0.32, 1.52],   // sharp overhanging canopy
      [0.26, 1.75],   // tall backward-slanted Atari marquee crown
      [-0.22, 1.76],  // roof crown
      [-0.41, 1.64],  // beveled Atari back top
    ],
    frontEdgeCount: 9,
    crt: { y: 1.25, z: 0.175, tilt: -0.34, w: 0.52, h: 0.43 },
    marquee: { y: 1.635, z: 0.295, tilt: 0.25, w: 0.58, h: 0.22 },
    cp: { y: 0.94, z: 0.32, tilt: 0.24, d: 0.28 },
    coinY: 0.42,
    coinZ: 0.305,
  },
};

/**
 * Helper: Creates an extruded plywood side-panel mesh from 2D [z, y] points
 * with properly normalized 0..1 UVs so our side-art textures map cleanly!
 */
function createSidePanelGeometry(points, thickness) {
  const shape = new THREE.Shape();
  shape.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) {
    shape.lineTo(points[i][0], points[i][1]);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: false,
    curveSegments: 1,
  });

  // Normalize UVs to [0..1] across bounding box so side-art fills the cabinet silhouette cleanly
  geo.computeBoundingBox();
  const bb = geo.boundingBox;
  const szX = Math.max(0.001, bb.max.x - bb.min.x);
  const szY = Math.max(0.001, bb.max.y - bb.min.y);
  const uv = geo.attributes.uv;
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, (pos.getX(i) - bb.min.x) / szX, (pos.getY(i) - bb.min.y) / szY);
  }
  uv.needsUpdate = true;

  // ExtrudeGeometry builds in XY plane (X = z, Y = y, Z = thickness).
  // Rotate -90 deg around Y so local X becomes thickness and local Z becomes cabinet depth!
  geo.rotateY(-Math.PI / 2);
  return geo;
}

/**
 * Builds the continuous colored T-molding bead along the front perimeter of a side panel
 */
function createTMoldingMesh(points, frontCount, xOffset, color, emissive) {
  const pts = [];
  for (let i = 1; i <= frontCount; i++) {
    const [z, y] = points[i];
    pts.push(new THREE.Vector3(xOffset, y, z + 0.006));
  }
  const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.06);
  const tubeGeo = new THREE.TubeGeometry(curve, 48, 0.009, 6, false);
  const mat = new THREE.MeshStandardMaterial({
    color,
    emissive,
    emissiveIntensity: emissive ? 0.85 : 0,
    roughness: 0.28,
    metalness: 0.12,
  });
  return new THREE.Mesh(tubeGeo, mat);
}

/**
 * Builds all 6 sculpted, blueprint-accurate 1980s Arcade Cabinets along the East Wall.
 */
export function buildAuthenticArcadeWall(parentGroup, interactables, sharedMats) {
  const { blackPlasticMat, chromeMat } = sharedMats;
  const arcadeAnimators = [];

  const arcadeLineup = [
    { id: 'tron', title: 'TRON', family: 'tron', z: -2.75, c1: '#0284c7', c2: '#38f0ff', light: 0x38e8ff, tm: 0x22e4ff },
    { id: 'joust', title: 'JOUST', family: 'williams', z: -1.65, c1: '#c7481c', c2: '#ffd045', light: 0xff9b38, tm: 0xd9381e },
    { id: 'robotron', title: 'ROBOTRON', family: 'williams', z: -0.55, c1: '#7e22ce', c2: '#f43f5e', light: 0xd946ef, tm: 0xf43f5e },
    { id: 'defender', title: 'DEFENDER', family: 'williams', z: 0.55, c1: '#1d4ed8', c2: '#38bdf8', light: 0x38bdf8, tm: 0xf97316 },
    { id: 'pacman', title: 'PAC-MAN', family: 'pacman', z: 1.65, c1: '#eab308', c2: '#ef4444', light: 0xfacc15, tm: 0xd92626 },
    { id: 'tempest', title: 'TEMPEST', family: 'tempest', z: 2.75, c1: '#2563eb', c2: '#22d3ee', light: 0x60a5fa, tm: 0xfacc15 },
  ];

  arcadeLineup.forEach((spec, idx) => {
    const bp = CABINET_PROFILES[spec.family];
    const cab = new THREE.Group();
    cab.position.set(4.52, 0, spec.z);
    cab.rotation.y = -Math.PI / 2;

    const sideThick = 0.024;
    const innerW = bp.width - sideThick * 2;
    const sideArtTex = createArcadeSideArtTexture(spec.id);
    const sideArtMat = new THREE.MeshStandardMaterial({
      map: sideArtTex,
      roughness: 0.42,
      metalness: 0.08,
    });
    const bodyMat = new THREE.MeshStandardMaterial({
      color: bp.bodyColor,
      roughness: 0.48,
      metalness: 0.12,
    });

    // 1. Left & Right Sculpted Extruded Plywood Side Cheeks
    const sideGeo = createSidePanelGeometry(bp.profile, sideThick);
    const leftSide = new THREE.Mesh(sideGeo, [sideArtMat, bodyMat]);
    leftSide.position.x = -bp.width / 2 + sideThick;
    leftSide.castShadow = true;
    leftSide.receiveShadow = true;

    const rightSide = new THREE.Mesh(sideGeo, [sideArtMat, bodyMat]);
    rightSide.position.x = bp.width / 2;
    rightSide.castShadow = true;
    rightSide.receiveShadow = true;
    cab.add(leftSide, rightSide);

    // 2. Continuous Colored T-Molding along both sculpted front silhouettes!
    const tmEmissive = spec.id === 'tron' ? 0x16b8e8 : 0x000000;
    cab.add(
      createTMoldingMesh(bp.profile, bp.frontEdgeCount, -bp.width / 2 + sideThick / 2, spec.tm, tmEmissive),
      createTMoldingMesh(bp.profile, bp.frontEdgeCount, bp.width / 2 - sideThick / 2, spec.tm, tmEmissive)
    );

    // 3. Inner Cabinet Structural Carcass (Back wall, angled lower front, top roof, CRT shroud)
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(innerW, 1.72, 0.04), bodyMat);
    backWall.position.set(0, 0.86, bp.profile[0][0] + 0.02);
    backWall.castShadow = true;
    cab.add(backWall);

    // Angled Lower Front Panel (Coin-door face)
    const pLow0 = bp.profile[1];
    const pLow1 = bp.profile[2];
    const lowH = Math.hypot(pLow1[0] - pLow0[0], pLow1[1] - pLow0[1]);
    const lowPanel = new THREE.Mesh(new THREE.BoxGeometry(innerW, Math.max(0.76, lowH), 0.04), bodyMat);
    lowPanel.position.set(0, 0.42, bp.coinZ - 0.02);
    lowPanel.rotation.x = -0.11;
    lowPanel.receiveShadow = true;
    cab.add(lowPanel);

    // Top Roof & Marquee Soffit
    const roof = new THREE.Mesh(new THREE.BoxGeometry(innerW, 0.03, 0.72), bodyMat);
    roof.position.set(0, 1.74, -0.04);
    cab.add(roof);

    const speakerSoffit = new THREE.Mesh(new THREE.BoxGeometry(innerW, 0.03, 0.24), blackPlasticMat);
    speakerSoffit.position.set(0, 1.53, 0.24);
    cab.add(speakerSoffit);

    // Deep Monitor Bezel Backing (dark acrylic shroud behind recessed CRT)
    const shroud = new THREE.Mesh(new THREE.BoxGeometry(innerW, 0.56, 0.06), blackPlasticMat);
    shroud.position.set(0, bp.crt.y, bp.crt.z - 0.035);
    shroud.rotation.x = bp.crt.tilt;
    cab.add(shroud);

    // 4. Sculpted Angled Control Panel Deck + Authentic Original Hardware!
    const cpBox = new THREE.Mesh(new THREE.BoxGeometry(innerW, 0.09, bp.cp.d), blackPlasticMat);
    cpBox.position.set(0, bp.cp.y - 0.03, bp.cp.z);
    cpBox.rotation.x = bp.cp.tilt;
    cpBox.castShadow = true;
    cab.add(cpBox);

    if (spec.id === 'tron') {
      // TRON: Dual UV Blacklight bars + Translucent Glowing Cyan Flight-Stick + Aluminum Spinner
      const uvBarMat = new THREE.MeshBasicMaterial({ color: 0x38e8ff });
      const uvTop = new THREE.Mesh(new THREE.BoxGeometry(innerW - 0.04, 0.016, 0.02), uvBarMat);
      uvTop.position.set(0, 1.515, 0.31);
      const uvLow = new THREE.Mesh(new THREE.BoxGeometry(innerW - 0.04, 0.014, 0.02), uvBarMat);
      uvLow.position.set(0, 0.87, 0.42);
      cab.add(uvTop, uvLow);

      // Glowing blue flight stick with pistol grip + red trigger
      const stickGlowMat = new THREE.MeshStandardMaterial({
        color: 0x5ce8ff,
        emissive: 0x22d3ee,
        emissiveIntensity: 1.45,
        roughness: 0.18,
      });
      const flightStick = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.022, 0.15, 14), stickGlowMat);
      flightStick.position.set(0.14, bp.cp.y + 0.09, bp.cp.z + 0.02);
      const trigger = new THREE.Mesh(
        new THREE.BoxGeometry(0.012, 0.028, 0.022),
        new THREE.MeshStandardMaterial({ color: 0xff3b30, roughness: 0.3 })
      );
      trigger.position.set(0.14, bp.cp.y + 0.12, bp.cp.z - 0.004);
      const spinner = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.038, 0.036, 22), chromeMat);
      spinner.position.set(-0.15, bp.cp.y + 0.035, bp.cp.z + 0.02);
      cab.add(flightStick, trigger, spinner);
    } else if (spec.id === 'robotron') {
      // ROBOTRON: 2084 — Iconic Twin-Stick Red-Ball Joysticks!
      [-0.15, 0.15].forEach((sx) => {
        const st = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.085, 8), chromeMat);
        st.position.set(sx, bp.cp.y + 0.055, bp.cp.z + 0.01);
        const bl = new THREE.Mesh(
          new THREE.SphereGeometry(0.022, 12, 12),
          new THREE.MeshStandardMaterial({ color: 0xe63946, roughness: 0.25 })
        );
        bl.position.set(sx, bp.cp.y + 0.1, bp.cp.z + 0.01);
        cab.add(st, bl);
      });
    } else if (spec.id === 'tempest') {
      // TEMPEST — Heavy Atari Chrome Optical Rotary Spinner + Fire / Superzapper + Volcano Buttons
      const spinner = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.044, 0.04, 24), chromeMat);
      spinner.position.set(0.14, bp.cp.y + 0.03, bp.cp.z + 0.02);
      cab.add(spinner);
      [-0.18, -0.09].forEach((bx, bi) => {
        const btn = new THREE.Mesh(
          new THREE.CylinderGeometry(0.02, 0.02, 0.018, 12),
          new THREE.MeshStandardMaterial({ color: bi === 0 ? 0xef4444 : 0x22c55e, roughness: 0.3 })
        );
        btn.position.set(bx, bp.cp.y + 0.025, bp.cp.z + 0.02);
        cab.add(btn);
      });
    } else if (spec.id === 'pacman') {
      // PAC-MAN — Iconic Single Centered 4-Way Red-Ball Joystick + 1P/2P Start
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.085, 8), chromeMat);
      st.position.set(0, bp.cp.y + 0.055, bp.cp.z + 0.02);
      const bl = new THREE.Mesh(
        new THREE.SphereGeometry(0.022, 12, 12),
        new THREE.MeshStandardMaterial({ color: 0xe63946, roughness: 0.22 })
      );
      bl.position.set(0, bp.cp.y + 0.1, bp.cp.z + 0.02);
      cab.add(st, bl);
    } else if (spec.id === 'defender') {
      // DEFENDER — Up/Down Stick + 5-Button Williams Horizontal Cluster
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.08, 8), chromeMat);
      st.position.set(-0.2, bp.cp.y + 0.05, bp.cp.z + 0.01);
      const bl = new THREE.Mesh(
        new THREE.SphereGeometry(0.02, 12, 12),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.25 })
      );
      bl.position.set(-0.2, bp.cp.y + 0.095, bp.cp.z + 0.01);
      cab.add(st, bl);
      [-0.08, -0.01, 0.06, 0.13, 0.2].forEach((bx, bi) => {
        const btn = new THREE.Mesh(
          new THREE.CylinderGeometry(0.016, 0.016, 0.015, 10),
          new THREE.MeshStandardMaterial({ color: bi === 3 ? 0xef4444 : 0xf8fafc, roughness: 0.3 })
        );
        btn.position.set(bx, bp.cp.y + 0.025, bp.cp.z + 0.02);
        cab.add(btn);
      });
    } else {
      // JOUST — 2-Player Williams Stick + Flap Buttons
      [-0.17, 0.08].forEach((jx) => {
        const st = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.08, 8), chromeMat);
        st.position.set(jx, bp.cp.y + 0.05, bp.cp.z + 0.01);
        const bl = new THREE.Mesh(
          new THREE.SphereGeometry(0.02, 12, 12),
          new THREE.MeshStandardMaterial({ color: 0x18181c, roughness: 0.3 })
        );
        bl.position.set(jx, bp.cp.y + 0.095, bp.cp.z + 0.01);
        const flap = new THREE.Mesh(
          new THREE.CylinderGeometry(0.018, 0.018, 0.015, 10),
          new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3 })
        );
        flap.position.set(jx + 0.09, bp.cp.y + 0.025, bp.cp.z + 0.02);
        cab.add(st, bl, flap);
      });
    }

    // 5. Recessed Angled CRT Screen (Live Animated Attract Mode + Clickable to Play!)
    const screenAnim = createArcadeScreenAnimator(spec.id, spec.c2, spec.c1);
    arcadeAnimators.push(screenAnim);
    const screenMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(bp.crt.w, bp.crt.h),
      new THREE.MeshStandardMaterial({
        map: screenAnim.texture,
        emissiveMap: screenAnim.texture,
        emissive: 0xffffff,
        emissiveIntensity: 1.08,
        roughness: 0.14,
      })
    );
    screenMesh.position.set(0, bp.crt.y, bp.crt.z);
    screenMesh.rotation.x = bp.crt.tilt;
    screenMesh.userData = {
      interactable: true,
      type: 'arcade',
      gameId: spec.id,
      title: spec.title,
      label: `Play ${spec.title} (Original ${spec.family.toUpperCase()} Cabinet)`,
    };
    interactables.push(screenMesh);
    cab.add(screenMesh);

    // 6. Sculpted Illuminated Backlit Marquee Header
    const marqueeTex = createArcadeMarqueeTexture(spec.title, spec.c1, spec.c2);
    const marquee = new THREE.Mesh(
      new THREE.PlaneGeometry(bp.marquee.w, bp.marquee.h),
      new THREE.MeshStandardMaterial({
        map: marqueeTex,
        emissiveMap: marqueeTex,
        emissive: 0xffffff,
        emissiveIntensity: 0.9,
        roughness: 0.18,
      })
    );
    marquee.position.set(0, bp.marquee.y, bp.marquee.z);
    marquee.rotation.x = bp.marquee.tilt;
    cab.add(marquee);

    // 7. Authentic Recessed Steel Coin Door with Dual Glowing 25¢ Reject Buttons
    const coinDoor = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.36, 0.03), blackPlasticMat);
    coinDoor.position.set(0, bp.coinY, bp.coinZ);
    coinDoor.rotation.x = -0.11;
    cab.add(coinDoor);
    [-0.06, 0.06].forEach((sx) => {
      const slot = new THREE.Mesh(
        new THREE.PlaneGeometry(0.038, 0.048),
        new THREE.MeshBasicMaterial({ color: 0xff5222 })
      );
      slot.position.set(sx, bp.coinY + 0.055, bp.coinZ + 0.017);
      slot.rotation.x = -0.11;
      cab.add(slot);
    });

    // Subtle colored bounce light on TRON, Robotron & Pac-Man
    if (idx % 2 === 0) {
      const aLight = new THREE.PointLight(spec.light, 1.8, 4.8, 1.8);
      aLight.position.set(0, 1.48, 0.62);
      cab.add(aLight);
    }

    parentGroup.add(cab);
  });

  return arcadeAnimators;
}

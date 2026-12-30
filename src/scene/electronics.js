import * as THREE from 'three';
import { createTVScreenAnimator } from '../textures/procedural.js';
import { buildAuthenticArcadeWall } from './arcadeCabinets.js';
import {
  createFurnitureWoodMaps,
  createHiFiReceiverFaceplate,
  createDeckFaceplate,
  createCartridgeLabelTexture,
  createRCAControlPanelTexture,
  createSpeakerMeshTexture,
  createIntellivisionTopTexture,
  createAtari2600TopTexture,
  createCassetteDeckFaceplate,
  createTurntableDeckTexture,
} from '../textures/authentic80s.js';
import { loadRealTexture, loadWeatheredVinylTexture } from '../textures/realAssets.js';

/**
 * Builds the 3 richly detailed, identifiable 1980s technology zones of Aech's Basement:
 * 1. Media & Console Wall: RCA ColorTrak Console CRT TV, Sony Betamax SL-5400,
 *    Pioneer LaserDisc LD-1100 + 12" LaserDisc sleeves, Mattel Intellivision (2609),
 *    Atari 2600 Heavy Sixer + CX40 joysticks + cartridge box.
 * 2. Arcade Wall: 6 sculpted 1980s upright coin-op arcade cabinets.
 * 3. Hi-Fi Stereo Rig: Pioneer SX-780 silver-face receiver, dual cassette deck,
 *    Technics-style turntable with spinning LP & propped dust cover, walnut speakers.
 */
export function buildElectronics(scene, interactables) {
  const group = new THREE.Group();
  group.name = 'Electronics';

  const walnutMaps = createFurnitureWoodMaps([74, 42, 22], 711);
  const darkWoodMat = new THREE.MeshStandardMaterial({
    map: walnutMaps.map,
    bumpMap: walnutMaps.bumpMap,
    bumpScale: 0.015,
    roughness: 0.46,
    metalness: 0.06,
  });

  const blackPlasticMat = new THREE.MeshStandardMaterial({
    color: 0x18181c,
    roughness: 0.42,
    metalness: 0.16,
  });
  const brushedSilverMat = new THREE.MeshStandardMaterial({
    color: 0xc2c7cc,
    roughness: 0.28,
    metalness: 0.82,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe6eaee,
    roughness: 0.15,
    metalness: 0.94,
  });
  const goldTrimMat = new THREE.MeshStandardMaterial({
    color: 0xc89e48,
    roughness: 0.32,
    metalness: 0.72,
  });

  // =========================================================================
  // 1. MEDIA & CONSOLE WALL (South Wall, Z = +3.62, facing -Z toward couches)
  // =========================================================================
  const mediaGroup = new THREE.Group();
  mediaGroup.position.set(-0.4, 0, 3.62);
  mediaGroup.rotation.y = Math.PI;

  // Vintage RCA ColorTrak Console CRT Television (oiled walnut floor cabinet)
  const tvCabinet = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.9, 0.64), darkWoodMat);
  tvCabinet.position.set(0, 0.47, 0);
  tvCabinet.castShadow = true;
  tvCabinet.receiveShadow = true;
  mediaGroup.add(tvCabinet);

  // Wooden plinth legs on RCA console
  const tvPlinth = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.05, 0.58), darkWoodMat);
  tvPlinth.position.set(0, 0.025, 0);
  mediaGroup.add(tvPlinth);

  // Dark molded CRT bezel + brushed silver surround trim
  const tvTrim = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.7, 0.03), brushedSilverMat);
  tvTrim.position.set(-0.11, 0.5, 0.312);
  const tvBezel = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.66, 0.05), blackPlasticMat);
  tvBezel.position.set(-0.11, 0.5, 0.318);
  mediaGroup.add(tvTrim, tvBezel);

  // Live RCA CRT Screen
  const tvAnimator = createTVScreenAnimator();
  const tvScreenMat = new THREE.MeshStandardMaterial({
    map: tvAnimator.texture,
    emissiveMap: tvAnimator.texture,
    emissive: 0xffffff,
    emissiveIntensity: 1.0,
    roughness: 0.12,
    metalness: 0.12,
  });
  const tvScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.58), tvScreenMat);
  tvScreen.position.set(-0.11, 0.5, 0.346);
  tvScreen.userData = {
    interactable: true,
    type: 'tv',
    label: 'Switch RCA ColorTrak TV Input (Intellivision / LaserDisc / Almanac / Betamax)',
  };
  interactables.push(tvScreen);
  mediaGroup.add(tvScreen);

  // Dynamic CRT bounce light
  const tvLight = new THREE.PointLight(0x7cb8ff, 2.3, 6.2, 1.5);
  tvLight.position.set(-0.11, 0.55, 0.64);
  mediaGroup.add(tvLight);

  // RCA ColorTrak Control Panel (printed RCA logo, VHF/UHF channel rings & rotary dials + woven speaker mesh)
  const rcaPanelTex = createRCAControlPanelTexture();
  const ctrlPlate = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.34, 0.025),
    [
      brushedSilverMat,
      brushedSilverMat,
      brushedSilverMat,
      brushedSilverMat,
      new THREE.MeshStandardMaterial({ map: rcaPanelTex, roughness: 0.34, metalness: 0.35 }),
      brushedSilverMat,
    ]
  );
  ctrlPlate.position.set(0.45, 0.67, 0.318);
  mediaGroup.add(ctrlPlate);
  for (let i = 0; i < 2; i++) {
    const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.032, 18), blackPlasticMat);
    dial.rotation.x = Math.PI / 2;
    dial.position.set(0.45, 0.71 - i * 0.095, 0.338);
    const dialCap = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.036, 16), chromeMat);
    dialCap.rotation.x = Math.PI / 2;
    dialCap.position.set(0.45, 0.71 - i * 0.095, 0.34);
    mediaGroup.add(dial, dialCap);
  }
  const speakerMeshTex = createSpeakerMeshTexture();
  const speakerGrille = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.34, 0.02),
    new THREE.MeshStandardMaterial({ map: speakerMeshTex, roughness: 0.94 })
  );
  speakerGrille.position.set(0.45, 0.3, 0.32);
  mediaGroup.add(speakerGrille);

  // Telescoping Chrome Rabbit-Ear Antenna + UHF Loop on top of TV
  const antBase = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.085, 0.045, 14), blackPlasticMat);
  antBase.position.set(0, 0.94, 0);
  mediaGroup.add(antBase);
  [-1, 1].forEach((dir) => {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.007, 0.58, 8), chromeMat);
    rod.position.set(dir * 0.17, 1.18, 0);
    rod.rotation.z = -dir * 0.52;
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 8), blackPlasticMat);
    tip.position.set(dir * 0.31, 1.43, 0);
    mediaGroup.add(rod, tip);
  });
  const uhfLoop = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.005, 8, 20), chromeMat);
  uhfLoop.position.set(0, 1.07, -0.04);
  mediaGroup.add(uhfLoop);

  // Low Walnut Media Credenza (Sony Betamax SL-5400 + Pioneer LaserDisc LD-1100)
  const credenza = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.44, 0.54), darkWoodMat);
  credenza.position.set(1.28, 0.22, 0.04);
  credenza.castShadow = true;
  credenza.receiveShadow = true;
  mediaGroup.add(credenza);

  // Sony Betamax SL-5400 VCR with authentic faceplate
  const betaFaceTex = createDeckFaceplate('betamax');
  const betaMats = [
    darkWoodMat,
    darkWoodMat,
    blackPlasticMat,
    blackPlasticMat,
    new THREE.MeshStandardMaterial({
      map: betaFaceTex,
      emissiveMap: betaFaceTex,
      emissive: 0xaaffcc,
      emissiveIntensity: 0.22,
      roughness: 0.35,
    }),
    blackPlasticMat,
  ];
  const betamax = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.14, 0.38), betaMats);
  betamax.position.set(0.99, 0.51, 0.04);
  betamax.castShadow = true;
  mediaGroup.add(betamax);

  // Pioneer LaserDisc LD-1100 Player with authentic faceplate
  const ldFaceTex = createDeckFaceplate('laserdisc');
  const ldMats = [
    brushedSilverMat,
    brushedSilverMat,
    brushedSilverMat,
    brushedSilverMat,
    new THREE.MeshStandardMaterial({
      map: ldFaceTex,
      emissiveMap: ldFaceTex,
      emissive: 0xffaa88,
      emissiveIntensity: 0.22,
      roughness: 0.32,
      metalness: 0.35,
    }),
    brushedSilverMat,
  ];
  const laserDisc = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.13, 0.42), ldMats);
  laserDisc.position.set(1.56, 0.505, 0.04);
  laserDisc.castShadow = true;
  laserDisc.userData = {
    interactable: true,
    type: 'laserdisc',
    label: 'Inspect Sony Betamax SL-5400 & Pioneer LaserDisc LD-1100',
  };
  interactables.push(laserDisc);
  mediaGroup.add(laserDisc);

  // 12-inch LaserDisc Sleeves (Real Ladyhawke cover) leaning against credenza!
  const ldSleeve1 = new THREE.Mesh(
    new THREE.BoxGeometry(0.31, 0.31, 0.008),
    new THREE.MeshStandardMaterial({ map: loadRealTexture('/assets/posters/ladyhawke.jpg'), roughness: 0.45 })
  );
  ldSleeve1.position.set(1.94, 0.16, 0.18);
  ldSleeve1.rotation.set(-0.14, -0.35, 0.12);
  ldSleeve1.castShadow = true;
  mediaGroup.add(ldSleeve1);

  // MATTEL INTELLIVISION (Model 2609) — Gold & Walnut with printed logo & 2 Numeric Keypad Controllers!
  const intellivision = new THREE.Group();
  intellivision.position.set(-0.36, 0.042, 0.74);
  const intBody = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.078, 0.24), darkWoodMat);
  intBody.castShadow = true;
  const intTopTex = createIntellivisionTopTexture();
  const intTopGold = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.012, 0.2),
    [
      goldTrimMat,
      goldTrimMat,
      new THREE.MeshStandardMaterial({ map: intTopTex, roughness: 0.34, metalness: 0.55 }),
      goldTrimMat,
      goldTrimMat,
      goldTrimMat,
    ]
  );
  intTopGold.position.y = 0.042;
  const intLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.014, 0.01, 0.014),
    new THREE.MeshBasicMaterial({ color: 0xff3020 })
  );
  intLed.position.set(-0.13, 0.048, 0.068);
  intellivision.add(intBody, intTopGold, intLed);

  // Two signature Intellivision gold-disc + 12-key controllers
  [-0.25, 0.25].forEach((cx, i) => {
    const ctrl = new THREE.Group();
    ctrl.position.set(cx, -0.02, 0.15 + i * 0.04);
    ctrl.rotation.y = i === 0 ? 0.32 : -0.38;
    const cBody = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.026, 0.145), darkWoodMat);
    const keypad = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.008, 0.072), goldTrimMat);
    keypad.position.set(0, 0.015, -0.025);
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.01, 16), goldTrimMat);
    disc.position.set(0, 0.016, 0.042);
    ctrl.add(cBody, keypad, disc);
    intellivision.add(ctrl);
  });
  intBody.userData = {
    interactable: true,
    type: 'intellivision',
    label: 'Inspect Mattel Intellivision (2609) & Atari 2600 Heavy Sixer',
  };
  interactables.push(intBody);
  mediaGroup.add(intellivision);

  // ATARI 2600 "HEAVY SIXER" — Ribbed black top with switch legends, walnut front, 6 chrome switches + CX40 Joysticks!
  const atari = new THREE.Group();
  atari.position.set(0.38, 0.038, 0.76);
  const atariTopTex = createAtari2600TopTexture();
  const atariBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.37, 0.072, 0.24),
    [
      blackPlasticMat,
      blackPlasticMat,
      new THREE.MeshStandardMaterial({ map: atariTopTex, roughness: 0.45, metalness: 0.12 }),
      blackPlasticMat,
      blackPlasticMat,
      blackPlasticMat,
    ]
  );
  atariBase.castShadow = true;
  const atariWoodFront = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.058, 0.045), darkWoodMat);
  atariWoodFront.position.set(0, -0.002, 0.105);
  atari.add(atariBase, atariWoodFront);

  // 6 Iconic Chrome Toggle Switches across the top console strip
  for (let s = 0; s < 6; s++) {
    const sx = -0.14 + (s < 3 ? s * 0.036 : 0.175 + (s - 3) * 0.036);
    const sw = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.026, 8), chromeMat);
    sw.position.set(sx, 0.046, 0.03);
    sw.rotation.x = 0.22;
    atari.add(sw);
  }

  // Plugged-in ADVENTURE Cartridge sticking out of the Atari 2600 slot!
  const advCartTex = createCartridgeLabelTexture('ADVENTURE', '#f5b041', 'ATARI 2600');
  const pluggedCart = new THREE.Mesh(
    new THREE.BoxGeometry(0.088, 0.068, 0.024),
    [
      blackPlasticMat,
      blackPlasticMat,
      blackPlasticMat,
      blackPlasticMat,
      new THREE.MeshStandardMaterial({ map: advCartTex, roughness: 0.45 }),
      blackPlasticMat,
    ]
  );
  pluggedCart.position.set(0, 0.066, 0.01);
  atari.add(pluggedCart);

  // Classic Atari CX40 Joystick with orange hex rim & red fire button
  const joyBase = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.032, 0.098), blackPlasticMat);
  joyBase.position.set(0.27, -0.02, 0.11);
  joyBase.rotation.y = -0.25;
  const joyStick = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.012, 0.095, 10), blackPlasticMat);
  joyStick.position.set(0, 0.058, 0);
  const joyRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.034, 0.004, 6, 6),
    new THREE.MeshStandardMaterial({ color: 0xe87024, roughness: 0.4 })
  );
  joyRing.rotation.x = Math.PI / 2;
  joyRing.position.y = 0.017;
  const joyBtn = new THREE.Mesh(
    new THREE.CylinderGeometry(0.011, 0.011, 0.016, 10),
    new THREE.MeshStandardMaterial({ color: 0xe6392e, roughness: 0.35 })
  );
  joyBtn.position.set(-0.026, 0.02, -0.028);
  joyBase.add(joyStick, joyRing, joyBtn);
  atari.add(joyBase);
  mediaGroup.add(atari);

  group.add(mediaGroup);

  // =========================================================================
  // 2. THE ARCADE WALL (East Wall, X = +4.52, facing -X)
  //    Blueprint-accurate extruded 1980-1982 silhouettes:
  //    TRON (Bally Midway), JOUST / ROBOTRON / DEFENDER (Williams),
  //    PAC-MAN (Midway Yellow S-curve), TEMPEST (Atari slanted wedge)
  // =========================================================================
  const arcadeAnimators = buildAuthenticArcadeWall(group, interactables, {
    blackPlasticMat,
    chromeMat,
  });

  // =========================================================================
  // 3. IDENTIFIABLE 1980s HI-FI STEREO RIG (Pioneer SX-780 + Technics + Walnut Speakers)
  // =========================================================================
  const stereoGroup = new THREE.Group();
  stereoGroup.position.set(2.35, 0, -3.85);

  // Walnut Audio Cabinet with lower vinyl storage bay
  const stand = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.78, 0.48), darkWoodMat);
  stand.position.y = 0.39;
  stand.castShadow = true;
  stand.receiveShadow = true;
  stereoGroup.add(stand);

  // Pioneer SX-780 Silver-Face Stereo Receiver (walnut side cheeks + glowing amber VU meters)
  const receiverFace = createHiFiReceiverFaceplate();
  const receiverMats = [
    darkWoodMat,
    darkWoodMat,
    darkWoodMat,
    darkWoodMat,
    new THREE.MeshStandardMaterial({
      map: receiverFace,
      emissiveMap: receiverFace,
      emissive: 0xffdcb0,
      emissiveIntensity: 0.25,
      roughness: 0.32,
      metalness: 0.42,
    }),
    darkWoodMat,
  ];
  const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.185, 0.4), receiverMats);
  receiver.position.set(0, 0.875, 0.02);
  receiver.castShadow = true;
  receiver.userData = {
    interactable: true,
    type: 'stereo',
    label: 'Open Working Pioneer SX-780 Hi-Fi Controls (EQ / Volume / Input)',
  };
  interactables.push(receiver);
  stereoGroup.add(receiver);

  // Nakamichi BX-300 Dual Cassette Deck with visible tape reels & glowing LED peak meters
  const cassDeckTex = createCassetteDeckFaceplate();
  const deckBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.54, 0.15, 0.35),
    [
      blackPlasticMat,
      blackPlasticMat,
      blackPlasticMat,
      blackPlasticMat,
      new THREE.MeshStandardMaterial({
        map: cassDeckTex,
        emissiveMap: cassDeckTex,
        emissive: 0xaaffcc,
        emissiveIntensity: 0.28,
        roughness: 0.35,
      }),
      blackPlasticMat,
    ]
  );
  deckBox.position.set(0, 1.045, 0.02);
  deckBox.castShadow = true;
  deckBox.userData = receiver.userData;
  interactables.push(deckBox);
  stereoGroup.add(deckBox);

  // Technics SL-1200MK2 Direct-Drive Turntable (branded plinth, pitch fader, spinning 12" vinyl LP + propped dust cover!)
  const ttDeckTex = createTurntableDeckTexture();
  const ttBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.48, 0.065, 0.38),
    [
      brushedSilverMat,
      brushedSilverMat,
      new THREE.MeshStandardMaterial({ map: ttDeckTex, roughness: 0.32, metalness: 0.6 }),
      brushedSilverMat,
      brushedSilverMat,
      brushedSilverMat,
    ]
  );
  ttBase.position.set(0, 1.155, 0.02);
  const spinningRecord = new THREE.Group();
  spinningRecord.position.set(-0.04, 1.195, 0.02);
  const platter = new THREE.Mesh(
    new THREE.CylinderGeometry(0.155, 0.16, 0.014, 32),
    chromeMat
  );
  const vinylDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.148, 0.148, 0.004, 32),
    new THREE.MeshStandardMaterial({ color: 0x111114, roughness: 0.22, metalness: 0.25 })
  );
  vinylDisc.position.y = 0.009;
  const vinylLabelMat = new THREE.MeshStandardMaterial({ color: 0xe63946, roughness: 0.45 });
  const vinylLabel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.05, 0.006, 20),
    vinylLabelMat
  );
  vinylLabel.position.y = 0.01;
  spinningRecord.add(platter, vinylDisc, vinylLabel);

  // Chrome tonearm resting on the spinning vinyl
  const armPivot = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.026, 0.04, 12), chromeMat);
  armPivot.position.set(0.17, 1.21, -0.09);
  const toneArm = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.22, 8), chromeMat);
  toneArm.rotation.set(Math.PI / 2, 0, 0.38);
  toneArm.position.set(0.12, 1.22, 0.01);

  // Hinged smoked-acrylic dust cover propped open!
  const dustCover = new THREE.Mesh(
    new THREE.BoxGeometry(0.47, 0.01, 0.37),
    new THREE.MeshStandardMaterial({
      color: 0xd8e0ea,
      roughness: 0.1,
      transparent: true,
      opacity: 0.24,
    })
  );
  dustCover.position.set(0, 1.34, -0.14);
  dustCover.rotation.x = -0.85;

  stereoGroup.add(ttBase, spinningRecord, armPivot, toneArm, dustCover);

  // Twin Pioneer HPM-100 / Klipsch Floor-Standing Walnut Speakers
  const grilleMat = new THREE.MeshStandardMaterial({ map: speakerMeshTex, roughness: 0.96 });
  [-0.88, 0.88].forEach((sx, sIdx) => {
    const spk = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.96, 0.4), darkWoodMat);
    spk.position.set(sx, 0.48, 0.04);
    spk.castShadow = true;
    spk.receiveShadow = true;
    stereoGroup.add(spk);

    if (sIdx === 0) {
      // Left speaker with classic black woven cloth grille
      const grille = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.86, 0.025), grilleMat);
      grille.position.set(sx, 0.48, 0.242);
      stereoGroup.add(grille);

      // Original Art of Noise — "Paranoimia" (1986) Single sitting right on top of the left walnut speaker!
      const paranoimiaTex = loadWeatheredVinylTexture('/assets/records/paranoimia.jpg');
      const sleeveEdge = new THREE.MeshStandardMaterial({ color: 0xe8e0cc, roughness: 0.82 });
      const paranoimiaSingle = new THREE.Mesh(
        new THREE.BoxGeometry(0.31, 0.008, 0.31),
        [
          sleeveEdge,
          sleeveEdge,
          new THREE.MeshStandardMaterial({ map: paranoimiaTex, roughness: 0.52 }),
          sleeveEdge,
          sleeveEdge,
          sleeveEdge,
        ]
      );
      paranoimiaSingle.position.set(sx + 0.01, 0.966, 0.05);
      paranoimiaSingle.rotation.y = 0.18;
      paranoimiaSingle.castShadow = true;
      paranoimiaSingle.userData = {
        interactable: true,
        type: 'paranoimia',
        label: 'Inspect & Play: Art of Noise — Paranoimia (1986 Single)',
      };
      interactables.push(paranoimiaSingle);
      stereoGroup.add(paranoimiaSingle);
    } else {
      // Right speaker with grille removed showing classic white 12" woofer, midrange & tweeter!
      const baffle = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.86, 0.02), blackPlasticMat);
      baffle.position.set(sx, 0.48, 0.236);
      const woofer = new THREE.Mesh(
        new THREE.CylinderGeometry(0.135, 0.11, 0.025, 24),
        new THREE.MeshStandardMaterial({ color: 0xdad5ca, roughness: 0.72 })
      );
      woofer.rotation.x = Math.PI / 2;
      woofer.position.set(sx, 0.3, 0.245);
      const dustCap = new THREE.Mesh(new THREE.SphereGeometry(0.04, 14, 14), blackPlasticMat);
      dustCap.position.set(sx, 0.3, 0.252);
      const mid = new THREE.Mesh(
        new THREE.CylinderGeometry(0.068, 0.055, 0.022, 20),
        new THREE.MeshStandardMaterial({ color: 0x35373d, roughness: 0.55 })
      );
      mid.rotation.x = Math.PI / 2;
      mid.position.set(sx, 0.62, 0.245);
      const tweeter = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.022, 16), chromeMat);
      tweeter.rotation.x = Math.PI / 2;
      tweeter.position.set(sx, 0.79, 0.245);
      stereoGroup.add(baffle, woofer, dustCap, mid, tweeter);
    }
  });

  // Subtle warm dial glow at stereo
  const stereoLight = new THREE.PointLight(0xffb85c, 0.35, 2.8, 2.0);
  stereoLight.position.set(0, 0.88, 0.55);
  stereoGroup.add(stereoLight);

  group.add(stereoGroup);
  scene.add(group);

  return {
    group,
    tvAnimator,
    tvLight,
    arcadeAnimators,
    setVinylLabelColor(hex) {
      vinylLabelMat.color.setHex(hex);
    },
    update(t) {
      tvAnimator.update(t);
      tvLight.intensity = 2.15 + Math.sin(t * 7.3) * 0.12 + Math.cos(t * 13.1) * 0.06;
      arcadeAnimators.forEach((a, i) => a.update(t + i * 1.7));
      // Smooth 33⅓ RPM vinyl spin on the turntable
      spinningRecord.rotation.y = -t * 1.85;
    },
  };
}

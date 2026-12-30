import * as THREE from 'three';
import { createCouchFabricMap } from '../textures/procedural.js';
import {
  createFurnitureWoodMaps,
  createHerculonPlaidMaps,
  createAfghanTexture,
  createOpenRPGSpreadTexture,
  createBookSpineTexture,
  createSodaCanTexture,
  createCartridgeLabelTexture,
} from '../textures/authentic80s.js';
import {
  loadRealTexture,
  loadWeatheredMagazineTexture,
  loadWeatheredVinylTexture,
} from '../textures/realAssets.js';

/**
 * Builds classic identifiable 1980s rec-room furnishings:
 * - U-shaped Herculon plaid & corduroy sofas with tufted buttons & crocheted afghan
 * - Solid walnut + smoked-glass coffee table with heavily read, dog-eared magazines,
 *   open AD&D Tomb of Horrors module, #2 pencil, polyhedral dice, and 80s soda cans
 * - Turned-wood & brass table lamps with finials & pull chains
 * - Two tall oak/walnut bookshelves filled with REAL readable AD&D, Dragon & sci-fi books
 * - Wooden 12-inch vinyl LP record crate & leaning 1980s album sleeves
 * - Massive cassette tape rack
 */
export function buildFurniture(scene, interactables) {
  const group = new THREE.Group();
  group.name = 'Furniture';

  const darkWoodMaps = createFurnitureWoodMaps([74, 42, 22], 701);
  const darkWoodMat = new THREE.MeshStandardMaterial({
    map: darkWoodMaps.map,
    bumpMap: darkWoodMaps.bumpMap,
    bumpScale: 0.015,
    roughness: 0.48,
    metalness: 0.05,
  });

  const oakWoodMaps = createFurnitureWoodMaps([114, 68, 36], 702);
  const mediumWoodMat = new THREE.MeshStandardMaterial({
    map: oakWoodMaps.map,
    bumpMap: oakWoodMaps.bumpMap,
    bumpScale: 0.016,
    roughness: 0.42,
    metalness: 0.05,
  });

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd4a64a,
    roughness: 0.24,
    metalness: 0.88,
  });

  // -------------------------------------------------------------------------
  // 1. IDENTIFIABLE CLASSIC 1980s U-SHAPED COUCHES (Herculon Plaid + Corduroy)
  // -------------------------------------------------------------------------
  function createClassicCouch(width, fabricMat, seed, addAfghan = false) {
    const sofa = new THREE.Group();
    const depth = 0.94;
    const seatY = 0.36;

    // Base frame + walnut decorative skirt trim
    const base = new THREE.Mesh(new THREE.BoxGeometry(width, 0.24, depth), fabricMat);
    base.position.set(0, 0.21, 0);
    base.castShadow = true;
    base.receiveShadow = true;
    sofa.add(base);

    const woodTrim = new THREE.Mesh(new THREE.BoxGeometry(width + 0.02, 0.045, 0.04), darkWoodMat);
    woodTrim.position.set(0, 0.12, depth / 2 - 0.01);
    sofa.add(woodTrim);

    // Turned wood legs with brass ferrules
    [
      [-width / 2 + 0.1, -depth / 2 + 0.1],
      [width / 2 - 0.1, -depth / 2 + 0.1],
      [-width / 2 + 0.1, depth / 2 - 0.1],
      [width / 2 - 0.1, depth / 2 - 0.1],
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.02, 0.1, 10), darkWoodMat);
      leg.position.set(lx, 0.05, lz);
      const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.02, 0.025, 10), brassMat);
      ferrule.position.set(lx, 0.012, lz);
      sofa.add(leg, ferrule);
    });

    // Backrest frame
    const back = new THREE.Mesh(new THREE.BoxGeometry(width, 0.64, 0.22), fabricMat);
    back.position.set(0, 0.59, -depth / 2 + 0.11);
    back.castShadow = true;
    back.receiveShadow = true;
    sofa.add(back);

    // 3 plump seat cushions + 3 button-tufted back cushions
    const innerW = width - 0.38;
    const cushionW = innerW / 3 - 0.022;
    const btnMat = new THREE.MeshStandardMaterial({ color: 0x2c1b10, roughness: 0.75 });

    for (let i = 0; i < 3; i++) {
      const cx = -innerW / 2 + (i + 0.5) * (innerW / 3);
      const seatCush = new THREE.Mesh(
        new THREE.BoxGeometry(cushionW, 0.16, depth - 0.22),
        fabricMat
      );
      seatCush.position.set(cx, seatY + 0.025, 0.08);
      seatCush.castShadow = true;
      seatCush.receiveShadow = true;
      sofa.add(seatCush);

      const backCush = new THREE.Mesh(
        new THREE.BoxGeometry(cushionW, 0.44, 0.17),
        fabricMat
      );
      backCush.position.set(cx, 0.65, -depth / 2 + 0.26);
      backCush.rotation.x = -0.14;
      backCush.castShadow = true;
      backCush.receiveShadow = true;
      sofa.add(backCush);

      // Tufted cushion buttons (2 per cushion)
      [-0.14, 0.14].forEach((bx) => {
        const btn = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 10), btnMat);
        btn.position.set(cx + bx, 0.66, -depth / 2 + 0.35);
        sofa.add(btn);
      });
    }

    // Rolled armrests with classic 1970s/80s solid wood front wing-trim panels
    [-width / 2 + 0.095, width / 2 - 0.095].forEach((ax) => {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.37, depth), fabricMat);
      arm.position.set(ax, 0.49, 0);
      arm.castShadow = true;
      arm.receiveShadow = true;
      sofa.add(arm);

      const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.098, depth, 14), fabricMat);
      roll.rotation.x = Math.PI / 2;
      roll.position.set(ax, 0.67, 0);
      roll.castShadow = true;
      sofa.add(roll);

      // Colonial/1980s wood arm accent panel on front face
      const armWood = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.32, 0.025), darkWoodMat);
      armWood.position.set(ax, 0.48, depth / 2 + 0.006);
      sofa.add(armWood);
    });

    // Multi-stripe crocheted granny-square afghan throw blanket
    if (addAfghan) {
      const afghanTex = createAfghanTexture();
      const afghanMat = new THREE.MeshStandardMaterial({
        map: afghanTex,
        roughness: 0.96,
      });
      const drapeBack = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.48, 0.035), afghanMat);
      drapeBack.position.set(0.46, 0.69, -depth / 2 + 0.36);
      drapeBack.rotation.x = -0.14;
      drapeBack.rotation.z = 0.05;
      drapeBack.castShadow = true;
      const drapeSeat = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.035, 0.42), afghanMat);
      drapeSeat.position.set(0.46, 0.465, 0.05);
      drapeSeat.rotation.y = 0.06;
      sofa.add(drapeBack, drapeSeat);
    }

    // Corduroy throw pillow
    const pillowMat = new THREE.MeshStandardMaterial({
      color: seed % 2 === 0 ? 0xb5532c : 0xd49c3d,
      roughness: 0.92,
    });
    const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.33, 0.12), pillowMat);
    pillow.position.set(-width / 2 + 0.33, 0.57, -0.12);
    pillow.rotation.set(-0.22, 0.35, 0.12);
    pillow.castShadow = true;
    sofa.add(pillow);

    return sofa;
  }

  // Hero Center Couch: Iconic 1970s/80s Herculon Plaid Rec-Room Sofa!
  const plaidMaps = createHerculonPlaidMaps(1984);
  const plaidMat = new THREE.MeshStandardMaterial({
    map: plaidMaps.map,
    bumpMap: plaidMaps.bumpMap,
    bumpScale: 0.018,
    roughness: 0.92,
  });
  const couchNorth = createClassicCouch(2.42, plaidMat, 101, true);
  couchNorth.position.set(-0.4, 0, -0.25);
  group.add(couchNorth);

  // West Couch: Deep Burnt-Rust Corduroy Sofa
  const rustMaps = createCouchFabricMap('#6b3b29', '#4d271a', 202);
  const rustMat = new THREE.MeshStandardMaterial({
    map: rustMaps.map,
    bumpMap: rustMaps.bumpMap,
    bumpScale: 0.016,
    roughness: 0.9,
  });
  const couchWest = createClassicCouch(2.06, rustMat, 202, false);
  couchWest.position.set(-2.15, 0, 1.3);
  couchWest.rotation.y = Math.PI / 2;

  // Copy of Batman: The Dark Knight Returns ("Batman Returns") Graphic Novel lying on the sofa!
  const batmanCovTex = loadRealTexture('/assets/books/batman.jpg');
  const batPagesMat = new THREE.MeshStandardMaterial({ color: 0xe8e0cc, roughness: 0.85 });
  const batmanBook = new THREE.Mesh(
    new THREE.BoxGeometry(0.19, 0.018, 0.27),
    [
      batPagesMat,
      batPagesMat,
      new THREE.MeshStandardMaterial({ map: batmanCovTex, roughness: 0.45 }),
      new THREE.MeshStandardMaterial({ color: 0x161922, roughness: 0.6 }),
      batPagesMat,
      batPagesMat,
    ]
  );
  batmanBook.position.set(0.28, 0.472, 0.14);
  batmanBook.rotation.set(0.03, -0.38, -0.02);
  batmanBook.castShadow = true;
  batmanBook.userData = {
    interactable: true,
    type: 'book',
    bookId: 'batman',
    title: 'Batman: The Dark Knight Returns',
    label: 'Pick Up & Read: Batman Graphic Novel (On Sofa)',
  };
  interactables.push(batmanBook);
  couchWest.add(batmanBook);
  group.add(couchWest);

  // East Couch: Warm Caramel-Tan Tweed Sofa
  const tanMaps = createCouchFabricMap('#785a3a', '#594128', 303);
  const tanMat = new THREE.MeshStandardMaterial({
    map: tanMaps.map,
    bumpMap: tanMaps.bumpMap,
    bumpScale: 0.016,
    roughness: 0.9,
  });
  const couchEast = createClassicCouch(2.06, tanMat, 303, false);
  couchEast.position.set(1.35, 0, 1.3);
  couchEast.rotation.y = -Math.PI / 2;
  group.add(couchEast);

  // -------------------------------------------------------------------------
  // 2. SOLID WALNUT + SMOKED-GLASS COFFEE TABLE & HEAVILY-READ MAGAZINES
  // -------------------------------------------------------------------------
  const tableGroup = new THREE.Group();
  tableGroup.position.set(-0.4, 0, 1.3);

  // Outer walnut frame around a smoked-glass inset centerpiece
  const tableBase = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.055, 0.82), mediumWoodMat);
  tableBase.position.y = 0.43;
  tableBase.castShadow = true;
  tableBase.receiveShadow = true;
  tableGroup.add(tableBase);

  const glassInset = new THREE.Mesh(
    new THREE.BoxGeometry(1.06, 0.012, 0.5),
    new THREE.MeshStandardMaterial({
      color: 0x261d17,
      roughness: 0.1,
      metalness: 0.25,
      transparent: true,
      opacity: 0.72,
    })
  );
  glassInset.position.y = 0.456;
  tableGroup.add(glassInset);

  // Brass corner brackets
  [
    [-0.69, -0.39],
    [0.69, -0.39],
    [-0.69, 0.39],
    [0.69, 0.39],
  ].forEach(([bx, bz]) => {
    const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.06), brassMat);
    bracket.position.set(bx, 0.43, bz);
    tableGroup.add(bracket);
  });

  // Lower slatted shelf
  const tableShelf = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.03, 0.64), darkWoodMat);
  tableShelf.position.y = 0.16;
  tableShelf.receiveShadow = true;
  tableGroup.add(tableShelf);

  [
    [-0.62, -0.34],
    [0.62, -0.34],
    [-0.62, 0.34],
    [0.62, 0.34],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.42, 0.058), darkWoodMat);
    leg.position.set(lx, 0.21, lz);
    leg.castShadow = true;
    tableGroup.add(leg);
  });

  // Helper: creates a subtly warped, dog-eared, well-read REAL magazine mesh
  function createWornMagazineMesh(url, seed, wearOpts, width = 0.22, height = 0.29) {
    const magGroup = new THREE.Group();
    const coverTex = loadWeatheredMagazineTexture(url, seed, wearOpts);

    // Slightly curved page-block geometry so the cover lifts subtly at the worn corner
    const geo = new THREE.PlaneGeometry(width, height, 6, 6);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vy = pos.getY(i);
      let lift = Math.sin((vx / width + 0.5) * Math.PI) * 0.003;
      if (vx > width * 0.15 && vy < -height * 0.15) {
        const cornerDist = (vx - width * 0.15) * (-vy - height * 0.15);
        lift += cornerDist * 0.85;
      }
      pos.setZ(i, lift);
    }
    geo.computeVertexNormals();

    const coverMesh = new THREE.Mesh(
      geo,
      new THREE.MeshStandardMaterial({
        map: coverTex,
        roughness: 0.62,
        metalness: 0.02,
      })
    );
    coverMesh.rotation.x = -Math.PI / 2;
    coverMesh.position.y = 0.011;
    coverMesh.castShadow = true;
    coverMesh.receiveShadow = true;

    const pages = new THREE.Mesh(
      new THREE.BoxGeometry(width - 0.006, 0.01, height - 0.006),
      new THREE.MeshStandardMaterial({ color: 0xddd0b0, roughness: 0.92 })
    );
    pages.position.y = 0.005;
    pages.castShadow = true;

    magGroup.add(pages, coverMesh);
    return { magGroup, coverMesh };
  }

  // 1) Heavily read REAL DRAGON Magazine (coffee ring, dog-ear, & Ogden Morrow mailing label!)
  const dragonMag = createWornMagazineMesh(
    '/assets/magazines/dragon.jpg',
    8501,
    { dogEar: true, coffeeRing: { x: 0.72, y: 0.68, r: 44 }, mailingLabel: true },
    0.22,
    0.29
  );
  dragonMag.magGroup.position.set(-0.42, 0.462, 0.12);
  dragonMag.magGroup.rotation.y = 0.24;
  dragonMag.coverMesh.userData = {
    interactable: true,
    type: 'magazine',
    label: 'Inspect Worn Dragon Magazine (Read Many Times)',
  };
  interactables.push(dragonMag.coverMesh);
  tableGroup.add(dragonMag.magGroup);

  // 2) Dog-eared REAL STARLOG Magazine
  const starlogMag = createWornMagazineMesh(
    '/assets/magazines/starlog.jpg',
    8502,
    { dogEar: true, coffeeRing: { x: 0.28, y: 0.34, r: 36 }, mailingLabel: false },
    0.215,
    0.285
  );
  starlogMag.magGroup.position.set(-0.28, 0.461, -0.14);
  starlogMag.magGroup.rotation.y = -0.32;
  starlogMag.coverMesh.userData = {
    interactable: true,
    type: 'starlog',
    label: 'Inspect Well-Read Starlog Magazine',
  };
  interactables.push(starlogMag.coverMesh);
  tableGroup.add(starlogMag.magGroup);

  // 3) Scuffed REAL ELECTRONIC GAMES Magazine (1983) on lower shelf (Clickable!)
  const egMag = createWornMagazineMesh(
    '/assets/magazines/electronic.jpg',
    8503,
    { dogEar: true, mailingLabel: true },
    0.22,
    0.285
  );
  egMag.magGroup.position.set(0.36, 0.176, 0.05);
  egMag.magGroup.rotation.y = 0.15;
  egMag.coverMesh.userData = {
    interactable: true,
    type: 'book',
    bookId: 'electronic',
    title: 'Electronic Games Magazine (1983)',
    label: 'Read Worn Electronic Games Magazine (1983)',
  };
  interactables.push(egMag.coverMesh);
  tableGroup.add(egMag.magGroup);

  // 4) OPEN AD&D S1: Tomb of Horrors Dungeon Module (curved open pages + #2 pencil!)
  const openSpreadTex = createOpenRPGSpreadTexture();
  const openGeo = new THREE.PlaneGeometry(0.42, 0.28, 12, 2);
  const oPos = openGeo.attributes.position;
  for (let i = 0; i < oPos.count; i++) {
    const vx = oPos.getX(i);
    // Natural arched curve of two open pages meeting at the center spine crease
    const arch = Math.sin((Math.abs(vx) / 0.21) * Math.PI) * 0.016;
    oPos.setZ(i, arch);
  }
  openGeo.computeVertexNormals();
  const openModule = new THREE.Mesh(
    openGeo,
    new THREE.MeshStandardMaterial({ map: openSpreadTex, roughness: 0.85, side: THREE.DoubleSide })
  );
  openModule.rotation.x = -Math.PI / 2;
  openModule.rotation.z = -0.14;
  openModule.position.set(0.18, 0.466, -0.02);
  openModule.castShadow = true;
  openModule.userData = {
    interactable: true,
    type: 'tomb',
    label: 'Read Open AD&D Module: S1 Tomb of Horrors',
  };
  interactables.push(openModule);
  tableGroup.add(openModule);

  // Yellow #2 Pencil resting beside the open Tomb of Horrors map
  const pencil = new THREE.Mesh(
    new THREE.CylinderGeometry(0.004, 0.004, 0.16, 6),
    new THREE.MeshStandardMaterial({ color: 0xe8b923, roughness: 0.45 })
  );
  pencil.rotation.set(0, 0.45, Math.PI / 2);
  pencil.position.set(0.32, 0.468, 0.18);
  tableGroup.add(pencil);

  // Polyhedral RPG Dice Set (d20, d12, d8, d4)
  const diceSpecs = [
    { geo: new THREE.IcosahedronGeometry(0.017, 0), col: 0xd93636, x: 0.46, z: 0.12 },
    { geo: new THREE.DodecahedronGeometry(0.016, 0), col: 0x2e86de, x: 0.51, z: 0.16 },
    { geo: new THREE.OctahedronGeometry(0.015, 0), col: 0xf1c40f, x: 0.44, z: 0.19 },
    { geo: new THREE.TetrahedronGeometry(0.016, 0), col: 0x2ecc71, x: 0.54, z: 0.09 },
  ];
  diceSpecs.forEach((d, i) => {
    const die = new THREE.Mesh(
      d.geo,
      new THREE.MeshStandardMaterial({ color: d.col, roughness: 0.25, metalness: 0.08 })
    );
    die.position.set(d.x, 0.476, d.z);
    die.rotation.set(i * 0.9, i * 1.4, 0.4);
    tableGroup.add(die);
  });

  // Real 1980s Soda Cans (Classic Coca-Cola, TaB, Mountain Dew) with silver tops!
  const canTopMat = new THREE.MeshStandardMaterial({ color: 0xd8dce0, roughness: 0.2, metalness: 0.9 });
  function createSodaCan(brand, x, z, rotY) {
    const canTex = createSodaCanTexture(brand);
    const mats = [
      new THREE.MeshStandardMaterial({ map: canTex, roughness: 0.28, metalness: 0.65 }),
      canTopMat,
      canTopMat,
    ];
    const can = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.122, 18), mats);
    can.position.set(x, 0.522, z);
    can.rotation.y = rotY;
    can.castShadow = true;
    tableGroup.add(can);
  }
  createSodaCan('coke', -0.56, -0.22, 0.6);
  createSodaCan('drpepper', 0.54, -0.22, -0.9);
  createSodaCan('tab', -0.06, 0.26, 2.2);

  // Labeled Atari 2600 & Intellivision Cartridges on lower coffee table shelf
  const shelfCarts = [
    { title: 'ADVENTURE', accent: '#f5b041', sys: 'ATARI 2600' },
    { title: 'PITFALL!', accent: '#2ecc71', sys: 'ACTIVISION' },
    { title: 'JOUST', accent: '#e74c3c', sys: 'ATARI 2600' },
    { title: 'UTOPIA', accent: '#3498db', sys: 'INTELLIVISION' },
    { title: 'YARS REVENGE', accent: '#9b59b6', sys: 'ATARI 2600' },
  ];
  const cartPlasticMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1f, roughness: 0.52 });
  shelfCarts.forEach((sc, i) => {
    const lblTex = createCartridgeLabelTexture(sc.title, sc.accent, sc.sys);
    const cartMats = [
      cartPlasticMat,
      cartPlasticMat,
      new THREE.MeshStandardMaterial({ map: lblTex, roughness: 0.4 }),
      cartPlasticMat,
      cartPlasticMat,
      cartPlasticMat,
    ];
    const cart = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.022, 0.105), cartMats);
    cart.position.set(-0.44 + i * 0.145, 0.186, (i % 2) * 0.12 - 0.06);
    cart.rotation.y = (i - 2) * 0.14;
    tableGroup.add(cart);
  });

  group.add(tableGroup);

  // -------------------------------------------------------------------------
  // 3. VINTAGE END TABLES + TURNED-WOOD & BRASS TABLE LAMPS
  // -------------------------------------------------------------------------
  const lampLights = [];
  function createEndTableWithLamp(x, z) {
    const et = new THREE.Group();
    et.position.set(x, 0, z);

    const top = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.04, 0.58), mediumWoodMat);
    top.position.y = 0.58;
    top.castShadow = true;
    top.receiveShadow = true;
    et.add(top);

    const lowerShelf = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.025, 0.48), darkWoodMat);
    lowerShelf.position.y = 0.2;
    et.add(lowerShelf);

    [
      [-0.23, -0.23],
      [0.23, -0.23],
      [-0.23, 0.23],
      [0.23, 0.23],
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.017, 0.57, 10), darkWoodMat);
      leg.position.set(lx, 0.285, lz);
      et.add(leg);
    });

    // Brass pedestal + turned walnut lamp body + brass neck & finial
    const brassFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.1, 0.035, 18), brassMat);
    brassFoot.position.y = 0.618;
    const lampUrn = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.085, 0.22, 18), mediumWoodMat);
    lampUrn.position.y = 0.74;
    lampUrn.castShadow = true;
    const brassNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.032, 0.08, 14), brassMat);
    brassNeck.position.y = 0.87;
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.016, 12, 12), brassMat);
    finial.position.y = 1.13;
    et.add(brassFoot, lampUrn, brassNeck, finial);

    // Warm pleated fabric lampshade
    const shadeMat = new THREE.MeshStandardMaterial({
      color: 0xf4e3be,
      emissive: 0xffa845,
      emissiveIntensity: 1.05,
      roughness: 0.85,
      side: THREE.DoubleSide,
    });
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.21, 0.25, 24, 1, true), shadeMat);
    shade.position.y = 0.99;
    et.add(shade);

    const pLight = new THREE.PointLight(0xffa952, 4.1, 7.5, 1.6);
    pLight.position.set(0, 0.96, 0);
    pLight.castShadow = true;
    pLight.shadow.mapSize.set(512, 512);
    pLight.shadow.bias = -0.002;
    et.add(pLight);
    lampLights.push(pLight);

    group.add(et);
  }

  createEndTableWithLamp(-2.08, -0.22);
  createEndTableWithLamp(1.28, -0.22);

  // -------------------------------------------------------------------------
  // 4. TALL OAK BOOKSHELVES PACKED WITH REAL, READABLE 1980s BOOKS & MODULES
  // -------------------------------------------------------------------------
  const realBookCatalog = [
    { id: 'phb', t: "PLAYER'S HANDBOOK", p: 'TSR', bg: '#b84a1c', tx: '#ffe8a8', bd: '#e6b84c', w: 0.036, h: 0.29 },
    { id: 'dmg', t: 'DUNGEON MASTERS GUIDE', p: 'TSR', bg: '#8f1d1d', tx: '#ffe8a8', bd: '#e6b84c', w: 0.042, h: 0.29 },
    { id: 'mm', t: 'MONSTER MANUAL', p: 'TSR', bg: '#26466d', tx: '#ffffff', bd: '#d9a438', w: 0.036, h: 0.29 },
    { id: 'mm', t: 'MONSTER MANUAL II', p: 'TSR', bg: '#385c3c', tx: '#f5e8c8', bd: '#d9a438', w: 0.036, h: 0.29 },
    { id: 'mm', t: 'FIEND FOLIO', p: 'TSR', bg: '#5c2b66', tx: '#f5d27a', bd: '#c93838', w: 0.035, h: 0.29 },
    { id: 'dmg', t: 'DEITIES & DEMIGODS', p: 'TSR', bg: '#242228', tx: '#f5c84c', bd: '#c74c24', w: 0.038, h: 0.29 },
    { id: 'phb', t: 'UNEARTHED ARCANA', p: 'TSR', bg: '#732424', tx: '#f5d882', bd: '#3a7a9e', w: 0.036, h: 0.29 },
    { id: 'phb', t: 'ORIENTAL ADVENTURES', p: 'TSR', bg: '#a62626', tx: '#fff0c4', bd: '#1c1816', w: 0.036, h: 0.29 },
    { id: 'tomb', t: 'S1 TOMB OF HORRORS', p: 'TSR', bg: '#2b6b3e', tx: '#fff4d4', bd: '#e6c24c', w: 0.022, h: 0.28 },
    { id: 'tomb', t: 'S2 WHITE PLUME MTN', p: 'TSR', bg: '#3c527a', tx: '#ffffff', bd: '#d97324', w: 0.022, h: 0.28 },
    { id: 'tomb', t: 'I6 RAVENLOFT', p: 'TSR', bg: '#1e1c26', tx: '#e63946', bd: '#b8b8c2', w: 0.024, h: 0.28 },
    { id: 'hobbit', t: 'THE HOBBIT', p: 'DEL REY', bg: '#2c5938', tx: '#f5d97e', bd: '#c48a2b', w: 0.032, h: 0.22 },
    { id: 'lotr', t: 'FELLOWSHIP OF THE RING', p: 'DEL REY', bg: '#6e2121', tx: '#f5d97e', bd: '#c48a2b', w: 0.038, h: 0.23 },
    { id: 'lotr', t: 'THE TWO TOWERS', p: 'DEL REY', bg: '#243c5e', tx: '#f5d97e', bd: '#c48a2b', w: 0.036, h: 0.23 },
    { id: 'lotr', t: 'RETURN OF THE KING', p: 'DEL REY', bg: '#4a2b52', tx: '#f5d97e', bd: '#c48a2b', w: 0.038, h: 0.23 },
    { id: 'dune', t: 'DUNE — FRANK HERBERT', p: 'ACE', bg: '#a86424', tx: '#fff3cf', bd: '#26150a', w: 0.044, h: 0.24 },
    { id: 'neuromancer', t: 'NEUROMANCER', p: 'ACE', bg: '#162838', tx: '#4ef2ff', bd: '#e63980', w: 0.03, h: 0.22 },
    { id: 'dune', t: "HITCHHIKER'S GUIDE", p: 'POCKET', bg: '#1d4f7a', tx: '#ffe64a', bd: '#45d982', w: 0.028, h: 0.21 },
    { id: 'neuromancer', t: "ENDER'S GAME", p: 'TOR', bg: '#1e222e', tx: '#ff9848', bd: '#4a8fe6', w: 0.034, h: 0.23 },
    { id: 'watchmen', t: 'WATCHMEN', p: 'DC', bg: '#e6c229', tx: '#141414', bd: '#cc2229', w: 0.038, h: 0.27 },
    { id: 'batman', t: 'DARK KNIGHT RETURNS', p: 'DC', bg: '#1b202b', tx: '#6eb5ff', bd: '#e6c229', w: 0.032, h: 0.27 },
    { id: 'dragon', t: 'DRAGON MAG #82-90', p: 'TSR', bg: '#8a321e', tx: '#fff0c4', bd: '#f2c230', w: 0.04, h: 0.28 },
    { id: 'dragon', t: 'DRAGON MAG #91-99', p: 'TSR', bg: '#1f4d45', tx: '#fff0c4', bd: '#f2c230', w: 0.04, h: 0.28 },
    { id: 'dragon', t: 'DRAGON MAG #101-112', p: 'TSR', bg: '#47284a', tx: '#fff0c4', bd: '#f2c230', w: 0.04, h: 0.28 },
  ];

  // Pre-generate real book spine materials once and reuse cleanly across shelves
  const pageEdgeMat = new THREE.MeshStandardMaterial({ color: 0xddd0b4, roughness: 0.92 });
  const bookEntries = realBookCatalog.map((b) => {
    const spineTex = createBookSpineTexture(b.t, b.p, b.bg, b.tx, b.bd);
    const coverMat = new THREE.MeshStandardMaterial({ color: b.bg, roughness: 0.72 });
    const spineMat = new THREE.MeshStandardMaterial({ map: spineTex, roughness: 0.62 });
    return {
      ...b,
      mats: [coverMat, coverMat, pageEdgeMat, pageEdgeMat, spineMat, pageEdgeMat],
    };
  });

  function createBookshelf(x, z, shelfSeed = 0) {
    const bs = new THREE.Group();
    bs.position.set(x, 0, z);

    const w = 1.38;
    const h = 2.08;
    const d = 0.36;

    const back = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.025), darkWoodMat);
    back.position.set(0, h / 2, -d / 2 + 0.012);
    bs.add(back);

    [-w / 2 + 0.02, w / 2 - 0.02].forEach((sx) => {
      const side = new THREE.Mesh(new THREE.BoxGeometry(0.04, h, d), darkWoodMat);
      side.position.set(sx, h / 2, 0);
      side.castShadow = true;
      side.receiveShadow = true;
      bs.add(side);
    });

    const shelfLevels = [0.06, 0.44, 0.82, 1.2, 1.58, 2.04];
    const heroBooks = [
      { id: 'phb', url: '/assets/books/phb.jpg', title: "AD&D Player's Handbook" },
      { id: 'dmg', url: '/assets/books/dmg.jpg', title: "AD&D Dungeon Masters Guide" },
      { id: 'mm', url: '/assets/books/mm.jpg', title: 'AD&D Monster Manual' },
      { id: 'tomb', url: '/assets/books/tomb.jpg', title: 'S1: Tomb of Horrors' },
      { id: 'dune', url: '/assets/books/dune.jpg', title: 'Dune — Frank Herbert' },
      { id: 'hobbit', url: '/assets/books/hobbit.jpg', title: 'The Hobbit' },
      { id: 'lotr', url: '/assets/books/lotr.jpg', title: 'The Fellowship of the Ring' },
      { id: 'neuromancer', url: '/assets/books/neuromancer.jpg', title: 'Neuromancer' },
      { id: 'watchmen', url: '/assets/books/watchmen.jpg', title: 'Watchmen' },
    ];
    shelfLevels.forEach((sy, idx) => {
      const plank = new THREE.Mesh(new THREE.BoxGeometry(w - 0.04, 0.032, d), mediumWoodMat);
      plank.position.set(0, sy, 0);
      plank.receiveShadow = true;
      bs.add(plank);

      if (idx < shelfLevels.length - 1) {
        const faceOutWidth = 0.22;
        const maxBookX = w / 2 - 0.1 - faceOutWidth;
        let bx = -w / 2 + 0.06;
        let step = 0;
        while (bx < maxBookX) {
          const b = bookEntries[(step + idx * 5 + shelfSeed * 7) % bookEntries.length];
          const book = new THREE.Mesh(new THREE.BoxGeometry(b.w, b.h, 0.23), b.mats);
          const tilt = step === 0 ? 0 : ((step + idx) % 11 === 0 ? 0.05 : 0);
          book.position.set(bx + b.w / 2, sy + 0.016 + b.h / 2, 0.03);
          book.rotation.z = tilt;
          book.userData = {
            interactable: true,
            type: 'book',
            bookId: b.id,
            title: b.t,
            label: `Pick Up & Read: ${b.t}`,
          };
          interactables.push(book);
          bs.add(book);
          bx += b.w + 0.006;
          step++;
        }

        const hb = heroBooks[(idx + shelfSeed * 2) % heroBooks.length];
        const heroCovMat = new THREE.MeshStandardMaterial({
          map: loadRealTexture(hb.url),
          roughness: 0.55,
        });
        const heroBook = new THREE.Mesh(
          new THREE.BoxGeometry(0.19, 0.27, 0.028),
          [pageEdgeMat, pageEdgeMat, pageEdgeMat, pageEdgeMat, heroCovMat, heroCovMat]
        );
        heroBook.position.set(w / 2 - 0.16, sy + 0.016 + 0.135, 0.04);
        heroBook.rotation.set(-0.14, -0.18, 0);
        heroBook.castShadow = true;
        heroBook.userData = {
          interactable: true,
          type: 'book',
          bookId: hb.id,
          title: hb.title,
          label: `Pick Up & Read: ${hb.title}`,
        };
        interactables.push(heroBook);
        bs.add(heroBook);
      }
    });

    back.userData = {
      interactable: true,
      type: 'bookshelf',
      label: 'Browse AD&D Rulebooks, Sci-Fi Novels & Dragon Magazines',
    };
    interactables.push(back);
    group.add(bs);
  }

  createBookshelf(-1.75, -3.98, 0);
  createBookshelf(-0.2, -3.98, 3);

  // -------------------------------------------------------------------------
  // 5. WOODEN 12-INCH VINYL LP RECORD CRATE & LEANING HERO ALBUM SLEEVES
  // -------------------------------------------------------------------------
  const crateGroup = new THREE.Group();
  crateGroup.position.set(0.95, 0, -3.86);

  // Slatted wooden milk-crate style LP bin
  const crateFloor = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.025, 0.38), mediumWoodMat);
  crateFloor.position.y = 0.015;
  crateGroup.add(crateFloor);
  [0.08, 0.18, 0.28].forEach((sy) => {
    const frontSlat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 0.018), mediumWoodMat);
    frontSlat.position.set(0, sy, 0.185);
    const backSlat = frontSlat.clone();
    backSlat.position.z = -0.185;
    const leftSlat = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.06, 0.38), mediumWoodMat);
    leftSlat.position.set(-0.205, sy, 0);
    const rightSlat = leftSlat.clone();
    rightSlat.position.x = 0.205;
    crateGroup.add(frontSlat, backSlat, leftSlat, rightSlat);
  });

  // Pack the crate with REAL 600x600 12-inch vinyl LP album covers (with subtle ring wear!)
  const albumUrls = [
    '/assets/records/darkside.jpg',
    '/assets/records/rush2112.jpg',
    '/assets/records/devo.jpg',
    '/assets/records/neworder.jpg',
    '/assets/records/oingo.jpg',
  ];
  const albumTextures = albumUrls.map((u) => loadWeatheredVinylTexture(u));
  const sleeveEdgeMat = new THREE.MeshStandardMaterial({ color: 0xe6decb, roughness: 0.85 });

  for (let i = 0; i < 14; i++) {
    const tex = albumTextures[i % albumTextures.length];
    const faceMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.65 });
    const lp = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.008), [
      sleeveEdgeMat,
      sleeveEdgeMat,
      sleeveEdgeMat,
      sleeveEdgeMat,
      faceMat,
      faceMat,
    ]);
    lp.position.set(0, 0.19, -0.14 + i * 0.021);
    lp.rotation.x = -0.06;
    crateGroup.add(lp);
  }

  // Two hero 12-inch LP sleeves leaning cleanly in front of the crate (zero speaker overlap)
  const heroSleeve1 = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.32, 0.008),
    new THREE.MeshStandardMaterial({ map: albumTextures[0], roughness: 0.58 })
  );
  heroSleeve1.position.set(0.06, 0.165, 0.255);
  heroSleeve1.rotation.set(-0.18, 0.14, 0);
  heroSleeve1.castShadow = true;
  heroSleeve1.userData = {
    interactable: true,
    type: 'vinyl',
    label: 'Inspect Vinyl LP Collection (Pink Floyd, Rush, Devo, New Order)',
  };
  interactables.push(heroSleeve1);

  const heroSleeve2 = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.32, 0.008),
    new THREE.MeshStandardMaterial({ map: albumTextures[2], roughness: 0.58 })
  );
  heroSleeve2.position.set(-0.34, 0.16, 0.18);
  heroSleeve2.rotation.set(-0.18, 0.32, 0);
  heroSleeve2.castShadow = true;
  crateGroup.add(heroSleeve1, heroSleeve2);

  group.add(crateGroup);

  // -------------------------------------------------------------------------
  // 6. MASSIVE VINTAGE CASSETTE TAPE RACK (West Wall)
  // -------------------------------------------------------------------------
  const rackGroup = new THREE.Group();
  rackGroup.position.set(-4.82, 0, 1.55);
  rackGroup.rotation.y = Math.PI / 2;

  const rackW = 1.65;
  const rackH = 1.85;
  const rackD = 0.18;
  const rackFrame = new THREE.Mesh(new THREE.BoxGeometry(rackW, rackH, rackD), darkWoodMat);
  rackFrame.position.y = rackH / 2 + 0.12;
  rackFrame.castShadow = true;
  rackGroup.add(rackFrame);

  const tapeColors = [
    0x1f1f24, 0xd94336, 0x2f75b5, 0xf2c94c, 0xebe6dc,
    0x45a365, 0xd97324, 0x7d4299, 0x38b6c9,
  ];
  for (let row = 0; row < 10; row++) {
    const ry = 0.24 + row * 0.17;
    for (let col = 0; col < 26; col++) {
      const rx = -rackW / 2 + 0.07 + col * 0.06;
      const tCol = tapeColors[(row * 7 + col * 3) % tapeColors.length];
      const tape = new THREE.Mesh(
        new THREE.BoxGeometry(0.052, 0.115, 0.04),
        new THREE.MeshStandardMaterial({ color: tCol, roughness: 0.42 })
      );
      tape.position.set(rx, ry, rackD / 2 + 0.01);
      rackGroup.add(tape);
    }
  }
  rackFrame.userData = {
    interactable: true,
    type: 'cassettes',
    label: 'Browse Massive 1980s Cassette Collection',
  };
  interactables.push(rackFrame);
  group.add(rackGroup);

  scene.add(group);
  return { group, lampLights };
}

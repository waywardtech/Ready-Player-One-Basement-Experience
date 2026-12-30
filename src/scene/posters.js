import * as THREE from 'three';
import {
  loadRealPosterTexture,
  createTornTapeTexture,
} from '../textures/realAssets.js';

/**
 * Papers the wood-paneled walls with REAL downloaded 1980s movie, comic, and
 * rock posters — either framed or hung with organic, hand-torn masking tape
 * (varying in length, width, angle, and placement at every corner!).
 */
export function buildPosters(scene, interactables) {
  const group = new THREE.Group();
  group.name = 'Posters';

  const frameMat = new THREE.MeshStandardMaterial({
    color: 0x161414,
    roughness: 0.42,
    metalness: 0.22,
  });

  // 4 distinct hand-torn masking tape textures so no two corners look identical
  const tapeMats = [11, 27, 43, 69].map((seed) => {
    return new THREE.MeshStandardMaterial({
      map: createTornTapeTexture(seed),
      roughness: 0.78,
      transparent: true,
      alphaTest: 0.05,
      depthWrite: false,
    });
  });

  const posterCatalog = [
    // South Wall (flanking the RCA TV & Media Wall)
    {
      url: '/assets/posters/empire.jpg',
      title: 'The Empire Strikes Back (1980)',
      pos: [-3.4, 1.62, 4.17],
      rotY: Math.PI,
      w: 0.72,
      h: 1.08,
      framed: true,
    },
    {
      url: '/assets/posters/ladyhawke.jpg',
      title: 'Ladyhawke (1985)',
      pos: [2.65, 1.62, 4.17],
      rotY: Math.PI,
      w: 0.72,
      h: 1.08,
      framed: true,
    },
    // North Wall (beside bookshelves & above Pioneer Hi-Fi Stereo)
    {
      url: '/assets/posters/xmen.jpg',
      title: 'The Uncanny X-Men #141: Days of Future Past',
      pos: [-2.85, 1.65, -4.17],
      rotY: 0,
      w: 0.68,
      h: 1.04,
      framed: false,
    },
    {
      url: '/assets/posters/rush2112.jpg',
      title: 'Rush — 2112 (The Temples of Syrinx)',
      pos: [1.35, 1.78, -4.17],
      rotY: 0,
      w: 0.82,
      h: 0.82,
      framed: true,
    },
    {
      url: '/assets/posters/raiders.jpg',
      title: 'Raiders of the Lost Ark (1981)',
      pos: [3.8, 1.68, -4.17],
      rotY: 0,
      w: 0.72,
      h: 1.08,
      framed: true,
    },
    // West Wall (along staircase & beside cassette rack)
    {
      url: '/assets/posters/bladerunner.jpg',
      title: 'Blade Runner (1982)',
      pos: [-4.97, 1.65, 3.22],
      rotY: Math.PI / 2,
      w: 0.72,
      h: 1.08,
      framed: true,
    },
    {
      url: '/assets/posters/wargames.jpg',
      title: 'WarGames (1983)',
      pos: [-4.97, 1.65, 0.15],
      rotY: Math.PI / 2,
      w: 0.72,
      h: 1.08,
      framed: false,
    },
    {
      url: '/assets/posters/revenge.jpg',
      title: 'Return of the Jedi (1983)',
      pos: [-4.97, 2.15, -2.0],
      rotY: Math.PI / 2,
      w: 0.72,
      h: 1.08,
      framed: false,
    },
  ];

  // Hand-applied organic corner tape presets (varied length, width, angle & slight offset)
  const cornerVariants = [
    // Poster 0 (X-Men)
    [
      { sx: -1, sy: 1, len: 0.095, wid: 0.022, angle: -0.58, dx: 0.015, dy: -0.01 },
      { sx: 1, sy: 1, len: 0.068, wid: 0.02, angle: 0.92, dx: -0.008, dy: -0.022 },
      { sx: -1, sy: -1, len: 0.112, wid: 0.024, angle: 0.44, dx: 0.025, dy: 0.012 },
      { sx: 1, sy: -1, len: 0.074, wid: 0.019, angle: -0.81, dx: -0.016, dy: 0.018 },
    ],
    // Poster 1 (WarGames — one corner with a longer steep strip, one nearly horizontal)
    [
      { sx: -1, sy: 1, len: 0.072, wid: 0.02, angle: -0.98, dx: 0.01, dy: -0.025 },
      { sx: 1, sy: 1, len: 0.108, wid: 0.023, angle: 0.48, dx: -0.02, dy: -0.008 },
      { sx: -1, sy: -1, len: 0.084, wid: 0.018, angle: 0.86, dx: 0.006, dy: 0.02 },
      { sx: 1, sy: -1, len: 0.062, wid: 0.021, angle: -0.35, dx: -0.024, dy: 0.008 },
    ],
    // Poster 2 (Return of the Jedi — slightly crooked top-center extra strip + uneven corners)
    [
      { sx: -1, sy: 1, len: 0.104, wid: 0.022, angle: -0.46, dx: 0.022, dy: -0.012 },
      { sx: 1, sy: 1, len: 0.079, wid: 0.019, angle: 0.74, dx: -0.014, dy: -0.016 },
      { sx: -1, sy: -1, len: 0.066, wid: 0.023, angle: 1.05, dx: 0.012, dy: 0.026 },
      { sx: 1, sy: -1, len: 0.096, wid: 0.02, angle: -0.62, dx: -0.018, dy: 0.014 },
    ],
  ];

  let tapedIdx = 0;

  posterCatalog.forEach((p, idx) => {
    const tex = loadRealPosterTexture(p.url, !p.framed);
    const pw = p.w;
    const ph = p.h;

    const pGroup = new THREE.Group();
    pGroup.position.set(p.pos[0], p.pos[1], p.pos[2]);
    pGroup.rotation.y = p.rotY;
    if (!p.framed) {
      pGroup.rotation.z = (idx % 2 === 0 ? 1 : -1) * 0.022;
    }

    const posterMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(pw, ph),
      new THREE.MeshStandardMaterial({
        map: tex,
        roughness: p.framed ? 0.2 : 0.68,
        metalness: 0.02,
      })
    );
    posterMesh.position.z = 0.012;
    posterMesh.userData = {
      interactable: true,
      type: 'poster',
      title: p.title,
      label: `Inspect Poster: ${p.title}`,
    };
    interactables.push(posterMesh);
    pGroup.add(posterMesh);

    if (p.framed) {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(pw + 0.05, ph + 0.05, 0.02), frameMat);
      pGroup.add(frame);
    } else {
      const corners = cornerVariants[tapedIdx % cornerVariants.length];
      corners.forEach((c, ci) => {
        const tapeMat = tapeMats[(tapedIdx + ci) % tapeMats.length];
        const tape = new THREE.Mesh(new THREE.PlaneGeometry(c.len, c.wid), tapeMat);
        tape.position.set(
          c.sx * (pw / 2) + c.dx,
          c.sy * (ph / 2) + c.dy,
          0.0155 + ci * 0.0003
        );
        tape.rotation.z = c.angle;
        pGroup.add(tape);
      });
      tapedIdx++;
    }

    group.add(pGroup);
  });

  scene.add(group);
  return group;
}

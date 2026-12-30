import * as THREE from 'three';

const loader = new THREE.TextureLoader();

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Loads a real local image directly as an sRGB Three.js texture.
 */
export function loadRealTexture(url) {
  const tex = loader.load(url);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Loads a real scanned poster image and optionally overlays subtle vintage
 * theatrical one-sheet fold creases (for unframed taped basement posters).
 */
export function loadRealPosterTexture(url, addFolds = false) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 768;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#181412';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    if (addFolds) {
      // Subtle folded theatrical poster crease lines & light corner scuffing
      ctx.strokeStyle = 'rgba(255, 248, 232, 0.14)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(canvas.width / 2, 0);
      ctx.lineTo(canvas.width / 2, canvas.height);
      ctx.moveTo(0, canvas.height / 3);
      ctx.lineTo(canvas.width, canvas.height / 3);
      ctx.moveTo(0, (canvas.height * 2) / 3);
      ctx.lineTo(canvas.width, (canvas.height * 2) / 3);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(240, 230, 205, 0.25)';
      ctx.lineWidth = 4;
      ctx.strokeRect(2, 2, canvas.width - 4, canvas.height - 4);
    }
    tex.needsUpdate = true;
  };
  img.src = url;
  return tex;
}

/**
 * Loads a real 12-inch vinyl LP album cover and composites authentic
 * cardboard ring-wear and slightly scuffed record-jacket edges.
 */
export function loadWeatheredVinylTexture(url) {
  const s = 512;
  const canvas = document.createElement('canvas');
  canvas.width = s;
  canvas.height = s;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#141212';
  ctx.fillRect(0, 0, s, s);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    ctx.drawImage(img, 0, 0, s, s);
    // Subtle authentic vinyl LP ring wear from decades in a crate
    ctx.strokeStyle = 'rgba(240, 232, 214, 0.13)';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(s / 2, s / 2, s * 0.45, 0, Math.PI * 2);
    ctx.stroke();
    // Light scuffed cardboard border
    ctx.strokeStyle = 'rgba(232, 222, 200, 0.32)';
    ctx.lineWidth = 5;
    ctx.strokeRect(2, 2, s - 4, s - 4);
    tex.needsUpdate = true;
  };
  img.src = url;
  return tex;
}

/**
 * Loads a REAL scanned 1980s magazine cover and composites heavy, authentic
 * read-many-times wear & tear: spine staple creases, diagonal reading wrinkles,
 * scuffed paper edges, dog-eared bottom-right corner, dried coffee/soda ring stain,
 * vintage paper yellowing, and Ogden Morrow's subscriber mailing label!
 */
export function loadWeatheredMagazineTexture(url, seed = 1985, options = {}) {
  const w = 384;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#221c18';
  ctx.fillRect(0, 0, w, h);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    ctx.drawImage(img, 0, 0, w, h);
    const rand = mulberry32(seed);

    // 1. Heavy spine fold crease & staple stress ticks along left edge
    const spineGrad = ctx.createLinearGradient(0, 0, 28, 0);
    spineGrad.addColorStop(0, 'rgba(242, 232, 208, 0.65)');
    spineGrad.addColorStop(0.28, 'rgba(28, 20, 14, 0.48)');
    spineGrad.addColorStop(0.58, 'rgba(245, 238, 220, 0.32)');
    spineGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = spineGrad;
    ctx.fillRect(0, 0, 28, h);

    for (let i = 0; i < 22; i++) {
      const sy = 14 + rand() * (h - 28);
      const len = 10 + rand() * 28;
      ctx.strokeStyle = 'rgba(242, 234, 212, 0.72)';
      ctx.lineWidth = 1.2 + rand() * 1.5;
      ctx.beginPath();
      ctx.moveTo(0, sy);
      ctx.lineTo(len, sy + (rand() - 0.5) * 5);
      ctx.stroke();
    }

    // 2. Diagonal reading creases across the real cover
    for (let i = 0; i < 5; i++) {
      ctx.strokeStyle = 'rgba(246, 238, 218, 0.32)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      const x1 = rand() * w;
      const y1 = rand() * h;
      ctx.moveTo(x1, y1);
      ctx.lineTo(x1 + (rand() - 0.5) * 190, y1 + (rand() - 0.5) * 190);
      ctx.stroke();
    }

    // 3. Frayed / scuffed paper edges
    ctx.strokeStyle = 'rgba(236, 225, 198, 0.62)';
    ctx.lineWidth = 6;
    ctx.strokeRect(2, 2, w - 4, h - 4);
    for (let i = 0; i < 160; i++) {
      const edge = Math.floor(rand() * 4);
      let ex = 0;
      let ey = 0;
      if (edge === 0) { ex = rand() * w; ey = rand() * 8; }
      else if (edge === 1) { ex = rand() * w; ey = h - rand() * 8; }
      else if (edge === 2) { ex = rand() * 8; ey = rand() * h; }
      else { ex = w - rand() * 8; ey = rand() * h; }
      ctx.fillStyle = `rgba(235, 223, 196, ${0.28 + rand() * 0.5})`;
      ctx.fillRect(ex, ey, 2 + rand() * 6, 2 + rand() * 4);
    }

    // 4. Dog-eared folded bottom-right corner
    if (options.dogEar !== false) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(w - 58, h);
      ctx.lineTo(w, h - 58);
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fillStyle = '#ddd0b2';
      ctx.fill();
      ctx.strokeStyle = 'rgba(30, 20, 12, 0.62)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(w - 58, h);
      ctx.lineTo(w, h - 58);
      ctx.stroke();
      ctx.restore();
    }

    // 5. Dried coffee / soda ring stain
    if (options.coffeeRing) {
      const cx = options.coffeeRing.x * w;
      const cy = options.coffeeRing.y * h;
      const r = options.coffeeRing.r || 42;
      ctx.save();
      ctx.strokeStyle = 'rgba(92, 54, 24, 0.44)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(65, 34, 14, 0.28)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(cx + 2, cy - 1, r + 3, 0.3, Math.PI * 1.7);
      ctx.stroke();
      ctx.restore();
    }

    // 6. Yellowed vintage patina + surface scuff marks
    ctx.fillStyle = 'rgba(218, 192, 138, 0.12)';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 600; i++) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(245,235,215,0.09)' : 'rgba(35,24,14,0.09)';
      ctx.fillRect(rand() * w, rand() * h, 1 + rand() * 3, 1 + rand() * 2);
    }

    // 7. Old subscriber mailing label
    if (options.mailingLabel) {
      ctx.save();
      ctx.translate(22, h - 66);
      ctx.rotate(-0.045);
      ctx.fillStyle = '#e7dec6';
      ctx.fillRect(0, 0, 118, 42);
      ctx.fillStyle = '#2d2a26';
      ctx.font = 'bold 9px Consolas, monospace';
      ctx.textAlign = 'left';
      ctx.fillText('MORROW, OGDEN', 6, 14);
      ctx.fillText('412 MAPLE DR', 6, 25);
      ctx.fillText('MIDDLETOWN OH 45042', 6, 36);
      ctx.restore();
    }

    tex.needsUpdate = true;
  };
  img.src = url;
  return tex;
}

/**
 * Generates an organic, hand-torn masking tape texture with jagged torn ends,
 * subtle crepe-paper ridges, and slightly uneven translucency.
 */
export function createTornTapeTexture(seed = 1) {
  const w = 256;
  const h = 64;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const rand = mulberry32(seed);

  ctx.clearRect(0, 0, w, h);

  // Build jagged left & right hand-torn edges
  ctx.beginPath();
  const leftEdge = [];
  const rightEdge = [];
  for (let y = 0; y <= h; y += 6) {
    leftEdge.push([12 + rand() * 14, y]);
    rightEdge.push([w - 12 - rand() * 14, y]);
  }
  ctx.moveTo(leftEdge[0][0], leftEdge[0][1]);
  for (let i = 1; i < leftEdge.length; i++) ctx.lineTo(leftEdge[i][0], leftEdge[i][1]);
  for (let i = rightEdge.length - 1; i >= 0; i--) ctx.lineTo(rightEdge[i][0], rightEdge[i][1]);
  ctx.closePath();

  // Warm aged cream masking tape tone
  const grad = ctx.createLinearGradient(0, 0, w, 0);
  grad.addColorStop(0, 'rgba(226, 214, 184, 0.78)');
  grad.addColorStop(0.5, 'rgba(235, 224, 196, 0.86)');
  grad.addColorStop(1, 'rgba(222, 209, 178, 0.76)');
  ctx.fillStyle = grad;
  ctx.fill();

  // Subtle crepe-paper wrinkles & finger-smudge texture inside clip
  ctx.save();
  ctx.clip();
  for (let x = 0; x < w; x += 5) {
    ctx.strokeStyle = rand() > 0.5 ? 'rgba(255,250,235,0.16)' : 'rgba(130,112,82,0.14)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x + (rand() - 0.5) * 3, 0);
    ctx.lineTo(x + (rand() - 0.5) * 3, h);
    ctx.stroke();
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

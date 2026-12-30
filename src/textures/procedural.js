import * as THREE from 'three';

/**
 * Deterministic PRNG so textures look rich and consistent every load.
 */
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

function makeCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return canvas;
}

function configureTexture(tex, repeatX = 1, repeatY = 1, isColor = true) {
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

/**
 * Photorealistic 1980s faux walnut wood paneling (albedo + bump + roughness)
 */
export function createWoodPanelingMaps(repeatX = 4, repeatY = 1) {
  const w = 1024;
  const h = 1024;
  const albedoC = makeCanvas(w, h);
  const bumpC = makeCanvas(w, h);
  const roughC = makeCanvas(w, h);

  const aCtx = albedoC.getContext('2d');
  const bCtx = bumpC.getContext('2d');
  const rCtx = roughC.getContext('2d');

  const rand = mulberry32(1988);
  const planks = 8;
  const plankW = w / planks;

  // Base warm walnut fill
  aCtx.fillStyle = '#4e2f1c';
  aCtx.fillRect(0, 0, w, h);
  bCtx.fillStyle = '#b0b0b0';
  bCtx.fillRect(0, 0, w, h);
  rCtx.fillStyle = '#999999';
  rCtx.fillRect(0, 0, w, h);

  for (let p = 0; p < planks; p++) {
    const x0 = p * plankW;
    const toneShift = (rand() - 0.5) * 20;
    const baseR = Math.round(86 + toneShift);
    const baseG = Math.round(52 + toneShift * 0.65);
    const baseB = Math.round(31 + toneShift * 0.4);

    // Plank gradient
    const grad = aCtx.createLinearGradient(x0, 0, x0 + plankW, 0);
    grad.addColorStop(0, `rgb(${baseR - 14}, ${baseG - 9}, ${baseB - 6})`);
    grad.addColorStop(0.15, `rgb(${baseR}, ${baseG}, ${baseB})`);
    grad.addColorStop(0.55, `rgb(${baseR + 8}, ${baseG + 5}, ${baseB + 3})`);
    grad.addColorStop(0.88, `rgb(${baseR - 4}, ${baseG - 3}, ${baseB - 2})`);
    grad.addColorStop(1, `rgb(${baseR - 18}, ${baseG - 12}, ${baseB - 8})`);
    aCtx.fillStyle = grad;
    aCtx.fillRect(x0, 0, plankW, h);

    // Wood grain streaks
    for (let i = 0; i < 65; i++) {
      const gx = x0 + 6 + rand() * (plankW - 12);
      const dark = rand() > 0.35;
      const alpha = 0.06 + rand() * 0.14;
      aCtx.strokeStyle = dark
        ? `rgba(26, 13, 6, ${alpha})`
        : `rgba(145, 96, 56, ${alpha * 0.7})`;
      aCtx.lineWidth = 0.8 + rand() * 2.4;
      aCtx.beginPath();
      const freq = 0.004 + rand() * 0.008;
      const amp = 1.5 + rand() * 5.0;
      const phase = rand() * Math.PI * 2;
      for (let y = 0; y <= h; y += 16) {
        const dx = Math.sin(y * freq + phase) * amp;
        if (y === 0) aCtx.moveTo(gx + dx, y);
        else aCtx.lineTo(gx + dx, y);
      }
      aCtx.stroke();

      // Subtle bump grain
      bCtx.strokeStyle = dark ? 'rgba(85,85,85,0.22)' : 'rgba(195,195,195,0.16)';
      bCtx.lineWidth = 1.2;
      bCtx.stroke();
    }

    // Occasional wood knot
    if (rand() > 0.45) {
      const kx = x0 + 22 + rand() * (plankW - 44);
      const ky = 80 + rand() * (h - 160);
      const kr = 8 + rand() * 14;
      const kg = aCtx.createRadialGradient(kx, ky, 1, kx, ky, kr);
      kg.addColorStop(0, 'rgba(24, 12, 5, 0.85)');
      kg.addColorStop(0.5, 'rgba(48, 26, 12, 0.45)');
      kg.addColorStop(1, 'rgba(48, 26, 12, 0)');
      aCtx.fillStyle = kg;
      aCtx.beginPath();
      aCtx.ellipse(kx, ky, kr * 0.65, kr * 1.4, 0, 0, Math.PI * 2);
      aCtx.fill();
    }

    // Deep vertical V-groove between panels
    aCtx.fillStyle = '#170c06';
    aCtx.fillRect(x0, 0, 5, h);
    aCtx.fillStyle = 'rgba(165, 112, 68, 0.25)';
    aCtx.fillRect(x0 + 5, 0, 2, h);

    bCtx.fillStyle = '#121212';
    bCtx.fillRect(x0, 0, 6, h);

    rCtx.fillStyle = '#e5e5e5';
    rCtx.fillRect(x0, 0, 6, h);
  }

  return {
    map: configureTexture(new THREE.CanvasTexture(albedoC), repeatX, repeatY, true),
    bumpMap: configureTexture(new THREE.CanvasTexture(bumpC), repeatX, repeatY, false),
    roughnessMap: configureTexture(new THREE.CanvasTexture(roughC), repeatX, repeatY, false),
  };
}

/**
 * Photorealistic 1980s speckled warm brown/oatmeal basement rec-room carpet
 */
export function createCarpetMaps(repeatX = 6, repeatY = 5) {
  const s = 512;
  const albedoC = makeCanvas(s, s);
  const bumpC = makeCanvas(s, s);
  const aCtx = albedoC.getContext('2d');
  const bCtx = bumpC.getContext('2d');
  const rand = mulberry32(1984);

  aCtx.fillStyle = '#5c4a3a';
  aCtx.fillRect(0, 0, s, s);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, s, s);

  const palette = ['#48382b', '#6b5643', '#7d6852', '#3f3024', '#8e7861', '#544234'];
  // Woven tufts
  for (let i = 0; i < 28000; i++) {
    const x = rand() * s;
    const y = rand() * s;
    const w = 1.5 + rand() * 3.0;
    const h = 1.5 + rand() * 3.0;
    aCtx.fillStyle = palette[Math.floor(rand() * palette.length)];
    aCtx.fillRect(x, y, w, h);

    const bv = Math.floor(70 + rand() * 145);
    bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bCtx.fillRect(x, y, w, h);
  }

  // Subtle woven grid lines
  aCtx.strokeStyle = 'rgba(30, 22, 16, 0.08)';
  aCtx.lineWidth = 1;
  for (let i = 0; i < s; i += 8) {
    aCtx.beginPath();
    aCtx.moveTo(i, 0);
    aCtx.lineTo(i, s);
    aCtx.stroke();
    aCtx.beginPath();
    aCtx.moveTo(0, i);
    aCtx.lineTo(s, i);
    aCtx.stroke();
  }

  return {
    map: configureTexture(new THREE.CanvasTexture(albedoC), repeatX, repeatY, true),
    bumpMap: configureTexture(new THREE.CanvasTexture(bumpC), repeatX, repeatY, false),
  };
}

/**
 * 1980s Basement Drop-Ceiling Acoustic Tiles with Aluminum T-Bar Grid
 */
export function createCeilingMaps(repeatX = 5, repeatY = 4) {
  const s = 512;
  const c = makeCanvas(s, s);
  const b = makeCanvas(s, s);
  const ctx = c.getContext('2d');
  const bCtx = b.getContext('2d');
  const rand = mulberry32(1981);

  ctx.fillStyle = '#ddd7cb';
  ctx.fillRect(0, 0, s, s);
  bCtx.fillStyle = '#a0a0a0';
  bCtx.fillRect(0, 0, s, s);

  // Mineral fiber fissures and pinholes
  for (let i = 0; i < 6000; i++) {
    const x = rand() * s;
    const y = rand() * s;
    const sz = 1 + rand() * 2.2;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(130, 122, 110, 0.28)' : 'rgba(255, 252, 245, 0.25)';
    ctx.fillRect(x, y, sz, sz);
    bCtx.fillStyle = rand() > 0.5 ? '#555555' : '#cccccc';
    bCtx.fillRect(x, y, sz, sz);
  }

  // Aluminum T-bar grid (2x2 tiles per repeat)
  ctx.strokeStyle = '#b4aea2';
  ctx.lineWidth = 10;
  ctx.strokeRect(0, 0, s, s);
  ctx.beginPath();
  ctx.moveTo(s / 2, 0);
  ctx.lineTo(s / 2, s);
  ctx.moveTo(0, s / 2);
  ctx.lineTo(s, s / 2);
  ctx.stroke();

  bCtx.strokeStyle = '#ffffff';
  bCtx.lineWidth = 10;
  bCtx.strokeRect(0, 0, s, s);

  return {
    map: configureTexture(new THREE.CanvasTexture(c), repeatX, repeatY, true),
    bumpMap: configureTexture(new THREE.CanvasTexture(b), repeatX, repeatY, false),
  };
}

/**
 * Corduroy / woven fabric texture for the U-shaped 1980s couches
 */
export function createCouchFabricMap(baseHex, ribHex, seed = 42) {
  const s = 256;
  const c = makeCanvas(s, s);
  const b = makeCanvas(s, s);
  const ctx = c.getContext('2d');
  const bCtx = b.getContext('2d');
  const rand = mulberry32(seed);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, s, s);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, s, s);

  // Subtle corduroy / tweed ribs
  for (let x = 0; x < s; x += 6) {
    ctx.fillStyle = ribHex;
    ctx.fillRect(x, 0, 2, s);
    bCtx.fillStyle = '#c8c8c8';
    bCtx.fillRect(x, 0, 2, s);
    bCtx.fillStyle = '#484848';
    bCtx.fillRect(x + 2, 0, 2, s);
  }

  for (let i = 0; i < 4000; i++) {
    const x = rand() * s;
    const y = rand() * s;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.07)';
    ctx.fillRect(x, y, 2, 2);
  }

  return {
    map: configureTexture(new THREE.CanvasTexture(c), 4, 4, true),
    bumpMap: configureTexture(new THREE.CanvasTexture(b), 4, 4, false),
  };
}

/**
 * Rich, painted-style 1980s movie & comic book posters
 */
export function createPosterTexture(preset) {
  const w = 512;
  const h = 768;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  const rand = mulberry32(preset.seed || 100);

  // Background gradient
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  preset.bg.forEach(([stop, color]) => bg.addColorStop(stop, color));
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Starfield / atmospheric dust
  if (preset.stars) {
    for (let i = 0; i < 240; i++) {
      const sx = rand() * w;
      const sy = rand() * h * 0.72;
      const sr = rand() * 1.8;
      ctx.fillStyle = `rgba(255,250,235,${0.35 + rand() * 0.65})`;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Central iconic painted motif per poster theme
  ctx.save();
  if (preset.motif === 'space') {
    // Giant glowing ringed planet + laser blade
    const pg = ctx.createRadialGradient(w * 0.5, h * 0.36, 20, w * 0.5, h * 0.36, 175);
    pg.addColorStop(0, '#ffcf73');
    pg.addColorStop(0.55, '#c94c24');
    pg.addColorStop(1, 'rgba(35,10,30,0)');
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.36, 175, 0, Math.PI * 2);
    ctx.fill();

    // Planet ring
    ctx.strokeStyle = 'rgba(255, 224, 155, 0.75)';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.38, 220, 42, -0.22, 0, Math.PI * 2);
    ctx.stroke();

    // Glowing plasma blade beam
    ctx.shadowColor = '#5ce1ff';
    ctx.shadowBlur = 24;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h * 0.62);
    ctx.lineTo(w * 0.5, h * 0.14);
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Silhouette hero & desert dunes
    ctx.fillStyle = '#0d0914';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.74);
    ctx.quadraticCurveTo(w * 0.3, h * 0.62, w * 0.52, h * 0.68);
    ctx.quadraticCurveTo(w * 0.8, h * 0.74, w, h * 0.65);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();
  } else if (preset.motif === 'fantasy') {
    // Solar Eclipse (Ladyhawke homage!)
    const eg = ctx.createRadialGradient(w * 0.5, h * 0.32, 62, w * 0.5, h * 0.32, 160);
    eg.addColorStop(0, '#ffe89e');
    eg.addColorStop(0.3, '#e87a24');
    eg.addColorStop(1, 'rgba(30, 14, 34, 0)');
    ctx.fillStyle = eg;
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.32, 160, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0e0a16';
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.32, 64, 0, Math.PI * 2);
    ctx.fill();

    // Hawk wings silhouette
    ctx.fillStyle = '#181020';
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h * 0.42);
    ctx.quadraticCurveTo(w * 0.2, h * 0.24, w * 0.08, h * 0.44);
    ctx.quadraticCurveTo(w * 0.3, h * 0.46, w * 0.5, h * 0.5);
    ctx.quadraticCurveTo(w * 0.7, h * 0.46, w * 0.92, h * 0.44);
    ctx.quadraticCurveTo(w * 0.8, h * 0.24, w * 0.5, h * 0.42);
    ctx.fill();

    // Medieval castle spires
    ctx.fillStyle = '#0c0814';
    ctx.fillRect(0, h * 0.64, w, h * 0.36);
    for (let i = 0; i < 5; i++) {
      const tx = 80 + i * 85;
      const th = 70 + (i % 2) * 55;
      ctx.fillRect(tx, h * 0.64 - th, 36, th);
      ctx.beginPath();
      ctx.moveTo(tx - 6, h * 0.64 - th);
      ctx.lineTo(tx + 18, h * 0.64 - th - 42);
      ctx.lineTo(tx + 42, h * 0.64 - th);
      ctx.fill();
    }
  } else if (preset.motif === 'cyberpunk') {
    // Neon skyscrapers & rain grid
    for (let i = 0; i < 11; i++) {
      const bx = i * 48 - 10;
      const bh = 220 + rand() * 320;
      ctx.fillStyle = i % 2 === 0 ? '#111626' : '#18112a';
      ctx.fillRect(bx, h - bh, 52, bh);
      // Lit skyscraper windows
      for (let wy = h - bh + 18; wy < h - 180; wy += 16) {
        if (rand() > 0.45) {
          ctx.fillStyle = rand() > 0.5 ? 'rgba(65, 224, 255, 0.75)' : 'rgba(255, 110, 180, 0.75)';
          ctx.fillRect(bx + 8 + rand() * 22, wy, 14, 5);
        }
      }
    }
    // Neon sun/horizon glow
    const ng = ctx.createRadialGradient(w * 0.5, h * 0.52, 10, w * 0.5, h * 0.52, 200);
    ng.addColorStop(0, 'rgba(255, 65, 150, 0.85)');
    ng.addColorStop(0.5, 'rgba(60, 210, 255, 0.35)');
    ng.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = ng;
    ctx.fillRect(0, h * 0.2, w, h * 0.55);
  } else if (preset.motif === 'dragon') {
    // Fiery cavern glow + red dragon silhouette
    const fg = ctx.createRadialGradient(w * 0.5, h * 0.45, 20, w * 0.5, h * 0.45, 230);
    fg.addColorStop(0, '#ffea75');
    fg.addColorStop(0.45, '#d9381e');
    fg.addColorStop(1, 'rgba(22, 6, 8, 0)');
    ctx.fillStyle = fg;
    ctx.fillRect(0, 0, w, h);

    // Stylized dragon head & wings
    ctx.fillStyle = '#22080a';
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h * 0.22);
    ctx.lineTo(w * 0.12, h * 0.14);
    ctx.lineTo(w * 0.22, h * 0.48);
    ctx.lineTo(w * 0.5, h * 0.38);
    ctx.lineTo(w * 0.78, h * 0.48);
    ctx.lineTo(w * 0.88, h * 0.14);
    ctx.closePath();
    ctx.fill();

    // Glowing yellow eyes
    ctx.fillStyle = '#fff066';
    ctx.beginPath();
    ctx.arc(w * 0.46, h * 0.31, 6, 0, Math.PI * 2);
    ctx.arc(w * 0.54, h * 0.31, 6, 0, Math.PI * 2);
    ctx.fill();
  } else if (preset.motif === 'synth') {
    // Rush 2112 / 80s rock pentagram-star & sunset grid
    ctx.strokeStyle = '#ff5470';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.4, 145, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = ((i * 144 - 90) * Math.PI) / 180;
      const x = w * 0.5 + Math.cos(a) * 140;
      const y = h * 0.4 + Math.sin(a) * 140;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();
  } else {
    // Comic / Wargames CRT vector globe
    ctx.strokeStyle = '#48ffb8';
    ctx.lineWidth = 2.5;
    for (let r = 35; r <= 165; r += 32) {
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.42, 165, r * 0.7, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.42, r, 145, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.restore();

  // Vintage poster border
  ctx.strokeStyle = 'rgba(255, 240, 210, 0.45)';
  ctx.lineWidth = 6;
  ctx.strokeRect(18, 18, w - 36, h - 36);

  // Title typography
  ctx.textAlign = 'center';
  ctx.fillStyle = preset.titleColor || '#f7d88b';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
  ctx.shadowBlur = 12;
  ctx.font = 'bold 54px Georgia, serif';
  ctx.fillText(preset.title, w / 2, h * 0.83);

  if (preset.subtitle) {
    ctx.font = '600 20px Consolas, monospace';
    ctx.fillStyle = 'rgba(255, 245, 225, 0.85)';
    ctx.fillText(preset.subtitle, w / 2, h * 0.885);
  }

  // Tiny movie billing block at bottom
  ctx.shadowBlur = 0;
  ctx.font = '11px Consolas, monospace';
  ctx.fillStyle = 'rgba(255, 245, 225, 0.5)';
  ctx.fillText('A CLASSIC 1980S MOTION PICTURE • DOLBY STEREO • 70MM', w / 2, h * 0.945);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Animated / Switchable Arcade CRT & Marquee Generators
 */
export function createArcadeMarqueeTexture(title, accent1, accent2) {
  const c = makeCanvas(512, 160);
  const ctx = c.getContext('2d');

  const g = ctx.createLinearGradient(0, 0, 512, 160);
  g.addColorStop(0, '#090714');
  g.addColorStop(0.5, accent1);
  g.addColorStop(1, '#090714');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 160);

  // Retro neon stripe
  ctx.fillStyle = accent2;
  ctx.fillRect(0, 14, 512, 8);
  ctx.fillRect(0, 138, 512, 8);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = accent2;
  ctx.shadowBlur = 18;
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 54px Impact, Arial Black, sans-serif';
  ctx.fillText(title, 256, 82);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Live-updating canvas texture for an arcade cabinet CRT attract-mode screen
 */
export function createArcadeScreenAnimator(gameId, primaryColor, secondaryColor) {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;

  function draw(t) {
    ctx.fillStyle = '#05060d';
    ctx.fillRect(0, 0, 256, 256);

    // Header score bar
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px Consolas, monospace';
    ctx.textAlign = 'left';
    ctx.fillText('1UP  042850', 14, 22);
    ctx.textAlign = 'right';
    ctx.fillStyle = primaryColor;
    ctx.fillText('HI 999990', 242, 22);

    if (gameId === 'tron') {
      // Classic Bally Midway TRON Light Cycles attract mode
      ctx.strokeStyle = 'rgba(30, 140, 230, 0.35)';
      ctx.lineWidth = 1;
      for (let g = 32; g < 240; g += 24) {
        ctx.beginPath(); ctx.moveTo(g, 32); ctx.lineTo(g, 230); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(16, g); ctx.lineTo(240, g); ctx.stroke();
      }
      const p = (t * 60) % 160;
      ctx.strokeStyle = '#38f0ff';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(40, 190); ctx.lineTo(40 + Math.min(p, 110), 190);
      if (p > 110) ctx.lineTo(150, 190 - (p - 110));
      ctx.stroke();
      ctx.strokeStyle = '#ff7b29';
      ctx.beginPath();
      ctx.moveTo(216, 70); ctx.lineTo(216 - Math.min(p, 110), 70);
      if (p > 110) ctx.lineTo(106, 70 + (p - 110));
      ctx.stroke();
    } else if (gameId === 'joust') {
      // Lava floor + platforms + flying knights
      ctx.fillStyle = '#d94416';
      ctx.fillRect(0, 232, 256, 24);
      ctx.fillStyle = '#b57b3b';
      ctx.fillRect(20, 180, 90, 8);
      ctx.fillRect(145, 145, 95, 8);
      ctx.fillRect(70, 96, 110, 8);
      const kx = ((t * 55) % 240) + 8;
      const ky = 120 + Math.sin(t * 4) * 26;
      ctx.fillStyle = '#ffd94a';
      ctx.fillRect(kx - 10, ky - 8, 20, 14);
      ctx.fillStyle = '#ff5252';
      ctx.fillRect(256 - kx - 10, 80 + Math.cos(t * 3.2) * 18, 20, 14);
    } else if (gameId === 'pacman') {
      // Blue maze walls + dots + yellow Pac-Man
      ctx.strokeStyle = '#2b5cff';
      ctx.lineWidth = 4;
      ctx.strokeRect(20, 40, 216, 186);
      ctx.strokeRect(52, 72, 56, 40);
      ctx.strokeRect(148, 72, 56, 40);
      ctx.strokeRect(76, 144, 104, 42);
      ctx.fillStyle = '#ffe599';
      for (let x = 36; x <= 220; x += 22) {
        ctx.fillRect(x, 56, 4, 4);
        ctx.fillRect(x, 206, 4, 4);
      }
      const px = 40 + ((t * 42) % 176);
      ctx.fillStyle = '#ffe600';
      ctx.beginPath();
      const mouth = 0.25 + Math.abs(Math.sin(t * 9)) * 0.35;
      ctx.arc(px, 128, 11, mouth, Math.PI * 2 - mouth);
      ctx.lineTo(px, 128);
      ctx.fill();
      ctx.fillStyle = '#ff3864';
      ctx.fillRect(220 - ((t * 34) % 170), 120, 16, 16);
    } else if (gameId === 'tempest') {
      // Vector neon web tunnel
      ctx.strokeStyle = primaryColor;
      ctx.lineWidth = 2;
      const cx = 128;
      const cy = 136;
      for (let ring = 0; ring < 5; ring++) {
        const scale = ((ring * 0.2 + (t * 0.25) % 0.2) + 0.15);
        ctx.beginPath();
        for (let i = 0; i <= 8; i++) {
          const a = (i / 8) * Math.PI * 2 + t * 0.3;
          const x = cx + Math.cos(a) * 95 * scale;
          const y = cy + Math.sin(a) * 85 * scale;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + t * 0.3;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * 18, cy + Math.sin(a) * 16);
        ctx.lineTo(cx + Math.cos(a) * 95, cy + Math.sin(a) * 85);
        ctx.stroke();
      }
    } else {
      // Space shooter (Galaga / Defender / Robotron)
      for (let i = 0; i < 18; i++) {
        ctx.fillStyle = i % 2 === 0 ? primaryColor : secondaryColor;
        const ex = 32 + (i % 6) * 36 + Math.sin(t * 2 + i) * 10;
        const ey = 54 + Math.floor(i / 6) * 32 + Math.cos(t * 2.5 + i) * 6;
        ctx.fillRect(ex - 7, ey - 5, 14, 10);
      }
      // Player ship + laser
      const sx = 128 + Math.sin(t * 1.9) * 82;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(sx - 10, 206, 20, 10);
      ctx.fillRect(sx - 3, 198, 6, 8);
      const ly = 196 - ((t * 260) % 150);
      ctx.fillStyle = secondaryColor;
      ctx.fillRect(sx - 2, ly, 4, 14);
    }

    // Blinking INSERT COIN
    if (Math.floor(t * 2) % 2 === 0) {
      ctx.fillStyle = '#ffe66d';
      ctx.font = 'bold 13px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillText('INSERT COIN', 128, 246);
    }

    // Subtle CRT scanlines
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    for (let y = 0; y < 256; y += 4) {
      ctx.fillRect(0, y, 256, 1.5);
    }

    tex.needsUpdate = true;
  }

  draw(0);
  return { texture: tex, update: draw };
}

/**
 * Switchable RCA CRT Television screen animator
 */
export function createTVScreenAnimator() {
  const c = makeCanvas(512, 384);
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;

  const channels = [
    { name: 'CH 3 · INTELLIVISION', mode: 'console' },
    { name: 'LASERDISC · LADYHAWKE (1985)', mode: 'movie' },
    { name: 'OASIS · ANORAK ALMANAC', mode: 'almanac' },
    { name: 'BETAMAX · TRACKING', mode: 'static' },
  ];
  let channelIndex = 0;

  function setChannel(idx) {
    channelIndex = ((idx % channels.length) + channels.length) % channels.length;
    return channels[channelIndex].name;
  }

  function nextChannel() {
    return setChannel(channelIndex + 1);
  }

  function getChannelName() {
    return channels[channelIndex].name;
  }

  function update(t) {
    const mode = channels[channelIndex].mode;

    if (mode === 'console') {
      // Classic Intellivision / Atari 2600 dungeon adventure screen
      ctx.fillStyle = '#18244a';
      ctx.fillRect(0, 0, 512, 384);
      ctx.fillStyle = '#48a842';
      ctx.fillRect(36, 48, 440, 276);
      ctx.fillStyle = '#18244a';
      ctx.fillRect(72, 84, 368, 204);
      // Pixel castle & hero
      ctx.fillStyle = '#f2d14b';
      ctx.fillRect(216, 118, 80, 64);
      ctx.fillStyle = '#18244a';
      ctx.fillRect(244, 148, 24, 34);
      const px = 256 + Math.sin(t * 2.2) * 110;
      const py = 232 + Math.cos(t * 3.1) * 26;
      ctx.fillStyle = '#ff6b4a';
      ctx.fillRect(px - 10, py - 10, 20, 20);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 20px Consolas, monospace';
      ctx.textAlign = 'left';
      ctx.fillText('ADVENTURE  SCORE: 01980', 36, 36);
    } else if (mode === 'movie') {
      // Moody 1985 twilight cinema widescreen frame
      const g = ctx.createLinearGradient(0, 0, 0, 384);
      g.addColorStop(0, '#131630');
      g.addColorStop(0.55, '#59334d');
      g.addColorStop(1, '#120d16');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 512, 384);
      // Letterbox bars
      ctx.fillStyle = '#050507';
      ctx.fillRect(0, 0, 512, 46);
      ctx.fillRect(0, 338, 512, 46);
      // Glowing sunset eclipse
      ctx.fillStyle = '#ffb55a';
      ctx.beginPath();
      ctx.arc(256 + Math.sin(t * 0.4) * 12, 165, 52, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#120c18';
      ctx.beginPath();
      ctx.arc(256 + Math.sin(t * 0.4) * 12, 165, 44, 0, Math.PI * 2);
      ctx.fill();
      // Subtitles
      ctx.fillStyle = '#f5e89a';
      ctx.font = 'italic 18px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('"Always together, eternally apart..."', 256, 316);
    } else if (mode === 'almanac') {
      // Phosphor green terminal
      ctx.fillStyle = '#051409';
      ctx.fillRect(0, 0, 512, 384);
      ctx.fillStyle = '#48ff82';
      ctx.font = '18px Consolas, monospace';
      ctx.textAlign = 'left';
      const lines = [
        'ANORAK\'S ALMANAC // VER 1.988',
        '------------------------------------',
        '> LOCATING COPPER KEY CLUES...',
        '> THREE HIDDEN KEYS OPEN THREE',
        '> SECRET GATES...',
        '> HALLIDAY FAVORITES: RUSH, D&D,',
        '> JOUST, WARGAMES, LADYHAWKE',
        `> UPTIME: ${Math.floor(t * 10)} TICKS_`,
      ];
      lines.forEach((line, i) => {
        ctx.fillText(line, 28, 58 + i * 36);
      });
    } else {
      // Vintage VHS / Betamax static snow
      ctx.fillStyle = '#14171f';
      ctx.fillRect(0, 0, 512, 384);
      for (let i = 0; i < 420; i++) {
        const v = 50 + Math.floor(Math.random() * 190);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(Math.random() * 512, Math.random() * 384, 18, 3);
      }
      ctx.fillStyle = '#3ef57b';
      ctx.font = 'bold 26px Consolas, monospace';
      ctx.textAlign = 'left';
      ctx.fillText('PLAY ▶  SP   00:42:18', 28, 52);
    }

    // Subtle CRT scanlines + vignette
    ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
    for (let y = 0; y < 384; y += 4) {
      ctx.fillRect(0, y, 512, 1.5);
    }
    const vig = ctx.createRadialGradient(256, 192, 120, 256, 192, 290);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,0.45)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, 512, 384);

    tex.needsUpdate = true;
  }

  update(0);
  return { texture: tex, update, nextChannel, getChannelName };
}

/**
 * Vintage 1980s brushed-aluminum stereo receiver faceplate with glowing amber/cyan meters
 */
export function createStereoFaceplateTexture() {
  const c = makeCanvas(512, 160);
  const ctx = c.getContext('2d');

  // Brushed silver aluminum
  const g = ctx.createLinearGradient(0, 0, 0, 160);
  g.addColorStop(0, '#c8ccd0');
  g.addColorStop(0.5, '#9ca2a8');
  g.addColorStop(1, '#777c82');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 160);

  // Dark glass tuner window
  ctx.fillStyle = '#0c1118';
  ctx.fillRect(24, 22, 464, 58);

  // Glowing amber VU meters
  ctx.fillStyle = '#ffb84d';
  ctx.fillRect(36, 32, 68, 38);
  ctx.fillRect(114, 32, 68, 38);
  ctx.strokeStyle = '#1b1106';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(70, 68);
  ctx.lineTo(86, 38);
  ctx.moveTo(148, 68);
  ctx.lineTo(156, 36);
  ctx.stroke();

  // Glowing cyan FM frequency scale
  ctx.fillStyle = '#5ee8ff';
  ctx.font = 'bold 14px Consolas, monospace';
  ctx.fillText('FM  88   92   96  100  104  108 MHz', 202, 50);
  ctx.fillStyle = '#ff4a38';
  ctx.fillRect(312, 28, 4, 46);

  // Rotary knobs along bottom
  for (let i = 0; i < 6; i++) {
    const kx = 54 + i * 78;
    ctx.fillStyle = '#2c3035';
    ctx.beginPath();
    ctx.arc(kx, 118, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d4d8dc';
    ctx.beginPath();
    ctx.arc(kx, 118, 17, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Dragon Magazine / AD&D Rulebook cover texture
 */
export function createMagazineCoverTexture(title, accent, subtitle) {
  const c = makeCanvas(256, 340);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#1a1423';
  ctx.fillRect(0, 0, 256, 340);

  const g = ctx.createRadialGradient(128, 185, 10, 128, 185, 120);
  g.addColorStop(0, accent);
  g.addColorStop(1, '#120c18');
  ctx.fillStyle = g;
  ctx.fillRect(16, 72, 224, 244);

  ctx.fillStyle = '#f2e8cf';
  ctx.fillRect(0, 0, 256, 62);
  ctx.fillStyle = '#a81e1e';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 128, 44);

  ctx.fillStyle = '#fff4d6';
  ctx.font = 'bold 16px Consolas, monospace';
  ctx.fillText(subtitle, 128, 304);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

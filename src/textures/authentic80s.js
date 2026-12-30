import * as THREE from 'three';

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
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function toTex(canvas, isColor = true, repeatX = 1, repeatY = 1) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 8;
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

/**
 * Rich walnut / oak furniture woodgrain (albedo + bump) so tables, speakers,
 * bookshelves, and TV cabinets look like real oiled 1980s wood, never flat plastic.
 */
export function createFurnitureWoodMaps(baseRgb = [96, 56, 30], seed = 707) {
  const w = 512;
  const h = 512;
  const aC = makeCanvas(w, h);
  const bC = makeCanvas(w, h);
  const aCtx = aC.getContext('2d');
  const bCtx = bC.getContext('2d');
  const rand = mulberry32(seed);

  aCtx.fillStyle = `rgb(${baseRgb[0]},${baseRgb[1]},${baseRgb[2]})`;
  aCtx.fillRect(0, 0, w, h);
  bCtx.fillStyle = '#888888';
  bCtx.fillRect(0, 0, w, h);

  // Flowing organic grain fibers
  for (let i = 0; i < 240; i++) {
    const y0 = rand() * h;
    const dark = rand() > 0.35;
    const alpha = 0.05 + rand() * 0.14;
    aCtx.strokeStyle = dark
      ? `rgba(22, 10, 4, ${alpha})`
      : `rgba(175, 118, 72, ${alpha * 0.7})`;
    aCtx.lineWidth = 0.8 + rand() * 2.8;
    bCtx.strokeStyle = dark ? 'rgba(55,55,55,0.2)' : 'rgba(190,190,190,0.18)';
    bCtx.lineWidth = aCtx.lineWidth;

    const freq = 0.006 + rand() * 0.01;
    const amp = 2 + rand() * 7;
    const phase = rand() * Math.PI * 2;
    aCtx.beginPath();
    bCtx.beginPath();
    for (let x = 0; x <= w; x += 12) {
      const dy = Math.sin(x * freq + phase) * amp;
      if (x === 0) {
        aCtx.moveTo(x, y0 + dy);
        bCtx.moveTo(x, y0 + dy);
      } else {
        aCtx.lineTo(x, y0 + dy);
        bCtx.lineTo(x, y0 + dy);
      }
    }
    aCtx.stroke();
    bCtx.stroke();
  }

  // Subtle furniture patina & edge wear
  const vig = aCtx.createRadialGradient(w / 2, h / 2, 90, w / 2, h / 2, 340);
  vig.addColorStop(0, 'rgba(255,220,180,0.06)');
  vig.addColorStop(1, 'rgba(15,8,4,0.18)');
  aCtx.fillStyle = vig;
  aCtx.fillRect(0, 0, w, h);

  return {
    map: toTex(aC, true, 1, 1),
    bumpMap: toTex(bC, false, 1, 1),
  };
}

/**
 * Classic 1970s/1980s Herculon Plaid Sofa Upholstery (quintessential suburban basement couch!)
 */
export function createHerculonPlaidMaps(seed = 1979) {
  const s = 512;
  const aC = makeCanvas(s, s);
  const bC = makeCanvas(s, s);
  const ctx = aC.getContext('2d');
  const bCtx = bC.getContext('2d');
  const rand = mulberry32(seed);

  ctx.fillStyle = '#6c4f35';
  ctx.fillRect(0, 0, s, s);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, s, s);

  const stripes = [
    { pos: 0, w: 38, col: 'rgba(62, 38, 22, 0.55)' },
    { pos: 46, w: 12, col: 'rgba(186, 114, 42, 0.5)' },
    { pos: 64, w: 6, col: 'rgba(220, 185, 128, 0.45)' },
    { pos: 96, w: 48, col: 'rgba(84, 72, 42, 0.48)' },
    { pos: 158, w: 16, col: 'rgba(148, 56, 32, 0.45)' },
    { pos: 192, w: 34, col: 'rgba(46, 30, 18, 0.52)' },
  ];

  for (let rep = 0; rep < 2; rep++) {
    const off = rep * 256;
    stripes.forEach((st) => {
      ctx.fillStyle = st.col;
      ctx.fillRect(off + st.pos, 0, st.w, s);
      ctx.fillRect(0, off + st.pos, s, st.w);
    });
  }

  // Heavy woven tweed fiber texture
  for (let y = 0; y < s; y += 3) {
    for (let x = 0; x < s; x += 3) {
      const bright = (x + y) % 6 === 0;
      ctx.fillStyle = bright ? 'rgba(255,245,225,0.06)' : 'rgba(18,12,8,0.08)';
      ctx.fillRect(x, y, 2, 2);
      const bv = bright ? 155 : 95;
      bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bCtx.fillRect(x, y, 2, 2);
    }
  }

  // Slight lived-in fabric wear
  for (let i = 0; i < 1200; i++) {
    ctx.fillStyle = rand() > 0.5 ? 'rgba(230,210,185,0.04)' : 'rgba(20,14,10,0.05)';
    ctx.fillRect(rand() * s, rand() * s, 4, 2);
  }

  return {
    map: toTex(aC, true, 3, 3),
    bumpMap: toTex(bC, false, 3, 3),
  };
}

/**
 * Multi-stripe 1980s crocheted granny-square afghan throw blanket
 */
export function createAfghanTexture() {
  const s = 256;
  const c = makeCanvas(s, s);
  const ctx = c.getContext('2d');
  const bands = ['#c85a24', '#d9a438', '#4b5932', '#6b2e1e', '#e5d3ad', '#3b2416'];
  for (let y = 0; y < s; y += 16) {
    ctx.fillStyle = bands[(y / 16) % bands.length];
    ctx.fillRect(0, y, s, 16);
    // Yarn knit stitch pattern
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    for (let x = 0; x < s; x += 8) {
      ctx.fillRect(x, y + 3, 4, 4);
      ctx.fillRect(x + 4, y + 9, 4, 4);
    }
  }
  return toTex(c, true, 1, 1);
}

/**
 * Helper to paint authentic magazine wear & tear:
 * spine creases, yellowed edge scuffing, corner dog-ear fold, coffee ring stain,
 * subtle wrinkles, and faded paper sheen.
 */
function applyMagazineWear(ctx, w, h, seed, options = {}) {
  const rand = mulberry32(seed);

  // 1. Spine crease & staple stress lines along left edge
  const spineGrad = ctx.createLinearGradient(0, 0, 26, 0);
  spineGrad.addColorStop(0, 'rgba(240, 232, 212, 0.55)');
  spineGrad.addColorStop(0.28, 'rgba(35, 25, 18, 0.45)');
  spineGrad.addColorStop(0.55, 'rgba(245, 238, 220, 0.3)');
  spineGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = spineGrad;
  ctx.fillRect(0, 0, 26, h);

  // Horizontal spine stress ticks
  for (let i = 0; i < 18; i++) {
    const sy = 16 + rand() * (h - 32);
    const len = 10 + rand() * 24;
    ctx.strokeStyle = 'rgba(242, 234, 214, 0.65)';
    ctx.lineWidth = 1.2 + rand() * 1.4;
    ctx.beginPath();
    ctx.moveTo(0, sy);
    ctx.lineTo(len, sy + (rand() - 0.5) * 4);
    ctx.stroke();
  }

  // 2. Diagonal reading creases across the cover
  for (let i = 0; i < 4; i++) {
    ctx.strokeStyle = 'rgba(245, 238, 222, 0.24)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    const x1 = rand() * w;
    const y1 = rand() * h;
    ctx.moveTo(x1, y1);
    ctx.lineTo(x1 + (rand() - 0.5) * 180, y1 + (rand() - 0.5) * 180);
    ctx.stroke();
  }

  // 3. Scuffed / frayed paper edges (white-cream paper showing through worn ink)
  ctx.strokeStyle = 'rgba(235, 224, 198, 0.55)';
  ctx.lineWidth = 6;
  ctx.strokeRect(2, 2, w - 4, h - 4);
  for (let i = 0; i < 140; i++) {
    const edge = Math.floor(rand() * 4);
    let ex = 0;
    let ey = 0;
    if (edge === 0) { ex = rand() * w; ey = rand() * 8; }
    else if (edge === 1) { ex = rand() * w; ey = h - rand() * 8; }
    else if (edge === 2) { ex = rand() * 8; ey = rand() * h; }
    else { ex = w - rand() * 8; ey = rand() * h; }
    ctx.fillStyle = `rgba(232, 220, 194, ${0.25 + rand() * 0.45})`;
    ctx.fillRect(ex, ey, 2 + rand() * 6, 2 + rand() * 4);
  }

  // 4. Dog-eared bottom-right corner crease
  if (options.dogEar !== false) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(w - 58, h);
    ctx.lineTo(w, h - 58);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fillStyle = '#ddd0b2';
    ctx.fill();
    // Fold shadow
    ctx.strokeStyle = 'rgba(30, 20, 12, 0.55)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(w - 58, h);
    ctx.lineTo(w, h - 58);
    ctx.stroke();
    ctx.restore();
  }

  // 5. Optional dried soda / coffee ring stain
  if (options.coffeeRing) {
    const cx = options.coffeeRing.x * w;
    const cy = options.coffeeRing.y * h;
    const r = options.coffeeRing.r || 42;
    ctx.save();
    ctx.strokeStyle = 'rgba(92, 54, 24, 0.38)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(65, 34, 14, 0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx + 2, cy - 1, r + 3, 0.3, Math.PI * 1.7);
    ctx.stroke();
    ctx.restore();
  }

  // 6. Yellowed vintage paper age wash + scuff speckles
  ctx.fillStyle = 'rgba(218, 192, 138, 0.11)';
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 650; i++) {
    ctx.fillStyle = rand() > 0.5 ? 'rgba(245,235,215,0.08)' : 'rgba(35,24,14,0.08)';
    ctx.fillRect(rand() * w, rand() * h, 1 + rand() * 3, 1 + rand() * 2);
  }

  // 7. Old subscriber mailing label in bottom-left
  if (options.mailingLabel) {
    ctx.save();
    ctx.translate(22, h - 64);
    ctx.rotate(-0.04);
    ctx.fillStyle = '#e7dec6';
    ctx.fillRect(0, 0, 118, 42);
    ctx.fillStyle = '#33302b';
    ctx.font = 'bold 9px Consolas, monospace';
    ctx.textAlign = 'left';
    ctx.fillText('MORROW, OGDEN', 6, 14);
    ctx.fillText('412 MAPLE DR', 6, 25);
    ctx.fillText('MIDDLETOWN OH 45042', 6, 36);
    ctx.restore();
  }
}

/**
 * Heavily read, weathered 1980s magazines for the coffee table
 */
export function createWornMagazineTexture(kind) {
  const w = 384;
  const h = 512;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  if (kind === 'dragon') {
    // DRAGON Magazine #100 (August 1985 — iconic TSR tabletop magazine!)
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#1e162e');
    g.addColorStop(0.55, '#6e2219');
    g.addColorStop(1, '#1c1012');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Classic yellow/red masthead
    ctx.fillStyle = '#f5d24c';
    ctx.font = '900 76px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.strokeStyle = '#6b120e';
    ctx.lineWidth = 6;
    ctx.strokeText('DRAGON', w / 2 + 4, 82);
    ctx.fillText('DRAGON', w / 2 + 4, 82);

    ctx.fillStyle = '#fff3cf';
    ctx.font = 'bold 13px Consolas, monospace';
    ctx.fillText('ISSUE #100 · AUGUST 1985 · $3.50 · TSR INC.', w / 2, 106);

    // Painted fiery dragon silhouette
    const glow = ctx.createRadialGradient(w * 0.52, h * 0.55, 16, w * 0.52, h * 0.55, 145);
    glow.addColorStop(0, '#ffe878');
    glow.addColorStop(0.5, '#d43a1a');
    glow.addColorStop(1, 'rgba(30,10,12,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(24, 120, w - 48, 280);

    ctx.fillStyle = '#1d0a0c';
    ctx.beginPath();
    ctx.moveTo(w * 0.52, 175);
    ctx.lineTo(64, 155);
    ctx.lineTo(95, 310);
    ctx.lineTo(w * 0.52, 265);
    ctx.lineTo(w - 95, 310);
    ctx.lineTo(w - 64, 155);
    ctx.closePath();
    ctx.fill();

    // Cover callouts
    ctx.fillStyle = '#fff4c4';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('• UNEARTHED ARCANA PREVIEW', 26, 378);
    ctx.fillText('• GREYHAWK CAMPAIGN TIPS', 26, 404);
    ctx.fillText('• NEW MAGIC ITEMS & SPELLS', 26, 430);

    applyMagazineWear(ctx, w, h, 8501, {
      dogEar: true,
      coffeeRing: { x: 0.72, y: 0.68, r: 44 },
      mailingLabel: true,
    });
  } else if (kind === 'starlog') {
    // STARLOG Magazine #94 (1985 — Sci-Fi Movie Magazine)
    ctx.fillStyle = '#0c162b';
    ctx.fillRect(0, 0, w, h);

    // Classic bold white/cyan STARLOG masthead
    ctx.fillStyle = '#e8382c';
    ctx.fillRect(0, 0, w, 96);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 72px Impact, Arial Black, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('STARLOG', w / 2, 74);

    // Sci-fi spaceship art
    const sg = ctx.createRadialGradient(w / 2, 275, 18, w / 2, 275, 140);
    sg.addColorStop(0, '#72e6ff');
    sg.addColorStop(0.55, '#1c4f9c');
    sg.addColorStop(1, '#091122');
    ctx.fillStyle = sg;
    ctx.fillRect(20, 114, w - 40, 290);

    ctx.fillStyle = '#e6edf7';
    ctx.beginPath();
    ctx.ellipse(w / 2, 260, 110, 26, -0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff6d38';
    ctx.fillRect(w / 2 - 48, 254, 96, 8);

    ctx.fillStyle = '#ffde59';
    ctx.font = 'bold 21px Impact, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('LADYHAWKE ON SET!', 26, 434);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 15px Consolas, monospace';
    ctx.fillText('BACK TO THE FUTURE • BLADE RUNNER', 26, 460);
    ctx.fillText('ISSUE #94 • MAY 1985 • $2.95', 26, 484);

    applyMagazineWear(ctx, w, h, 8502, {
      dogEar: true,
      coffeeRing: { x: 0.28, y: 0.34, r: 36 },
      mailingLabel: false,
    });
  } else {
    // ELECTRONIC GAMES Magazine (1983 — Arcade & Atari/Intellivision Bible)
    ctx.fillStyle = '#181024';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#f2c230';
    ctx.font = '900 44px Impact, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ELECTRONIC', w / 2, 52);
    ctx.fillStyle = '#38d9ff';
    ctx.font = '900 60px Impact, sans-serif';
    ctx.fillText('GAMES', w / 2, 108);

    // Pixel arcade cabinet illustration
    ctx.strokeStyle = '#ff4d94';
    ctx.lineWidth = 4;
    ctx.strokeRect(48, 134, w - 96, 220);
    ctx.fillStyle = '#090b16';
    ctx.fillRect(52, 138, w - 104, 212);
    ctx.fillStyle = '#ffe600';
    ctx.beginPath();
    ctx.arc(138, 240, 34, 0.3, Math.PI * 2 - 0.3);
    ctx.lineTo(138, 240);
    ctx.fill();
    ctx.fillStyle = '#ff385c';
    ctx.fillRect(218, 214, 48, 52);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px Impact, sans-serif';
    ctx.fillText('MASTERING JOUST & ROBOTRON!', w / 2, 396);
    ctx.fillStyle = '#ffe066';
    ctx.font = 'bold 15px Consolas, monospace';
    ctx.fillText('ATARI 2600 vs INTELLIVISION', w / 2, 426);
    ctx.fillText('VOL. 2 NO. 14 • 1983 • $2.95', w / 2, 454);

    applyMagazineWear(ctx, w, h, 8503, { dogEar: true, mailingLabel: true });
  }

  return toTex(c, true);
}

/**
 * Open AD&D S1: Tomb of Horrors Dungeon Module spread (two pages with blue dungeon map & pencil notes)
 */
export function createOpenRPGSpreadTexture() {
  const w = 512;
  const h = 340;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  // Aged cream paper
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(0, 0, w, h);

  // Center fold shadow
  const fold = ctx.createLinearGradient(w / 2 - 22, 0, w / 2 + 22, 0);
  fold.addColorStop(0, 'rgba(0,0,0,0)');
  fold.addColorStop(0.5, 'rgba(38,26,14,0.38)');
  fold.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = fold;
  ctx.fillRect(w / 2 - 22, 0, 44, h);

  // Left Page: Iconic TSR Blue Graph-Paper Dungeon Map
  ctx.fillStyle = '#2d6ea3';
  ctx.fillRect(18, 20, 218, 300);
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 1;
  for (let x = 18; x <= 236; x += 14) {
    ctx.beginPath();
    ctx.moveTo(x, 20);
    ctx.lineTo(x, 320);
    ctx.stroke();
  }
  for (let y = 20; y <= 320; y += 14) {
    ctx.beginPath();
    ctx.moveTo(18, y);
    ctx.lineTo(236, y);
    ctx.stroke();
  }
  // White dungeon rooms & corridors
  ctx.fillStyle = '#e8f3fa';
  ctx.fillRect(46, 48, 70, 56);
  ctx.fillRect(74, 104, 14, 70);
  ctx.fillRect(46, 174, 126, 42);
  ctx.fillRect(144, 90, 56, 84);
  ctx.fillRect(88, 216, 42, 70);
  ctx.fillStyle = '#183b5c';
  ctx.font = 'bold 11px Consolas, monospace';
  ctx.fillText('TOMB OF HORRORS (S1)', 34, 38);

  // Right Page: Room Key text + handwritten pencil margin notes
  ctx.fillStyle = '#2a221a';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText('AREA 1. FALSE ENTRANCE', 274, 44);
  ctx.font = '10px Georgia, serif';
  for (let i = 0; i < 14; i++) {
    const lw = 175 + ((i * 23) % 38);
    ctx.fillStyle = 'rgba(42, 34, 26, 0.72)';
    ctx.fillRect(274, 58 + i * 15, lw, 4);
  }
  // Red pencil circle & handwritten note
  ctx.strokeStyle = 'rgba(180, 40, 32, 0.65)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(340, 290, 58, 18, -0.06, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#6e231c';
  ctx.font = 'italic bold 13px Georgia, serif';
  ctx.fillText('ACERERAK -> COPPER KEY?', 278, 294);

  return toTex(c, true);
}

/**
 * Generates an authentic, readable book spine texture for real 1980s RPG & sci-fi books
 */
export function createBookSpineTexture(title, publisher, bgHex, textHex, bandHex) {
  const w = 96;
  const h = 512;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, w, h);

  // Subtle curved spine shading + worn edge scuffs
  const g = ctx.createLinearGradient(0, 0, w, 0);
  g.addColorStop(0, 'rgba(0,0,0,0.32)');
  g.addColorStop(0.18, 'rgba(255,255,255,0.08)');
  g.addColorStop(0.82, 'rgba(0,0,0,0.05)');
  g.addColorStop(1, 'rgba(0,0,0,0.38)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Top & bottom decorative foil bands
  if (bandHex) {
    ctx.fillStyle = bandHex;
    ctx.fillRect(0, 34, w, 14);
    ctx.fillRect(0, h - 68, w, 12);
  }

  // Publisher emblem at bottom (e.g. TSR, DEL REY, BANTAM)
  ctx.fillStyle = textHex;
  ctx.font = 'bold 18px Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.fillText(publisher, w / 2, h - 24);

  // Vertical title along spine
  ctx.save();
  ctx.translate(w / 2, h / 2 - 12);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = textHex;
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 0, 0);
  ctx.restore();

  // Light shelf wear at top/bottom headcaps
  ctx.fillStyle = 'rgba(230, 220, 198, 0.25)';
  ctx.fillRect(0, 0, w, 8);
  ctx.fillRect(0, h - 8, w, 8);

  return toTex(c, true);
}

/**
 * Real 1980s Vinyl LP Album Covers (with authentic cardboard ring-wear!)
 */
export function createVinylSleeveTexture(albumId) {
  const s = 512;
  const c = makeCanvas(s, s);
  const ctx = c.getContext('2d');

  if (albumId === 'darkside') {
    // Pink Floyd — The Dark Side of the Moon
    ctx.fillStyle = '#0e0f12';
    ctx.fillRect(0, 0, s, s);
    // White beam in
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(0, 285);
    ctx.lineTo(222, 238);
    ctx.stroke();
    // Rainbow spectrum out
    const cols = ['#e63946', '#f77f00', '#fcbf49', '#2a9d8f', '#3a86ff', '#8338ec'];
    cols.forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(286, 232 + i * 3);
      ctx.lineTo(s, 230 + i * 16);
      ctx.lineTo(s, 246 + i * 16);
      ctx.lineTo(286, 235 + i * 3);
      ctx.fill();
    });
    // Prism triangle
    ctx.fillStyle = '#151821';
    ctx.strokeStyle = '#dce8f5';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(256, 158);
    ctx.lineTo(170, 314);
    ctx.lineTo(342, 314);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (albumId === 'rush2112') {
    // Rush — 2112
    ctx.fillStyle = '#0b090e';
    ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = '#e62e3d';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(256, 286, 148, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = ((i * 144 - 90) * Math.PI) / 180;
      const x = 256 + Math.cos(a) * 142;
      const y = 286 + Math.sin(a) * 142;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.fillStyle = '#f24b4b';
    ctx.font = '900 74px Impact, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('RUSH · 2112', 256, 92);
  } else if (albumId === 'devo') {
    // Devo — Freedom of Choice (iconic red Energy Dome!)
    ctx.fillStyle = '#19355c';
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = '#f2d04e';
    ctx.fillRect(0, 360, s, 152);
    // Iconic stepped red Energy Dome
    ctx.fillStyle = '#e02424';
    ctx.fillRect(156, 270, 200, 42);
    ctx.fillRect(178, 228, 156, 42);
    ctx.fillRect(200, 186, 112, 42);
    ctx.fillRect(222, 152, 68, 34);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 68px Impact, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('DEVO', 256, 94);
    ctx.fillStyle = '#141414';
    ctx.font = 'bold 28px Consolas, monospace';
    ctx.fillText('FREEDOM OF CHOICE', 256, 442);
  } else if (albumId === 'neworder') {
    // New Order — Power, Corruption & Lies (floral still-life homage)
    ctx.fillStyle = '#242b22';
    ctx.fillRect(0, 0, s, s);
    const petals = ['#e66a78', '#f2c14e', '#f5e6cc', '#d44252', '#8db580'];
    for (let i = 0; i < 24; i++) {
      ctx.fillStyle = petals[i % petals.length];
      ctx.beginPath();
      ctx.arc(170 + (i % 5) * 44, 150 + Math.floor(i / 5) * 42, 26, 0, Math.PI * 2);
      ctx.fill();
    }
    // Iconic color-code strip in top right
    ['#e63946', '#f4a261', '#2a9d8f', '#457b9d', '#e9c46a'].forEach((c2, i) => {
      ctx.fillStyle = c2;
      ctx.fillRect(458, 24 + i * 28, 28, 24);
    });
    ctx.fillStyle = '#f2ead8';
    ctx.font = 'bold 24px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('NEW ORDER · POWER, CORRUPTION & LIES', 256, 472);
  } else {
    // Oingo Boingo — Dead Man's Party
    ctx.fillStyle = '#1b1026';
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = '#f5a623';
    ctx.font = '900 54px Impact, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('OINGO BOINGO', 256, 88);
    ctx.fillStyle = '#3ef0c8';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.fillText("DEAD MAN'S PARTY", 256, 448);
    // Stylized festive skull motif
    ctx.fillStyle = '#f4ead2';
    ctx.beginPath();
    ctx.arc(256, 250, 92, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1b1026';
    ctx.beginPath();
    ctx.arc(222, 238, 22, 0, Math.PI * 2);
    ctx.arc(290, 238, 22, 0, Math.PI * 2);
    ctx.fill();
  }

  // Authentic vinyl LP cardboard ring-wear & scuffed edges
  ctx.strokeStyle = 'rgba(235, 228, 210, 0.14)';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(256, 256, 232, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(235, 225, 205, 0.35)';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, s - 6, s - 6);

  return toTex(c, true);
}

/**
 * Real 1980s Soda Cans (Classic Coke, Tab, Mountain Dew)
 */
export function createSodaCanTexture(brand) {
  const w = 256;
  const h = 256;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  if (brand === 'coke') {
    ctx.fillStyle = '#c8161d';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(0, 185);
    ctx.bezierCurveTo(80, 155, 175, 215, 256, 175);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'italic bold 44px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Coca-Cola', 128, 128);
    ctx.font = 'bold 14px Consolas, monospace';
    ctx.fillText('CLASSIC · 12 FL OZ', 128, 156);
  } else if (brand === 'tab') {
    ctx.fillStyle = '#d92356';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 72px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('TaB', 128, 140);
    ctx.font = 'bold 13px Consolas, monospace';
    ctx.fillText('1 CALORIE · SUGAR FREE', 128, 172);
  } else if (brand === 'drpepper') {
    // Classic 1980s Burgundy Dr Pepper Can
    ctx.fillStyle = '#6e1126';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#f5e8d0';
    ctx.fillRect(0, 26, w, 10);
    ctx.fillRect(0, h - 36, w, 10);
    ctx.save();
    ctx.translate(128, 128);
    ctx.rotate(-0.18);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'italic 900 42px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Dr Pepper', 0, 8);
    ctx.font = 'bold 13px Consolas, monospace';
    ctx.fillStyle = '#f2c96b';
    ctx.fillText('EST. 1885 · 12 FL OZ', 0, 32);
    ctx.restore();
  } else {
    ctx.fillStyle = '#1d7a36';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#d92929';
    ctx.font = '900 34px Impact, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('MOUNTAIN', 128, 114);
    ctx.fillStyle = '#ffe84a';
    ctx.font = '900 52px Impact, sans-serif';
    ctx.fillText('DEW', 128, 162);
  }

  return toTex(c, true);
}

/**
 * Real Atari 2600 / Intellivision Cartridge Label Texture
 */
export function createCartridgeLabelTexture(title, accent, system = 'ATARI') {
  const w = 256;
  const h = 192;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#141418';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = accent;
  ctx.fillRect(14, 14, w - 28, h - 28);
  ctx.fillStyle = '#141418';
  ctx.fillRect(22, 22, w - 44, h - 44);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 28px Impact, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, w / 2, 92);
  ctx.fillStyle = accent;
  ctx.font = 'bold 15px Consolas, monospace';
  ctx.fillText(`${system} VIDEO CARTRIDGE`, w / 2, 134);

  return toTex(c, true);
}

/**
 * Authentic Pioneer SX-780 / Marantz 2270 Silver-Face Stereo Receiver Faceplate
 * (with dual analog VU meters, glowing cyan FM dial, and engraved control labels)
 */
export function createHiFiReceiverFaceplate() {
  const w = 1024;
  const h = 320;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  // Brushed horizontal aluminum
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#d8dce0');
  g.addColorStop(0.45, '#b2b8be');
  g.addColorStop(1, '#8c9298');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 2) {
    ctx.fillStyle = y % 4 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)';
    ctx.fillRect(0, y, w, 1);
  }

  // Brand engraving
  ctx.fillStyle = '#1e2228';
  ctx.font = '900 24px Georgia, serif';
  ctx.fillText('PIONEER', 36, 36);
  ctx.font = 'bold 13px Consolas, monospace';
  ctx.fillText('STEREO RECEIVER SX-780', 175, 35);

  // Recessed dark glass tuner & VU meter bay
  ctx.fillStyle = '#0a0f16';
  ctx.fillRect(32, 48, 960, 122);
  ctx.strokeStyle = '#484e54';
  ctx.lineWidth = 4;
  ctx.strokeRect(32, 48, 960, 122);

  // Dual Warm Amber Analog VU Power Meters (Left)
  [54, 198].forEach((mx) => {
    const mg = ctx.createLinearGradient(mx, 64, mx, 152);
    mg.addColorStop(0, '#ffd88a');
    mg.addColorStop(1, '#e69838');
    ctx.fillStyle = mg;
    ctx.fillRect(mx, 64, 126, 86);
    ctx.strokeStyle = '#221508';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(mx + 63, 150, 56, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    // Red overload zone
    ctx.strokeStyle = '#cc2222';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(mx + 63, 150, 56, Math.PI * 1.68, Math.PI * 1.85);
    ctx.stroke();
    // Meter needle
    ctx.strokeStyle = '#1a1108';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(mx + 63, 148);
    ctx.lineTo(mx + 88, 76);
    ctx.stroke();
    ctx.fillStyle = '#1a1108';
    ctx.font = 'bold 11px Consolas, monospace';
    ctx.fillText('WATTS', mx + 44, 140);
  });

  // Glowing Cyan FM / AM Frequency Dial (Right)
  ctx.fillStyle = '#5ee8ff';
  ctx.font = 'bold 20px Consolas, monospace';
  ctx.fillText('FM   88   90   92   94   96   98  100  102  104  106  108 MHz', 354, 96);
  ctx.fillStyle = '#ffd06b';
  ctx.font = 'bold 16px Consolas, monospace';
  ctx.fillText('AM   55   60   70   80  100  120  140  160 x10 kHz', 354, 134);
  // Red illuminated tuning needle
  ctx.fillStyle = '#ff4433';
  ctx.fillRect(664, 58, 5, 102);
  // Red STEREO indicator lamp
  ctx.fillStyle = '#ff3838';
  ctx.font = 'bold 14px Consolas, monospace';
  ctx.fillText('● STEREO', 880, 72);

  // Machined control labels along lower brushed aluminum strip
  const labels = ['POWER', 'SPEAKERS', 'BASS', 'TREBLE', 'BALANCE', 'VOLUME', 'TUNING'];
  labels.forEach((lbl, i) => {
    const kx = 88 + i * 142;
    ctx.fillStyle = '#22262b';
    ctx.font = 'bold 14px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(lbl, kx, 206);

    // Knurled aluminum knob
    const kg = ctx.createRadialGradient(kx - 6, 248, 4, kx, 254, 34);
    kg.addColorStop(0, '#eef2f5');
    kg.addColorStop(0.7, '#9ba2a8');
    kg.addColorStop(1, '#4c5258');
    ctx.fillStyle = kg;
    ctx.beginPath();
    ctx.arc(kx, 254, i === 6 ? 38 : 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#25292e';
    ctx.lineWidth = 2;
    ctx.stroke();
  });

  return toTex(c, true);
}

/**
 * Authentic Sony Betamax SL-5400 & Pioneer LaserDisc Front Faceplates
 */
export function createDeckFaceplate(kind) {
  const w = 512;
  const h = 144;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  if (kind === 'betamax') {
    ctx.fillStyle = '#1b1c20';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#b4b9be';
    ctx.fillRect(10, 10, w - 20, 32);
    ctx.fillStyle = '#141518';
    ctx.font = '900 22px Georgia, serif';
    ctx.fillText('SONY', 24, 34);
    ctx.font = 'italic bold 20px Georgia, serif';
    ctx.fillText('Betamax', 122, 34);

    // Tape slot
    ctx.fillStyle = '#0a0b0e';
    ctx.fillRect(24, 58, 224, 52);
    ctx.strokeStyle = '#484c52';
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 58, 224, 52);
    ctx.fillStyle = '#7e848c';
    ctx.font = 'bold 12px Consolas, monospace';
    ctx.fillText('BETA Hi-Fi', 98, 88);

    // Glowing green vacuum-fluorescent clock display
    ctx.fillStyle = '#07120c';
    ctx.fillRect(272, 58, 128, 42);
    ctx.fillStyle = '#4dff98';
    ctx.font = 'bold 28px Consolas, monospace';
    ctx.fillText('12:00', 294, 88);

    // Transport buttons
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = '#a8adb3';
      ctx.fillRect(272 + i * 44, 108, 36, 22);
    }
  } else {
    // Pioneer LaserDisc LD-1100
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#d6d2c8');
    g.addColorStop(1, '#9e9a90');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#22201d';
    ctx.font = '900 20px Georgia, serif';
    ctx.fillText('PIONEER', 24, 34);
    ctx.font = 'bold 16px Consolas, monospace';
    ctx.fillText('LaserDisc  LD-1100', 142, 34);

    // Wide 12-inch disc tray door
    ctx.fillStyle = '#18181c';
    ctx.fillRect(24, 54, 310, 44);
    ctx.fillStyle = '#ff6a38';
    ctx.font = 'bold 14px Consolas, monospace';
    ctx.fillText('OPTICAL VIDEO DISC', 98, 81);

    // Glowing red chapter LED
    ctx.fillStyle = '#120808';
    ctx.fillRect(354, 54, 134, 44);
    ctx.fillStyle = '#ff4433';
    ctx.font = 'bold 26px Consolas, monospace';
    ctx.fillText('CH 07', 376, 84);
  }

  return toTex(c, true);
}

/**
 * Authentic 1980s Theatrical Movie, Comic & Band Wall Posters
 * (with real titles, cast billing, iconic painted motifs, and subtle fold creases)
 */
export function createAuthenticPosterTexture(id) {
  const w = 512;
  const h = 768;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  const rand = mulberry32(id.length * 913 + 1985);

  const drawStars = (count = 200) => {
    for (let i = 0; i < count; i++) {
      ctx.fillStyle = `rgba(255,250,240,${0.3 + rand() * 0.7})`;
      ctx.beginPath();
      ctx.arc(rand() * w, rand() * h * 0.75, rand() * 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  if (id === 'empire') {
    // THE EMPIRE STRIKES BACK (1980)
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#070b1e');
    g.addColorStop(0.5, '#192954');
    g.addColorStop(0.82, '#5c2c24');
    g.addColorStop(1, '#090910');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    drawStars(260);

    // Vader helmet silhouette towering in upper sky
    ctx.fillStyle = 'rgba(10, 12, 24, 0.82)';
    ctx.beginPath();
    ctx.moveTo(w * 0.5, 92);
    ctx.lineTo(w * 0.22, 340);
    ctx.lineTo(w * 0.78, 340);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(120, 180, 255, 0.45)';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Glowing blue lightsaber slash
    ctx.shadowColor = '#5ce1ff';
    ctx.shadowBlur = 24;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(150, 480);
    ctx.lineTo(362, 240);
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Snow speeders & AT-AT silhouette on Hoth horizon
    ctx.fillStyle = '#0d111e';
    ctx.fillRect(0, 520, w, 248);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#f5d259';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText('STAR WARS', w / 2, 578);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 44px Impact, sans-serif';
    ctx.fillText('THE EMPIRE', w / 2, 628);
    ctx.fillText('STRIKES BACK', w / 2, 676);
    ctx.fillStyle = 'rgba(255,245,220,0.65)';
    ctx.font = '11px Consolas, monospace';
    ctx.fillText('MARK HAMILL • HARRISON FORD • CARRIE FISHER • DIRECTED BY IRVIN KERSHNER', w / 2, 728);
  } else if (id === 'ladyhawke') {
    // LADYHAWKE (1985 — Wade & Aech's legendary Basement debate!)
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#0f0c24');
    g.addColorStop(0.5, '#472242');
    g.addColorStop(1, '#120b16');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    drawStars(150);

    // Golden Solar Eclipse
    const eg = ctx.createRadialGradient(w / 2, 235, 58, w / 2, 235, 165);
    eg.addColorStop(0, '#ffefad');
    eg.addColorStop(0.35, '#e87c24');
    eg.addColorStop(1, 'rgba(30,12,28,0)');
    ctx.fillStyle = eg;
    ctx.beginPath();
    ctx.arc(w / 2, 235, 165, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0d0914';
    ctx.beginPath();
    ctx.arc(w / 2, 235, 62, 0, Math.PI * 2);
    ctx.fill();

    // Spreading Hawk Wings
    ctx.fillStyle = '#1b1124';
    ctx.beginPath();
    ctx.moveTo(w / 2, 310);
    ctx.quadraticCurveTo(100, 185, 36, 330);
    ctx.quadraticCurveTo(155, 345, w / 2, 378);
    ctx.quadraticCurveTo(w - 155, 345, w - 36, 330);
    ctx.quadraticCurveTo(w - 100, 185, w / 2, 310);
    ctx.fill();

    // Medieval Castle Silhouettes
    ctx.fillStyle = '#0b0712';
    ctx.fillRect(0, 495, w, 273);
    for (let i = 0; i < 5; i++) {
      const tx = 70 + i * 86;
      const th = 72 + (i % 2) * 52;
      ctx.fillRect(tx, 495 - th, 36, th);
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = '#f5d27a';
    ctx.font = 'bold 64px Georgia, serif';
    ctx.fillText('LADYHAWKE', w / 2, 626);
    ctx.fillStyle = '#ebd7b0';
    ctx.font = 'italic 18px Georgia, serif';
    ctx.fillText('No force in Heaven will change it. No power on Earth can stop it.', w / 2, 664);
    ctx.font = '11px Consolas, monospace';
    ctx.fillStyle = 'rgba(255,240,210,0.65)';
    ctx.fillText('MATTHEW BRODERICK • RUTGER HAUER • MICHELLE PFEIFFER • RICHARD DONNER', w / 2, 728);
  } else if (id === 'bladerunner') {
    // BLADE RUNNER (1982)
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#070a18');
    g.addColorStop(0.55, '#1b1433');
    g.addColorStop(1, '#08070f');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Rain-slicked neon skyline
    for (let i = 0; i < 12; i++) {
      const bx = i * 44 - 8;
      const bh = 230 + rand() * 310;
      ctx.fillStyle = i % 2 === 0 ? '#111626' : '#19122b';
      ctx.fillRect(bx, h - bh, 46, bh);
      for (let wy = h - bh + 18; wy < h - 220; wy += 16) {
        if (rand() > 0.45) {
          ctx.fillStyle = rand() > 0.5 ? 'rgba(65,224,255,0.75)' : 'rgba(255,86,156,0.75)';
          ctx.fillRect(bx + 8 + rand() * 18, wy, 14, 4);
        }
      }
    }
    const ng = ctx.createRadialGradient(w / 2, 410, 14, w / 2, 410, 185);
    ng.addColorStop(0, 'rgba(255,70,130,0.85)');
    ng.addColorStop(0.55, 'rgba(60,210,255,0.35)');
    ng.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = ng;
    ctx.fillRect(0, 180, w, 420);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ff4444';
    ctx.font = '900 58px Impact, sans-serif';
    ctx.fillText('BLADE RUNNER', w / 2, 634);
    ctx.fillStyle = '#80e8ff';
    ctx.font = 'bold 17px Consolas, monospace';
    ctx.fillText('MAN HAS MADE HIS MATCH... NOW IT\'S HIS PROBLEM.', w / 2, 672);
    ctx.fillStyle = 'rgba(255,245,235,0.65)';
    ctx.font = '11px Consolas, monospace';
    ctx.fillText('HARRISON FORD • RUTGER HAUER • SEAN YOUNG • RIDLEY SCOTT • VANGELIS', w / 2, 728);
  } else if (id === 'wargames') {
    // WARGAMES (1983)
    ctx.fillStyle = '#041210';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#3effb0';
    ctx.lineWidth = 2.5;
    for (let r = 34; r <= 168; r += 32) {
      ctx.beginPath();
      ctx.ellipse(w / 2, 310, 168, r * 0.72, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(w / 2, 310, r, 150, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Red missile arcs
    ctx.strokeStyle = '#ff4c4c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(120, 260);
    ctx.quadraticCurveTo(w / 2, 110, 390, 250);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#52ffb8';
    ctx.font = '900 66px Consolas, monospace';
    ctx.fillText('WARGAMES', w / 2, 616);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 18px Consolas, monospace';
    ctx.fillText('IS IT A GAME, OR IS IT REAL?', w / 2, 658);
    ctx.fillStyle = 'rgba(200,255,230,0.65)';
    ctx.font = '11px Consolas, monospace';
    ctx.fillText('MATTHEW BRODERICK • ALLY SHEEDY • DABNEY COLEMAN • JOHN BADHAM', w / 2, 728);
  } else if (id === 'raiders') {
    // RAIDERS OF THE LOST ARK (1981)
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#361309');
    g.addColorStop(0.5, '#b84b18');
    g.addColorStop(1, '#1a0905');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Golden sun halo + fedora silhouette
    const sg = ctx.createRadialGradient(w / 2, 290, 15, w / 2, 290, 170);
    sg.addColorStop(0, '#fff099');
    sg.addColorStop(0.55, '#e87a1c');
    sg.addColorStop(1, 'rgba(40,10,5,0)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(w / 2, 290, 170, 0, Math.PI * 2);
    ctx.fill();

    // Fedora silhouette
    ctx.fillStyle = '#140906';
    ctx.beginPath();
    ctx.ellipse(w / 2, 275, 118, 22, -0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(w / 2, 265, 62, Math.PI, 0);
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd644';
    ctx.strokeStyle = '#6e1608';
    ctx.lineWidth = 6;
    ctx.font = 'italic 900 58px Impact, sans-serif';
    ctx.strokeText('RAIDERS', w / 2, 595);
    ctx.fillText('RAIDERS', w / 2, 595);
    ctx.font = 'italic 900 38px Impact, sans-serif';
    ctx.strokeText('OF THE LOST ARK', w / 2, 646);
    ctx.fillText('OF THE LOST ARK', w / 2, 646);
    ctx.fillStyle = 'rgba(255,235,195,0.7)';
    ctx.font = '11px Consolas, monospace';
    ctx.fillText('HARRISON FORD • KAREN ALLEN • STEVEN SPIELBERG • GEORGE LUCAS', w / 2, 728);
  } else if (id === 'revenge') {
    // REVENGE OF THE JEDI (1983 Rare Teaser Poster!)
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#14060d');
    g.addColorStop(0.55, '#5e141a');
    g.addColorStop(1, '#120508');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    drawStars(180);

    // Crossed Red & Blue Lightsabers
    ctx.shadowBlur = 22;
    ctx.shadowColor = '#ff3838';
    ctx.strokeStyle = '#ffd4d4';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(110, 470);
    ctx.lineTo(400, 180);
    ctx.stroke();

    ctx.shadowColor = '#40c8ff';
    ctx.strokeStyle = '#e0f7ff';
    ctx.beginPath();
    ctx.moveTo(400, 470);
    ctx.lineTo(110, 180);
    ctx.stroke();
    ctx.shadowBlur = 0;

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ff9848';
    ctx.font = '900 50px Impact, sans-serif';
    ctx.fillText('REVENGE', w / 2, 608);
    ctx.fillText('OF THE JEDI', w / 2, 662);
    ctx.fillStyle = '#ffd8b0';
    ctx.font = 'bold 14px Consolas, monospace';
    ctx.fillText('COMING MAY 25, 1983 TO YOUR GALAXY', w / 2, 712);
  } else if (id === 'rush2112') {
    // RUSH — 2112 Tour Poster
    ctx.fillStyle = '#09070e';
    ctx.fillRect(0, 0, w, h);
    drawStars(160);
    ctx.strokeStyle = '#ff3b52';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(w / 2, 320, 152, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = ((i * 144 - 90) * Math.PI) / 180;
      const x = w / 2 + Math.cos(a) * 146;
      const y = 320 + Math.sin(a) * 146;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ff5268';
    ctx.font = '900 84px Impact, sans-serif';
    ctx.fillText('RUSH', w / 2, 118);
    ctx.fillStyle = '#f5d78e';
    ctx.font = '900 66px Georgia, serif';
    ctx.fillText('2112', w / 2, 618);
    ctx.font = 'bold 16px Consolas, monospace';
    ctx.fillStyle = '#e0d2c0';
    ctx.fillText('THE TEMPLES OF SYRINX', w / 2, 666);
  } else {
    // UNCANNY X-MEN #141 "DAYS OF FUTURE PAST" Comic Poster
    ctx.fillStyle = '#182b47';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#e8c438';
    ctx.fillRect(16, 16, w - 32, 114);
    ctx.fillStyle = '#cc2229';
    ctx.font = '900 62px Impact, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('THE UNCANNY', w / 2, 66);
    ctx.fillStyle = '#141824';
    ctx.fillText('X-MEN', w / 2, 122);

    // Classic brick wall + WANTED poster motif
    ctx.fillStyle = '#733124';
    ctx.fillRect(24, 146, w - 48, 460);
    ctx.fillStyle = '#e6d8b8';
    ctx.fillRect(72, 190, w - 144, 340);
    ctx.fillStyle = '#b81d24';
    ctx.font = '900 44px Impact, sans-serif';
    ctx.fillText('APPREHENDED', w / 2, 260);
    ctx.fillStyle = '#1c1816';
    ctx.font = 'bold 24px Consolas, monospace';
    ctx.fillText('MUTANT #141', w / 2, 330);
    ctx.fillText('SLAIN • APPREHENDED', w / 2, 390);
    ctx.fillStyle = '#f2d04e';
    ctx.font = '900 34px Georgia, serif';
    ctx.fillText('DAYS OF FUTURE PAST', w / 2, 682);
  }

  // Subtle folded theatrical one-sheet crease lines (authentic basement poster detail!)
  ctx.strokeStyle = 'rgba(255, 248, 232, 0.08)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(w / 2, 0);
  ctx.lineTo(w / 2, h);
  ctx.moveTo(0, h / 3);
  ctx.lineTo(w, h / 3);
  ctx.moveTo(0, (h * 2) / 3);
  ctx.lineTo(w, (h * 2) / 3);
  ctx.stroke();

  // Thin border
  ctx.strokeStyle = 'rgba(255, 245, 225, 0.35)';
  ctx.lineWidth = 5;
  ctx.strokeRect(12, 12, w - 24, h - 24);

  return toTex(c, true);
}

/**
 * RCA ColorTrak Control Panel Faceplate (logo, VHF/UHF channel dials, knobs & labels)
 */
export function createRCAControlPanelTexture() {
  const w = 256;
  const h = 384;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  // Brushed aluminum control strip
  const g = ctx.createLinearGradient(0, 0, w, 0);
  g.addColorStop(0, '#cfd4d8');
  g.addColorStop(0.5, '#aeb4ba');
  g.addColorStop(1, '#8c9298');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Dark bezel header with RCA ColorTrak branding
  ctx.fillStyle = '#18181c';
  ctx.fillRect(14, 14, w - 28, 66);
  ctx.fillStyle = '#e6392e';
  ctx.font = '900 34px Impact, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('RCA', w / 2, 48);
  ctx.fillStyle = '#f2e8cf';
  ctx.font = 'bold 14px Consolas, monospace';
  ctx.fillText('ColorTrak  XL-100', w / 2, 70);

  // VHF Dial Ring (2-13)
  [148, 256].forEach((cy, idx) => {
    ctx.fillStyle = '#16161a';
    ctx.beginPath();
    ctx.arc(w / 2, cy, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#e8ecf0';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#ffde8a';
    ctx.font = 'bold 11px Consolas, monospace';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      const nx = w / 2 + Math.cos(a) * 34;
      const ny = cy + Math.sin(a) * 34 + 4;
      ctx.fillText(idx === 0 ? String(i + 2) : String((i + 1) * 6), nx, ny);
    }
    ctx.fillStyle = '#1a1c20';
    ctx.font = 'bold 13px Consolas, monospace';
    ctx.fillText(idx === 0 ? 'VHF' : 'UHF', w / 2, cy + 60);
  });

  // Lower rotary micro-controls (VOL / TINT / COLOR)
  ['VOL', 'TINT', 'COLOR'].forEach((lbl, i) => {
    const kx = 48 + i * 80;
    ctx.fillStyle = '#222428';
    ctx.beginPath();
    ctx.arc(kx, 344, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a1c20';
    ctx.font = 'bold 11px Consolas, monospace';
    ctx.fillText(lbl, kx, 374);
  });

  return toTex(c, true);
}

/**
 * Woven 1980s speaker grille cloth texture
 */
export function createSpeakerMeshTexture() {
  const s = 128;
  const c = makeCanvas(s, s);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#1b1613';
  ctx.fillRect(0, 0, s, s);
  ctx.fillStyle = '#2e2621';
  for (let y = 0; y < s; y += 4) {
    for (let x = 0; x < s; x += 4) {
      ctx.fillRect(x + ((y / 4) % 2) * 2, y, 2, 2);
    }
  }
  return toTex(c, true, 4, 6);
}

/**
 * Mattel Intellivision Model 2609 Top Gold Faceplate & Keypad Overlay
 */
export function createIntellivisionTopTexture() {
  const w = 512;
  const h = 256;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  // Champagne brushed gold
  const g = ctx.createLinearGradient(0, 0, w, 0);
  g.addColorStop(0, '#c29944');
  g.addColorStop(0.5, '#e2be68');
  g.addColorStop(1, '#b88d3a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Dark recessed border
  ctx.strokeStyle = '#332010';
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, w - 20, h - 20);

  // Top vent louvers
  ctx.fillStyle = '#1c1612';
  for (let y = 26; y < 105; y += 10) {
    ctx.fillRect(36, y, w - 72, 5);
  }

  // Iconic INTELLIVISION logo badge
  ctx.fillStyle = '#2a180c';
  ctx.font = 'bold 14px Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.fillText('MATTEL ELECTRONICS', w / 2, 138);
  ctx.font = '900 38px Georgia, serif';
  ctx.fillText('INTELLIVISION', w / 2, 178);
  ctx.font = 'bold 13px Consolas, monospace';
  ctx.fillText('INTELLIGENT TELEVISION', w / 2, 200);

  // Power & Reset legends
  ctx.textAlign = 'left';
  ctx.fillText('OFF  [■]  ON', 36, 228);
  ctx.textAlign = 'right';
  ctx.fillText('RESET [●]', w - 36, 228);

  return toTex(c, true);
}

/**
 * Atari 2600 "Heavy Sixer" Top Control Panel Texture (ribbed vents + orange switch legends + Fuji logo)
 */
export function createAtari2600TopTexture() {
  const w = 512;
  const h = 256;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#17171b';
  ctx.fillRect(0, 0, w, h);

  // Classic horizontal ribbed cooling louvers
  for (let y = 16; y < 118; y += 8) {
    ctx.fillStyle = '#26262c';
    ctx.fillRect(20, y, w - 40, 3);
  }

  // Orange trim stripe around the switch bay
  ctx.strokeStyle = '#e86f24';
  ctx.lineWidth = 5;
  ctx.strokeRect(20, 128, w - 40, 110);

  // Center cartridge slot + ATARI brand
  ctx.fillStyle = '#0a0a0d';
  ctx.fillRect(180, 146, 152, 42);
  ctx.fillStyle = '#f2ede2';
  ctx.font = '900 22px Impact, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ATARI', w / 2, 222);
  ctx.fillStyle = '#e86f24';
  ctx.font = 'bold 11px Consolas, monospace';
  ctx.fillText('VIDEO COMPUTER SYSTEM', w / 2, 234);

  // Switch legends on left & right
  ctx.fillStyle = '#e8e4da';
  ctx.font = 'bold 11px Consolas, monospace';
  ['POWER', 'TV TYPE', 'L DIFF'].forEach((l, i) => {
    ctx.fillText(l, 56 + i * 44, 154);
  });
  ['R DIFF', 'SELECT', 'RESET'].forEach((l, i) => {
    ctx.fillText(l, 366 + i * 44, 154);
  });

  return toTex(c, true);
}

/**
 * Dual Cassette Deck Front Faceplate (dual tape reels, LED peak meters, Dolby NR)
 */
export function createCassetteDeckFaceplate() {
  const w = 512;
  const h = 144;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#18191e';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#484d54';
  ctx.lineWidth = 3;
  ctx.strokeRect(4, 4, w - 8, h - 8);

  // Branding
  ctx.fillStyle = '#d8dce0';
  ctx.font = '900 16px Georgia, serif';
  ctx.fillText('NAKAMICHI  BX-300', 18, 26);
  ctx.fillStyle = '#f2c249';
  ctx.font = 'bold 11px Consolas, monospace';
  ctx.fillText('DOLBY B·C NR   HX PRO', 346, 25);

  // Dual cassette wells with visible white tape hubs
  [24, 326].forEach((wx) => {
    ctx.fillStyle = '#0c0d11';
    ctx.fillRect(wx, 38, 160, 86);
    ctx.strokeStyle = '#5a6068';
    ctx.lineWidth = 2;
    ctx.strokeRect(wx, 38, 160, 86);
    // Cassette shell & two spinning spools
    ctx.fillStyle = '#24262e';
    ctx.fillRect(wx + 16, 52, 128, 58);
    [wx + 52, wx + 108].forEach((rx) => {
      ctx.fillStyle = '#e6e2d8';
      ctx.beginPath();
      ctx.arc(rx, 81, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#121318';
      ctx.beginPath();
      ctx.arc(rx, 81, 6, 0, Math.PI * 2);
      ctx.fill();
    });
  });

  // Center glowing green/amber/red LED Peak Level Meters
  ctx.fillStyle = '#090b0f';
  ctx.fillRect(198, 42, 114, 52);
  for (let row = 0; row < 2; row++) {
    for (let seg = 0; seg < 10; seg++) {
      ctx.fillStyle = seg < 6 ? '#3ef07a' : seg < 8 ? '#ffbe38' : '#ff3838';
      ctx.fillRect(204 + seg * 10, 52 + row * 18, 7, 10);
    }
  }
  ctx.fillStyle = '#9ea4ac';
  ctx.font = 'bold 10px Consolas, monospace';
  ctx.fillText('PLAY  ◀◀  ▶▶  ■  REC', 198, 118);

  return toTex(c, true);
}

/**
 * Technics SL-1200MK2 Direct-Drive Turntable Deck Top Texture
 */
export function createTurntableDeckTexture() {
  const w = 512;
  const h = 384;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  // Brushed metallic plinth
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#c8ccd0');
  g.addColorStop(0.5, '#a8aeb4');
  g.addColorStop(1, '#8c9298');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Technics branding bottom-left
  ctx.fillStyle = '#181a1e';
  ctx.font = '900 22px Georgia, serif';
  ctx.fillText('Technics', 24, 358);
  ctx.font = 'bold 11px Consolas, monospace';
  ctx.fillText('QUARTZ DIRECT DRIVE SL-1200MK2', 142, 357);

  // Start/Stop button & 33/45 RPM selector
  ctx.fillStyle = '#2c3036';
  ctx.fillRect(24, 294, 58, 38);
  ctx.fillStyle = '#e8ecf0';
  ctx.font = 'bold 10px Consolas, monospace';
  ctx.fillText('START', 35, 316);

  // Red strobe indicator
  ctx.fillStyle = '#ff3322';
  ctx.beginPath();
  ctx.arc(104, 312, 8, 0, Math.PI * 2);
  ctx.fill();

  // Pitch fader slider track on right
  ctx.fillStyle = '#1a1c20';
  ctx.fillRect(452, 165, 16, 155);
  ctx.fillStyle = '#d4d8dc';
  ctx.fillRect(444, 232, 32, 16);
  ctx.fillStyle = '#222428';
  ctx.font = 'bold 11px Consolas, monospace';
  ctx.fillText('PITCH', 442, 152);

  return toTex(c, true);
}

/**
 * Authentic 1980s Original Arcade Cabinet Side-Art Panels
 */
export function createArcadeSideArtTexture(gameId) {
  const w = 256;
  const h = 512;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  if (gameId === 'tron') {
    // Bally Midway TRON (1982) — Deep black & glowing cyan/cobalt digital grid
    ctx.fillStyle = '#070c1a';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#24d8ff';
    ctx.lineWidth = 2;
    for (let x = 16; x < w; x += 28) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let y = 16; y < h; y += 28) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }
    ctx.fillStyle = '#38f0ff';
    ctx.font = '900 52px Impact, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('TRON', w / 2, 160);
    ctx.strokeStyle = '#ff7b29';
    ctx.lineWidth = 6;
    ctx.strokeRect(36, 220, w - 72, 160);
  } else if (gameId === 'pacman') {
    // Bally Midway PAC-MAN (1980) — Iconic Bright Yellow Side Art with Pac-Man & Blinky
    ctx.fillStyle = '#f2c418';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#cc2222';
    ctx.lineWidth = 10;
    ctx.strokeRect(12, 12, w - 24, h - 24);
    ctx.fillStyle = '#ffde22';
    ctx.strokeStyle = '#141414';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(128, 210, 68, 0.35, Math.PI * 2 - 0.35);
    ctx.lineTo(128, 210);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e62e3d';
    ctx.fillRect(88, 330, 80, 74);
    ctx.fillStyle = '#141414';
    ctx.font = '900 38px Impact, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PAC-MAN', w / 2, 92);
  } else if (gameId === 'joust') {
    ctx.fillStyle = '#161112';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#d9481c';
    ctx.beginPath(); ctx.moveTo(0, 120); ctx.lineTo(w, 60); ctx.lineTo(w, 240); ctx.lineTo(0, 300); ctx.fill();
    ctx.fillStyle = '#ffd045';
    ctx.font = '900 48px Impact, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('JOUST', w / 2, 196);
  } else if (gameId === 'robotron') {
    ctx.fillStyle = '#180d24';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#d946ef';
    ctx.fillRect(18, 90, w - 36, 14);
    ctx.fillStyle = '#f43f5e';
    ctx.fillRect(18, 120, w - 36, 14);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 36px Impact, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ROBOTRON', w / 2, 230);
    ctx.fillStyle = '#facc15';
    ctx.fillText('2084', w / 2, 276);
  } else if (gameId === 'defender') {
    ctx.fillStyle = '#0d1528';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(20, 380); ctx.lineTo(128, 120); ctx.lineTo(236, 380); ctx.stroke();
    ctx.fillStyle = '#f97316';
    ctx.font = '900 40px Impact, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('DEFENDER', w / 2, 210);
  } else {
    // Atari TEMPEST (1981)
    ctx.fillStyle = '#11121c';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 4;
    for (let r = 24; r <= 108; r += 24) {
      ctx.strokeRect(128 - r, 260 - r, r * 2, r * 2);
    }
    ctx.fillStyle = '#facc15';
    ctx.font = '900 42px Impact, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('TEMPEST', w / 2, 118);
  }

  return toTex(c, true);
}

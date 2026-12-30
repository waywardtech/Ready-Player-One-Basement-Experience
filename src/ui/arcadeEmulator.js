/**
 * Playable 6-Game 1980s CRT Arcade Emulator Overlay:
 * - TRON (1982 Bally Midway — Light Cycles!)
 * - JOUST (1982 Williams — Flap & Lance!)
 * - ROBOTRON: 2084 (1982 Williams — Twin-Stick Arena!)
 * - DEFENDER (1981 Williams — Side-Scrolling Space Shooter!)
 * - PAC-MAN (1980 Bally Midway — Classic Maze Chase!)
 * - TEMPEST (1981 Atari — Vector Web Tube Shooter!)
 */
export class ArcadeEmulator {
  constructor(soundscape, onStateChange) {
    this.soundscape = soundscape;
    this.onStateChange = onStateChange;
    this.active = false;
    this.rafId = null;
    this.keys = new Set();
    this.currentGame = null;

    this.root = document.createElement('div');
    this.root.id = 'arcade-root';
    document.body.appendChild(this.root);

    window.addEventListener('keydown', (e) => {
      if (!this.active) return;
      if (e.code === 'Escape') {
        this.close();
        return;
      }
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      this.keys.add(e.code);
      if (this.currentGame && this.currentGame.onKeyDown) {
        this.currentGame.onKeyDown(e.code);
      }
    });
    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });
  }

  isOpen() {
    return this.active;
  }

  close() {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.rafId = null;
    this.active = false;
    this.currentGame = null;
    this.keys.clear();
    this.root.innerHTML = '';
    if (this.onStateChange) this.onStateChange(false);
  }

  open(gameId) {
    if (document.pointerLockElement && document.exitPointerLock) {
      document.exitPointerLock();
    }
    this.close();
    this.active = true;
    if (this.onStateChange) this.onStateChange(true);

    this.soundscape.init();
    this.soundscape.playArcadeSFX('coin');

    const meta = {
      tron: { title: 'TRON (1982 · Bally Midway)', controls: 'W A S D / Arrows to steer your Light Cycle · Trap the orange MCP cycle!', accent: '#38e8ff' },
      joust: { title: 'JOUST (1982 · Williams)', controls: 'A / D or Left / Right to fly · SPACE to Flap · Hit enemy knights from ABOVE!', accent: '#ff9b38' },
      robotron: { title: 'ROBOTRON: 2084 (1982 · Williams)', controls: 'W A S D Move · Arrow Keys Shoot · Blast Robots & Rescue Humans!', accent: '#f43f5e' },
      defender: { title: 'DEFENDER (1981 · Williams)', controls: 'W / S or Up / Down Altitude · A / D Thrust · SPACE Fire Laser!', accent: '#38bdf8' },
      pacman: { title: 'PAC-MAN (1980 · Bally Midway)', controls: 'W A S D / Arrows to navigate the maze · Eat all dots & avoid ghosts!', accent: '#facc15' },
      tempest: { title: 'TEMPEST (1981 · Atari)', controls: 'A / D or Left / Right spin around the web · SPACE Fire down the lane!', accent: '#60a5fa' },
    }[gameId] || { title: 'ARCADE', controls: 'Arrow Keys + Space', accent: '#38e8ff' };

    this.root.innerHTML = `
      <div class="modal-backdrop" role="dialog" aria-modal="true">
        <div class="modal-card arcade-card" style="--arc-accent: ${meta.accent}">
          <div class="modal-header">
            <div>
              <p class="eyebrow">FREE PLAY ENABLED // AECH'S BASEMENT ARCADE</p>
              <h2 style="color: ${meta.accent}">${meta.title}</h2>
            </div>
            <div style="display:flex;gap:0.5rem;align-items:center;">
              <button id="arc-restart" class="hud-btn" type="button">↻ Restart</button>
              <button class="modal-close" type="button" aria-label="Exit Cabinet">✕</button>
            </div>
          </div>
          <div class="crt-bezel">
            <canvas id="arcade-canvas" width="520" height="400"></canvas>
          </div>
          <p class="arcade-controls">${meta.controls} · Press <kbd>ESC</kbd> to step back</p>
        </div>
      </div>
    `;

    this.root.querySelector('.modal-close')?.addEventListener('click', () => this.close());
    this.root.querySelector('.modal-backdrop')?.addEventListener('click', (e) => {
      if (e.target.classList.contains('modal-backdrop')) this.close();
    });

    const canvas = this.root.querySelector('#arcade-canvas');
    const ctx = canvas.getContext('2d');

    const startGame = () => {
      if (gameId === 'tron') this.currentGame = this.makeTron(ctx, canvas);
      else if (gameId === 'joust') this.currentGame = this.makeJoust(ctx, canvas);
      else if (gameId === 'robotron') this.currentGame = this.makeRobotron(ctx, canvas);
      else if (gameId === 'defender') this.currentGame = this.makeDefender(ctx, canvas);
      else if (gameId === 'pacman') this.currentGame = this.makePacMan(ctx, canvas);
      else this.currentGame = this.makeTempest(ctx, canvas);
    };

    this.root.querySelector('#arc-restart')?.addEventListener('click', () => {
      this.soundscape.playArcadeSFX('coin');
      startGame();
    });

    startGame();

    let last = performance.now();
    const loop = (now) => {
      if (!this.active) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (this.currentGame) {
        this.currentGame.update(dt, this.keys);
        this.currentGame.draw();
      }
      // Subtle CRT scanlines
      ctx.fillStyle = 'rgba(0,0,0,0.14)';
      for (let y = 0; y < canvas.height; y += 4) ctx.fillRect(0, y, canvas.width, 1);
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  // -------------------------------------------------------------------------
  // 1. TRON — LIGHT CYCLES
  // -------------------------------------------------------------------------
  makeTron(ctx, canvas) {
    const cell = 8;
    const cols = Math.floor(canvas.width / cell);
    const rows = Math.floor(canvas.height / cell);
    let grid = Array.from({ length: rows }, () => new Uint8Array(cols));
    let p = { x: 14, y: Math.floor(rows / 2), dx: 1, dy: 0 };
    let ai = { x: cols - 15, y: Math.floor(rows / 2), dx: -1, dy: 0 };
    let score = 0;
    let status = '';
    let acc = 0;

    const resetRound = () => {
      grid = Array.from({ length: rows }, () => new Uint8Array(cols));
      p = { x: 14, y: Math.floor(rows / 2), dx: 1, dy: 0 };
      ai = { x: cols - 15, y: Math.floor(rows / 2), dx: -1, dy: 0 };
      status = '';
    };

    return {
      onKeyDown: (code) => {
        if (status && code === 'Space') { resetRound(); return; }
        if ((code === 'ArrowUp' || code === 'KeyW') && p.dy === 0) { p.dx = 0; p.dy = -1; }
        if ((code === 'ArrowDown' || code === 'KeyS') && p.dy === 0) { p.dx = 0; p.dy = 1; }
        if ((code === 'ArrowLeft' || code === 'KeyA') && p.dx === 0) { p.dx = -1; p.dy = 0; }
        if ((code === 'ArrowRight' || code === 'KeyD') && p.dx === 0) { p.dx = 1; p.dy = 0; }
      },
      update: (dt) => {
        if (status) return;
        acc += dt;
        if (acc < 0.055) return;
        acc = 0;

        grid[p.y][p.x] = 1;
        grid[ai.y][ai.x] = 2;

        // Simple smart AI turn avoidance
        const free = (x, y) => x >= 1 && x < cols - 1 && y >= 4 && y < rows - 1 && grid[y][x] === 0;
        if (!free(ai.x + ai.dx, ai.y + ai.dy) || Math.random() < 0.06) {
          const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(
            ([dx, dy]) => !(dx === -ai.dx && dy === -ai.dy) && free(ai.x + dx, ai.y + dy)
          );
          if (dirs.length > 0) {
            const pick = dirs[Math.floor(Math.random() * dirs.length)];
            ai.dx = pick[0];
            ai.dy = pick[1];
          }
        }

        p.x += p.dx;
        p.y += p.dy;
        ai.x += ai.dx;
        ai.y += ai.dy;

        const pDead = !free(p.x, p.y);
        const aiDead = !free(ai.x, ai.y);
        if (pDead && aiDead) {
          status = 'DOUBLE DEREZ! PRESS SPACE';
          this.soundscape.playArcadeSFX('hit');
        } else if (pDead) {
          status = 'DEREZZED BY MCP! PRESS SPACE';
          this.soundscape.playArcadeSFX('hit');
        } else if (aiDead) {
          score += 500;
          status = 'MCP CYCLE DEREZZED! +500 · PRESS SPACE';
          this.soundscape.playArcadeSFX('coin');
        } else {
          score += 5;
        }
      },
      draw: () => {
        ctx.fillStyle = '#030816';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        // TRON Grid
        ctx.strokeStyle = 'rgba(28, 120, 210, 0.22)';
        ctx.lineWidth = 1;
        for (let x = 0; x < canvas.width; x += 32) {
          ctx.beginPath(); ctx.moveTo(x, 32); ctx.lineTo(x, canvas.height); ctx.stroke();
        }
        for (let y = 32; y < canvas.height; y += 32) {
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
        }
        // Trails
        for (let y = 0; y < rows; y++) {
          for (let x = 0; x < cols; x++) {
            if (grid[y][x] === 1) {
              ctx.fillStyle = '#38f0ff';
              ctx.fillRect(x * cell, y * cell, cell, cell);
            } else if (grid[y][x] === 2) {
              ctx.fillStyle = '#ff7b29';
              ctx.fillRect(x * cell, y * cell, cell, cell);
            }
          }
        }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(p.x * cell - 1, p.y * cell - 1, cell + 2, cell + 2);
        ctx.fillStyle = '#ffe066';
        ctx.fillRect(ai.x * cell - 1, ai.y * cell - 1, cell + 2, cell + 2);

        ctx.fillStyle = '#38f0ff';
        ctx.font = 'bold 15px Consolas, monospace';
        ctx.textAlign = 'left';
        ctx.fillText(`TRON LIGHT CYCLES   SCORE: ${score}`, 14, 22);
        if (status) {
          ctx.fillStyle = '#ffffff';
          ctx.textAlign = 'center';
          ctx.fillText(status, canvas.width / 2, canvas.height / 2);
        }
      },
    };
  }

  // -------------------------------------------------------------------------
  // 2. JOUST
  // -------------------------------------------------------------------------
  makeJoust(ctx, canvas) {
    const p = { x: 260, y: 200, vx: 0, vy: 0 };
    const platforms = [
      { x: 40, y: 310, w: 150 },
      { x: 330, y: 310, w: 150 },
      { x: 170, y: 205, w: 180 },
      { x: 55, y: 115, w: 130 },
      { x: 335, y: 115, w: 130 },
    ];
    let enemies = [
      { x: 90, y: 90, vx: 85, vy: 0 },
      { x: 410, y: 90, vx: -95, vy: 0 },
    ];
    let score = 0;

    return {
      onKeyDown: (code) => {
        if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') {
          p.vy = -215;
          this.soundscape.playArcadeSFX('flap');
        }
      },
      update: (dt, keys) => {
        if (keys.has('ArrowLeft') || keys.has('KeyA')) p.vx -= 420 * dt;
        if (keys.has('ArrowRight') || keys.has('KeyD')) p.vx += 420 * dt;
        p.vx *= 0.96;
        p.vy += 420 * dt;
        p.x = (p.x + p.vx * dt + canvas.width) % canvas.width;
        p.y += p.vy * dt;

        // Platforms
        platforms.forEach((pl) => {
          if (p.vy > 0 && p.x > pl.x - 10 && p.x < pl.x + pl.w + 10 && p.y >= pl.y - 12 && p.y <= pl.y + 6) {
            p.y = pl.y - 12;
            p.vy = 0;
          }
        });
        if (p.y < 36) { p.y = 36; p.vy = 40; }
        if (p.y > canvas.height - 34) { p.y = 140; p.vy = 0; score = Math.max(0, score - 100); this.soundscape.playArcadeSFX('hit'); }

        enemies.forEach((e) => {
          e.x = (e.x + e.vx * dt + canvas.width) % canvas.width;
          e.y += Math.sin(performance.now() * 0.004 + e.vx) * 65 * dt;
          if (Math.hypot(p.x - e.x, p.y - e.y) < 24) {
            if (p.y < e.y) {
              score += 500;
              e.x = Math.random() * canvas.width;
              e.y = 70;
              p.vy = -160;
              this.soundscape.playArcadeSFX('coin');
            } else {
              p.y = 180;
              p.vy = -120;
              this.soundscape.playArcadeSFX('hit');
            }
          }
        });
      },
      draw: () => {
        ctx.fillStyle = '#08060c';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        // Lava pit
        ctx.fillStyle = '#d93d16';
        ctx.fillRect(0, canvas.height - 24, canvas.width, 24);
        // Platforms
        ctx.fillStyle = '#b57c3a';
        platforms.forEach((pl) => ctx.fillRect(pl.x, pl.y, pl.w, 10));
        // Player Ostrich Knight
        ctx.fillStyle = '#ffd94a';
        ctx.fillRect(p.x - 12, p.y - 10, 24, 16);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(p.x + (p.vx >= 0 ? 10 : -20), p.y - 4, 10, 3);
        // Enemy Buzzard Knights
        enemies.forEach((e) => {
          ctx.fillStyle = '#ff4848';
          ctx.fillRect(e.x - 12, e.y - 10, 24, 16);
        });
        ctx.fillStyle = '#ffd94a';
        ctx.font = 'bold 15px Consolas, monospace';
        ctx.textAlign = 'left';
        ctx.fillText(`JOUST   SCORE: ${score}`, 14, 24);
      },
    };
  }

  // -------------------------------------------------------------------------
  // 3. ROBOTRON: 2084
  // -------------------------------------------------------------------------
  makeRobotron(ctx, canvas) {
    const p = { x: 260, y: 200 };
    const bullets = [];
    let bots = [];
    let score = 0;
    let cooldown = 0;
    const spawnBots = () => {
      for (let i = 0; i < 6; i++) {
        bots.push({
          x: Math.random() > 0.5 ? 24 : canvas.width - 24,
          y: 44 + Math.random() * (canvas.height - 64),
        });
      }
    };
    spawnBots();

    return {
      update: (dt, keys) => {
        const sp = 180 * dt;
        if (keys.has('KeyW')) p.y = Math.max(40, p.y - sp);
        if (keys.has('KeyS')) p.y = Math.min(canvas.height - 16, p.y + sp);
        if (keys.has('KeyA')) p.x = Math.max(16, p.x - sp);
        if (keys.has('KeyD')) p.x = Math.min(canvas.width - 16, p.x + sp);

        cooldown -= dt;
        let sx = 0; let sy = 0;
        if (keys.has('ArrowUp')) sy = -1;
        if (keys.has('ArrowDown')) sy = 1;
        if (keys.has('ArrowLeft')) sx = -1;
        if (keys.has('ArrowRight')) sx = 1;
        if ((sx || sy) && cooldown <= 0) {
          bullets.push({ x: p.x, y: p.y, vx: sx * 420, vy: sy * 420 });
          cooldown = 0.14;
          this.soundscape.playArcadeSFX('laser');
        }

        for (let i = bullets.length - 1; i >= 0; i--) {
          const b = bullets[i];
          b.x += b.vx * dt; b.y += b.vy * dt;
          if (b.x < 0 || b.x > canvas.width || b.y < 32 || b.y > canvas.height) bullets.splice(i, 1);
        }

        for (let i = bots.length - 1; i >= 0; i--) {
          const r = bots[i];
          const ang = Math.atan2(p.y - r.y, p.x - r.x);
          r.x += Math.cos(ang) * 58 * dt;
          r.y += Math.sin(ang) * 58 * dt;
          if (Math.hypot(p.x - r.x, p.y - r.y) < 16) {
            score = Math.max(0, score - 200);
            bots.splice(i, 1);
            this.soundscape.playArcadeSFX('hit');
            continue;
          }
          for (let j = bullets.length - 1; j >= 0; j--) {
            if (Math.hypot(bullets[j].x - r.x, bullets[j].y - r.y) < 14) {
              bots.splice(i, 1);
              bullets.splice(j, 1);
              score += 100;
              this.soundscape.playArcadeSFX('hit');
              break;
            }
          }
        }
        if (bots.length === 0) spawnBots();
      },
      draw: () => {
        ctx.fillStyle = '#07040e';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.strokeStyle = '#d946ef';
        ctx.strokeRect(8, 34, canvas.width - 16, canvas.height - 42);
        ctx.fillStyle = '#38f0ff';
        ctx.fillRect(p.x - 7, p.y - 7, 14, 14);
        ctx.fillStyle = '#ffffff';
        bullets.forEach((b) => ctx.fillRect(b.x - 3, b.y - 3, 6, 6));
        ctx.fillStyle = '#f43f5e';
        bots.forEach((r) => ctx.fillRect(r.x - 8, r.y - 8, 16, 16));
        ctx.fillStyle = '#f43f5e';
        ctx.font = 'bold 15px Consolas, monospace';
        ctx.textAlign = 'left';
        ctx.fillText(`ROBOTRON: 2084   SCORE: ${score}`, 14, 24);
      },
    };
  }

  // -------------------------------------------------------------------------
  // 4. DEFENDER
  // -------------------------------------------------------------------------
  makeDefender(ctx, canvas) {
    const p = { x: 110, y: 200 };
    const lasers = [];
    const landers = Array.from({ length: 6 }, (_, i) => ({ x: 300 + i * 70, y: 70 + (i % 3) * 80 }));
    let score = 0;

    return {
      onKeyDown: (code) => {
        if (code === 'Space') {
          lasers.push({ x: p.x + 18, y: p.y });
          this.soundscape.playArcadeSFX('laser');
        }
      },
      update: (dt, keys) => {
        if (keys.has('ArrowUp') || keys.has('KeyW')) p.y = Math.max(46, p.y - 210 * dt);
        if (keys.has('ArrowDown') || keys.has('KeyS')) p.y = Math.min(canvas.height - 48, p.y + 210 * dt);
        if (keys.has('ArrowLeft') || keys.has('KeyA')) p.x = Math.max(24, p.x - 180 * dt);
        if (keys.has('ArrowRight') || keys.has('KeyD')) p.x = Math.min(canvas.width - 80, p.x + 180 * dt);

        for (let i = lasers.length - 1; i >= 0; i--) {
          lasers[i].x += 520 * dt;
          if (lasers[i].x > canvas.width) lasers.splice(i, 1);
        }
        landers.forEach((l) => {
          l.x -= 92 * dt;
          if (l.x < -12) { l.x = canvas.width + 20; l.y = 60 + Math.random() * 240; }
          for (let j = lasers.length - 1; j >= 0; j--) {
            if (Math.abs(lasers[j].x - l.x) < 18 && Math.abs(lasers[j].y - l.y) < 16) {
              lasers.splice(j, 1);
              l.x = canvas.width + 30;
              l.y = 60 + Math.random() * 240;
              score += 150;
              this.soundscape.playArcadeSFX('hit');
              break;
            }
          }
        });
      },
      draw: () => {
        ctx.fillStyle = '#040814';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        // Mountain terrain line
        ctx.strokeStyle = '#c47b35';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let x = 0; x <= canvas.width; x += 26) {
          const y = canvas.height - 32 - Math.abs(Math.sin(x * 0.04)) * 28;
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
        // Player ship
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.moveTo(p.x + 18, p.y); ctx.lineTo(p.x - 14, p.y - 9); ctx.lineTo(p.x - 14, p.y + 9);
        ctx.closePath(); ctx.fill();
        // Lasers
        ctx.fillStyle = '#ffffff';
        lasers.forEach((l) => ctx.fillRect(l.x, l.y - 2, 26, 4));
        // Alien Landers
        ctx.fillStyle = '#4ade80';
        landers.forEach((l) => ctx.fillRect(l.x - 9, l.y - 9, 18, 18));
        ctx.fillStyle = '#38bdf8';
        ctx.font = 'bold 15px Consolas, monospace';
        ctx.textAlign = 'left';
        ctx.fillText(`DEFENDER   SCORE: ${score}`, 14, 24);
      },
    };
  }

  // -------------------------------------------------------------------------
  // 5. PAC-MAN
  // -------------------------------------------------------------------------
  makePacMan(ctx, canvas) {
    const p = { x: 260, y: 210, dx: 1, dy: 0 };
    const dots = [];
    for (let y = 64; y <= 356; y += 36) {
      for (let x = 44; x <= 476; x += 36) dots.push({ x, y, eaten: false });
    }
    const ghosts = [
      { x: 80, y: 80, vx: 78, vy: 56, col: '#ff385c' },
      { x: 440, y: 320, vx: -72, vy: -64, col: '#38e8ff' },
    ];
    let score = 0;

    return {
      onKeyDown: (code) => {
        if (code === 'ArrowUp' || code === 'KeyW') { p.dx = 0; p.dy = -1; }
        if (code === 'ArrowDown' || code === 'KeyS') { p.dx = 0; p.dy = 1; }
        if (code === 'ArrowLeft' || code === 'KeyA') { p.dx = -1; p.dy = 0; }
        if (code === 'ArrowRight' || code === 'KeyD') { p.dx = 1; p.dy = 0; }
      },
      update: (dt) => {
        p.x = Math.max(28, Math.min(canvas.width - 28, p.x + p.dx * 145 * dt));
        p.y = Math.max(48, Math.min(canvas.height - 28, p.y + p.dy * 145 * dt));
        dots.forEach((d) => {
          if (!d.eaten && Math.hypot(p.x - d.x, p.y - d.y) < 16) {
            d.eaten = true;
            score += 10;
            this.soundscape.playArcadeSFX('flap');
          }
        });
        ghosts.forEach((g) => {
          g.x += g.vx * dt; g.y += g.vy * dt;
          if (g.x < 30 || g.x > canvas.width - 30) g.vx *= -1;
          if (g.y < 50 || g.y > canvas.height - 30) g.vy *= -1;
          if (Math.hypot(p.x - g.x, p.y - g.y) < 20) {
            p.x = 260; p.y = 210;
            score = Math.max(0, score - 50);
            this.soundscape.playArcadeSFX('hit');
          }
        });
      },
      draw: () => {
        ctx.fillStyle = '#040610';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.strokeStyle = '#2653ff';
        ctx.lineWidth = 4;
        ctx.strokeRect(16, 38, canvas.width - 32, canvas.height - 52);
        ctx.fillStyle = '#ffe8a8';
        dots.forEach((d) => { if (!d.eaten) ctx.fillRect(d.x - 2, d.y - 2, 5, 5); });
        // Pac-Man
        const mouth = 0.25 + Math.abs(Math.sin(performance.now() * 0.012)) * 0.35;
        const rot = Math.atan2(p.dy, p.dx);
        ctx.fillStyle = '#ffe600';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 13, rot + mouth, rot + Math.PI * 2 - mouth);
        ctx.lineTo(p.x, p.y);
        ctx.fill();
        ghosts.forEach((g) => {
          ctx.fillStyle = g.col;
          ctx.fillRect(g.x - 10, g.y - 10, 20, 20);
        });
        ctx.fillStyle = '#ffe600';
        ctx.font = 'bold 15px Consolas, monospace';
        ctx.textAlign = 'left';
        ctx.fillText(`PAC-MAN   SCORE: ${score}`, 16, 24);
      },
    };
  }

  // -------------------------------------------------------------------------
  // 6. TEMPEST
  // -------------------------------------------------------------------------
  makeTempest(ctx, canvas) {
    const lanes = 8;
    let playerLane = 0;
    const shots = [];
    const flippers = [{ lane: 2, depth: 0.1 }, { lane: 5, depth: 0.3 }];
    let score = 0;

    return {
      onKeyDown: (code) => {
        if (code === 'ArrowLeft' || code === 'KeyA') playerLane = (playerLane - 1 + lanes) % lanes;
        if (code === 'ArrowRight' || code === 'KeyD') playerLane = (playerLane + 1) % lanes;
        if (code === 'Space') {
          shots.push({ lane: playerLane, depth: 1.0 });
          this.soundscape.playArcadeSFX('laser');
        }
      },
      update: (dt) => {
        for (let i = shots.length - 1; i >= 0; i--) {
          shots[i].depth -= 1.6 * dt;
          if (shots[i].depth < 0.08) shots.splice(i, 1);
        }
        flippers.forEach((f) => {
          f.depth += 0.24 * dt;
          if (f.depth >= 1.0) {
            f.depth = 0.1;
            f.lane = Math.floor(Math.random() * lanes);
            if (f.lane === playerLane) { score = Math.max(0, score - 100); this.soundscape.playArcadeSFX('hit'); }
          }
          for (let j = shots.length - 1; j >= 0; j--) {
            if (shots[j].lane === f.lane && Math.abs(shots[j].depth - f.depth) < 0.12) {
              shots.splice(j, 1);
              f.depth = 0.1;
              f.lane = Math.floor(Math.random() * lanes);
              score += 150;
              this.soundscape.playArcadeSFX('hit');
              break;
            }
          }
        });
      },
      draw: () => {
        ctx.fillStyle = '#04050e';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        const cx = canvas.width / 2;
        const cy = canvas.height / 2 + 12;
        const pt = (lane, d) => {
          const a = ((lane + 0.5) / lanes) * Math.PI * 2;
          return [cx + Math.cos(a) * 165 * d, cy + Math.sin(a) * 145 * d];
        };

        // Vector web
        ctx.strokeStyle = '#3b82f6';
        ctx.lineWidth = 2;
        [0.14, 1.0].forEach((d) => {
          ctx.beginPath();
          for (let i = 0; i <= lanes; i++) {
            const a = (i / lanes) * Math.PI * 2;
            const x = cx + Math.cos(a) * 165 * d;
            const y = cy + Math.sin(a) * 145 * d;
            if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.stroke();
        });
        for (let i = 0; i < lanes; i++) {
          const a = (i / lanes) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(a) * 165 * 0.14, cy + Math.sin(a) * 145 * 0.14);
          ctx.lineTo(cx + Math.cos(a) * 165, cy + Math.sin(a) * 145);
          ctx.stroke();
        }
        // Player Blaster Claw
        const [px, py] = pt(playerLane, 1.0);
        ctx.fillStyle = '#facc15';
        ctx.beginPath(); ctx.arc(px, py, 10, 0, Math.PI * 2); ctx.fill();
        // Shots
        ctx.fillStyle = '#ffffff';
        shots.forEach((s) => { const [x, y] = pt(s.lane, s.depth); ctx.fillRect(x - 3, y - 3, 6, 6); });
        // Flippers
        ctx.fillStyle = '#ff4d6d';
        flippers.forEach((f) => { const [x, y] = pt(f.lane, f.depth); ctx.fillRect(x - 7, y - 7, 14, 14); });

        ctx.fillStyle = '#60a5fa';
        ctx.font = 'bold 15px Consolas, monospace';
        ctx.textAlign = 'left';
        ctx.fillText(`TEMPEST   SCORE: ${score}`, 14, 24);
      },
    };
  }
}

/**
 * Spatial 3D Web Audio Engine for Aech's Basement:
 * - Plays REAL album audio tracks (/assets/audio/*.m4a) routed through:
 *   HTMLAudioElement -> MediaElementAudioSourceNode -> Bass EQ -> Treble EQ -> Volume -> AnalyserNode (VU meters) -> 3D HRTF Stereo Panner
 * - Spatial arcade attract-mode chirps & 60Hz RCA CRT hum
 * - Retro arcade gameplay SFX (coin, laser, explosion, flap)
 */
export class BasementSoundscape {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.stereoGain = null;
    this.bassFilter = null;
    this.trebleFilter = null;
    this.analyser = null;
    this.analyserData = null;

    this.audioEl = null;
    this.mediaSource = null;

    this.muted = false;
    this.started = false;
    this.powerOn = true;
    this.playing = true;
    this.inputSource = 'PHONO'; // PHONO | TAPE | FM
    this.volume = 0.72;         // 0..1
    this.bassDb = 2;            // -10..+10 dB
    this.trebleDb = 1;          // -10..+10 dB

    this.trackIndex = 0;
    this.tracks = [
      {
        id: 'paranoimia',
        title: 'Art of Noise — Paranoimia (1986 Single)',
        audioUrl: '/assets/audio/paranoimia.m4a',
        labelColor: 0xe63946,
      },
      {
        id: 'darkside',
        title: 'Pink Floyd — Brain Damage (Dark Side of the Moon)',
        audioUrl: '/assets/audio/darkside.m4a',
        labelColor: 0x1b7fd4,
      },
      {
        id: 'rush2112',
        title: 'Rush — 2112 (Overture / Temples of Syrinx)',
        audioUrl: '/assets/audio/rush2112.m4a',
        labelColor: 0xd93829,
      },
      {
        id: 'devo',
        title: 'Devo — Whip It (Freedom of Choice)',
        audioUrl: '/assets/audio/devo.m4a',
        labelColor: 0xf2c94c,
      },
      {
        id: 'neworder',
        title: 'New Order — Blue Monday (Power, Corruption & Lies)',
        audioUrl: '/assets/audio/neworder.m4a',
        labelColor: 0x2ecc71,
      },
      {
        id: 'oingo',
        title: "Oingo Boingo — Dead Man's Party",
        audioUrl: '/assets/audio/oingo.m4a',
        labelColor: 0x9b59b6,
      },
    ];

    this.arcadeTimer = null;
    this.onTrackChange = null;
  }

  init() {
    if (this.started) {
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
      if (this.powerOn && this.playing && this.audioEl && this.audioEl.paused) {
        this.audioEl.play().catch(() => {});
      }
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.muted ? 0 : 0.85;
    this.masterGain.connect(this.ctx.destination);

    // Working Pioneer SX-780 EQ & Gain Chain
    this.bassFilter = this.ctx.createBiquadFilter();
    this.bassFilter.type = 'lowshelf';
    this.bassFilter.frequency.value = 130;
    this.bassFilter.gain.value = this.bassDb;

    this.trebleFilter = this.ctx.createBiquadFilter();
    this.trebleFilter.type = 'highshelf';
    this.trebleFilter.frequency.value = 3400;
    this.trebleFilter.gain.value = this.trebleDb;

    this.stereoGain = this.ctx.createGain();
    this.stereoGain.gain.value = this.powerOn ? this.volume : 0;

    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 64;
    this.analyserData = new Uint8Array(this.analyser.frequencyBinCount);

    // 3D HRTF Spatial Panner positioned right at the Pioneer Hi-Fi walnut speakers
    this.stereoPanner = this.createPanner(2.35, 0.9, -3.8, 2.2, 16);

    // Real Album Audio Element routed into the Hi-Fi EQ + Spatial Panner chain!
    this.audioEl = new Audio();
    this.audioEl.loop = true;
    this.audioEl.crossOrigin = 'anonymous';
    this.audioEl.preload = 'auto';
    this.mediaSource = this.ctx.createMediaElementSource(this.audioEl);

    this.mediaSource.connect(this.bassFilter);
    this.bassFilter.connect(this.trebleFilter);
    this.trebleFilter.connect(this.stereoGain);
    this.stereoGain.connect(this.analyser);
    this.analyser.connect(this.stereoPanner);
    this.stereoPanner.connect(this.masterGain);

    // Spatial Arcade Wall Panner
    this.arcadePanner = this.createPanner(4.4, 1.4, 0, 1.2, 11);
    this.arcadeGain = this.ctx.createGain();
    this.arcadeGain.gain.value = 0.09;
    this.arcadeGain.connect(this.arcadePanner);
    this.arcadePanner.connect(this.masterGain);

    // Spatial RCA CRT 60Hz subtle warm hum
    const tvPanner = this.createPanner(-0.4, 0.6, 3.5, 0.8, 6.5);
    const crtOsc = this.ctx.createOscillator();
    const crtGain = this.ctx.createGain();
    crtOsc.type = 'sine';
    crtOsc.frequency.value = 60;
    crtGain.gain.value = 0.022;
    crtOsc.connect(crtGain);
    crtGain.connect(tvPanner);
    tvPanner.connect(this.masterGain);
    crtOsc.start();

    this.started = true;
    this._loadAndPlayCurrentTrack();
    this.startArcadeAmbience();
  }

  _loadAndPlayCurrentTrack() {
    if (!this.audioEl) return;
    const track = this.tracks[this.trackIndex];
    const targetPath = new URL(track.audioUrl, window.location.origin).href;
    if (this.audioEl.src !== targetPath) {
      this.audioEl.src = track.audioUrl;
      this.audioEl.load();
    }
    if (this.powerOn && this.playing) {
      this.audioEl.play().catch(() => {});
    } else {
      this.audioEl.pause();
    }
  }

  createPanner(x, y, z, refDist, maxDist) {
    const p = this.ctx.createPanner();
    p.panningModel = 'HRTF';
    p.distanceModel = 'inverse';
    p.refDistance = refDist;
    p.maxDistance = maxDist;
    p.rolloffFactor = 0.95;
    p.positionX.value = x;
    p.positionY.value = y;
    p.positionZ.value = z;
    return p;
  }

  updateListener(camera) {
    if (!this.ctx || !this.started) return;
    const listener = this.ctx.listener;
    const pos = camera.position;
    if (listener.positionX) {
      listener.positionX.value = pos.x;
      listener.positionY.value = pos.y;
      listener.positionZ.value = pos.z;
    }
    const e = camera.matrixWorld.elements;
    if (listener.forwardX) {
      listener.forwardX.value = -e[8];
      listener.forwardY.value = -e[9];
      listener.forwardZ.value = -e[10];
      listener.upX.value = 0;
      listener.upY.value = 1;
      listener.upZ.value = 0;
    }
  }

  getVULevel() {
    if (!this.analyser || !this.powerOn || !this.playing || this.muted) return 0;
    this.analyser.getByteFrequencyData(this.analyserData);
    let sum = 0;
    for (let i = 0; i < this.analyserData.length; i++) sum += this.analyserData[i];
    return Math.min(1, sum / (this.analyserData.length * 135));
  }

  setPower(on) {
    this.powerOn = Boolean(on);
    if (this.stereoGain && this.ctx) {
      this.stereoGain.gain.setTargetAtTime(this.powerOn ? this.volume : 0, this.ctx.currentTime, 0.04);
    }
    if (this.audioEl) {
      if (this.powerOn && this.playing) this.audioEl.play().catch(() => {});
      else this.audioEl.pause();
    }
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, Number(val)));
    if (this.stereoGain && this.ctx && this.powerOn) {
      this.stereoGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.03);
    }
  }

  setBass(db) {
    this.bassDb = Math.max(-10, Math.min(10, Number(db)));
    if (this.bassFilter && this.ctx) {
      this.bassFilter.gain.setTargetAtTime(this.bassDb, this.ctx.currentTime, 0.04);
    }
  }

  setTreble(db) {
    this.trebleDb = Math.max(-10, Math.min(10, Number(db)));
    if (this.trebleFilter && this.ctx) {
      this.trebleFilter.gain.setTargetAtTime(this.trebleDb, this.ctx.currentTime, 0.04);
    }
  }

  setInput(src) {
    this.inputSource = src;
    this.playClick(640);
  }

  setPlaying(p) {
    this.playing = Boolean(p);
    if (this.audioEl) {
      if (this.powerOn && this.playing) this.audioEl.play().catch(() => {});
      else this.audioEl.pause();
    }
  }

  selectAlbumById(id) {
    const idx = this.tracks.findIndex((t) => t.id === id);
    if (idx >= 0) {
      this.trackIndex = idx;
      this.powerOn = true;
      this.playing = true;
      this.inputSource = 'PHONO';
      if (this.started) {
        this.setPower(true);
        this._loadAndPlayCurrentTrack();
      }
      this.playClick(540);
      if (this.onTrackChange) this.onTrackChange(this.tracks[this.trackIndex]);
      return this.tracks[this.trackIndex];
    }
    return this.tracks[this.trackIndex];
  }

  getCurrentTrack() {
    return this.tracks[this.trackIndex];
  }

  startArcadeAmbience() {
    this.arcadeTimer = setInterval(() => {
      if (!this.ctx || this.ctx.state !== 'running' || this.muted) return;
      if (Math.random() > 0.55) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = 'square';
      const base = 320 + Math.random() * 680;
      osc.frequency.setValueAtTime(base, now);
      osc.frequency.exponentialRampToValueAtTime(base * (Math.random() > 0.5 ? 1.6 : 0.45), now + 0.09);
      env.gain.setValueAtTime(0.001, now);
      env.gain.linearRampToValueAtTime(0.08, now + 0.01);
      env.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.connect(env);
      env.connect(this.arcadeGain);
      osc.start(now);
      osc.stop(now + 0.12);
    }, 750);
  }

  nextTrack() {
    this.trackIndex = (this.trackIndex + 1) % this.tracks.length;
    if (this.started) this._loadAndPlayCurrentTrack();
    this.playClick(520);
    if (this.onTrackChange) this.onTrackChange(this.tracks[this.trackIndex]);
    return this.tracks[this.trackIndex].title;
  }

  prevTrack() {
    this.trackIndex = (this.trackIndex - 1 + this.tracks.length) % this.tracks.length;
    if (this.started) this._loadAndPlayCurrentTrack();
    this.playClick(460);
    if (this.onTrackChange) this.onTrackChange(this.tracks[this.trackIndex]);
    return this.tracks[this.trackIndex].title;
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.85, this.ctx.currentTime, 0.04);
    }
    return !this.muted;
  }

  playClick(freq = 760) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.045);
    env.gain.setValueAtTime(0.18, now);
    env.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(env);
    env.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  playDoorLocked() {
    if (!this.ctx || this.muted) return;
    [0, 0.11].forEach((offset) => {
      const now = this.ctx.currentTime + offset;
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(135, now);
      osc.frequency.exponentialRampToValueAtTime(52, now + 0.08);
      env.gain.setValueAtTime(0.28, now);
      env.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.connect(env);
      env.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.1);
    });
  }

  // Retro Arcade Gameplay SFX
  playArcadeSFX(kind) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    if (kind === 'coin') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(987.77, now);
      osc.frequency.setValueAtTime(1318.51, now + 0.07);
      env.gain.setValueAtTime(0.15, now);
      env.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.connect(env);
      env.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.32);
    } else if (kind === 'laser') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.exponentialRampToValueAtTime(180, now + 0.08);
      env.gain.setValueAtTime(0.12, now);
      env.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.connect(env);
      env.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.1);
    } else if (kind === 'hit') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.16);
      env.gain.setValueAtTime(0.2, now);
      env.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(env);
      env.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.19);
    } else {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(640, now + 0.06);
      env.gain.setValueAtTime(0.12, now);
      env.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.connect(env);
      env.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.08);
    }
  }
}

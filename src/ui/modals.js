import { VINYL_CATALOG, getReadableItem } from '../data/library.js';

/**
 * Interactive in-world UI overlays:
 * 1. Book & Magazine Reader (real cover + multi-page vintage paper spread)
 * 2. Vinyl LP & Single Crate Browser (browse real covers & spin on turntable)
 * 3. Working Pioneer SX-780 Hi-Fi Control Deck (Power, Input, Volume, Bass/Treble EQ, live VU meters)
 */
export class BasementModals {
  constructor(soundscape, onAlbumSpin, onModalStateChange) {
    this.soundscape = soundscape;
    this.onAlbumSpin = onAlbumSpin;
    this.onModalStateChange = onModalStateChange;
    this.activeModal = null;
    this.vuAnimId = null;

    this.root = document.createElement('div');
    this.root.id = 'modal-root';
    document.body.appendChild(this.root);

    window.addEventListener('keydown', (e) => {
      if (e.code === 'Escape' && this.activeModal) {
        this.close();
      }
    });
  }

  isOpen() {
    return Boolean(this.activeModal);
  }

  close() {
    if (this.vuAnimId) {
      cancelAnimationFrame(this.vuAnimId);
      this.vuAnimId = null;
    }
    this.root.innerHTML = '';
    this.activeModal = null;
    if (this.onModalStateChange) this.onModalStateChange(false);
  }

  _mount(html, type) {
    if (document.pointerLockElement && document.exitPointerLock) {
      document.exitPointerLock();
    }
    this.close();
    this.activeModal = type;
    this.root.innerHTML = html;
    if (this.onModalStateChange) this.onModalStateChange(true);

    const backdrop = this.root.querySelector('.modal-backdrop');
    if (backdrop) {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) this.close();
      });
    }
    const closeBtn = this.root.querySelector('.modal-close');
    if (closeBtn) closeBtn.addEventListener('click', () => this.close());
  }

  // -------------------------------------------------------------------------
  // 1. BOOK & MAGAZINE READER
  // -------------------------------------------------------------------------
  openReader(itemId, fallbackTitle) {
    const item = getReadableItem(itemId, fallbackTitle);
    let pageIdx = 0;

    const render = () => {
      const p = item.pages[pageIdx];
      this._mount(
        `
        <div class="modal-backdrop" role="dialog" aria-modal="true">
          <div class="modal-card reader-card">
            <div class="modal-header">
              <div>
                <p class="eyebrow">AECH'S LIBRARY // PAGE ${pageIdx + 1} OF ${item.pages.length}</p>
                <h2>${item.title}</h2>
                <p class="modal-meta">${item.meta}</p>
              </div>
              <button class="modal-close" type="button" aria-label="Close">✕</button>
            </div>
            <div class="reader-body">
              <div class="reader-cover-col">
                <img src="${item.cover}" alt="${item.title}" class="reader-cover" />
              </div>
              <div class="reader-page-col">
                <div class="vintage-paper">
                  <h3>${p.heading}</h3>
                  <p>${p.body}</p>
                  <div class="paper-aside">${p.aside}</div>
                </div>
                <div class="reader-nav">
                  <button id="pg-prev" class="hud-btn" type="button" ${pageIdx === 0 ? 'disabled' : ''}>◀ Prev Page</button>
                  <span class="page-counter">Page ${pageIdx + 1} / ${item.pages.length}</span>
                  <button id="pg-next" class="hud-btn" type="button" ${pageIdx >= item.pages.length - 1 ? 'disabled' : ''}>Next Page ▶</button>
                </div>
              </div>
            </div>
          </div>
        </div>
        `,
        'reader'
      );

      this.root.querySelector('#pg-prev')?.addEventListener('click', () => {
        if (pageIdx > 0) {
          pageIdx--;
          this.soundscape.playClick(420);
          render();
        }
      });
      this.root.querySelector('#pg-next')?.addEventListener('click', () => {
        if (pageIdx < item.pages.length - 1) {
          pageIdx++;
          this.soundscape.playClick(520);
          render();
        }
      });
    };

    render();
  }

  // -------------------------------------------------------------------------
  // 2. VINYL RECORD CRATE BROWSER
  // -------------------------------------------------------------------------
  openAlbumBrowser(initialAlbumId = null) {
    const current = this.soundscape.getCurrentTrack();
    let selectedId = initialAlbumId || current.id;

    const render = () => {
      const activeTrack = this.soundscape.getCurrentTrack();
      const sel = VINYL_CATALOG.find((a) => a.id === selectedId) || VINYL_CATALOG[0];

      const gridHtml = VINYL_CATALOG.map(
        (alb) => `
          <button class="album-tile ${alb.id === sel.id ? 'selected' : ''} ${alb.id === activeTrack.id ? 'playing' : ''}" data-alb="${alb.id}" type="button">
            <img src="${alb.cover}" alt="${alb.album}" />
            <span>${alb.artist}</span>
            <small>${alb.album}</small>
          </button>
        `
      ).join('');

      this._mount(
        `
        <div class="modal-backdrop" role="dialog" aria-modal="true">
          <div class="modal-card vinyl-card">
            <div class="modal-header">
              <div>
                <p class="eyebrow">VINYL CRATE &amp; SINGLES // TECHNICS SL-1200MK2</p>
                <h2>Browse &amp; Spin Records</h2>
              </div>
              <button class="modal-close" type="button" aria-label="Close">✕</button>
            </div>
            <div class="vinyl-layout">
              <div class="album-grid">${gridHtml}</div>
              <div class="album-detail">
                <img src="${sel.cover}" alt="${sel.album}" class="album-hero" />
                <h3>${sel.album}</h3>
                <p class="modal-meta">${sel.artist} · ${sel.year}</p>
                <p class="album-loc">Found: ${sel.location}</p>
                <ul class="tracklist">${sel.tracks.map((t) => `<li>${t}</li>`).join('')}</ul>
                <button id="spin-btn" class="primary-btn" type="button">
                  ${activeTrack.id === sel.id && this.soundscape.playing ? '● NOW SPINNING ON TURNTABLE' : '▶ SPIN ON TURNTABLE'}
                </button>
              </div>
            </div>
          </div>
        </div>
        `,
        'vinyl'
      );

      this.root.querySelectorAll('.album-tile').forEach((btn) => {
        btn.addEventListener('click', () => {
          selectedId = btn.dataset.alb;
          this.soundscape.playClick(580);
          render();
        });
      });

      this.root.querySelector('#spin-btn')?.addEventListener('click', () => {
        this.soundscape.init();
        const tr = this.soundscape.selectAlbumById(sel.id);
        if (this.onAlbumSpin) this.onAlbumSpin(tr);
        render();
      });
    };

    render();
  }

  // -------------------------------------------------------------------------
  // 3. WORKING PIONEER SX-780 HI-FI CONTROL DECK
  // -------------------------------------------------------------------------
  openHiFiDeck() {
    this.soundscape.init();
    const s = this.soundscape;

    const render = () => {
      const tr = s.getCurrentTrack();
      this._mount(
        `
        <div class="modal-backdrop" role="dialog" aria-modal="true">
          <div class="modal-card hifi-card">
            <div class="modal-header">
              <div>
                <p class="eyebrow">PIONEER SX-780 STEREO RECEIVER // NAKAMICHI BX-300</p>
                <h2>Hi-Fi Stereo Controls</h2>
              </div>
              <button class="modal-close" type="button" aria-label="Close">✕</button>
            </div>

            <div class="hifi-face">
              <div class="vu-row">
                <div class="vu-meter">
                  <span>LEFT WATTS</span>
                  <div class="vu-bar-bg"><div id="vu-left" class="vu-bar-fill"></div></div>
                </div>
                <div class="vu-meter">
                  <span>RIGHT WATTS</span>
                  <div class="vu-bar-bg"><div id="vu-right" class="vu-bar-fill"></div></div>
                </div>
                <div class="hifi-now-playing">
                  <small>${s.powerOn ? `INPUT: ${s.inputSource}` : 'POWER OFF'}</small>
                  <strong>${s.powerOn ? tr.title : '— STANDBY —'}</strong>
                </div>
              </div>

              <div class="hifi-buttons">
                <button id="hf-power" class="hud-btn ${s.powerOn ? 'active-btn' : ''}" type="button">Power: ${s.powerOn ? 'ON' : 'OFF'}</button>
                <button id="hf-play" class="hud-btn" type="button">${s.playing ? '❚❚ Pause' : '▶ Play'}</button>
                <button id="hf-prev" class="hud-btn" type="button">⏮ Prev</button>
                <button id="hf-next" class="hud-btn" type="button">Next ⏭</button>
                <button id="hf-phono" class="hud-btn ${s.inputSource === 'PHONO' ? 'active-btn' : ''}" type="button">PHONO</button>
                <button id="hf-tape" class="hud-btn ${s.inputSource === 'TAPE' ? 'active-btn' : ''}" type="button">TAPE</button>
                <button id="hf-fm" class="hud-btn ${s.inputSource === 'FM' ? 'active-btn' : ''}" type="button">FM</button>
                <button id="hf-crate" class="hud-btn" type="button">Browse Vinyl Crate</button>
              </div>

              <div class="hifi-sliders">
                <label>
                  <span>Volume <strong id="lbl-vol">${Math.round(s.volume * 100)}%</strong></span>
                  <input id="sl-vol" type="range" min="0" max="100" value="${Math.round(s.volume * 100)}" />
                </label>
                <label>
                  <span>Bass EQ <strong id="lbl-bass">${s.bassDb > 0 ? '+' : ''}${s.bassDb} dB</strong></span>
                  <input id="sl-bass" type="range" min="-10" max="10" value="${s.bassDb}" />
                </label>
                <label>
                  <span>Treble EQ <strong id="lbl-treble">${s.trebleDb > 0 ? '+' : ''}${s.trebleDb} dB</strong></span>
                  <input id="sl-treble" type="range" min="-10" max="10" value="${s.trebleDb}" />
                </label>
              </div>
            </div>
          </div>
        </div>
        `,
        'hifi'
      );

      this.root.querySelector('#hf-power')?.addEventListener('click', () => {
        s.playClick(720);
        s.setPower(!s.powerOn);
        render();
      });
      this.root.querySelector('#hf-play')?.addEventListener('click', () => {
        s.playClick(540);
        s.setPlaying(!s.playing);
        render();
      });
      this.root.querySelector('#hf-prev')?.addEventListener('click', () => {
        s.prevTrack();
        render();
      });
      this.root.querySelector('#hf-next')?.addEventListener('click', () => {
        s.nextTrack();
        render();
      });
      ['PHONO', 'TAPE', 'FM'].forEach((inp) => {
        this.root.querySelector(`#hf-${inp.toLowerCase()}`)?.addEventListener('click', () => {
          s.setInput(inp);
          render();
        });
      });
      this.root.querySelector('#hf-crate')?.addEventListener('click', () => {
        this.openAlbumBrowser();
      });

      this.root.querySelector('#sl-vol')?.addEventListener('input', (e) => {
        const v = Number(e.target.value);
        s.setVolume(v / 100);
        const lbl = this.root.querySelector('#lbl-vol');
        if (lbl) lbl.textContent = `${v}%`;
      });
      this.root.querySelector('#sl-bass')?.addEventListener('input', (e) => {
        const v = Number(e.target.value);
        s.setBass(v);
        const lbl = this.root.querySelector('#lbl-bass');
        if (lbl) lbl.textContent = `${v > 0 ? '+' : ''}${v} dB`;
      });
      this.root.querySelector('#sl-treble')?.addEventListener('input', (e) => {
        const v = Number(e.target.value);
        s.setTreble(v);
        const lbl = this.root.querySelector('#lbl-treble');
        if (lbl) lbl.textContent = `${v > 0 ? '+' : ''}${v} dB`;
      });

      // Live bouncing VU meters loop
      const updateVU = () => {
        if (this.activeModal !== 'hifi') return;
        const lvl = s.getVULevel();
        const lBar = this.root.querySelector('#vu-left');
        const rBar = this.root.querySelector('#vu-right');
        if (lBar && rBar) {
          const jitter = (Math.random() - 0.5) * 0.08;
          lBar.style.width = `${Math.round(Math.min(1, Math.max(0, lvl + jitter)) * 100)}%`;
          rBar.style.width = `${Math.round(Math.min(1, Math.max(0, lvl - jitter)) * 100)}%`;
        }
        this.vuAnimId = requestAnimationFrame(updateVU);
      };
      updateVU();
    };

    render();
  }
}

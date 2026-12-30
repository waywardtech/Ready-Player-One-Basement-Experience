import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { VRButton } from 'three/examples/jsm/webxr/VRButton.js';

import { buildArchitecture } from './scene/architecture.js';
import { buildFurniture } from './scene/furniture.js';
import { buildElectronics } from './scene/electronics.js';
import { buildPosters } from './scene/posters.js';
import { buildDustAtmosphere } from './scene/atmosphere.js';
import { PlayerController } from './controls/player.js';
import { BasementSoundscape } from './audio/soundscape.js';
import { BasementModals } from './ui/modals.js';
import { ArcadeEmulator } from './ui/arcadeEmulator.js';

// ---------------------------------------------------------------------------
// 1. Renderer, Scene & Photoreal PBR Environment
// ---------------------------------------------------------------------------
const canvas = document.getElementById('scene-canvas');
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: 'high-performance',
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
renderer.xr.enabled = true;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x090706);
scene.fog = new THREE.FogExp2(0x120d0a, 0.038);

// Subtle physical environment reflections for brushed aluminum, brass, & CRT glass
const pmrem = new THREE.PMREMGenerator(renderer);
const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environment = envTex;
scene.environmentIntensity = 0.24;

const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.08, 40);

// Post-processing pipeline (subtle bloom for glowing marquees, CRT, lamps & VU meters)
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  0.17, // strength
  0.45, // radius
  0.88  // threshold
);
composer.addPass(bloomPass);
composer.addPass(new OutputPass());

// ---------------------------------------------------------------------------
// 2. Build The Basement World
// ---------------------------------------------------------------------------
const interactables = [];
const arch = buildArchitecture(scene, interactables);
const furn = buildFurniture(scene, interactables);
const elec = buildElectronics(scene, interactables);
buildPosters(scene, interactables);
const dust = buildDustAtmosphere(scene);

// ---------------------------------------------------------------------------
// 3. Lighting Rig (Toggleable: Cozy Dim Mood vs. Overhead Basement Fluorescents)
// ---------------------------------------------------------------------------
const hemiLight = new THREE.HemisphereLight(0xffdfc2, 0x3b2a1e, 0.34);
scene.add(hemiLight);

// Subtle warm stairwell sconce so the entrance door & stairs read clearly even in dim mode
const stairLight = new THREE.PointLight(0xffc985, 1.8, 5.2, 1.7);
stairLight.position.set(-4.28, 3.25, -3.15);
scene.add(stairLight);

// Overhead fluorescent ceiling lights (controlled by the working wall switches & 'L' key)
const overheadLights = [];
[
  [-1.4, 2.68, -1.2],
  [2.1, 2.68, -1.2],
  [-1.4, 2.68, 2.1],
  [2.1, 2.68, 2.1],
].forEach(([lx, ly, lz]) => {
  const pl = new THREE.PointLight(0xfff4e0, 0.0, 11.5, 1.45);
  pl.position.set(lx, ly, lz);
  scene.add(pl);
  overheadLights.push(pl);
});

let overheadOn = false;
const lightsStateEl = document.getElementById('lights-state');

function setOverheadLights(enabled) {
  overheadOn = enabled;
  overheadLights.forEach((l) => {
    l.intensity = enabled ? 4.4 : 0.0;
  });
  arch.trofferMats.forEach((m) => {
    m.emissiveIntensity = enabled ? 1.55 : 0.04;
  });
  arch.switchToggles.forEach((sw) => {
    sw.rotation.x = enabled ? -0.4 : 0.4;
  });
  hemiLight.intensity = enabled ? 0.72 : 0.34;
  scene.environmentIntensity = enabled ? 0.42 : 0.24;
  dust.setOverheadMode(enabled);
  lightsStateEl.textContent = enabled ? 'Overhead On' : 'Dim Mood';
}
setOverheadLights(false);

// ---------------------------------------------------------------------------
// 4. Controls, Audio, WebXR & Raycasted Prop Interactions
// ---------------------------------------------------------------------------
const player = new PlayerController(camera, canvas);
const audio = new BasementSoundscape();

const modals = new BasementModals(
  audio,
  (track) => {
    elec.setVinylLabelColor(track.labelColor);
    showToast(`Now Spinning on Technics SL-1200MK2: ${track.title}`);
  }
);
const arcadeEmu = new ArcadeEmulator(audio);
audio.onTrackChange = (track) => {
  elec.setVinylLabelColor(track.labelColor);
};

// Add WebXR VRButton to HUD slot
const vrSlot = document.getElementById('vr-slot');
const vrBtn = VRButton.createButton(renderer);
vrBtn.style.position = 'static';
vrBtn.style.padding = '0.45rem 0.75rem';
vrBtn.style.fontSize = '0.76rem';
vrBtn.style.borderRadius = '8px';
vrBtn.style.opacity = '1';
vrSlot.appendChild(vrBtn);

// UI Elements
const entryOverlay = document.getElementById('entry-overlay');
const enterBtn = document.getElementById('enter-btn');
const hud = document.getElementById('hud');
const crosshair = document.getElementById('crosshair');
const interactPrompt = document.getElementById('interact-prompt');
const interactLabel = document.getElementById('interact-label');
const toastEl = document.getElementById('toast');
const btnLights = document.getElementById('btn-lights');
const btnAudio = document.getElementById('btn-audio');
const audioStateEl = document.getElementById('audio-state');
const vpBtns = Array.from(document.querySelectorAll('.vp-btn'));

let toastTimer = null;
function showToast(msg, ms = 3600) {
  toastEl.textContent = msg;
  toastEl.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.add('hidden'), ms);
}

let entered = false;
function enterBasement() {
  entered = true;
  entryOverlay.classList.add('hidden');
  hud.classList.remove('hidden');
  audio.init();
  showToast('Welcome to Aech’s Basement. Walk down the stairs or press 1–4 to explore.');
}

enterBtn.addEventListener('click', () => {
  enterBasement();
  player.requestLock();
});

canvas.addEventListener('dblclick', () => {
  if (entered) player.requestLock();
});

btnLights.addEventListener('click', () => {
  audio.init();
  audio.playClick(820);
  setOverheadLights(!overheadOn);
});

btnAudio.addEventListener('click', () => {
  audio.init();
  const isOn = audio.toggleMute();
  audioStateEl.textContent = isOn ? 'On' : 'Muted';
});

vpBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const idx = Number(btn.dataset.vp);
    player.goToViewpoint(idx);
    vpBtns.forEach((b, i) => b.classList.toggle('active', i === idx));
  });
});
vpBtns[0]?.classList.add('active');

// Raycaster for interactive props
const raycaster = new THREE.Raycaster();
const centerNDC = new THREE.Vector2(0, 0);
let hoveredTarget = null;

function triggerInteraction(target) {
  if (!target) return;
  audio.init();
  const data = target.userData;
  switch (data.type) {
    case 'door':
      audio.playDoorLocked();
      showToast(
        'The door doesn’t open. It doesn’t lead anywhere — Aech’s Basement is a standalone private chatroom outside the OASIS.',
        4600
      );
      break;
    case 'lightSwitch':
      audio.playClick(840);
      setOverheadLights(!overheadOn);
      showToast(overheadOn ? 'Overhead basement fluorescents switched ON.' : 'Switched back to cozy arcade & lamp glow.');
      break;
    case 'tv': {
      audio.playClick(420);
      const ch = elec.tvAnimator.nextChannel();
      showToast(`RCA Television switched to: ${ch}`);
      break;
    }
    case 'stereo':
      modals.openHiFiDeck();
      break;
    case 'arcade':
      arcadeEmu.open(data.gameId || 'tron');
      break;
    case 'intellivision':
      audio.playClick(600);
      showToast('Mattel Intellivision (2609) & Atari 2600 Heavy Sixer wired to the RCA ColorTrak TV — click the TV to switch inputs!');
      break;
    case 'laserdisc':
      audio.playClick(540);
      showToast('Sony Betamax SL-5400 & Pioneer LaserDisc LD-1100 — Halliday owned Ladyhawke on both VHS and LaserDisc.');
      break;
    case 'magazine':
      modals.openReader('dragon');
      break;
    case 'starlog':
      modals.openReader('starlog');
      break;
    case 'tomb':
      modals.openReader('tomb');
      break;
    case 'book':
      modals.openReader(data.bookId, data.title);
      break;
    case 'vinyl':
      modals.openAlbumBrowser();
      break;
    case 'paranoimia':
      modals.openAlbumBrowser('paranoimia');
      break;
    case 'bookshelf':
      modals.openReader('phb');
      break;
    case 'cassettes':
      audio.playClick(500);
      showToast('Hundreds of 1980s cassettes — Rush, Devo, New Order, The Cure, and classic arcade soundtracks.');
      break;
    case 'poster':
      audio.playClick(650);
      showToast(`Vintage 1980s Wall Poster: ${data.title}`);
      break;
    default:
      break;
  }
}

window.addEventListener('keydown', (e) => {
  if (!entered || modals.isOpen() || arcadeEmu.isOpen()) return;
  if (e.code === 'KeyL') {
    audio.playClick(820);
    setOverheadLights(!overheadOn);
  } else if (e.code === 'KeyM') {
    const isOn = audio.toggleMute();
    audioStateEl.textContent = isOn ? 'On' : 'Muted';
  } else if (e.code === 'KeyE') {
    triggerInteraction(hoveredTarget);
  } else if (e.code === 'Digit1') {
    player.goToViewpoint(0);
    vpBtns.forEach((b, i) => b.classList.toggle('active', i === 0));
  } else if (e.code === 'Digit2') {
    player.goToViewpoint(1);
    vpBtns.forEach((b, i) => b.classList.toggle('active', i === 1));
  } else if (e.code === 'Digit3') {
    player.goToViewpoint(2);
    vpBtns.forEach((b, i) => b.classList.toggle('active', i === 2));
  } else if (e.code === 'Digit4') {
    player.goToViewpoint(3);
    vpBtns.forEach((b, i) => b.classList.toggle('active', i === 3));
  }
});

let downPos = { x: 0, y: 0 };
canvas.addEventListener('pointerdown', (e) => {
  downPos = { x: e.clientX, y: e.clientY };
});

canvas.addEventListener('click', (e) => {
  if (!entered || modals.isOpen() || arcadeEmu.isOpen()) return;

  // Ignore if user was dragging to look around
  if (!player.isLocked && Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 7) {
    return;
  }

  if (player.isLocked) {
    if (hoveredTarget) triggerInteraction(hoveredTarget);
    return;
  }

  // Unlocked desktop / touch / tablet: raycast directly from the clicked screen coordinates!
  const rect = canvas.getBoundingClientRect();
  const ndc = new THREE.Vector2(
    ((e.clientX - rect.left) / rect.width) * 2 - 1,
    -((e.clientY - rect.top) / rect.height) * 2 + 1
  );
  raycaster.setFromCamera(ndc, camera);
  const hits = raycaster.intersectObjects(interactables, false);
  if (hits.length > 0 && hits[0].distance < 7.5) {
    triggerInteraction(hits[0].object);
  } else if (hoveredTarget) {
    triggerInteraction(hoveredTarget);
  }
});

// Expose debug helper for camera & interactive modal inspection
window.__BASEMENT__ = {
  enterBasement,
  goToViewpoint: (i) => player.goToViewpoint(i),
  setOverheadLights,
  nextTVChannel: () => elec.tvAnimator.nextChannel(),
  openArcade: (id) => arcadeEmu.open(id),
  openHiFi: () => modals.openHiFiDeck(),
  openAlbums: (id) => modals.openAlbumBrowser(id),
  openReader: (id) => modals.openReader(id),
};

// ---------------------------------------------------------------------------
// 5. Resize & Render Loop
// ---------------------------------------------------------------------------
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  composer.setSize(window.innerWidth, window.innerHeight);
});

const clock = new THREE.Clock();

renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  if (entered && !modals.isOpen() && !arcadeEmu.isOpen()) {
    player.update(dt);
    audio.updateListener(camera);

    // Center-screen interaction raycast
    raycaster.setFromCamera(centerNDC, camera);
    const hits = raycaster.intersectObjects(interactables, false);
    if (hits.length > 0 && hits[0].distance < 4.5) {
      hoveredTarget = hits[0].object;
      crosshair.classList.add('active');
      interactLabel.textContent = hoveredTarget.userData.label || 'Inspect';
      interactPrompt.classList.remove('hidden');
    } else {
      hoveredTarget = null;
      crosshair.classList.remove('active');
      interactPrompt.classList.add('hidden');
    }
  }

  elec.update(elapsed);
  dust.update(elapsed);

  // Use composer on flatscreen; direct renderer in WebXR VR sessions
  if (renderer.xr.isPresenting) {
    renderer.render(scene, camera);
  } else {
    composer.render();
  }
});

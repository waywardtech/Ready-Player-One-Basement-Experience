# The Basement — *Ready Player One* 3D & WebXR Experience

![Aech's Basement viewed from the top of the carpeted stairs in cozy dim lamp, CRT, and arcade glow](press/stairs-spawn.png)

**▶ Try it live: https://waywardtech.github.io/Ready-Player-One-Basement-Experience/**

**Step inside Aech’s invite-only 1980s virtual chatroom from Ernest Cline’s *Ready Player One* — play 6 original 1980s arcade cabinets, spin real vinyl on a working Pioneer SX-780 Hi-Fi, pull books off the shelves to read, and flip through worn copies of *Dragon* and *Starlog* on the coffee table.**

*You materialize at the top of a carpeted staircase just inside a closed basement door that doesn’t open and doesn’t lead anywhere. Below you, warm tungsten table lamps pool across a U-shaped ring of Herculon plaid and corduroy couches while dust motes drift lazily through the air. Along the far wood-paneled wall, six glowing arcade cabinets hum in attract mode — led by a neon-blue TRON upright — while Art of Noise’s "Paranoimia" spins on a Technics turntable across the room.*

---

## Origin Story: From 2017 Unity Brief to Full Rebuild in Antigravity

This project began on **August 30, 2017** as a personal VR design brief (*"The Basement: Creating a VR project from a brief"*) — written before the 2018 film adaptation could overwrite the novel’s vision of Aech’s Basement (modeled after Ogden Morrow’s teenage rec room). It was **originally hand-built in Unity** as an early VR level-design experiment.

In **v1.0**, the entire experience was **completely rebuilt from the ground up in [Google Antigravity](https://antigravity.google)** as a zero-install, browser-native **Three.js + WebGL2 + WebXR + Web Audio** world — staying ruthlessly faithful to the book’s descriptions while turning every corner of the room into a playable, readable, listenable 1980s sanctuary.

---

## What's Inside

- **Faithful 1980s Suburban Rec-Room Architecture:** Enclosed faux-walnut wood-paneled walls with V-groove bump maps, acoustic drop-ceiling tiles with recessed fluorescent troffers, speckled rec-room carpet, a carpeted basement staircase, the **iconic non-functional entrance door** at the top of the stairs, **working wall light switches** (top & bottom of the stairs) that toggle between **Cozy Dim Mood** and **Overhead Fluorescents**, and custom GLSL **floating ambient dust motes** that drift through warm lamp and CRT light pools.
- **6 Blueprint-Accurate, Playable 1980s Arcade Cabinets:** Each upright cabinet is sculpted from extruded side-profile silhouettes with continuous colored 3D T-molding, recessed angled CRTs, backlit marquees, original control decks, and **playable Canvas 2D arcade emulators** with retro Web Audio SFX:
  - **TRON (1982 Bally Midway):** Tall MCR profile, dual glowing UV blacklight bars, neon-blue T-molding, translucent glowing cyan flight-stick + spinner, and playable **Light Cycles**.
  - **JOUST (1982 Williams):** Classic Williams upright silhouette, 2P stick + flap buttons, and playable lance-and-flap gameplay.
  - **ROBOTRON: 2084 (1982 Williams):** Authentic twin red-ball joystick deck and playable twin-stick arena action.
  - **DEFENDER (1981 Williams):** 5-button horizontal Williams control cluster and playable side-scrolling shooter.
  - **PAC-MAN (1980 Bally Midway):** Iconic sweeping S-curve Midway Yellow cabinet with red T-molding and playable maze chase.
  - **TEMPEST (1981 Atari):** Forward-raked Atari wedge profile, yellow T-molding, chrome optical rotary spinner, and playable vector web shooter.

![U-shaped Herculon plaid and corduroy couches, walnut coffee table with worn magazines and open Tomb of Horrors map, RCA ColorTrak TV, Sony Betamax, Pioneer LaserDisc, Intellivision, and Atari 2600](press/lounge-media.png)

- **Central Lounge, Worn Magazines & Real 1980s Products:**
  - **U-shaped trio of classic sofas** — Herculon plaid center couch with a striped crocheted afghan throw, flanked by burnt-rust and caramel corduroy couches, with **Frank Miller’s *Batman: The Dark Knight Returns #1* (Feb 1986)** resting on the sofa cushion (clickable to read!).
  - **Solid walnut & smoked-glass coffee table** with brass corner brackets, **Coca-Cola Classic**, **TaB**, and **Dr Pepper** cans, polyhedral RPG dice (`d20`, `d12`, `d8`, `d4`), a `#2` pencil, labeled Atari/Intellivision cartridges, an **open *AD&D S1: Tomb of Horrors*** dungeon module with arched pages and TSR blue graph-paper map, and heavily read, dog-eared, coffee-ringed copies of ***Dragon Magazine***, ***Starlog***, and ***Electronic Games*** (complete with Ogden Morrow’s Middletown subscriber label).
  - **Media & Console Wall:** **RCA ColorTrak XL-100** console CRT TV (with red `RCA` badge, VHF/UHF dial rings, chrome rabbit ears + UHF loop, and 4 switchable inputs: *Intellivision Adventure*, *LaserDisc: Ladyhawke*, *Anorak’s Almanac*, and *Betamax Tracking*), **Sony Betamax SL-5400**, **Pioneer LaserDisc LD-1100** (with leaning *Ladyhawke* 12" LaserDisc sleeve), **Mattel Intellivision (Model 2609)** with keypad controllers, and **Atari 2600 “Heavy Sixer”** with 6 chrome toggle switches, plugged-in *Adventure* cartridge, and CX40 joystick.

![Oak bookshelves with readable spines and face-out covers, Rush 2112 and Raiders of the Lost Ark posters, Art of Noise Paranoimia single on the walnut speaker, Pioneer SX-780 receiver, Nakamichi cassette deck, Technics turntable, and vinyl LP crate](press/stereo-library.png)

- **Working Pioneer SX-780 Hi-Fi Rig, Spatial 3D Audio & Browsable Vinyl Crate:**
  - Click the **Pioneer SX-780** silver-face receiver or **Nakamichi BX-300** dual cassette deck to open the working Hi-Fi control panel — complete with **Power**, **PHONO / TAPE / FM** input selector, **Play/Pause**, **Prev/Next Track**, **Volume**, real Web Audio **Bass & Treble EQ** (`BiquadFilterNode` lowshelf/highshelf), and **live bouncing VU meters**.
  - Click the **wooden 12-inch vinyl LP crate** or the **original *Art of Noise — "Paranoimia"* (1986) single** resting on top of the left walnut speaker to browse covers, read tracklists, and spin **real album audio** on the **Technics SL-1200MK2** direct-drive turntable (with spinning LP, propped smoked-acrylic dust cover, and twin walnut speakers — one with woven cloth grille, one open-baffle):
    - *Art of Noise (feat. Max Headroom) — Paranoimia*
    - *Pink Floyd — The Dark Side of the Moon (Brain Damage)*
    - *Rush — 2112 (Overture / The Temples of Syrinx)*
    - *Devo — Freedom of Choice (Whip It)*
    - *New Order — Power, Corruption & Lies (Blue Monday)*
    - *Oingo Boingo — Dead Man’s Party*
- **Pick-Up-and-Read Bookshelves & Real 1980s Wall Posters:**
  - Every individual book on both tall oak bookshelves — plus face-out display copies of *AD&D Player’s Handbook*, *Dungeon Masters Guide*, *Monster Manual*, *Tomb of Horrors*, *Dune*, *The Hobbit*, *The Fellowship of the Ring*, *Neuromancer*, and *Watchmen* — can be picked up and read in the multi-page vintage paper reader.
  - Real theatrical 1980s movie, comic, and rock posters (*The Empire Strikes Back*, *Ladyhawke*, *Blade Runner*, *Raiders of the Lost Ark*, *WarGames*, *Return of the Jedi*, *Rush — 2112*, and *Uncanny X-Men #141*) hung either framed or with **organic, hand-torn masking tape** at varied lengths and angles.

---

## Controls

| Action | Desktop / Keyboard | Touch / Unlocked Pointer |
|--------|-------------------|--------------------------|
| **Walk / Climb Stairs** | `W` `A` `S` `D` or Arrow Keys | — |
| **Look Around** | Mouse (Pointer Lock on Enter, or click-drag) | Drag |
| **Interact / Play / Read** | `E` or Left-Click (reticle or direct click) | Tap directly on any arcade, book, magazine, LP, or Hi-Fi |
| **Toggle Overhead Lights** | `L` (or click either wall light switch) | Tap `Lights` HUD button |
| **Mute / Unmute Audio** | `M` | Tap `Audio` HUD button |
| **Camera Viewpoints** | `1` Stairs · `2` Lounge · `3` Arcade · `4` Stereo | Tap bottom viewpoint bar |
| **Exit Arcade / Modal** | `ESC` | Tap `✕` |
| **VR Mode** | Click `ENTER VR` (WebXR headset) | WebXR-capable browser over HTTPS |

---

## Running Locally & On Your LAN

Requires **Node.js 18+**.

```bash
npm install
npm run dev
```

Vite binds to `0.0.0.0:5173` by default so you can explore on your desktop at `http://localhost:5173/` **and** from phones, tablets, or other machines on your local Wi-Fi at `http://<your-lan-ip>:5173/`.

To build a production bundle:

```bash
npm run build
npm run preview
```

> **Personal Full-Length Audio Tip:** The included `.m4a` clips in `public/assets/audio/` are short preview loops. For personal use, you can drop your own full-length `.m4a` files with the same filenames (`paranoimia.m4a`, `darkside.m4a`, `rush2112.m4a`, `devo.m4a`, `neworder.m4a`, `oingo.m4a`) into `public/assets/audio/` and the Pioneer SX-780 Hi-Fi will automatically spin them through the live EQ and 3D spatial speakers.

---

## Project Structure

```text
├── index.html                 # Semantic entry point & minimal CRT-styled HUD
├── public/assets/             # Local posters, book/magazine scans, vinyl covers & Hi-Fi audio
├── press/                     # Verification screenshots used in this README
└── src/
    ├── main.js                # Three.js WebGL2 renderer, ACES Filmic + UnrealBloom, WebXR & raycasting
    ├── style.css              # Minimal HUD, vintage reader, vinyl crate, Hi-Fi deck & CRT bezel styles
    ├── audio/soundscape.js    # Spatial 3D HRTF Web Audio engine, Bass/Treble EQ & arcade SFX
    ├── controls/player.js     # First-person walkthrough, stair elevation solver & camera presets
    ├── data/library.js        # Multi-page readable book/magazine spreads & vinyl discography
    ├── scene/
    │   ├── architecture.js    # Wood-paneled walls, drop ceiling, carpeted stairs, locked door & switches
    │   ├── arcadeCabinets.js  # Blueprint-extruded 1980–1982 arcade silhouettes & colored 3D T-molding
    │   ├── atmosphere.js      # Custom GLSL floating warm dust-mote shader
    │   ├── electronics.js     # RCA TV, Betamax, LaserDisc, Intellivision, Atari 2600 & Pioneer Hi-Fi
    │   ├── furniture.js       # Herculon plaid & corduroy sofas, coffee table, worn mags & bookshelves
    │   └── posters.js         # Framed & hand-torn-tape 1980s wall posters
    ├── textures/
    │   ├── authentic80s.js    # High-res hardware faceplates, woodgrain, plaid, soda cans & side-art
    │   ├── procedural.js      # Wood paneling, carpet, ceiling & live CRT/arcade screen animators
    │   └── realAssets.js      # Local asset loader, magazine wear-and-tear compositor & torn tape alpha
    └── ui/
        ├── arcadeEmulator.js  # Playable 6-game CRT arcade emulator (TRON, Joust, Robotron, Defender, Pac-Man, Tempest)
        └── modals.js          # Vintage Book/Magazine Reader, Vinyl Crate Browser & Working Hi-Fi Deck
```

---

## Notes & License

This is a **personal, non-commercial fan tribute** to Ernest Cline’s *Ready Player One* and 1980s pop culture. All original source code in this repository is released under the **MIT License**; referenced third-party movie posters, book/magazine covers, album art, and audio previews remain the property of their respective copyright holders.

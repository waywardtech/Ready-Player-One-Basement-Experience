/**
 * Authentic readable pages for every book on the shelves, the Batman graphic novel
 * on the sofa, the open Tomb of Horrors module, and the worn coffee-table magazines,
 * plus the complete vinyl LP & single catalog.
 */

export const VINYL_CATALOG = [
  {
    id: 'paranoimia',
    artist: 'The Art of Noise (feat. Max Headroom)',
    album: 'Paranoimia (12" Single)',
    year: '1986 · China / Chrysalis',
    cover: '/assets/records/paranoimia.jpg',
    location: 'Sitting on top of the left walnut speaker',
    tracks: [
      'A1. Paranoimia (Extended Version) — 6:40',
      'A2. Paranoimia (7" Radio Edit) — 3:18',
      'B1. Why Me? — 3:56',
      'B2. A Nation Rejects — 2:54',
    ],
  },
  {
    id: 'darkside',
    artist: 'Pink Floyd',
    album: 'The Dark Side of the Moon',
    year: '1973 · Harvest / Capitol',
    cover: '/assets/records/darkside.jpg',
    location: 'Vinyl LP Crate',
    tracks: [
      'A1. Speak to Me / Breathe — 3:57',
      'A2. On the Run — 3:45',
      'A3. Time — 6:53',
      'B1. Money — 6:22',
      'B2. Us and Them — 7:49',
      'B3. Brain Damage / Eclipse — 5:50',
    ],
  },
  {
    id: 'rush2112',
    artist: 'Rush',
    album: '2112',
    year: '1976 · Mercury Records',
    cover: '/assets/records/rush2112.jpg',
    location: 'Vinyl LP Crate',
    tracks: [
      'A1. 2112: I. Overture / II. The Temples of Syrinx — 20:34',
      'B1. A Passage to Bangkok — 3:34',
      'B2. The Twilight Zone — 3:17',
      'B3. Lessons — 3:51',
      'B4. Something for Nothing — 3:59',
    ],
  },
  {
    id: 'devo',
    artist: 'Devo',
    album: 'Freedom of Choice',
    year: '1980 · Warner Bros.',
    cover: '/assets/records/devo.jpg',
    location: 'Leaning against the Vinyl LP Crate',
    tracks: [
      'A1. Girl U Want — 2:55',
      'A2. It’s Not Right — 2:20',
      'A3. Whip It — 2:37',
      'A4. Snowball — 2:28',
      'B1. Gates of Steel — 3:26',
      'B2. Freedom of Choice — 3:28',
    ],
  },
  {
    id: 'neworder',
    artist: 'New Order',
    album: 'Power, Corruption & Lies',
    year: '1983 · Factory Records',
    cover: '/assets/records/neworder.jpg',
    location: 'Vinyl LP Crate',
    tracks: [
      'A1. Age of Consent — 5:16',
      'A2. We All Stand — 5:14',
      'A3. The Village — 4:37',
      'B1. Your Silent Face — 6:00',
      'B2. Blue Monday (Bonus 12") — 7:29',
    ],
  },
  {
    id: 'oingo',
    artist: 'Oingo Boingo',
    album: "Dead Man's Party",
    year: '1985 · MCA Records',
    cover: '/assets/records/oingo.jpg',
    location: 'Vinyl LP Crate',
    tracks: [
      'A1. Just Another Day — 5:14',
      'A2. Dead Man’s Party — 6:23',
      'A3. Heard Somebody Cry — 4:39',
      'B1. Stay — 3:38',
      'B2. Weird Science — 6:10',
    ],
  },
];

export const READABLE_ITEMS = {
  tomb: {
    title: 'AD&D Module S1: Tomb of Horrors',
    meta: 'Gary Gygax · TSR Games (1978) · Open on Coffee Table',
    cover: '/assets/books/tomb.jpg',
    pages: [
      {
        heading: 'BACKGROUND & LEGEND OF ACERERAK',
        body: 'Somewhere under a lost and lonely hill of grim and foreboding aspect lies a labyrinthine crypt. It is filled with terrible traps and not a few strange and ferocious monsters to slay the unwary. It is rich with treasures both precious and magical, but in addition to the aforementioned guardians, there is said to be a demi-lich who still wards his final haunt.',
        aside: 'MARGIN NOTE (RED PENCIL): "Check the green devil face at Area 6 — is this where Halliday hid the Copper Key?"',
      },
      {
        heading: 'AREA 1. FALSE ENTRANCE TUNNEL',
        body: 'A corridor of plain stone, roughly worked, 20 feet wide and 20 feet high, extends straight ahead into darkness. The ceiling is propped with massive oaken beams. Two double doors of heavy oak stand at the far end — opening them triggers a collapsing roof trap unless the secret catch is disarmed.',
        aside: 'MAP KEY: Grid scale 1 square = 10 feet. Bring a 10-foot pole, iron spikes, and a high-level thief.',
      },
      {
        heading: 'AREA 33. CRYPT OF ACERERAK THE DEMILICH',
        body: 'Within the dust-choked vault rests a jewel-studded skull upon a pile of ancient treasure. Disturbing the skull awakens Acererak: only enchanted weapons, sheer wit, or an unexpected challenge can survive the Demilich’s soul-trapping gaze.',
        aside: 'NOTE: "Remember Joust on the left side of the cabinet — best 2 out of 3!"',
      },
    ],
  },
  dragon: {
    title: 'DRAGON Magazine — Issue #100',
    meta: 'TSR Periodicals · August 1985 · Cover Price $3.50 (Heavily Worn)',
    cover: '/assets/magazines/dragon.jpg',
    pages: [
      {
        heading: 'EDITORIAL: ONE HUNDRED ISSUES OF ADVENTURE',
        body: 'From our humble mimeographed beginnings in Lake Geneva to Issue #100, Dragon Magazine has been the monthly hearth for Dungeon Masters and players everywhere. Inside this collector’s issue: an exclusive preview of Unearthed Arcana, new spells for Illusionists, and an expanded Bazaar of the Bizarre.',
        aside: 'SUBSCRIBER LABEL: MORROW, OGDEN — 412 MAPLE DR, MIDDLETOWN OH 45042',
      },
      {
        heading: 'THE ECOLOGY OF THE DEMILICH',
        body: 'Unlike ordinary liches who cling to skeletal form, a Demilich has transcended mere undeath. Its consciousness drifts across the outer planes while its bejeweled skull guards its sanctum. Scholars debate whether any mortal party has ever bested Acererak without losing at least three hirelings.',
        aside: 'COFFEE RING STAIN on lower right margin — pages dog-eared from dozens of late-night sessions.',
      },
    ],
  },
  starlog: {
    title: 'STARLOG Magazine — Collector Issue',
    meta: 'O’Quinn Studios · Sci-Fi & Fantasy Cinema Monthly (Dog-Eared)',
    cover: '/assets/magazines/starlog.jpg',
    pages: [
      {
        heading: 'ON LOCATION WITH LADYHAWKE & 1980s FANTASY CINEMA',
        body: 'Director Richard Donner brings medieval Italy to life with Rutger Hauer, Michelle Pfeiffer, and Matthew Broderick. Paired with Alan Parsons’ unmistakable synthesizer score, Ladyhawke divides critics — some call it a romantic fairy tale, others swear it’s pure 80s sword-and-sorcery magic.',
        aside: 'WADE’S NOTE: "Halliday owned it on BOTH VHS and LaserDisc. Case closed, Aech."',
      },
      {
        heading: 'INSIDE THE VISUAL EFFECTS OF BLADE RUNNER & EMPIRE',
        body: 'How Douglas Trumbull’s miniature neon skylines and ILM’s motion-control cameras redefined sci-fi filmmaking. Plus: an exclusive look at WarGames’ NORAD WOPR display screens and how early vector graphics were filmed live on set.',
        aside: 'BACK PAGE AD: Mail-order VHS & Betamax Sci-Fi Classics — $39.95 each!',
      },
    ],
  },
  electronic: {
    title: 'ELECTRONIC GAMES Magazine',
    meta: 'Reese Communications · 1983 · Arcade & Home Console Strategy',
    cover: '/assets/magazines/electronic.jpg',
    pages: [
      {
        heading: 'MASTERING THE GOLDEN AGE: TRON, JOUST & ROBOTRON',
        body: 'Bally Midway’s TRON puts players inside the grid with a glowing blue flight stick and rotary spinner across four distinct sub-games — Light Cycles, MCP Cone, Grid Bugs, and Tanks. Meanwhile, Williams’ twin-stick Robotron: 2084 tests human reflexes to their absolute limit.',
        aside: 'HIGH SCORE TABLE: JOUST — 1,042,850 (PARZIVAL) | TEMPEST — 812,400 (AECH)',
      },
      {
        heading: 'HOME CONSOLE SHOWDOWN: ATARI 2600 vs. INTELLIVISION',
        body: 'With Warren Robinett’s Adventure hiding the first-ever video game Easter egg inside a secret gray dot room, the Atari 2600 remains king of the rec room — though Mattel’s Intellivision fights back with crisp sports titles, Utopia, and TRON: Deadly Discs.',
        aside: 'TIP: "Find the invisible dot in the Black Castle catacombs and carry it back to the golden barrier!"',
      },
    ],
  },
  batman: {
    title: 'Batman: The Dark Knight Returns',
    meta: 'Frank Miller, Klaus Janson & Lynn Varley · DC Comics (1986) · Resting on Sofa',
    cover: '/assets/books/batman.jpg',
    pages: [
      {
        heading: 'BOOK ONE: THE DARK KNIGHT RETURNS',
        body: 'Ten years after hanging up the cape, a fifty-five-year-old Bruce Wayne watches Gotham City sink under the Mutant gang’s reign of terror. Rain lashes the skylight of Wayne Manor as a colossal bat crashes through the glass — and the legend wakes.',
        aside: 'BOOKMARKED PAGE: Classic 4-panel grid layout with moody blue-and-gray Gotham shadows.',
      },
      {
        heading: 'BOOK FOUR: THE DARK KNIGHT FALLS',
        body: 'In the snowy alleyways of Crime Alley, clad in reinforced exo-armor powered by Gotham’s municipal grid, Batman stands alone against the Man of Steel. A landmark graphic novel that reshaped comics forever.',
        aside: 'AECH’S NOTE: "Hands down the greatest graphic novel of the 80s. Do not bend the spine!"',
      },
    ],
  },
  phb: {
    title: "AD&D Player's Handbook (1st Edition)",
    meta: 'Gary Gygax · TSR Hobbies (1978)',
    cover: '/assets/books/phb.jpg',
    pages: [
      {
        heading: 'CHARACTER CLASSES & ABILITY SCORES',
        body: 'Roll 3d6 six times to determine Strength, Intelligence, Wisdom, Dexterity, Constitution, and Charisma. Choose from Fighter, Paladin, Ranger, Magic-User, Illusionist, Cleric, Druid, Thief, Assassin, or Monk.',
        aside: 'TABLE II: Magic-User Spells — Level 1: Magic Missile, Shield, Sleep, Identify, Read Magic.',
      },
      {
        heading: 'EQUIPMENT & DUNGEON SURVIVAL GEAR',
        body: 'Every seasoned adventurer packs: Backpack (2 gp), 50’ Hemp Rope (4 sp), 10’ Pole (3 cp), Iron Spikes (12 for 1 gp), Lantern & Oil Flasks, Holy Water, and a Chalk piece for marking labyrinth intersections.',
        aside: 'ICONIC COVER: Trampier’s idol with glowing ruby eyes.',
      },
    ],
  },
  dmg: {
    title: "AD&D Dungeon Masters Guide (1st Edition)",
    meta: 'Gary Gygax · TSR Hobbies (1979)',
    cover: '/assets/books/dmg.jpg',
    pages: [
      {
        heading: 'COMBAT TABLES & SAVING THROWS',
        body: 'The heart of running a fair yet deadly campaign: Attack Matrices by Class, Weapon Speed Factors, Morale Checks, and Saving Throws vs. Paralyzation, Poison, Petrification, Breath Weapon, and Spell.',
        aside: 'APPENDIX A: Random Dungeon Generation — roll d20 for passages, doors, chambers, and stairs!',
      },
      {
        heading: 'APPENDIX N: INSPIRATIONAL & EDUCATIONAL READING',
        body: 'Gygax’s legendary reading list of fantasy and sci-fi masters: J.R.R. Tolkien, Robert E. Howard, Jack Vance, Fritz Leiber, Michael Moorcock, Roger Zelazny, and H.P. Lovecraft.',
        aside: 'NOTE: Half the books on these very shelves come straight out of Appendix N.',
      },
    ],
  },
  mm: {
    title: 'AD&D Monster Manual (1st Edition)',
    meta: 'Gary Gygax · TSR Hobbies (1977)',
    cover: '/assets/books/mm.jpg',
    pages: [
      {
        heading: 'BEHOLDER (Eye Tyrant) — AC 0/2/7 · HD 45-75 HP',
        body: 'A floating spherical horror with a central anti-magic eye and ten smaller eyestalks capable of Charm, Sleep, Telekinesis, Flesh to Stone, Disintegrate, and Death Ray. Truly the bane of overconfident dungeon delvers.',
        aside: 'TREASURE TYPE: I, S, T · ALIGNMENT: Lawful Evil.',
      },
      {
        heading: 'RED DRAGON — AC -1 · HD 9-11 · BREATH: CONE OF FIRE',
        body: 'The largest, most covetous, and deadliest of chromatic dragons. They lair in volcanic caverns atop mounds of gold and magic items, speaking fluently and casting spells if ancient.',
        aside: 'TIP: Never wake a sleeping dragon without a Ring of Fire Resistance.',
      },
    ],
  },
  dune: {
    title: 'Dune',
    meta: 'Frank Herbert · Ace Books (1965 / 1984 Edition)',
    cover: '/assets/books/dune.jpg',
    pages: [
      {
        heading: 'BOOK ONE: ARRAKIS — THE DESERT PLANET',
        body: 'On the arid world of Arrakis, the only source of the spice melange in the known universe, young Paul Atreides faces political betrayal, colossal sandworms, and the harsh desert survival wisdom of the Fremen.',
        aside: 'QUOTE: "I must not fear. Fear is the mind-killer."',
      },
    ],
  },
  hobbit: {
    title: 'The Hobbit',
    meta: 'J.R.R. Tolkien · Del Rey / Ballantine',
    cover: '/assets/books/hobbit.jpg',
    pages: [
      {
        heading: 'CHAPTER I: AN UNEXPECTED PARTY',
        body: 'In a comfortable hole in the ground lived a hobbit named Bilbo Baggins — until Gandalf the Grey and thirteen dwarves arrived to recruit a burglar for a perilous journey to the Lonely Mountain and the dragon Smaug.',
        aside: 'RIDDLES IN THE DARK: "What have I got in my pocket?"',
      },
    ],
  },
  lotr: {
    title: 'The Lord of the Rings: The Fellowship of the Ring',
    meta: 'J.R.R. Tolkien · Del Rey Books',
    cover: '/assets/books/lotr.jpg',
    pages: [
      {
        heading: 'THE COUNCIL OF ELROND',
        body: 'In the hidden valley of Rivendell, representatives of Elves, Dwarves, Men, and Hobbits gather to decide the fate of the One Ring — and nine walkers set out toward Mount Doom.',
        aside: 'INSCRIPTION: "Speak, friend, and enter."',
      },
    ],
  },
  neuromancer: {
    title: 'Neuromancer',
    meta: 'William Gibson · Ace Science Fiction (1984)',
    cover: '/assets/books/neuromancer.jpg',
    pages: [
      {
        heading: 'CHIBA CITY BLUES & CYBERSPACE',
        body: 'Washed-up console cowboy Henry Dorsett Case is hired by a mysterious employer for one last run against an orbital artificial intelligence — jacking into a consensual hallucination called the matrix.',
        aside: 'HALLIDAY’S SHELF NOTE: "The blueprint for the OASIS before VR even existed."',
      },
    ],
  },
  watchmen: {
    title: 'Watchmen',
    meta: 'Alan Moore & Dave Gibbons · DC Comics (1986–1987)',
    cover: '/assets/books/watchmen.jpg',
    pages: [
      {
        heading: 'CHAPTER I: AT MIDNIGHT, ALL THE AGENTS...',
        body: 'In an alternate 1985 on the brink of nuclear midnight, masked vigilante Rorschach investigates the murder of a former colleague — uncovering a conspiracy that spans decades.',
        aside: 'ICONIC MOTIF: Yellow smiley badge on the gutter curb. "Who watches the Watchmen?"',
      },
    ],
  },
};

export function getReadableItem(id, fallbackTitle = 'Classic 1980s Volume') {
  if (READABLE_ITEMS[id]) return READABLE_ITEMS[id];
  return {
    title: fallbackTitle,
    meta: 'Aech’s Basement Library Archive · 1980s Edition',
    cover: '/assets/books/phb.jpg',
    pages: [
      {
        heading: fallbackTitle.toUpperCase(),
        body: 'A well-thumbed volume from Aech’s and Ogden Morrow’s personal 1980s library — pages softly yellowed, dog-eared at key passages, and filled with penciled trivia notes for the Hunt.',
        aside: 'SHELF ARCHIVE: Press Prev / Next or ESC to return to The Basement.',
      },
    ],
  };
}

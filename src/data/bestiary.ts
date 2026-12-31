export type BestiaryCategory = "monster" | "totema" | "boss";

export type BestiaryBlueMagic = {
  spell: string;
  requiresControl: boolean;
  note?: string;
};

export type BestiaryEntry = {
  id: string;
  name: string;
  family: string;
  category: BestiaryCategory;
  capturable: boolean;
  move: number;
  jump: number;
  evade?: number;
  weaknesses: string[];
  absorbs: string[];
  nulls: string[];
  halves: string[];
  abilities: string[];
  blueMagic?: BestiaryBlueMagic;
  notableSteals?: string[];
  locations: string[];
  missableWarning?: string;
  tacticalTip: string;
};

// Base mobility and evade: Peter O.'s Jobs data (Upokecenter) and Final Fantasy Wiki.
// Ability mechanics, Blue Magic ownership, and boss commands: Terence's Mechanics Guide (GameFAQs #26262).
// Steals, spawns, and capture rules: jmirk's Thieves' Guild Guide (#27821) and six_ball's Capture FAQ (#26587).

export const BESTIARY: readonly BestiaryEntry[] = [
  // Bomb family
  {
    id: "bomb",
    name: "Bomb",
    family: "Bomb",
    category: "monster",
    capturable: true,
    move: 3,
    jump: 2,
    evade: 50,
    weaknesses: ["Ice"],
    absorbs: ["Fire"],
    nulls: [],
    halves: [],
    abilities: ["Blowup", "Flame Attack", "Counter", "Weapon Def+"],
    blueMagic: {
      spell: "Blowup",
      requiresControl: false,
      note: "Cannot be commanded via Beastmaster Control. Box the Bomb in and lower it to critical HP so it self-destructs onto a unit with Learning.",
    },
    locations: [
      "Missions: #007 Diamond Rain, #032 Tower Ruins, #034 Magewyrm, #038 Fire! Fire!, #047 Hot Recipe, #063 Missing Prof., #074 Cadoan Watch, #107 Old Friends",
      "Clans: Antlions, Roda Dragons",
      "Turf: Help Roda!",
    ],
    tacticalTip: "Eliminate nearby Firewyrms first so they cannot heal injured Bombs with Fire Breath. Finish critical Bombs from range before they trigger Blowup.",
  },
  {
    id: "grenade",
    name: "Grenade",
    family: "Bomb",
    category: "monster",
    capturable: true,
    move: 3,
    jump: 2,
    evade: 50,
    weaknesses: ["Fire"],
    absorbs: ["Ice"],
    nulls: [],
    halves: [],
    abilities: ["Blowup", "Chill", "Block Arrows", "Weapon Atk+"],
    blueMagic: {
      spell: "Blowup",
      requiresControl: false,
      note: "Cannot be commanded via Beastmaster Control. Box the Grenade in at critical HP and keep your learner healthy until it self-destructs.",
    },
    locations: [
      "Missions: #065 Exploration, #109 Snow Fairy",
      "Clans: Lost Monsters, Wild Monsters",
      "Turf: Help Roda!",
    ],
    tacticalTip: "Chill damages adjacent units while healing the Grenade via Ice absorption. Use Fire spells instead of bows, since Grenades carry Block Arrows.",
  },

  // Bug family
  {
    id: "antlion",
    name: "Antlion",
    family: "Bug",
    category: "monster",
    capturable: true,
    move: 3,
    jump: 2,
    evade: 40,
    weaknesses: [],
    absorbs: [],
    nulls: [],
    halves: [],
    abilities: ["LV3 Def-Less", "Sandstorm", "Counter", "Weapon Def+"],
    blueMagic: {
      spell: "LV3 Def-Less",
      requiresControl: false,
      note: "Only hits units whose level is a multiple of 3. A Beastmaster with Bug Control speeds up learning.",
    },
    locations: [
      "Missions: #004 Desert Peril, #012 Jagd Hunt, #034 Magewyrm, #037 Village Hunt, #051 Desert Rose, #055 White Flowers, #107 Old Friends",
      "Clans: Antlions, Kudik Beasts",
      "Turf: Help Giza!",
    ],
    missableWarning: "LV3 Def-Less becomes permanently missable if all Human clan members level past Lv. 48 (48 is the final multiple of 3 before the Lv. 50 cap).",
    tacticalTip: "Sandstorm can Blind clustered frontline fighters. Spread out or carry Eye Drops, and hit Antlions with magic to bypass their solid physical defense.",
  },
  {
    id: "jawbreaker",
    name: "Jawbreaker",
    family: "Bug",
    category: "monster",
    capturable: true,
    move: 3,
    jump: 2,
    evade: 40,
    weaknesses: [],
    absorbs: [],
    nulls: [],
    halves: [],
    abilities: ["LV3 Def-Less", "LV5 Death", "Suffocate", "Block Arrows", "Weapon Atk+"],
    blueMagic: {
      spell: "LV3 Def-Less",
      requiresControl: false,
      note: "Only affects learners whose level is a multiple of 3. Control with a Beastmaster to force LV3 Def-Less safely.",
    },
    locations: [
      "Missions: #022 To Ambervale, #051 Desert Rose, #065 Exploration",
      "Clans: Aisen Ghosts, Antlions",
      "Turf: Help Giza!",
    ],
    missableWarning: "LV3 Def-Less becomes permanently missable once every Human in your clan surpasses Lv. 48.",
    tacticalTip: "Check party levels before deploying against Jawbreakers: LV5 Death instantly KOs any unit whose level is divisible by 5 unless KO-protected (Angel Ring, Ribbon, or Immunity).",
  },

  // Dragon family
  {
    id: "firewyrm",
    name: "Firewyrm",
    family: "Dragon",
    category: "monster",
    capturable: true,
    move: 5,
    jump: 2,
    evade: 40,
    weaknesses: [],
    absorbs: ["Fire"],
    nulls: [],
    halves: [],
    abilities: ["Guard-Off", "Fire Breath", "Block Arrows", "Weapon Atk+"],
    blueMagic: {
      spell: "Guard-Off",
      requiresControl: false,
      note: "Lowers Weapon Defense and Magic Resistance. Beastmaster Dragon Control makes learning immediate.",
    },
    locations: [
      "Missions: #011 Pale Company, #031 Ruby Red, #032 Tower Ruins, #034 Magewyrm, #047 Hot Recipe, #054 For a Song, #066 A Dragon's Aid, #102 Wyrms Awaken",
      "Clans: Roda Dragons",
      "Turf: Help Roda!",
    ],
    tacticalTip: "Avoid lining units up for cone-shaped Fire Breath. Blaze Robes or Flame Shields neutralize its breath while Dragoons (Wyrmkiller) and Hunters (Sidewinder) tear through its high HP.",
  },
  {
    id: "icedrake",
    name: "Icedrake",
    family: "Dragon",
    category: "monster",
    capturable: true,
    move: 5,
    jump: 2,
    evade: 40,
    weaknesses: [],
    absorbs: ["Ice"],
    nulls: [],
    halves: [],
    abilities: ["Mighty Guard", "Ice Breath", "Counter", "Weapon Def+"],
    blueMagic: {
      spell: "Mighty Guard",
      requiresControl: true,
      note: "Enemy Icedrakes only buff allies. Use a Beastmaster with Dragon Control (Earth Bell) to cast Mighty Guard on your learner.",
    },
    locations: [
      "Missions: #007 Diamond Rain, #011 Pale Company, #022 To Ambervale, #031 Ruby Red, #032 Tower Ruins, #034 Magewyrm, #063 Missing Prof., #066 A Dragon's Aid, #087 Free Bervenia!, #102 Wyrms Awaken",
      "Clans: Roaming Naiads, Wild Monsters",
      "Turf: Help Uladon!",
    ],
    tacticalTip: "Icedrakes stack Mighty Guard to become physical walls and can heal paired Ice Flans or Grenades with Ice Breath. Dispel their buffs or exploit their lower Magic Resistance.",
  },
  {
    id: "thundrake",
    name: "Thundrake",
    family: "Dragon",
    category: "monster",
    capturable: true,
    move: 5,
    jump: 2,
    evade: 40,
    weaknesses: [],
    absorbs: ["Lightning"],
    nulls: [],
    halves: [],
    abilities: ["Dragon Force", "Bolt Breath", "Reflex", "Geomancy"],
    blueMagic: {
      spell: "Dragon Force",
      requiresControl: true,
      note: "Permanently missable! Teach via Beastmaster Dragon Control (Earth Bell) from Thundrakes in #066 and #102 (capturable) or #034, #079, and #088 (class ribbon blocks capture). In #031 Ruby Red, Dragon Force is learnable from the enemy Human Blue Mage (the Thundrake is capture-only). Thundrakes in #011 Pale Company and #022 To Ambervale are capture-only and lack Dragon Force.",
    },
    locations: [
      "Capturable + teaches Dragon Force: #066 A Dragon's Aid, #102 Wyrms Awaken",
      "Learnable from enemy Human Blue Mage (Thundrake is capture-only): #031 Ruby Red",
      "Capturable-only Thundrakes (no Dragon Force): #011 Pale Company, #022 To Ambervale",
      "Learnable-only Thundrakes (class ribbon blocks capture): #034 Magewyrm, #079 Wind Sigil, #088 The Worldwyrm",
    ],
    missableWarning: "Permanently missable: Thundrakes never appear in roaming clans or Turf battles. Capture one in #011/#022/#031/#066/#102 and learn Dragon Force via Control in #034/#066/#079/#088/#102 or from the enemy Human Blue Mage in #031 (#011 and #022 are capture-only!).",
    tacticalTip: "Thundrakes boast Reflex (evading normal Fight attacks) and boost all four combat stats with Dragon Force. Use offensive abilities or spells rather than basic attacks, and do not save #022 To Ambervale expecting to learn Dragon Force there.",
  },

  // Fairy family
  {
    id: "sprite",
    name: "Sprite",
    family: "Fairy",
    category: "monster",
    capturable: false,
    move: 4,
    jump: 3,
    evade: 60,
    weaknesses: ["Dark"],
    absorbs: ["Holy"],
    nulls: [],
    halves: [],
    abilities: ["White Wind", "Meteorite", "Counter", "Weapon Def+"],
    blueMagic: {
      spell: "White Wind",
      requiresControl: true,
      note: "Sprites never heal player units on their own. Use Beastmaster Fairy Control (Fairy Harp) to cast White Wind on your learner.",
    },
    locations: [
      "Missions: #001 Herb Picking, #046 Prof in Trouble (variant spawns), #051 Desert Rose, #054 For a Song, #109 Snow Fairy",
      "Clans: Tricky Spirits",
      "Turf: Help Eluut!, Help Helje!",
    ],
    tacticalTip: "High Evade makes frontal melee unreliable. Flank with Concentrate, use Dark attacks, or burst Sprites quickly before White Wind resets enemy HP.",
  },
  {
    id: "titania",
    name: "Titania",
    family: "Fairy",
    category: "monster",
    capturable: false,
    move: 4,
    jump: 3,
    evade: 70,
    weaknesses: ["Dark"],
    absorbs: ["Holy"],
    nulls: [],
    halves: [],
    abilities: ["Angel Whisper", "LV?D Holy", "Block Arrows", "Weapon Atk+"],
    blueMagic: {
      spell: "Angel Whisper",
      requiresControl: true,
      note: "Use Beastmaster Fairy Control (Fairy Harp) to cast Angel Whisper onto your learner.",
    },
    locations: [
      "Missions: #018 Quiet Sands, #054 For a Song, #058 Royal Ruins",
      "Clans: Tricky Spirits",
    ],
    tacticalTip: "With 70 base Evade and Block Arrows, Titanias shrug off bows and constantly apply Auto-Life with Angel Whisper. Prioritize them with Dark spells, Disable/Silence, or high-accuracy back attacks.",
  },

  // Flan family
  {
    id: "jelly",
    name: "Jelly",
    family: "Flan",
    category: "monster",
    capturable: true,
    move: 3,
    jump: 2,
    evade: 30,
    weaknesses: ["Ice"],
    absorbs: ["Fire"],
    nulls: [],
    halves: [],
    abilities: ["Acid", "Sacrifice", "Fire", "Fira", "Firaga", "Counter", "Weapon Def+"],
    blueMagic: {
      spell: "Acid",
      requiresControl: false,
      note: "Learned from any Flankind (Jelly, Ice Flan, or Cream); Beastmaster Flan Control guarantees it.",
    },
    locations: [
      "Missions: #059 Sketchy Thief, #093 Flan Breakout!",
      "Clans: Roda Dragons, Wild Monsters",
      "Turf: Repeating monster turf defenses",
    ],
    tacticalTip: "Physical weapons barely scratch Flans' massive Weapon Defense, but their low HP and Magic Resistance melt instantly to Blizzard/Blizzara/Blizzaga.",
  },
  {
    id: "ice-flan",
    name: "Ice Flan",
    family: "Flan",
    category: "monster",
    capturable: true,
    move: 3,
    jump: 2,
    evade: 30,
    weaknesses: ["Fire"],
    absorbs: ["Ice"],
    nulls: [],
    halves: [],
    abilities: ["Acid", "Sacrifice", "Blizzard", "Blizzara", "Blizzaga", "Block Arrows", "Weapon Atk+"],
    blueMagic: {
      spell: "Acid",
      requiresControl: false,
      note: "Learned from any Flankind (Jelly, Ice Flan, or Cream).",
    },
    locations: [
      "Missions: #007 Diamond Rain, #046 Prof in Trouble, #065 Exploration, #078 Water Sigil (Kraken), #093 Flan Breakout!, #109 Snow Fairy",
      "Clans: Roaming Naiads",
      "Turf: Help Kudik!, Help Uladon!",
    ],
    tacticalTip: "Ignore physical attacks and delete Ice Flans (including Kraken in #078 Water Sigil) in one cast of Fire, Fira, or Firaga.",
  },
  {
    id: "cream",
    name: "Cream",
    family: "Flan",
    category: "monster",
    capturable: true,
    move: 3,
    jump: 2,
    evade: 30,
    weaknesses: ["Water"],
    absorbs: ["Lightning"],
    nulls: [],
    halves: [],
    abilities: ["Acid", "Sacrifice", "Thunder", "Thundara", "Thundaga", "Reflex", "Geomancy"],
    blueMagic: {
      spell: "Acid",
      requiresControl: false,
      note: "Learned from any Flankind (Jelly, Ice Flan, or Cream).",
    },
    locations: [
      "Missions: #004 Desert Peril, #052 Friend Trouble, #093 Flan Breakout!",
      "Clans: Tricky Spirits",
      "Turf: Repeating monster turf defenses",
    ],
    tacticalTip: "Creams combine Flan defense with Reflex and Lightning absorption. Hit them with Water spells (Bishop/Sage Water, Elementalist Sliprain, Illusionist Deluge) or non-Lightning magic.",
  },

  // Floateye family
  {
    id: "floateye",
    name: "Floateye",
    family: "Floateye",
    category: "monster",
    capturable: true,
    move: 5,
    jump: 4,
    evade: 55,
    weaknesses: [],
    absorbs: [],
    nulls: [],
    halves: [],
    abilities: ["Stare", "Devil Gaze", "Counter", "Weapon Def+"],
    blueMagic: {
      spell: "Stare",
      requiresControl: false,
      note: "Only lands Confusion (and triggers Learning) when the target is facing the Floateye eye-to-eye. Avoid Ribbon/Confusion immunity while learning.",
    },
    locations: [
      "Missions: #005 Twisted Flow, #045 Frosty Mage, #050 Staring Eyes",
      "Clans: Aisen Ghosts, Lost Monsters",
      "Turf: Repeating monster turf defenses",
    ],
    tacticalTip: "Floateyes boast Move 5 / Jump 4 flying mobility and gaze statuses that require eye contact. End turns facing away from them unless actively learning Stare.",
  },
  {
    id: "ahriman",
    name: "Ahriman",
    family: "Floateye",
    category: "monster",
    capturable: true,
    move: 5,
    jump: 4,
    evade: 60,
    weaknesses: [],
    absorbs: [],
    nulls: [],
    halves: [],
    abilities: ["Roulette", "Circle", "Block Arrows", "Weapon Atk+"],
    blueMagic: {
      spell: "Roulette",
      requiresControl: false,
      note: "Survive Roulette to learn it by equipping Auto-Life (Angel Ring / White Mage Auto-Life) or inflicting Zombify on the learner (Dark-elemental Roulette heals Undead).",
    },
    locations: [
      "Missions: #005 Twisted Flow, #050 Staring Eyes, #063 Missing Prof., #087 Free Bervenia!, #100 Fiend Run",
      "Clans: Bloodthirsters, Jagd Emissaries",
      "Turf: Repeating monster turf defenses",
    ],
    tacticalTip: "Ahrimans often open with Roulette from afar. Close distance or burst them immediately with magic (Block Arrows stops bows), or keep Auto-Life active.",
  },

  // Goblin family
  {
    id: "goblin",
    name: "Goblin",
    family: "Goblin",
    category: "monster",
    capturable: true,
    move: 3,
    jump: 2,
    evade: 50,
    weaknesses: [],
    absorbs: [],
    nulls: [],
    halves: [],
    abilities: ["Goblin Punch", "Counter", "Weapon Def+"],
    blueMagic: {
      spell: "Goblin Punch",
      requiresControl: false,
      note: "Learnable from Goblins in #032, #037, #044, and #049 (#001 Herb Picking is pre-Blue Mage, and the Lv. 7 Goblin in #055 White Flowers has no A-abilities and is capture-only; an enemy Paladin in #097 The Dark Blade also knows it).",
    },
    locations: [
      "Goblin Punch + Capture: #032 Tower Ruins, #037 Village Hunt, #044 Snow in Lutia, #049 A Lost Ring",
      "Capture-only (no Goblin Punch): #001 Herb Picking, #055 White Flowers (Lv. 7 Goblin has no A-abilities)",
    ],
    missableWarning: "Permanently missable in solo play: standard Goblins never appear in roaming clans or Turf battles. Capture one before clearing all six Goblin missions and learn Goblin Punch in #032/#037/#044/#049 (the #055 White Flowers Goblin has no A-abilities).",
    tacticalTip: "Goblins are straightforward melee enemies, but capture one before clearing #032/#037/#044/#049/#055 and teach Goblin Punch before clearing #032/#037/#044/#049 (the #055 Goblin is capture-only).",
  },
  {
    id: "red-cap",
    name: "Red Cap",
    family: "Goblin",
    category: "monster",
    capturable: true,
    move: 3,
    jump: 2,
    evade: 55,
    weaknesses: [],
    absorbs: [],
    nulls: [],
    halves: [],
    abilities: ["Magic Hammer", "Mutilate", "Block Arrows", "Weapon Atk+"],
    blueMagic: {
      spell: "Magic Hammer",
      requiresControl: false,
      note: "Drains MP; keep the learner with MP available so Magic Hammer hits cleanly.",
    },
    locations: [
      "Missions: #001 Herb Picking, #055 White Flowers, #100 Fiend Run",
      "Clans: Clan Hounds, Tricky Spirits",
      "Turf: Help Helje!",
    ],
    tacticalTip: "Keep low-MP mages away from Magic Hammer and use melee or spells rather than bows against Block Arrows.",
  },

  // Lamia family
  {
    id: "lamia",
    name: "Lamia",
    family: "Lamia",
    category: "monster",
    capturable: true,
    move: 4,
    jump: 2,
    evade: 50,
    weaknesses: [],
    absorbs: [],
    nulls: [],
    halves: [],
    abilities: ["Night", "Hand Slap", "Poison Frog", "Counter", "Weapon Def+"],
    blueMagic: {
      spell: "Night",
      requiresControl: false,
      note: "Affects all units on the map except the caster; do not wear Sleep-immunity gear on the learner.",
    },
    locations: [
      "Missions: #007 Diamond Rain, #049 A Lost Ring, #058 Royal Ruins, #076 Fire Sigil (Marilis)",
      "Clans: Clan Hounds, Jagd Emissaries, Roaming Naiads",
      "Turf: Repeating monster turf defenses",
    ],
    tacticalTip: "Night puts the whole battlefield to Sleep, so equip Sleep-nullifying gear (Protect Ring, Mindu Gem, or Ribbon) on your healer and Esuna Poison Frog quickly.",
  },
  {
    id: "lilith",
    name: "Lilith",
    family: "Lamia",
    category: "monster",
    capturable: true,
    move: 4,
    jump: 2,
    evade: 50,
    weaknesses: [],
    absorbs: [],
    nulls: [],
    halves: [],
    abilities: ["Twister", "Poison Frog", "Kiss", "Block Arrows", "Weapon Atk+"],
    blueMagic: {
      spell: "Twister",
      requiresControl: false,
      note: "Halves target HP in an area; Beastmaster Lamia Control makes learning effortless.",
    },
    locations: [
      "Missions: #022 To Ambervale, #049 A Lost Ring, #058 Royal Ruins, #092 Cursed Bride",
      "Clans: Roaming Naiads",
      "Turf: Repeating monster turf defenses",
    ],
    tacticalTip: "Kiss inflicts both Charm and Doom at once. Protect key attackers with Astra or Charm immunity and focus Liliths down before they turn your own damage dealers against you.",
  },

  // Malboro family
  {
    id: "malboro",
    name: "Malboro",
    family: "Malboro",
    category: "monster",
    capturable: true,
    move: 3,
    jump: 2,
    evade: 40,
    weaknesses: [],
    absorbs: [],
    nulls: [],
    halves: [],
    abilities: ["Bad Breath", "Goo", "Counter", "Weapon Def+"],
    blueMagic: {
      spell: "Bad Breath",
      requiresControl: false,
      note: "Inflicts multiple status ailments at once. Keep Esuna/Unicorn ready to cleanse the learner right after Learning triggers.",
    },
    locations: [
      "Missions: #032 Tower Ruins, #054 For a Song, #085 Foreign Fiend, #105 Smuggle Bust",
      "Clans: Lost Monsters, Wild Monsters",
      "Turf: Help Eluut!",
    ],
    tacticalTip: "Malboros are slow (Move 3) but devastating up close. Kite them with ranged skills, apply Astra/Ribbon, and never cluster units within Bad Breath cone range.",
  },
  {
    id: "big-malboro",
    name: "Big Malboro",
    family: "Malboro",
    category: "monster",
    capturable: true,
    move: 3,
    jump: 2,
    evade: 30,
    weaknesses: [],
    absorbs: [],
    nulls: [],
    halves: [],
    abilities: ["Bad Breath", "Soundwave", "Block Arrows", "Weapon Atk+"],
    blueMagic: {
      spell: "Bad Breath",
      requiresControl: false,
      note: "Same Bad Breath spell as standard Malboro; remove status immunity from the learner if learning from it.",
    },
    locations: [
      "Missions: #022 To Ambervale, #085 Foreign Fiend, #100 Fiend Run",
      "Clans: Lost Monsters",
    ],
    tacticalTip: "Soundwave strips positive buffs (including Astra), opening your party to Bad Breath. Burst Big Malboros down with magic or high-power skills before they take consecutive turns.",
  },

  // Panther family
  {
    id: "red-panther",
    name: "Red Panther",
    family: "Panther",
    category: "monster",
    capturable: true,
    move: 4,
    jump: 3,
    evade: 50,
    weaknesses: [],
    absorbs: [],
    nulls: [],
    halves: [],
    abilities: ["Poison Claw", "Rend", "Counter", "Reveal"],
    blueMagic: {
      spell: "Poison Claw",
      requiresControl: false,
      note: "Damages and inflicts Poison; easy to learn early in #044 Snow in Lutia or against Kudik Beasts.",
    },
    locations: [
      "Missions: #004 Desert Peril, #034 Magewyrm, #044 Snow in Lutia, #045 Frosty Mage, #051 Desert Rose, #052 Friend Trouble, #054 For a Song",
      "Clans: Kudik Beasts, Tribites",
    ],
    tacticalTip: "High mobility (Move 4 / Jump 3) lets Red Panthers flank casters quickly, and Reveal uncovers Concealed Snipers. Keep squishier units behind frontline blockers.",
  },
  {
    id: "coeurl",
    name: "Coeurl",
    family: "Panther",
    category: "monster",
    capturable: true,
    move: 4,
    jump: 3,
    evade: 60,
    weaknesses: [],
    absorbs: [],
    nulls: [],
    halves: [],
    abilities: ["Hastebreak", "Blaster", "Block Arrows", "Reveal"],
    blueMagic: {
      spell: "Hastebreak",
      requiresControl: false,
      note: "Inflicts Stop if the target is Hasted, or Slow otherwise. Beastmaster Panther Control (War Trumpet) speeds up learning.",
    },
    locations: [
      "Missions: #004 Desert Peril, #022 To Ambervale, #037 Village Hunt, #052 Friend Trouble, #065 Exploration, #067 Missing Meow, #100 Fiend Run",
      "Clans: Clan Hounds, Tribites, Wild Monsters",
      "Turf: Help Nargai!, Help Helje!",
    ],
    tacticalTip: "Blaster inflicts Petrify (effectively removing a unit until cured with Soft or Esuna), and Block Arrows stops bows. Bring Softs, Petrify immunity, or lock Coeurls down first.",
  },

  // Rockbeast family
  {
    id: "toughskin",
    name: "Toughskin",
    family: "Rockbeast",
    category: "monster",
    capturable: false,
    move: 3,
    jump: 2,
    evade: 35,
    weaknesses: [],
    absorbs: [],
    nulls: [],
    halves: [],
    abilities: ["Matra Magic", "Resonate", "Counter", "Weapon Def+"],
    blueMagic: {
      spell: "Matra Magic",
      requiresControl: false,
      note: "Swaps target's current HP and MP; Beastmaster Rockbeast Control (Conch Shell) forces it reliably.",
    },
    locations: [
      "Missions: #012 Jagd Hunt, #058 Royal Ruins",
      "Clans: Antlions, Kudik Beasts, Roda Dragons, Tribites",
      "Turf: Help Nubs!, Help Nargai!",
    ],
    tacticalTip: "Toughskins have huge Weapon Defense and map-wide Resonate that Disables sword wielders. Blast them with magic instead of melee, and watch out for Matra Magic dropping low-MP fighters to critical HP.",
  },
  {
    id: "blade-biter",
    name: "Blade Biter",
    family: "Rockbeast",
    category: "monster",
    capturable: false,
    move: 3,
    jump: 2,
    evade: 35,
    weaknesses: [],
    absorbs: [],
    nulls: [],
    halves: [],
    abilities: ["Limit Glove", "Munch", "Resonate", "Block Arrows", "Weapon Atk+"],
    locations: [
      "Missions: Late-game monster missions",
      "Clans: Tribites",
    ],
    tacticalTip: "NEVER leave a Blade Biter at critical HP or Limit Glove will deal massive (up to 999) damage! Equip Maintenance on melee units so Munch cannot destroy rare weapons, and finish it cleanly with magic.",
  },

  // Tonberry family
  {
    id: "tonberry",
    name: "Tonberry",
    family: "Tonberry",
    category: "monster",
    capturable: false,
    move: 2,
    jump: 2,
    evade: 50,
    weaknesses: [],
    absorbs: [],
    nulls: [],
    halves: [],
    abilities: ["Knife", "Karma", "Counter", "Weapon Def+"],
    locations: [
      "Missions: #039 Scary Story (and Tonberry monster battles)",
      "Clans: Aisen Ghosts",
    ],
    tacticalTip: "Tonberries only move 2 tiles per turn, so kite them with ranged attacks or instant-KO (Last Breath / Death). Knife cuts 90% of current HP and Karma deals 10x your unit's KO count.",
  },
  {
    id: "masterberry",
    name: "Masterberry",
    family: "Tonberry",
    category: "monster",
    capturable: false,
    move: 2,
    jump: 2,
    evade: 55,
    weaknesses: [],
    absorbs: [],
    nulls: [],
    halves: [],
    abilities: ["Knife", "Voodoo", "Block Arrows", "Weapon Atk+"],
    locations: [
      "Missions: Late-game Tonberry encounters",
      "Clans: Bloodthirsters",
    ],
    tacticalTip: "Voodoo deals a flat 999 damage at range 1, and Masterberries have very high Speed despite Move 2. Stay out of adjacent tiles and neutralize them with Stop, Sleep, magic, or Last Breath.",
  },

  // Undead family
  {
    id: "zombie",
    name: "Zombie",
    family: "Undead",
    category: "monster",
    capturable: false,
    move: 3,
    jump: 2,
    evade: 45,
    weaknesses: ["Holy"],
    absorbs: ["Dark"],
    nulls: [],
    halves: [],
    abilities: ["Drain Touch", "Miasma", "Counter", "Weapon Def+"],
    blueMagic: {
      spell: "Drain Touch",
      requiresControl: false,
      note: "Drains HP at melee range; easily learned against Aisen Ghosts or in #046 Prof in Trouble.",
    },
    locations: [
      "Missions: #046 Prof in Trouble, #048 S.O.S., #080 Earth Sigil (Lich)",
      "Clans: Aisen Ghosts",
      "Turf: Help Ahli!",
    ],
    tacticalTip: "Undead revive 3 turns after a normal KO. Permanently remove them with Archer's Burial, White Monk's Exorcise, Phoenix/Full-Life, or finish the remaining enemies before they rise.",
  },
  {
    id: "vampire",
    name: "Vampire",
    family: "Undead",
    category: "monster",
    capturable: false,
    move: 4,
    jump: 3,
    evade: 55,
    weaknesses: ["Holy"],
    absorbs: ["Dark"],
    nulls: [],
    halves: [],
    abilities: ["LV? S-Flare", "Miasma", "Zombify", "Block Arrows", "Weapon Atk+"],
    blueMagic: {
      spell: "LV? S-Flare",
      requiresControl: false,
      note: "Hits every unit whose level shares the Vampire's ones digit (e.g., Lv. 22 hits Lv. 12, 22, 32). Match your learner's ones digit to the Vampire and wear Dark-mitigating gear if needed.",
    },
    locations: [
      "Missions: #018 Quiet Sands (Battle 2), #035 Salika Keep, #086 Last Stand, #087 Free Bervenia!, Mortal Snow",
      "Clans: Bloodthirsters",
      "Turf: Help Ahli!",
    ],
    tacticalTip: "Vampires teleport across obstacles and heal from Dark spells. Wipe groups cleanly with Summoner's Phoenix or White Mage's Full-Life / Curaga, and cure Zombify with Holy Water.",
  },

  // Special non-capturable opponent (listed under Other in FFTA enemy indexes)
  {
    id: "reaker",
    name: "Reaker",
    family: "Special",
    category: "boss",
    capturable: false,
    move: 3,
    jump: 2,
    evade: 45,
    weaknesses: [],
    absorbs: [],
    nulls: [],
    halves: [],
    abilities: ["Mog Attack", "Mog Rush", "Mog Aid", "100% Wool", "Tail Wag", "Friend", "Counter", "Shieldbearer"],
    notableSteals: ["Venus Blade", "Opal Armor", "Opal Shield", "Gold Hairpin"],
    locations: ["Mission #089: Moogle Bride (Materiwood, Clan Rose leader posing as Mogumi)"],
    tacticalTip: "Reaker is a unique female Moogle Mog Knight (not a capturable monster). Neutralize her Time Mage and Juggler escorts first, then steal her Venus Blade and Opal gear before finishing her.",
  },

  // Totemas (5)
  {
    id: "famfrit",
    name: "Famfrit",
    family: "Totema",
    category: "totema",
    capturable: false,
    move: 3,
    jump: 2,
    evade: 30,
    weaknesses: [],
    absorbs: [],
    nulls: [],
    halves: [],
    abilities: ["Breath of God", "Lightspeed", "Presence", "Slow", "Demi", "Counter"],
    locations: [
      "Mission #005: Twisted Flow (Moogle Totema)",
      "Mission #024: Royal Valley Battle 2 (Deph summoned by Queen Remedi)",
    ],
    tacticalTip: "Famfrit is immune to Sleep — do not waste turns trying to put it to sleep. Eliminate the left Ahriman quickly before Roulette fires, keep HP topped up against Demi and Breath of God, and chain Combos to burst Famfrit down.",
  },
  {
    id: "ultima-crystal",
    name: "Ultima Crystal",
    family: "Totema",
    category: "totema",
    capturable: false,
    move: 0,
    jump: 0,
    evade: 0,
    weaknesses: [],
    absorbs: [],
    nulls: [],
    halves: [],
    abilities: ["Logos"],
    locations: ["Mission #008: Hot Awakening (8 stationary crystals; Nu Mou Totema)"],
    tacticalTip: "Stationary (0 Move / 0 Evade), but Logos reaches 1-3 tiles (plus 1-tile splash) to lower Attack/Magic Power and inflict Charm. Snipe from outside range 4 with Archers/Black Mages, summon Famfrit with a Moogle at 10 JP, or enter under a Charm Law.",
  },
  {
    id: "adrammelech",
    name: "Adrammelech",
    family: "Totema",
    category: "totema",
    capturable: false,
    move: 3,
    jump: 2,
    evade: 30,
    weaknesses: [],
    absorbs: [],
    nulls: [],
    halves: [],
    abilities: ["Lightspeed", "Howl of Rage", "Firestream", "Soul Sphere", "Counter"],
    locations: [
      "Mission #011: Pale Company (Bangaa Totema)",
      "Mission #024: Royal Valley Battle 2 (Deph summoned by Queen Remedi)",
    ],
    tacticalTip: "Never line units up in front of Adrammelech's line-AoE Firestream or the flanking Dragons' Breath cones. Spread out, wear Fire-absorbing gear (Blaze Robe / Flame Shield), and focus Adrammelech down once a path opens.",
  },
  {
    id: "exodus-fruit",
    name: "Exodus Fruit",
    family: "Totema",
    category: "totema",
    capturable: false,
    move: 0,
    jump: 0,
    evade: 0,
    weaknesses: [],
    absorbs: [],
    nulls: [],
    halves: [],
    abilities: [],
    locations: ["Mission #015: Scouring Time Battle 2 (8 stationary targets; Viera Totema, solo Marche vs Babus + Fruits)"],
    tacticalTip: "The eight Fruits take no actions and fall in one or two hits, so Marche's real threat is Babus. Equip Fire protection against Explode, steal Babus's Lordly Robe and Lotus Mace if running Thief/Steal on Marche, defeat Babus first, then clear all eight Fruits.",
  },
  {
    id: "mateus",
    name: "Mateus",
    family: "Totema",
    category: "totema",
    capturable: false,
    move: 3,
    jump: 2,
    evade: 30,
    weaknesses: [],
    absorbs: [],
    nulls: [],
    halves: [],
    abilities: ["Breath of God", "Spellbind", "Star Cross", "Thundaga"],
    locations: [
      "Mission #018: Quiet Sands Battle 2 (Human Totema)",
      "Mission #024: Royal Valley Battle 3 (two Dephs summoned by Li-Grim)",
    ],
    tacticalTip: "Equip Holy-absorbing armor (Chameleon Robe, Mistle Robe, or Vitanova) so map-wide Star Cross heals your party. Wipe the four flanking Vampires immediately with Phoenix or Full-Life, then focus Mateus.",
  },

  // Story, Rival & Final Bosses (6)
  {
    id: "babus",
    name: "Babus",
    family: "Boss",
    category: "boss",
    capturable: false,
    move: 4,
    jump: 2,
    evade: 50,
    weaknesses: [],
    absorbs: [],
    nulls: [],
    halves: [],
    abilities: ["Explode", "Stillness", "Quarter", "Demi", "Counter", "Weapon Def+"],
    notableSteals: [
      "#010 Emerald Keep: Lotus Mace, Mirage Vest, Aegis Shield",
      "#015 Scouring Time Battle 2: Lotus Mace, Lordly Robe",
    ],
    locations: [
      "Mission #010: Emerald Keep (Runeseeker)",
      "Mission #015: Scouring Time Battle 2 (Runeseeker, solo Marche)",
    ],
    missableWarning: "Steal Babus's Lordly Robe in #015 Battle 2 (and Mirage Vest / Lotus Mace / Aegis Shield in #010) before defeating him for rare early-to-midgame gear.",
    tacticalTip: "Runeseeker boss. Wear Fire protection (Blaze Robe / Flame Shield) to shrug off Explode and Stop protection (Dark Gear / Star Armlet / Ribbon / Astra) against Stillness. Silence or rush him after stealing his rare gear.",
  },
  {
    id: "llednar",
    name: "Llednar",
    family: "Boss",
    category: "boss",
    capturable: false,
    move: 4,
    jump: 2,
    evade: 60,
    weaknesses: [],
    absorbs: [],
    nulls: [],
    halves: [],
    abilities: ["Omega", "Abyss", "Life Render", "Heart Render", "Ripcircle", "Furycircle"],
    notableSteals: [
      "#018 Quiet Sands Battle 1 & #020 Present Day Battle 2: Bangaa Helm, Maximillian, Save the Queen",
      "#024 Royal Valley Battle 1: Excalibur, Peytral, Genji Armlets (NOT saved after clearing #024!)",
    ],
    locations: [
      "Mission #018: Quiet Sands Battle 1 (Biskmatar — invincible)",
      "Mission #020: Present Day Battle 2 (Biskmatar — invincible solo survival)",
      "Mission #024: Royal Valley Battle 1 (Biskmatar — vulnerable after Cid's Antilaw)",
    ],
    missableWarning: "Steal Bangaa Helm, Maximillian, and Save the Queen in #018 or #020! Any items stolen in #024 Royal Valley (Excalibur / Peytral) are NOT kept on your postgame save.",
    tacticalTip: "Biskmatar boss. In #018/#020 he is completely invincible to damage, so focus on stealing his gear and surviving until the battle ends. In #024 Cid strips his invincibility — watch out for Omega's 200% weapon strike and Ripcircle/Furycircle AoE.",
  },
  {
    id: "ritz",
    name: "Ritz",
    family: "Boss",
    category: "boss",
    capturable: false,
    move: 4,
    jump: 2,
    evade: 50,
    weaknesses: [],
    absorbs: [],
    nulls: [],
    halves: [],
    abilities: ["Fire", "Thunder", "Blizzard", "Cure", "Sleep", "Barrier", "Doublecast"],
    notableSteals: ["Femme Fatale", "Brint Set", "Ribbon"],
    locations: ["Mission #023: Over the Hill (Lv. 30 Red Mage leader of Clan Ritz)"],
    missableWarning: "Victory ends immediately when Ritz falls. Steal Femme Fatale, Brint Set, and Ribbon from Ritz — plus Silver Coat from the Summoner and Shara's gear — BEFORE KO'ing Ritz.",
    tacticalTip: "Because victory is 'Defeat the Boss', leave Ritz alive while stripping Clan Ritz of rare gear. Carbuncle (party Reflect) bounces Ritz's Red Magic right back at her, and stealing her Ribbon exposes her to statuses.",
  },
  {
    id: "shara",
    name: "Shara",
    family: "Boss",
    category: "boss",
    capturable: false,
    move: 4,
    jump: 3,
    evade: 60,
    weaknesses: [],
    absorbs: [],
    nulls: [],
    halves: [],
    abilities: ["Doubleshot", "Death Sickle", "Doom Archer", "Aim: Armor", "Aim: Weapon", "Conceal"],
    notableSteals: ["Seventh Heaven", "Galmia Set", "Ribbon"],
    locations: ["Mission #023: Over the Hill (Lv. 29 Sniper in Clan Ritz)"],
    missableWarning: "Steal Seventh Heaven, Galmia Set, and Ribbon from Shara BEFORE defeating Ritz in #023 Over the Hill.",
    tacticalTip: "Equip Maintenance on Thieves approaching Shara so Aim: Weapon and Aim: Armor cannot destroy your gear. Steal Seventh Heaven first to neuter her Sniper damage and weapon-dependent skills.",
  },
  {
    id: "queen-remedi",
    name: "Queen Remedi",
    family: "Boss",
    category: "boss",
    capturable: false,
    move: 3,
    jump: 2,
    evade: 40,
    weaknesses: [],
    absorbs: [],
    nulls: [],
    halves: [],
    abilities: ["Scythe physical attack (Battle Queen)"],
    locations: [
      "Mission #024: Royal Valley Battle 2 (Battle Queen + Famfrit & Adrammelech Dephs)",
      "Postgame Mission: With Babus (Remedi's Ghost + Floateye & Ahriman)",
    ],
    tacticalTip: "Battle Queen Remedi only uses basic physical scythe attacks (very high Weapon Attack) and resists Holy/Dark. Reflex and Strikeback completely shut her down! Ignore the Famfrit and Adrammelech Dephs, apply Guard-Off, and focus all fire on Remedi.",
  },
  {
    id: "li-grim",
    name: "Li-Grim",
    family: "Boss",
    category: "boss",
    capturable: false,
    move: 3,
    jump: 2,
    evade: 40,
    weaknesses: [],
    absorbs: ["Holy"],
    nulls: [],
    halves: [],
    abilities: [
      "Genesis: Lawshift",
      "Genesis: Amber Gleam",
      "Wicca: Omega",
      "Wicca: Alpha",
      "Wicca: Descent",
      "Wicca: Magi",
    ],
    locations: ["Mission #024: Royal Valley Battle 3 (Final Boss + two Mateus Dephs)"],
    tacticalTip: "Final boss wielding Genesis (Lawshift randomizes all laws; Amber Gleam dispels buffs) and Wicca (Alpha/Magi heavy non-elemental AoE, Omega 200% strike, Descent random Totema). Ignore the two Mateus Dephs, wear Holy-absorbing gear for their Star Cross, unleash all saved Totemas/Combos, and keep Auto-Life and Full-Life ready.",
  },
];

export const BESTIARY_FAMILIES: readonly string[] = Array.from(
  new Set(BESTIARY.map((entry) => entry.family)),
);

const BESTIARY_ALIASES: Readonly<Record<string, string>> = {
  "redcap": "red-cap",
  "firewrym": "firewyrm",
  "ice drake": "icedrake",
  "marlboro": "malboro",
  "big marlboro": "big-malboro",
  "great malboro": "big-malboro",
  "couerl": "coeurl",
  "bladebiter": "blade-biter",
  "master tonberry": "masterberry",
  "mogumi": "reaker",
  "totema famfrit": "famfrit",
  "ultima": "ultima-crystal",
  "totema ultima": "ultima-crystal",
  "totema adrammelech": "adrammelech",
  "exodus": "exodus-fruit",
  "totema exodus": "exodus-fruit",
  "totema mateus": "mateus",
  "babus swain": "babus",
  "runeseeker": "babus",
  "llednar twem": "llednar",
  "biskmatar": "llednar",
  "ritz malheur": "ritz",
  "remedi": "queen-remedi",
  "battle queen": "queen-remedi",
  "remedis ghost": "queen-remedi",
  "li grim": "li-grim",
  "ligrim": "li-grim",
};

const BESTIARY_BY_ID = new Map<string, BestiaryEntry>(
  BESTIARY.map((entry) => [entry.id, entry]),
);

const BESTIARY_BY_KEY = new Map<string, BestiaryEntry>(
  BESTIARY.map((entry) => [normalizeEnemyText(entry.name), entry]),
);

function normalizeEnemyText(value: string): string {
  return value
    .toLowerCase()
    .replace(/['’`]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/^(?:and\s+)?(?:an?|the)\s+/i, "")
    .replace(/\s+x\d+$/i, "")
    .trim();
}

function matchBestiaryCandidate(candidate: string): BestiaryEntry | undefined {
  const norm = normalizeEnemyText(candidate);
  if (!norm) return undefined;
  const direct = BESTIARY_BY_KEY.get(norm);
  if (direct) return direct;
  const aliasId = BESTIARY_ALIASES[norm];
  if (aliasId) return BESTIARY_BY_ID.get(aliasId);
  return undefined;
}

export function lookupBestiaryByEnemyString(raw: string): BestiaryEntry | undefined {
  const trimmed = raw.trim();
  if (!trimmed) return undefined;

  const exact = matchBestiaryCandidate(trimmed);
  if (exact) return exact;

  // Prefer parenthetical boss/variant name first (e.g. "Runeseeker (Babus)", "Sniper (Shara)", "Avatar x8 (Exodus Fruit)")
  const parenMatch = /\(([^()]+)\)?/.exec(trimmed);
  if (parenMatch) {
    const inside = matchBestiaryCandidate(parenMatch[1]);
    if (inside) return inside;
  }

  // Fall back to base label before parentheses (e.g. "Ice Flan (Kraken)", "Lamia (Marilis)", "Zombie x2 (Colin")
  const beforeParen = trimmed.replace(/\s*\([^)]*\)?\s*$/, "");
  if (beforeParen !== trimmed) {
    const outer = matchBestiaryCandidate(beforeParen);
    if (outer) return outer;
  }

  return undefined;
}

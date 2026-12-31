export type JobRace = "Human" | "Bangaa" | "Nu Mou" | "Viera" | "Moogle" | "Secret";
export type JobTier = "primary" | "secondary" | "tertiary" | "secret";

export type JobAbility = {
  name: string;
  type: "A" | "R" | "S" | "C";
  ap: number;
  equipment: string;
  note?: string;
};

export type JobEntry = {
  id: string;
  name: string;
  race: JobRace;
  tier: JobTier;
  unlockRequirements: string;
  command: string;
  move: number;
  jump: number;
  evade: number;
  equippable: string[];
  growthProfile: string;
  standoutAbilities: JobAbility[];
  roleTip: string;
};

export const JOB_RACES: readonly JobRace[] = ["Human", "Bangaa", "Nu Mou", "Viera", "Moogle", "Secret"];

// Base movement, unlocks and AP: Peter O.'s Jobs data and DarthMarth/AlaskaFox's
// Job FAQ; use the Final Fantasy Wiki job pages to resolve conflicting guide values.
// https://upcarchive.playker.info/0/upokecenter/content/final-fantasy-tactics-advance-jobs.html
// https://gamefaqs.gamespot.com/gba/560436-final-fantasy-tactics-advance/faqs/26178
// https://finalfantasy.fandom.com/wiki/Final_Fantasy_Tactics_Advance_jobs
// Growth: Terence's Mechanics Guide, Level Growth tables (GameFAQs #26262).
// Recruitment and innate skills: Secret Character FAQ (GameFAQs #26023) and the individual job pages.

type JobDetails = Omit<JobEntry, "id" | "race">;

function key(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, "-");
}

function job(race: JobRace, details: JobDetails): JobEntry {
  return { ...details, race, id: `${key(race)}-${key(details.name)}` };
}

function ability(name: string, type: JobAbility["type"], ap: number, equipment: string, note?: string): JobAbility {
  return note ? { name, type, ap, equipment, note } : { name, type, ap, equipment };
}

function innate(name: string, type: JobAbility["type"], note: string): JobAbility {
  return ability(name, type, 0, "Innate (no equipment)", note);
}

const primary = { tier: "primary", unlockRequirements: "Available from the start." } as const;
const mageGear = ["Rods", "Hats", "Clothing", "Robes"];

// Gear lists cover job-specific slots; common accessories are not repeated.
const thief = {
  ...primary, name: "Thief", command: "Steal", move: 4, jump: 3, evade: 65,
  equippable: ["Knives", "Hats", "Clothing"],
  standoutAbilities: [
    ability("Steal: Shield", "A", 200, "Scramasax"),
    ability("Steal: Access.", "A", 300, "Jambiya", "Takes accessories, including Ribbons and rings."),
    ability("Steal: Helm", "A", 300, "Kard"),
    ability("Steal: Armor", "A", 300, "Rondell Dagger"),
    ability("Steal: Weapon", "A", 300, "Sword Breaker"),
    ability("Steal: Ability", "A", 300, "Cinquedea", "Copies eligible learned abilities from enemies. You can steal Steal: Weapon itself."),
    ability("Maintenance", "S", 300, "Adaman Vest", "Protects your equipment from theft and destruction."),
  ],
  roleTip: "Check the enemy's gear and skills before attacking. Move behind your target to give Steal a better chance of landing.",
};

const archer = {
  ...primary, name: "Archer", command: "Aim", move: 4, jump: 2, evade: 50,
  equippable: ["Bows", "Hats", "Clothing"],
  standoutAbilities: [
    ability("Boost", "A", 100, "Longbow"),
    ability("Aim: Legs", "A", 200, "Thorn Bow", "Inflicts Immobilize."),
    ability("Aim: Arm", "A", 200, "Nail Bow", "Inflicts Disable."),
    ability("Cupid", "A", 200, "Artemis Bow", "Inflicts Charm."),
    ability("Burial", "A", 300, "Silver Bow", "Removes undead from the battle so they cannot rise again."),
    ability("Concentrate", "S", 300, "Target Bow", "Improves accuracy for attacks and many status abilities."),
  ],
  roleTip: "Use elevation and distance to keep pressure on enemies. Aim: Arm can shut down a dangerous unit without needing to defeat it.",
};

const whiteMage = {
  ...primary, name: "White Mage", command: "White Magic", move: 3, jump: 2, evade: 40,
  equippable: ["Staves", "Hats", "Clothing", "Robes"],
  standoutAbilities: [
    ability("Cure", "A", 100, "White Staff"),
    ability("Esuna", "A", 200, "Pure Staff"),
    ability("Life", "A", 200, "Bless Staff"),
    ability("Auto-Life", "A", 200, "Cheer Staff"),
    ability("Full-Life", "A", 300, "Nirvana Staff"),
    ability("Turbo MP", "S", 300, "White Robe", "Spends more MP to improve spells' power and accuracy."),
  ],
  roleTip: "Master Cure and a cheap spell such as Protect early. Keep the healer just behind the front line and reserve enough MP for Life.",
};

const blackMage = {
  ...primary, name: "Black Mage", command: "Black Magic", move: 3, jump: 2, evade: 35,
  equippable: mageGear,
  standoutAbilities: [
    ability("Fire", "A", 100, "Rod"),
    ability("Thunder", "A", 100, "Rod"),
    ability("Blizzard", "A", 100, "Rod"),
    ability("Firaga", "A", 300, "Flame Rod"),
    ability("Return Magic", "R", 300, "Black Robe"),
    ability("Geomancy", "S", 300, "Sage Robe", "Lowers targets' resistance to your elemental spells."),
  ],
  roleTip: "Master the three starting elements so you can exploit a weakness without relying on rare rods. Check the area before casting near allies.",
};

const illusionist: Omit<JobDetails, "growthProfile"> = {
  name: "Illusionist", tier: "secondary", unlockRequirements: "Master 3 White Mage and 5 Black Mage A-abilities.",
  command: "Phantasm Skill", move: 3, jump: 2, evade: 30, equippable: mageGear,
  standoutAbilities: [
    ability("Prominence", "A", 100, "Firewheel Rod"),
    ability("Tempest", "A", 100, "Thunder Rod"),
    ability("Freezeblink", "A", 100, "Sleet Rod"),
    ability("Deluge", "A", 200, "Chill Rod"),
    ability("Star Cross", "A", 300, "Princess Rod"),
    ability("Half MP", "S", 300, "Light Robe"),
  ],
  roleTip: "Phantasms hit enemies across the map without hitting allies. Check enemy absorptions before choosing an element, and use Half MP for longer fights.",
};

const timeMage: Omit<JobDetails, "growthProfile"> = {
  name: "Time Mage", tier: "secondary", unlockRequirements: "Master 5 Black Mage A-abilities.",
  command: "Time Magic", move: 3, jump: 2, evade: 30, equippable: mageGear,
  standoutAbilities: [
    ability("Haste", "A", 200, "Firewheel Rod"),
    ability("Reflect", "A", 300, "Thunder Rod"),
    ability("Quicken", "A", 300, "Thor Rod", "Gives the target an immediate turn."),
    ability("Stop", "A", 300, "Chill Rod"),
    ability("Demi", "A", 300, "Stardust Rod"),
    ability("Last Quicken", "R", 300, "Lordly Robe"),
  ],
  roleTip: "Use Haste early and save Quicken for turns when an ally can rescue someone or end the fight. Reflect can also bounce friendly spells.",
};

export const JOBS: readonly JobEntry[] = [
  job("Human", {
    ...primary, name: "Soldier", command: "Battle Tech", move: 4, jump: 2, evade: 50,
    equippable: ["Swords", "Greatswords", "Helmets", "Hats", "Armor", "Clothing", "Shields"],
    growthProfile: "Good HP, weapon attack and defense; little MP or magic power.",
    standoutAbilities: [
      ability("First Aid", "A", 100, "Shortsword"),
      ability("Powerbreak", "A", 200, "Barong", "Lowers weapon attack."),
      ability("Mindbreak", "A", 200, "Buster Sword", "Lowers magic power."),
      ability("Speedbreak", "A", 200, "Silver Sword"),
      ability("Sensor", "A", 300, "Burglar Sword", "Exposes hidden equipment for a Thief."),
      ability("Shieldbearer", "S", 300, "Bronze Shield or Opal Shield"),
    ],
    roleTip: "First Aid and Speedbreak give Marche an early route to Fighter and Paladin. Bring the appropriate break against an enemy you cannot finish in one turn.",
  }),
  job("Human", { ...thief, growthProfile: "Fast speed growth; middling attack and defense, with little MP or magic resistance." }),
  job("Human", { ...archer, growthProfile: "Decent HP, speed and magic resistance; modest attack and very little MP." }),
  job("Human", { ...whiteMage, growthProfile: "Good MP and magic growth for a human starter, with modest HP and physical attack." }),
  job("Human", { ...blackMage, growthProfile: "Strong magic power and resistance growth, with low HP and physical defense." }),
  job("Human", {
    name: "Fighter", tier: "secondary", unlockRequirements: "Master 2 Soldier A-abilities.",
    command: "Fighter Tech", move: 4, jump: 2, evade: 45,
    equippable: ["Blades", "Hats", "Clothing"],
    growthProfile: "Excellent weapon attack and solid HP; little MP or magic growth.",
    standoutAbilities: [
      ability("Air Render", "A", 200, "Atmos Blade"),
      ability("Far Fist", "A", 200, "Kwigon Blade"),
      ability("Beatdown", "A", 200, "Shadow Blade", "Trades accuracy for more damage."),
      ability("Blitz", "A", 200, "Sun Blade", "Trades damage for more accuracy."),
      ability("Strikeback", "R", 300, "Wygar"),
      ability("Doublehand", "S", 300, "Venus Blade"),
    ],
    roleTip: "Air Render covers targets you cannot reach with your blade. Save Beatdown for an opening with high hit odds, such as a stopped target.",
  }),
  job("Human", {
    name: "Paladin", tier: "secondary", unlockRequirements: "Master 2 Soldier A-abilities.",
    command: "Chivalry", move: 3, jump: 2, evade: 35,
    equippable: ["Knightswords", "Greatswords", "Helmets", "Armor", "Robes", "Shields"],
    growthProfile: "Excellent physical defense and good magic resistance; speed grows slowly.",
    standoutAbilities: [
      ability("Nurse", "A", 100, "Defender"),
      ability("Cover", "A", 200, "Save the Queen"),
      ability("Subdue", "A", 200, "Ancient Sword", "Weakens a monster without finishing it, setting up Capture."),
      ability("Drop Weapon", "A", 200, "Ragnarok"),
      ability("Holy Blade", "A", 300, "Excalibur"),
      ability("Reflex", "R", 300, "Genji Armor"),
    ],
    roleTip: "Hold narrow routes with a shield and use Nurse to support nearby allies. Help a Hunter by bringing a monster down safely with Subdue.",
  }),
  job("Human", {
    name: "Ninja", tier: "secondary", unlockRequirements: "Master 2 Thief A-abilities.",
    command: "Ninja Skill", move: 4, jump: 3, evade: 60,
    equippable: ["Katanas", "Hats", "Clothing"],
    growthProfile: "The fastest human job to level in; good attack but low HP growth.",
    standoutAbilities: [
      ability("Throw", "A", 100, "Ninja Knife"),
      ability("Fire Veil", "A", 200, "Ashura"),
      ability("Water Veil", "A", 200, "Murasame"),
      ability("Unspell", "A", 300, "Heaven's Cloud"),
      ability("Last Haste", "R", 300, "Ninja Gear"),
      ability("Double Sword", "S", 999, "Nosada", "Lets a unit wield two compatible one-handed weapons."),
    ],
    roleTip: "Use the Ninja's speed to flank or apply status before enemies act. Master Double Sword so other human jobs can equip it too.",
  }),
  job("Human", {
    name: "Hunter", tier: "secondary", unlockRequirements: "Master 2 Archer A-abilities.",
    command: "Hunt", move: 4, jump: 2, evade: 55,
    equippable: ["Greatbows", "Hats", "Clothing"],
    growthProfile: "Strong weapon attack and speed growth with modest physical defense.",
    standoutAbilities: [
      ability("Capture", "A", 200, "Ranger Bow", "Catch a weakened, eligible monster before it becomes the last enemy on the field."),
      ability("Sonic Boom", "A", 200, "Cranequin"),
      ability("Sidewinder", "A", 300, "Hades Bow"),
      ability("Ultima Shot", "A", 999, "Seventh Heaven"),
      ability("Auto-Regen", "R", 300, "Gaia Gear"),
      ability("Weapon Atk+", "S", 300, "Nike Bow"),
    ],
    roleTip: "Keep another enemy alive while you weaken a capture target. If you only need to defeat monsters, Sidewinder and Sonic Boom do it from range.",
  }),
  job("Human", {
    name: "Blue Mage", tier: "secondary", unlockRequirements: "Master 1 White Mage and 1 Black Mage A-ability.",
    command: "Blue Magic", move: 4, jump: 2, evade: 55,
    equippable: ["Sabers", "Hats", "Clothing", "Robes"],
    growthProfile: "Balanced weapon and magic growth, especially magic resistance; decent HP and MP.",
    standoutAbilities: [
      ability("Learning", "S", 400, "Blue Saber", "Equip this to learn monster spells that affect the unit."),
      ability("Immunity", "S", 300, "Survival Vest"),
      ability("Damage > MP", "R", 300, "Judo Uniform"),
      ability("Blue Combo", "C", 100, "Mythril Saber"),
    ],
    roleTip: "Equip Learning before entering a monster battle. Bring a Beastmaster for beneficial spells such as Mighty Guard and Dragon Force.",
  }),
  job("Human", { ...illusionist, growthProfile: "Excellent MP growth and good magic power; very low HP, attack and speed growth." }),

  job("Bangaa", {
    ...primary, name: "Warrior", command: "Battle Tech", move: 4, jump: 2, evade: 50,
    equippable: ["Swords", "Broadswords", "Helmets", "Hats", "Armor", "Clothing", "Shields"],
    growthProfile: "Excellent HP and weapon attack, stronger on the front line than against magic.",
    standoutAbilities: [
      ability("First Aid", "A", 100, "Shortsword"),
      ability("Speedbreak", "A", 200, "Silver Sword"),
      ability("Powerbreak", "A", 200, "Samson Sword"),
      ability("Greased Bolt", "A", 300, "Gale Sword"),
      ability("Downsize", "A", 300, "Restorer"),
      ability("Shieldbearer", "S", 300, "Bronze Shield or Opal Shield"),
    ],
    roleTip: "Level here for HP and learn First Aid and Speedbreak to open Defender, Dragoon and Gladiator.",
  }),
  job("Bangaa", {
    ...primary, name: "White Monk", command: "Monk Tech", move: 4, jump: 3, evade: 60,
    equippable: ["Knuckles", "Clothing"],
    growthProfile: "Quicker than the heavier bangaa jobs, with good magic power but little MP growth.",
    standoutAbilities: [
      ability("Whirlwind", "A", 100, "Hard Knuckles"),
      ability("Air Render", "A", 200, "Kaiser Knuckles"),
      ability("Chakra", "A", 200, "Cat Claws"),
      ability("Revive", "A", 300, "Survivor"),
      ability("Exorcise", "A", 300, "Rising Sun"),
      ability("Reflex", "R", 300, "Mirage Vest"),
    ],
    roleTip: "Use Air Render at range and keep Chakra or Revive ready for nearby allies. Exorcise is useful when undead would otherwise get back up.",
  }),
  job("Bangaa", {
    name: "Bishop", tier: "secondary", unlockRequirements: "Master 2 White Monk A-abilities.",
    command: "Prayer", move: 3, jump: 2, evade: 30,
    equippable: ["Staves", "Hats", "Clothing", "Robes"],
    growthProfile: "Good magic power and MP for a bangaa; low speed and physical defense.",
    standoutAbilities: [
      ability("Cura", "A", 200, "Cure Staff"),
      ability("Dispel", "A", 200, "Bless Staff"),
      ability("Break", "A", 200, "Snake Staff"),
      ability("Water", "A", 200, "Spring Staff"),
      ability("Holy", "A", 300, "Nirvana Staff"),
      ability("Half MP", "S", 300, "Light Robe"),
    ],
    roleTip: "Keep Cura available, but use Water or Holy to exploit an opening. Dispel is valuable when enemy buffs are the main threat.",
  }),
  job("Bangaa", {
    name: "Defender", tier: "secondary", unlockRequirements: "Master 2 Warrior A-abilities.",
    command: "Defend", move: 3, jump: 2, evade: 35,
    equippable: ["Knightswords", "Broadswords", "Helmets", "Armor", "Robes"],
    growthProfile: "Great HP and physical defense; poor MP, magic power and speed growth.",
    standoutAbilities: [
      ability("Hibernate", "A", 100, "Defender"),
      ability("Tremor", "A", 100, "El Cid Sword"),
      ability("Drop Weapon", "A", 200, "Ragnarok"),
      ability("Aura", "A", 300, "Lohengrin", "Grants Regen and Auto-Life to the user."),
      ability("Meltdown", "A", 200, "Vajra"),
      ability("Expert Guard", "A", 300, "Save the Queen"),
    ],
    roleTip: "Take the front position and use Aura before drawing attacks. Keep a healer within reach against enemies that ignore your physical defense.",
  }),
  job("Bangaa", {
    name: "Dragoon", tier: "secondary", unlockRequirements: "Master 2 Warrior A-abilities.",
    command: "Dragon Tech", move: 3, jump: 3, evade: 40,
    equippable: ["Swords", "Spears", "Helmets", "Armor"],
    growthProfile: "Excellent weapon attack and strong HP, with poor MP and magic growth.",
    standoutAbilities: [
      ability("Jump", "A", 100, "Javelin", "Equip a spear to use Jump."),
      ability("Lancet", "A", 300, "Restorer"),
      ability("Fire Breath", "A", 300, "Lava Spear"),
      ability("Ice Breath", "A", 300, "Ice Lance"),
      ability("Bolt Breath", "A", 300, "Gae Bolg"),
      ability("Dragonheart", "R", 300, "Vitanova"),
    ],
    roleTip: "Use spear reach and Jump when terrain blocks a straight approach. Check the enemy's affinities before choosing a breath attack.",
  }),
  job("Bangaa", {
    name: "Gladiator", tier: "secondary", unlockRequirements: "Master 2 Warrior A-abilities.",
    command: "Spellblade Tech", move: 4, jump: 2, evade: 45,
    equippable: ["Blades", "Hats", "Clothing"],
    growthProfile: "High weapon attack, defense and HP; low magic power and resistance.",
    standoutAbilities: [
      ability("Beatdown", "A", 200, "Shadow Blade"),
      ability("Blitz", "A", 200, "Sun Blade"),
      ability("Fire Sword", "A", 200, "Flametongue"),
      ability("Bolt Sword", "A", 200, "Air Blade"),
      ability("Ice Sword", "A", 200, "Icebrand"),
      ability("Ultima Sword", "A", 999, "Materia Blade"),
    ],
    roleTip: "Train several sword elements so you can match the enemy's weakness and work around elemental laws.",
  }),
  job("Bangaa", {
    name: "Templar", tier: "secondary", unlockRequirements: "Master 2 White Monk A-abilities.",
    command: "Sacred Tech", move: 3, jump: 2, evade: 40,
    equippable: ["Knightswords", "Spears", "Helmets", "Hats", "Armor", "Clothing", "Robes"],
    growthProfile: "Outstanding physical defense and good magic power; very slow speed growth.",
    standoutAbilities: [
      ability("Rasp", "A", 100, "Apocalypse"),
      ability("Astra", "A", 200, "Save the Queen"),
      ability("Haste", "A", 200, "Lohengrin"),
      ability("Lifebreak", "A", 300, "Kain's Lance"),
      ability("Bonecrusher", "R", 300, "Carabini Mail"),
      ability("Weapon Atk+", "S", 300, "Trident"),
    ],
    roleTip: "Haste an ally who can act on it soon and put Astra on the unit most exposed to status attacks. A spear lets you help without getting directly in front of an enemy.",
  }),

  job("Nu Mou", {
    ...primary, name: "Beastmaster", command: "Control", move: 4, jump: 3, evade: 55,
    equippable: ["Instruments", "Hats", "Clothing"],
    growthProfile: "Unusually sturdy for a Nu Mou, with good attack and defense but low MP and magic power growth.",
    standoutAbilities: [
      ability("Goblin", "A", 200, "Demon Bell or War Trumpet"),
      ability("Flan", "A", 200, "Demon Bell or Glass Bell"),
      ability("Dragon", "A", 200, "Earth Bell", "Use to teach Mighty Guard or Dragon Force to a unit with Learning."),
      ability("Bug", "A", 200, "Fairy Harp"),
      ability("Floateye", "A", 200, "Black Quena"),
      ability("Fairy", "A", 200, "Fairy Harp", "Use to teach White Wind or Angel Whisper to a unit with Learning."),
    ],
    roleTip: "Bring the right family-specific Control ability when teaching Blue Magic. Do not expect Control to force a Bomb or Grenade to use Blowup.",
  }),
  job("Nu Mou", { ...blackMage, growthProfile: "Excellent magic resistance and strong magic power and MP growth, but low speed and HP." }),
  job("Nu Mou", { ...whiteMage, growthProfile: "Better MP growth than the other White Mages, with good magic power but low HP and weapon attack." }),
  job("Nu Mou", {
    name: "Alchemist", tier: "secondary", unlockRequirements: "Master 3 White Mage and 5 Black Mage A-abilities.",
    command: "Alchemy Skill", move: 3, jump: 3, evade: 35,
    equippable: ["Maces", "Hats", "Clothing"],
    growthProfile: "Excellent MP, magic power and resistance growth; slow and physically fragile.",
    standoutAbilities: [
      ability("Astra", "A", 200, "Sage Crosier"),
      ability("Death", "A", 200, "Life Crosier"),
      ability("Toad", "A", 200, "Mandragora"),
      ability("Flare", "A", 300, "Lotus Mace"),
      ability("Meteor", "A", 300, "Scorpion Tail"),
      ability("Magic Pow+", "S", 300, "Morning Star"),
    ],
    roleTip: "Use non-elemental magic when enemies absorb your usual elements. Alchemist has Item built in, so you can still carry another learned command.",
  }),
  job("Nu Mou", { ...illusionist, growthProfile: "Exceptional MP and magic power growth, offset by poor HP, physical attack and speed." }),
  job("Nu Mou", {
    name: "Morpher", tier: "secondary", unlockRequirements: "Master 5 Beastmaster A-abilities.",
    command: "Morph", move: 4, jump: 3, evade: 30,
    equippable: ["Souls", "Hats", "Clothing", "Robes"],
    growthProfile: "Good speed for a Nu Mou, with balanced defenses and modest MP growth.",
    standoutAbilities: [
      ability("Goblin", "A", 200, "Goblin Soul"),
      ability("Flan", "A", 200, "Flan Soul"),
      ability("Dragon", "A", 200, "Dragon Soul"),
      ability("Malboro", "A", 200, "Malboro Soul"),
      ability("Floateye", "A", 200, "Eye Soul"),
      ability("Damage > MP", "R", 300, "Judo Uniform"),
    ],
    roleTip: "Use a Hunter to capture the variants whose moves you want. Feed those monsters in the Monster Bank to strengthen your forms.",
  }),
  job("Nu Mou", {
    name: "Sage", tier: "secondary", unlockRequirements: "Master 3 White Mage and 2 Beastmaster A-abilities.",
    command: "Sagacity Skill", move: 4, jump: 3, evade: 50,
    equippable: ["Maces", "Hats", "Clothing", "Robes", "Shields"],
    growthProfile: "Exceptional MP growth and strong magic power, HP and weapon attack for a Nu Mou; slow speed growth.",
    standoutAbilities: [
      ability("Drain", "A", 100, "Energy Mace"),
      ability("Raise", "A", 300, "Life Crosier"),
      ability("Giga Flare", "A", 300, "Lotus Mace"),
      ability("Bio", "A", 300, "Mandragora"),
      ability("Ultima Blow", "A", 999, "Zeus Mace"),
      ability("Reflex", "R", 300, "Mirage Vest"),
    ],
    roleTip: "A shield and solid HP let a Sage work closer to the front than most mages. Learn Raise so you can rescue an ally on turns when damage can wait.",
  }),
  job("Nu Mou", { ...timeMage, growthProfile: "Outstanding magic power and strong magic resistance; little HP or weapon attack growth." }),

  job("Viera", {
    ...primary, name: "Fencer", command: "Lunge Tech", move: 4, jump: 2, evade: 60,
    equippable: ["Rapiers", "Hats", "Ribbons", "Clothing", "Shields"],
    growthProfile: "Balanced physical growth and good speed, but very little MP growth.",
    standoutAbilities: [
      ability("Swarmstrike", "A", 100, "Stinger"),
      ability("Checkmate", "A", 300, "Gupti Aga"),
      ability("Swallowtail", "A", 300, "Djinn Flyssa"),
      ability("Manastrike", "A", 300, "Mage Masher"),
      ability("Nighthawk", "A", 200, "Joyeuse"),
      ability("Reflex", "R", 300, "Mirage Vest"),
    ],
    roleTip: "Swarmstrike opens Red Mage early. Use Nighthawk when you cannot close the gap and Manastrike against dangerous casters.",
  }),
  job("Viera", { ...whiteMage, equippable: ["Staves", "Hats", "Ribbons", "Clothing", "Robes"], growthProfile: "Good MP and magic power growth; stronger magic power but lower magic resistance than a human White Mage." }),
  job("Viera", { ...archer, equippable: ["Bows", "Hats", "Ribbons", "Clothing"], growthProfile: "Better attack and speed growth than a human Archer, at the cost of lower defense growth." }),
  job("Viera", {
    name: "Sniper", tier: "secondary", unlockRequirements: "Master 2 Archer A-abilities.",
    command: "Sharpshoot", move: 4, jump: 3, evade: 60,
    equippable: ["Greatbows", "Hats", "Ribbons", "Clothing"],
    growthProfile: "Excellent weapon attack and speed; lower HP and physical defense growth.",
    standoutAbilities: [
      ability("Doubleshot", "A", 300, "Twin Bow"),
      ability("Death Sickle", "A", 300, "Hades Bow"),
      ability("Conceal", "A", 100, "Windslash Bow"),
      ability("Aim: Weapon", "A", 300, "Master Bow"),
      ability("Aim: Armor", "A", 300, "Fey Bow"),
      ability("Doom Archer", "A", 300, "Max's Oathbow"),
    ],
    roleTip: "Conceal helps you reach a good firing position. Avoid using Aim: Weapon or Aim: Armor on any gear you want to steal.",
  }),
  job("Viera", {
    name: "Red Mage", tier: "secondary", unlockRequirements: "Master 1 Fencer A-ability.",
    command: "Red Magic", move: 4, jump: 2, evade: 50,
    equippable: ["Rapiers", "Hats", "Ribbons", "Clothing", "Robes"],
    growthProfile: "Balanced attack, magic power and speed growth; MP grows more slowly than in dedicated caster jobs.",
    standoutAbilities: [
      ability("Cure", "A", 100, "Fleuret"),
      ability("Sleep", "A", 200, "Estoc"),
      ability("Barrier", "A", 300, "Mage Masher"),
      ability("Doublecast", "A", 999, "Madu", "Casts two spells in one turn, including suitable magic from the other equipped command."),
      ability("Catch", "R", 300, "Chain Plate"),
      ability("Magic Pow+", "S", 300, "Colichemarde"),
    ],
    roleTip: "Red Magic provides early healing and offense. Once Doublecast is mastered, pair it with Summon Magic and budget for the extra MP.",
  }),
  job("Viera", {
    name: "Elementalist", tier: "secondary", unlockRequirements: "Master 1 Fencer and 1 White Mage A-ability.",
    command: "Spirit Magic", move: 3, jump: 2, evade: 50,
    equippable: ["Rapiers", "Hats", "Ribbons", "Clothing", "Robes"],
    growthProfile: "Balanced weapon and magic power growth with better MP growth than Red Mage; modest speed.",
    standoutAbilities: [
      ability("Fire Whip", "A", 100, "Scarlette"),
      ability("White Flame", "A", 100, "Flamberge"),
      ability("Shining Air", "A", 200, "Djinn Flyssa"),
      ability("Heavy Dust", "A", 200, "Estoc"),
      ability("Sliprain", "A", 200, "Silver Rapier"),
      ability("Elementalshift", "A", 300, "Epeprism"),
    ],
    roleTip: "Choose an element that helps you land a useful status, not only the one that deals the most damage. Fire Whip and White Flame help unlock the next Viera jobs.",
  }),
  job("Viera", {
    name: "Assassin", tier: "tertiary", unlockRequirements: "Master 2 Elementalist and 1 Sniper A-ability.",
    command: "Corner", move: 4, jump: 4, evade: 65,
    equippable: ["Katanas", "Greatbows", "Hats", "Ribbons", "Clothing"],
    growthProfile: "Exceptional speed and strong magic and weapon attack growth, but low HP and physical defense.",
    standoutAbilities: [
      ability("Shadowbind", "A", 200, "Fey Bow"),
      ability("Last Breath", "A", 300, "Petalchaser", "Instantly KOs vulnerable targets."),
      ability("Rockseal", "A", 300, "Kotetsu"),
      ability("Nightmare", "A", 300, "Kikuichimonji"),
      ability("Ultima Masher", "A", 999, "Zanmato"),
      ability("Return Fire", "R", 300, "Power Sash"),
    ],
    roleTip: "Get behind a dangerous enemy for a better chance of landing Last Breath, or use Corner's control abilities when an enemy resists instant KO.",
  }),
  job("Viera", {
    name: "Summoner", tier: "tertiary", unlockRequirements: "Master 2 White Mage and 2 Elementalist A-abilities.",
    command: "Summon Magic", move: 3, jump: 2, evade: 30,
    equippable: ["Staves", "Hats", "Ribbons", "Clothing", "Robes"],
    growthProfile: "Exceptional magic power and good MP growth; fragile and slow.",
    standoutAbilities: [
      ability("Unicorn", "A", 200, "Pure Staff"),
      ability("Ifrit", "A", 200, "Guard Staff"),
      ability("Carbuncle", "A", 300, "Garnet Staff"),
      ability("Phoenix", "A", 300, "Nirvana Staff"),
      ability("Madeen", "A", 300, "Cheer Staff"),
      ability("Half MP", "S", 300, "Light Robe"),
    ],
    roleTip: "Use the wide summon areas to heal, revive or attack several units on one turn. Half MP helps sustain that flexibility.",
  }),

  job("Moogle", {
    ...primary, name: "Animist", command: "Call", move: 4, jump: 2, evade: 55,
    equippable: ["Instruments", "Hats", "Clothing"],
    growthProfile: "Good physical and magical defense for a starter, with modest MP and speed growth.",
    standoutAbilities: [
      ability("Sheep Count", "A", 100, "Glass Bell"),
      ability("100% Wool", "A", 200, "Earth Bell"),
      ability("Tail Wag", "A", 200, "Fairy Harp"),
      ability("Cuisine", "A", 300, "Heal Chime"),
      ability("Friend", "A", 300, "Blood Strings"),
      ability("Block Arrows", "R", 300, "Green Beret"),
    ],
    roleTip: "Sheep Count is an early route to both Mog Knight and Gunner. Keep Call as a second command if you want support and status options after switching jobs.",
  }),
  job("Moogle", { ...blackMage, growthProfile: "Strong magic resistance and useful magic power and MP growth, with better physical defense than other Black Mages." }),
  job("Moogle", { ...thief, evade: 70, growthProfile: "Excellent speed growth and better physical defense growth than the human Thief, but less HP and weapon attack." }),
  job("Moogle", {
    name: "Gunner", tier: "secondary", unlockRequirements: "Master 1 Animist A-ability.",
    command: "Gunmanship", move: 3, jump: 2, evade: 65,
    equippable: ["Guns", "Hats", "Clothing"],
    growthProfile: "Good physical defense, but low attack, magic power and MP growth.",
    standoutAbilities: [
      ability("Fireshot", "A", 100, "Aiot Gun"),
      ability("Blindshot", "A", 100, "Silver Cannon"),
      ability("Charmshot", "A", 300, "Peacemaker"),
      ability("Silenshot", "A", 200, "Lost Gun"),
      ability("Stopshot", "A", 300, "Outsider"),
      ability("Concentrate", "S", 300, "Longbarrel"),
    ],
    roleTip: "Use long gun range to apply Silence, Charm or Stop without exposing the Gunner to melee. Keep a clear line of fire.",
  }),
  job("Moogle", {
    name: "Mog Knight", tier: "secondary", unlockRequirements: "Master 1 Animist A-ability.",
    command: "Charge", move: 3, jump: 2, evade: 45,
    equippable: ["Blades", "Helmets", "Hats", "Armor", "Clothing", "Shields"],
    growthProfile: "Strong weapon attack and physical defense, with slow speed and low magic power growth.",
    standoutAbilities: [
      ability("Mog Lance", "A", 200, "Atmos Blade"),
      ability("Mog Rush", "A", 200, "Shadow Blade"),
      ability("Mog Shield", "A", 300, "Pearl Blade"),
      ability("Mog Peek", "A", 300, "Paraiba Blade"),
      ability("Mog Aid", "A", 300, "Icebrand"),
      ability("Ultima Charge", "A", 999, "Materia Blade"),
    ],
    roleTip: "Use a shield to hold the front and Mog Aid when a nearby ally needs help. Mog Lance gives you an option against enemies you cannot reach in melee.",
  }),
  job("Moogle", { ...timeMage, growthProfile: "Strong magic power and resistance, with better physical defense growth than a Nu Mou Time Mage but lower magic power." }),
  job("Moogle", {
    name: "Juggler", tier: "secondary", unlockRequirements: "Master 2 Thief A-abilities.",
    command: "Stunt", move: 4, jump: 2, evade: 40,
    equippable: ["Knives", "Hats", "Clothing"],
    growthProfile: "Excellent physical defense and good speed, but low MP and magic resistance growth.",
    standoutAbilities: [
      ability("Ring", "A", 200, "Rondell Dagger"),
      ability("Firebomb", "A", 300, "Khukuri"),
      ability("Dagger", "A", 300, "Jambiya"),
      ability("Smile", "A", 300, "Orichalcum", "Gives an ally an immediate turn."),
      ability("Catch", "R", 300, "Chain Plate"),
      ability("Return Fire", "R", 300, "Power Sash"),
    ],
    roleTip: "Use Smile to let your best attacker or healer act again now. When you cannot set up a decisive ally turn, use Stunt to hinder an enemy instead.",
  }),
  job("Moogle", {
    name: "Gadgeteer", tier: "secondary", unlockRequirements: "Master 2 Thief A-abilities.",
    command: "Pandora", move: 3, jump: 2, evade: 50,
    equippable: ["Knuckles", "Hats", "Clothing"],
    growthProfile: "Excellent defense and magic resistance, with low speed and modest MP growth.",
    standoutAbilities: [
      ability("Red Spring", "A", 200, "Rising Sun"),
      ability("Gold Battery", "A", 200, "Cat Claws"),
      ability("Black Ingot", "A", 200, "Death Claws"),
      ability("Chroma Gem", "A", 200, "Dream Claws"),
      ability("Yellow Spring", "A", 200, "Survivor"),
      ability("Damage > MP", "R", 300, "Judo Uniform"),
    ],
    roleTip: "Pandora can affect either side. Use gear that protects your party from the status you are gambling on, or pick a gadget you can afford to have help the enemy.",
  }),

  job("Secret", {
    name: "Hermetic", tier: "secret", unlockRequirements: "After #022, clear #106 Resistance and #056 New Antilaw. Gossip again at the Cadoan Card Shop, then clear Reconciliation in Koringwood (available before #024 and in the postgame). Leave a clan slot open.",
    command: "Hermetics", move: 3, jump: 2, evade: 35,
    equippable: ["Maces", "Hats", "Clothing"],
    growthProfile: "Strong magic power and resistance with low physical growth. Starts with a large MP pool.",
    standoutAbilities: [
      innate("Azoth", "A", "Puts enemies across the map to Sleep if they are susceptible."),
      innate("Astra", "A", "Protects against the next status ailment."),
      innate("Block Arrows", "R", "Avoids physical attacks from bows and greatbows."),
      innate("Weapon Atk+", "S", "Raises weapon attack."),
    ],
    roleTip: "Open with Azoth against groups that can be put to sleep. When facing immune enemies, lean on Astra or items.",
  }),
  job("Secret", {
    name: "Runeseeker", tier: "secret", unlockRequirements: "After #024, send Left Behind, enter a town for the invitation and take With Babus at the Pub. Clear it in Ambervale before A Maiden’s Cry if you want the Memories replay.",
    command: "Rune", move: 4, jump: 2, evade: 50,
    equippable: ["Maces", "Hats", "Clothing", "Robes", "Shields"],
    growthProfile: "Exceptional MP growth, good HP, weapon attack and magic power, with weaker defenses and modest speed.",
    standoutAbilities: [
      innate("Explode", "A", "Deals fire damage in an area."),
      innate("Stillness", "A", "Inflicts Stop in an area."),
      innate("Quarter", "A", "Cuts a target's current HP by one quarter."),
      innate("Demi", "A", "Cuts a target's current HP in half."),
      innate("Counter", "R", "Strikes back if the attacker is within weapon range."),
      innate("Weapon Def+", "S", "Reduces weapon damage taken."),
    ],
    roleTip: "Use Stillness to give your clan time to act. Against a durable enemy vulnerable to gravity, start with Demi while its HP is high.",
  }),
  job("Secret", {
    name: "Judgemaster", tier: "secret", unlockRequirements: "Clear all 300 numbered missions and visit Bervenia Palace for the Corrupt Judges Rumor scene. Accept Cleanup Time (#J01), win in Cadoan, and recruit Cid with an open clan slot.",
    command: "Advanced Law", move: 3, jump: 2, evade: 40,
    equippable: ["Knightswords", "Greatswords", "Helmets", "Armor", "Robes", "Shields"],
    growthProfile: "High HP and physical defense, good attack and magic resistance, with little MP growth.",
    standoutAbilities: [
      innate("Abate", "A", "Stops the judge briefly so a law can be broken."),
      innate("Judge Sword", "A", "Damages the target and steals JP."),
      innate("Bind", "A", "Inflicts Immobilize and Disable."),
      innate("JP Gift", "A", "Transfers Cid's JP to an ally."),
      innate("Yellow Clip", "A", "Removes a yellow card from a unit's record."),
    ],
    roleTip: "Plan around Cid's turns: use Bind to shut down a threat, or give JP to an ally ready to summon a Totema or start a combo.",
  }),
];

const JOBS_BY_KEY: ReadonlyMap<string, readonly JobEntry[]> = (() => {
  const map = new Map<string, JobEntry[]>();
  for (const entry of JOBS) {
    const k = key(entry.name);
    const list = map.get(k);
    if (list) list.push(entry);
    else map.set(k, [entry]);
  }
  return map;
})();

export function lookupJobsByName(name: string): JobEntry[] {
  const cleaned = name
    .trim()
    .replace(/^(?:and\s+)?(?:an?|the)\s+/i, "")
    .replace(/\s*\([^)]*\)?\s*$/g, "")
    .replace(/\s+x\d+\s*$/i, "");
  const label = key(cleaned);
  if (!label) return [];
  const lookup = label === "moogle-knight" ? "mog-knight" : label;
  const matches = JOBS_BY_KEY.get(lookup);
  return matches ? [...matches] : [];
}

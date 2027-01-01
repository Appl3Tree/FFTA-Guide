export type GlobalMissable = {
  id: number;
  type: string;
  missable: string[];
  warning?: string;
  mission?: number[];
  note: string;
};

export const GLOBAL_MISSABLES: GlobalMissable[] = [
  {
    id: 1,
    type: "Recruiting-Related Missions",
    missable: ["Eldena"],
    warning: "Do NOT accept Caravan Guard (#168) or discard Elda's Cup before recruiting Eldena.",
    note: "Finish Frozen Spring (#172) for Dragon Bone, then Hungry Ghost (#123) for Elda's Cup. Select the Cup on eligible missions with an open clan slot and repeat until Eldena joins. Caravan Guard (#168) consumes it.",
    mission: [168],
  },
  {
    id: 2,
    type: "Recruiting-Related Missions",
    missable: ["Lini"],
    warning: "Do NOT discard The Hero Gaol (#062 Oasis Frogs) before recruiting Lini.",
    note: "The Hero Gaol has no replacement. Examine it in the mission-item menu to unlock its quests and select it on eligible missions with an empty clan slot until Lini joins.",
    mission: [],
  },
  {
    id: 3,
    type: "Recruiting-Related Missions",
    missable: ["Pallanza"],
    warning: "Keep Wyrmstone (from Ruby Red #031) until Pallanza joins; A Dragon's Aid (#066) lists it as UNUSED.",
    note: "Wyrmstone is listed as UNUSED in A Dragon's Aid (#066). Carry it into any mission that does not consume it (including fast dispatch missions) to trigger Pallanza's join offer.",
    mission: [66],
  },
  {
    id: 4,
    type: "Recruiting-Related Missions",
    missable: ["Quin"],
    warning: "Save before starting Missing Prof (#063).",
    note: "If Quin does not offer to join, reset — Missing Prof (#063) is the only chance to recruit Quin.",
    mission: [63],
  },
  {
    id: 5,
    type: "Recruiting-Related Missions",
    missable: ["Cheney"],
    warning: "Do NOT discard the Snake Shield (#165 Hundred-Eye) before recruiting Cheney.",
    note: "Snake Shield has no replacement source if discarded. Keep it and carry it into any mission that does not consume it until Cheney offers to join.",
  },
  {
    id: 6,
    type: "Recruiting-Related Missions",
    missable: ["Littlevili"],
    warning: "Save before starting Clan League (#043) if you want a quicker retry.",
    note: "Not permanently missable because Clan League (#043) repeats. Resetting only saves time if the random join offer does not appear.",
    mission: [43],
  },
  {
    id: 7,
    type: "Recruiting-Related Missions",
    missable: ["Ezel"],
    warning: "Recommended before Royal Valley (#024) — also remains available in the postgame.",
    note: "After To Ambervale (#022), complete Resistance (#106) and New Antilaw (#056), choose Gossip at Cadoan's Card Shop, then clear Reconciliation at Koringwood. Recruiting Ezel before #024 is great for the finale, and Reconciliation remains open in the postgame too (no pre-#024 lockout).",
  },
  {
    id: 8,
    type: "Recruiting-Related Missions",
    missable: ["Ritz"],
    warning: "Postgame: clear Old Friends (#107), keep an open clan slot, and complete Mortal Snow.",
    note: "Ritz joins after postgame Mortal Snow (requires #107 Old Friends; re-recruitable via Ritz's Offer in Kingmoon). Keep a clan slot open; there is no link to Reconciliation.",
  },
  {
    id: 9,
    type: "Recruiting-Related Missions",
    missable: ["Babus"],
    warning: "Postgame: finish Left Behind, enter a town, and immediately accept With Babus before wandering.",
    note: "Go to a town after Left Behind and take With Babus before starting A Maiden's Cry. Leave a clan slot open. Save the Stuffed Bear reward for Memories if wanted, and use Doned Here! in Bardmoon to re-recruit Babus if needed.",
  },
  {
    id: 10,
    type: "Recruiting-Related Missions",
    missable: ["Shara"],
    warning: "Postgame: finish A Maiden's Cry (Huntmoon dispatch), then enter a town with an open clan slot.",
    note: "Do With Babus and the optional Memories replay first. A Maiden's Cry closes Memories. The recurring Huntmoon posting of the same name can re-recruit Shara.",
  },
  {
    id: 11,
    type: "Recruiting-Related Missions",
    missable: ["Cid"],
    warning: "Do NOT miss anything that prevents completing all 300 numbered missions.",
    note: "All 300 numbered missions are solo-completable without linking. After finishing all 300, visit Bervenia Palace and clear Cleanup Time (#J01) to recruit Cid.",
  },
  {
    id: 12,
    type: "Monster Bank",
    missable: ["Goblin"],
    warning: "Blue Goblins disappear once their finite missions are completed.",
    note: "Capture early in A Lost Ring (#049), Snow in Lutia (#044), White Flowers (#055), Village Hunt (#037), or Tower Ruins (#032). Herb Picking (#001) also has Goblins before Hunter and Blue Mage are available.",
    mission: [49, 44, 55, 37, 32],
  },
  {
    id: 13,
    type: "Blue Magic",
    missable: ["Goblin Punch"],
    warning: "Blue Goblins disappear once their finite missions are completed.",
    note: "Learn early in Tower Ruins (#032), Village Hunt (#037), Snow in Lutia (#044), or A Lost Ring (#049). White Flowers (#055) has a capture-only Lv. 6 Goblin with no A-abilities, Herb Picking (#001) occurs before Blue Mage is available, and the Paladin in The Dark Blade (#097) is an unreliable one-time fight.",
    mission: [49, 44, 37, 32],
  },
  {
    id: 14,
    type: "Monster Bank",
    missable: ["Thundrake"],
    warning: "Thundrakes disappear once their finite missions are completed.",
    note: "Capture early in Pale Company (#011), Wyrms Awaken (#102), A Dragon's Aid (#066), Ruby Red (#031), or To Ambervale (#022). Thundrakes in Wind Sigil (#079), Magewyrm (#034), and The Worldwyrm (#088) wear class ribbons and cannot be captured.",
    mission: [11, 102, 66, 31, 22],
  },
  {
    id: 15,
    type: "Blue Magic",
    missable: ["Dragon Force"],
    warning: "Dragon Force teachers disappear once their finite missions are completed.",
    note: "Learn via Beastmaster Control (Dragon) or Charm from Thundrakes in capturable A Dragon's Aid (#066) and Wyrms Awaken (#102), or class-ribbon (non-capturable) Magewyrm (#034), Wind Sigil (#079), and The Worldwyrm (#088). In Ruby Red (#031), learn from the enemy Human Blue Mage (the Thundrake is capture-only). Thundrakes in Pale Company (#011) and To Ambervale (#022) are capture-only and lack Dragon Force.",
    mission: [31, 34, 66, 79, 88, 102],
  },
  {
    id: 16,
    type: "Important Steals",
    missable: ["Steal Weapon ability"],
    warning: "Target: Thief",
    note: "Can be obtained in Diaghilev Godeye (#027).",
    mission: [27],
  },
  {
    id: 17,
    type: "Important Steals",
    missable: ["Chill Rod [Hidden]"],
    warning: "Target: Nu Mou Black Mage",
    note: "In Frosty Mage (#045), steal Gelato's Sleet Rod, wait for him to equip the hidden Chill Rod, and steal it before destroying the second Magic Device. The rod is equipped openly in Hit Again! (#061).",
    mission: [45, 61],
  },
  {
    id: 18,
    type: "Important Steals",
    missable: ["Madu"],
    warning: "Target: Red Mage",
    note: "Can be obtained in Nubswood Base (#071).",
    mission: [71],
  },
  {
    id: 19,
    type: "Important Steals",
    missable: ["Cinquedea [Hidden]"],
    warning: "Target: Thief (Zorlin Shape)",
    note: "Can be obtained in Magic Wood (#009). Also guaranteed at Negotiation Lv. 30, via 2 Woods + 2 Sands Treasure Hunt, or Catch (Lv. 35–39).",
    mission: [9],
  },
  {
    id: 20,
    type: "Important Steals",
    missable: ["Lotus Mace", "Mirage Vest", "Aegis Shield (Rare)"],
    warning: "Target: Babus",
    note: "Can be obtained in Emerald Keep (#010). All three are also Babus's starting gear (re-recruitable) and appear in repeatable Type 6/7 reward pools.",
    mission: [10],
  },
  {
    id: 21,
    type: "Important Steals",
    missable: ["Mandragora", "Cactus Stick (Rare) [Hidden]"],
    warning: "Target: Alchemist",
    note: "Can be obtained in Emerald Keep (#010).",
    mission: [10],
  },
  {
    id: 22,
    type: "Important Steals",
    missable: ["Stopshot Ability"],
    warning: "Target: Gunner",
    note: "Can be obtained in Emerald Keep (#010).",
    mission: [10],
  },
  {
    id: 23,
    type: "Important Steals",
    missable: ["Steal Weapon Ability"],
    warning: "Target: Mog Knight",
    note: "Can be obtained from a Mog Knight carrying Steal: Weapon as a secondary A-ability in Fire Sigil (#076).",
    mission: [76],
  },
  {
    id: 24,
    type: "Important Steals",
    missable: ["Tulwar (Very Rare) [Hidden]", "Mirage Vest"],
    warning: "Target: Blue Mage",
    note: "Can be obtained in Jagd Hunt (#012).",
    mission: [12],
  },
  {
    id: 25,
    type: "Important Steals",
    missable: ["Genji Armlets (Rare)", "Dark Gear", "Petalchaser"],
    warning: "Target: Ninja",
    note: "Can be obtained in Jagd Hunt (#012).",
    mission: [12],
  },
  {
    id: 26,
    type: "Important Steals",
    missable: ["Gupti Aga [Hidden]"],
    warning: "Target: Red Mage",
    note: "Can be obtained in The Bounty (#013).",
    mission: [13],
  },
  {
    id: 27,
    type: "Important Steals",
    missable: ["Vigilante"],
    warning: "Target: Paladin",
    note: "Can be obtained in The Bounty (#013).",
    mission: [13],
  },
  {
    id: 28,
    type: "Important Steals",
    missable: ["Sword Breaker"],
    warning: "Target: Moogle Thief",
    note: "Can be obtained in Wanted! (#026, Gabbana Brothers). Also in repeatable Type 6 rewards (#057, #117, #119, #236) and Catch (Lv. 30–34).",
    mission: [26],
  },
  {
    id: 29,
    type: "Important Steals",
    missable: ["Longbarrel"],
    warning: "Target: Gunner",
    note: "Can be obtained in Hit Again! (#061).",
    mission: [61],
  },
  {
    id: 30,
    type: "Important Steals",
    missable: ["Zeus Mace [Hidden]"],
    warning: "Target: Alchemist",
    note: "Can be obtained in Golden Clock (#014) or postgame Cleanup Time (#J01, Sage with Item, hidden), or via 2 Fields + 2 Mountains Treasure Hunt.",
    mission: [14],
  },
  {
    id: 31,
    type: "Important Steals",
    missable: ["Genji Armor"],
    warning: "Target: Templar",
    note: "Can be obtained from the Templar carrying Dragon Whisker in Scouring Time (#015).",
    mission: [15],
  },
  {
    id: 32,
    type: "Important Steals",
    missable: ["Lordly Robe", "Lotus Mace"],
    warning: "Target: Babus",
    note: "Can be obtained in Scouring Time (Exodus) (#015). Solo battle — equip Steal on Marche.",
    mission: [15],
  },
  {
    id: 33,
    type: "Important Steals",
    missable: ["Master Bow", "Cachusha", "Dark Gear"],
    warning: "Target: Assassin Celia",
    note: "Can be obtained in Free Muscadet! (#082).",
    mission: [82],
  },
  {
    id: 34,
    type: "Important Steals",
    missable: ["Masamune", "Genji Shield", "Dark Gear", "Genji Armlets"],
    warning: "Target: Assassin Redy",
    note: "Can be obtained in Free Muscadet! (#082).",
    mission: [82],
  },
  {
    id: 35,
    type: "Important Steals",
    missable: ["Steal Weapon Ability"],
    warning: "Target: Moogle Thief",
    note: "Can be obtained in The Big Find (#016).",
    mission: [16],
  },
  {
    id: 36,
    type: "Important Steals",
    missable: ["Adaman Blade (Rare) [Hidden]"],
    warning: "Target: Fighter",
    note: "Can be obtained in The Big Find (#016).",
    mission: [16],
  },
  {
    id: 37,
    type: "Important Steals",
    missable: ["Genji Armlets"],
    warning: "Target: Moogle Thief",
    note: "Can be obtained in Stolen Scoop (#104).",
    mission: [104],
  },
  {
    id: 38,
    type: "Important Steals",
    missable: ["Aegis Shield (Rare)"],
    warning: "Target: Soldier",
    note: "Can be obtained in Stolen Scoop (#104).",
    mission: [104],
  },
  {
    id: 39,
    type: "Important Steals",
    missable: ["Master Bow"],
    warning: "Target: Hunter",
    note: "Can be obtained in Smuggle Bust (#105).",
    mission: [105],
  },
  {
    id: 40,
    type: "Important Steals",
    missable: ["Outsider", "Calling Gun (Very Rare) [Hidden]"],
    warning: "Target: Gunner",
    note: "Can be obtained in Flesh & Bones (#053).",
    mission: [53],
  },
  {
    id: 41,
    type: "Important Steals",
    missable: ["Cachusha"],
    warning: "Target: Archer",
    note: "Can be obtained in Flesh & Bones (#053).",
    mission: [53],
  },
  {
    id: 42,
    type: "Important Steals",
    missable: ["Mirror Mail"],
    warning: "Target: Soldier",
    note: "Can be obtained in Desert Patrol (#017).",
    mission: [17],
  },
  {
    id: 43,
    type: "Important Steals",
    missable: ["Venus Blade"],
    warning: "Target: Gladiator",
    note: "Can be obtained in Desert Patrol (#017).",
    mission: [17],
  },
  {
    id: 44,
    type: "Important Steals",
    missable: ["Spring Staff", "Cheer Staff [Hidden]"],
    warning: "Target: Bishop",
    note: "Can be obtained in Desert Patrol (#017).",
    mission: [17],
  },
  {
    id: 45,
    type: "Important Steals",
    missable: ["Arch Sword [Hidden]"],
    warning: "Target: Defender",
    note: "Can be obtained in Desert Patrol (#017).",
    mission: [17],
  },
  {
    id: 46,
    type: "Important Steals",
    missable: ["Genji Shield (Rare)", "Genji Armor (Rare)"],
    warning: "Target: Dragoon",
    note: "Can be obtained in A Dragon's Aid (#066).",
    mission: [66],
  },
  {
    id: 47,
    type: "Important Steals",
    missable: ["Save the Queen", "Maximillian", "Bangaa Helm"],
    warning: "Target: Llednar",
    note: "Can be obtained in Quiet Sands (#018). Six-unit battle (Marche plus five clan members) that ends after about two rounds when Cid Red-Cards Llednar — steal quickly. Bangaa Helm is a fixed reward of Sorry, Friend (#094); Maximillian is repeatable Type 7; Save the Queen is repeatable Type 5 and #057.",
    mission: [18],
  },
  {
    id: 48,
    type: "Important Steals",
    missable: ["Genji Shield (Rare)"],
    warning: "Target: Assassin",
    note: "Can be obtained in Showdown! (#060).",
    mission: [60],
  },
  {
    id: 49,
    type: "Important Steals",
    missable: ["Aegis Shield (Rare)", "Save the Queen [Hidden]"],
    warning: "Target: Paladin",
    note: "Can be obtained in Showdown! (#060).",
    mission: [60],
  },
  {
    id: 50,
    type: "Important Steals",
    missable: ["Masamune", "Genji Armlets"],
    warning: "Target: Assassin",
    note: "Can be obtained in Materite Now! (#019).",
    mission: [19],
  },
  {
    id: 51,
    type: "Important Steals",
    missable: ["Ribbon (Very Rare)"],
    warning: "Target: Elementalist",
    note: "Can be obtained in Materite Now! (#019).",
    mission: [19],
  },
  {
    id: 52,
    type: "Important Steals",
    missable: ["Nike Bow", "Bone Plate"],
    warning: "Target: Sniper",
    note: "Can be obtained in Materite Now! (#019).",
    mission: [19],
  },
  {
    id: 53,
    type: "Important Steals",
    missable: ["Mirage Vest", "Full-Life Ability"],
    warning: "Target: White Mage",
    note: "Can be obtained in Materite Now! (#019).",
    mission: [19],
  },
  {
    id: 54,
    type: "Important Steals",
    missable: ["Cheer Staff"],
    warning: "Target: Summoner",
    note: "Can be obtained in Materite Now! (#019).",
    mission: [19],
  },
  {
    id: 55,
    type: "Important Steals",
    missable: ["Madu", "Brint Set"],
    warning: "Target: Red Mage",
    note: "Can be obtained in Materite Now! (#019).",
    mission: [19],
  },
  {
    id: 56,
    type: "Important Steals",
    missable: ["Materia Blade [Hidden]"],
    warning: "Target: Mog Knight",
    note: "Hidden steal from the Mog Knight in Present Day (#020) Battle 1. Only other single-player sources are 2 Towns + 2 Woods Treasure Hunt or Catch (Lv. 40–44).",
    mission: [20],
  },
  {
    id: 57,
    type: "Important Steals",
    missable: ["Life Crosier", "Scorpion Tail [Hidden]"],
    warning: "Target: Alchemist",
    note: "Can be obtained in Present Day (#020) Battle 1.",
    mission: [20],
  },
  {
    id: 58,
    type: "Important Steals",
    missable: ["Save the Queen", "Maximillian", "Bangaa Helm"],
    warning: "Target: Llednar",
    note: "Can be obtained in Present Day (#020) Battle 2 — Marche solo against invulnerable Llednar (short battle; equip Steal on Marche). Bangaa Helm is a fixed reward of Sorry, Friend (#094); Maximillian is repeatable Type 7; Save the Queen is repeatable Type 5 and #057.",
    mission: [20],
  },
  {
    id: 59,
    type: "Important Steals",
    missable: ["Mirage Vest"],
    warning: "Target: Blue Mage",
    note: "Can be obtained in Hidden Vein (#021).",
    mission: [21],
  },
  {
    id: 60,
    type: "Important Steals",
    missable: ["Orichalcum", "Bone Plate"],
    warning: "Target: Juggler",
    note: "Can be obtained in Hidden Vein (#021).",
    mission: [21],
  },
  {
    id: 61,
    type: "Important Steals",
    missable: ["Scorpion Tail"],
    warning: "Target: Sage",
    note: "Can be obtained in Hidden Vein (#021).",
    mission: [21],
  },
  {
    id: 62,
    type: "Important Steals",
    missable: ["Femme Fatale (Very Rare)", "Brint Set", "Ribbon"],
    warning: "Target: Ritz",
    note: "Can be obtained in Over the Hill (#023).",
    mission: [23],
  },
  {
    id: 63,
    type: "Important Steals",
    missable: ["Seventh Heaven", "Galmia Set", "Ribbon"],
    warning: "Target: Shara",
    note: "Can be obtained in Over the Hill (#023).",
    mission: [23],
  },
  {
    id: 64,
    type: "Important Steals",
    missable: ["Max's Oathbow"],
    warning: "Target: Assassin",
    note: "Can be obtained in Over the Hill (#023).",
    mission: [23],
  },
  {
    id: 65,
    type: "Important Steals",
    missable: ["Nirvana Staff", "Silver Coat"],
    warning: "Target: Summoner",
    note: "Can be obtained in Over the Hill (#023).",
    mission: [23],
  },
  {
    id: 66,
    type: "Important Steals",
    missable: ["Madu"],
    warning: "Target: Fencer",
    note: "Can be obtained in Over the Hill (#023).",
    mission: [23],
  },
  {
    id: 67,
    type: "Important Steals",
    missable: ["Madu"],
    warning: "Target: Elementalist",
    note: "Can be obtained in Over the Hill (#023).",
    mission: [23],
  },
  {
    id: 68,
    type: "Miscellaneous",
    missable: ["Iceprism (Rare)"],
    warning: "Permanently missable — negotiate with Cyril Ice in Snow Fairy (#109).",
    note: "Successfully negotiate in Snow Fairy (#109) and trade Cyril Ice (from repeatable Malboro Hunt #225) to receive the Iceprism Greatsword. Sole single-player source.",
    mission: [109],
  },
  {
    id: 69,
    type: "Miscellaneous",
    missable: ["Bracers", "Hades Bow", "Angel Ring"],
    note: "Lutia Mop-Up (#072) is a one-time mission (the old flee/reaccept loop is not treated as a normal single-player alternative), but all three have later sources: Bracers at Sprohm Shop (20+ turfs) and recurring battles, Hades Bow in repeatable Type 5 rewards (#203, #239) and #029/#J03, and Angel Ring at Craft Lv. 20 and postgame Immunity Pass (#J04).",
    mission: [72],
  },
  {
    id: 70,
    type: "Miscellaneous",
    missable: ["R4 Antilaw"],
    warning: "Winning by combat yields R3 Antilaw instead.",
    note: "Successfully negotiate in Resistance (#106) by trading a Phoenix Down to receive the consumable R4 Antilaw card (winning by combat yields R3 Antilaw).",
    mission: [106],
  },
  {
    id: 71,
    type: "Miscellaneous",
    missable: ["Free Bervenia! (#087)"],
    warning: "Repeats after a 5-day timeout if failed (old permanent-loss rumor is false); saving beforehand still saves time.",
    note: "Available in Cyril once other Free-Area missions are cleared. Failing or letting it expire does NOT permanently lock it out — it repeats after its 5-day timeout (saving beforehand is still convenient).",
    mission: [87],
  },
];

export type Missability = "permanent" | "conditional" | "recoverable" | "unverified";
export type AcquisitionPriority = "essential" | "strongly-recommended" | "recommended" | "optional";
export type AcquisitionGroup = "permanent" | "recommended" | "conditional" | "optional";
export type VerificationStatus = "verified" | "partial" | "unresolved";
export type AcquisitionSource = {
  recordId?: number;
  missions: number[];
  placements?: readonly string[];
  locationLabel?: string;
  target?: string;
  rarity?: "Rare" | "Very Rare";
  hidden?: boolean;
  method: string;
  availability: string;
  warning?: string;
  note: string;
};
export type AcquisitionGoal = {
  id: string;
  checkedKey: string;
  item: string;
  kind: "recruit" | "capture" | "blue-magic" | "steal" | "mission" | "reward";
  group: AcquisitionGroup;
  missability: Missability;
  priority: AcquisitionPriority;
  verification: VerificationStatus;
  placements?: readonly string[];
  sources: AcquisitionSource[];
  extraMissionSources: AcquisitionSource[];
  recordIds: number[];
  summary: string;
  details: string[];
  alternatives: string[];
  rationale: string;
  references: { label: string; url: string }[];
};

export type AcquisitionPlayerCopy = {
  label: string;
  instruction: string;
  note?: string;
  details: string[];
  otherOpportunities: string[];
  expandable: boolean;
};

type EditorialGuidance = {
  instruction?: string;
  note?: string;
  details?: string[];
};

// Player copy is kept separate from internal evidence fields below.
// Never expose internal research or review jargon in player-facing copy.
const playerGuidance: Partial<Record<string, EditorialGuidance>> = {
  "adaman-blade": {
    note: "Great early steal; also a guaranteed fixed reward from mission #285 or Lv. 50 Catch.",
  },
  "aegis-shield": {
    note: "Great early grab; also Babus's starting gear (re-recruitable), in repeatable Type 7 rewards, and in recurring battles.",
    details: ["Repeatable Type 7 rewards include Clan League (#043), Gulug Ghost (#116), and Mirage Tower (#118).", "Also stealable in recurring Prison Break (#057) and equipped on Babus."],
  },
  "angel-rings": {
    instruction: "Steal Angel Ring from the Black Mage during Lutia Mop-Up (#072).",
    note: "Lutia Mop-Up (#072) is one-time, so grab this early shortcut — you also earn a guaranteed Angel Ring at Craft Lv. 20 or in postgame Immunity Pass (#J04).",
    details: ["Guaranteed reward when your clan reaches Craft Lv. 20.", "Also stealable during postgame Immunity Pass (#J04)."],
  },
  "arch-sword": {
    note: "Handy early steal; later available from repeatable Type 6 rewards (#057, #117, #119, #236) and roaming clans.",
  },
  babus: {
    instruction: "After the story, finish Left Behind, enter a town for the cutscene, then go straight to the pub and accept With Babus before wandering.",
    note: "Save the Stuffed Bear and do Memories on a separate save before completing A Maiden's Cry if you want the replay. Use Doned Here! in Bardmoon if Babus needs to rejoin later.",
  },
  "bangaa-helm": {
    note: "Quiet Sands (#018) is a 6-unit battle that ends after about 2 rounds when Cid Red-Cards Llednar; Present Day (#020) Battle 2 is Marche solo against invulnerable Llednar.",
    details: ["Also a guaranteed fixed reward of Sorry, Friend (#094) and stealable in postgame Favoritism (#J07)."],
  },
  "bone-plate": {
    note: "Useful early steal; later available from repeatable Type 7 rewards (#043, #116, #118) and recurring Clan League (#043).",
  },
  bracers: {
    instruction: "Steal Bracers from the Sniper during Lutia Mop-Up (#072).",
    note: "Convenient early bonus during one-time Lutia Mop-Up (#072), and easily replaced later: Sprohm Shop sells Bracers infinitely after 20+ turfs.",
    details: ["Buyable infinitely in Sprohm Shop once you liberate 20 or more turfs.", "Also stealable in recurring missions (#040, #042, #043, #057) and equipped on Cid."],
  },
  "brint-set": {
    note: "Great mid-game steal; Ritz also joins wearing Brint Set in postgame and can be re-recruited via Ritz's Offer.",
  },
  cachusha: {
    note: "Strong Viera headgear early; also a guaranteed reward at Craft Lv. 30 and stealable in postgame No Answers (#J08).",
  },
  "cactus-stick": {
    note: "Strong early hidden steal; also guaranteed at Magic Lv. 40, via 2 Woods + 2 Fields Treasure Hunt, or Lv. 50 Catch.",
  },
  "calling-gun": {
    note: "Rare early hidden steal; also a guaranteed fixed reward from mission #284.",
  },
  "cheer-staff": {
    note: "Useful early steal; later available in repeatable Type 6 rewards (#057, #117, #119, #236) and recurring Clan League (#043).",
  },
  cheney: {
    instruction: "Get Snake Shield in Hundred-Eye (#165), never discard it, and carry it into any mission that does not use it until Cheney offers to join.",
    note: "Snake Shield has no replacement if discarded — losing it permanently prevents recruiting Cheney.",
  },
  "chill-rod": {
    note: "In Frosty Mage (#045), leave a Magic Device intact until you steal the rod. The second device's destruction ends the battle immediately. Also in repeatable Type 6 rewards (#057, #117, #119, #236).",
    details: ["Repeatable Type 6 missions include Prison Break (#057), Water City (#117), A Barren Land (#119), and One More Tail (#236)."],
  },
  cid: {
    instruction: "Complete all 300 numbered missions, then visit Bervenia Palace and finish Cleanup Time (#J01) to recruit Cid.",
    note: "All 300 numbered missions can be completed solo without linking; keep key mission items and save before risky battles.",
    details: ["If dismissed later, Cid can be re-recruited via Cid's Mission."],
  },
  cinqueda: {
    note: "Teaches Steal: Ability early! Also guaranteed at Negotiation Lv. 30, via 2 Woods + 2 Sands Treasure Hunt, or Catch (Lv. 35–39).",
  },
  "dark-gear": {
    note: "Nice early steal; also appears in recurring Clan League (#043), late-game missions, and roaming clans.",
  },
  "dragon-force": {
    instruction: "Have a Blue Mage (with Learning) learn Dragon Force before its finite missions (#031, #034, #066, #079, #088, #102) are finished.",
    note: "Use Beastmaster Control (Dragon) or Charm on Thundrakes — they only buff allies on their own. The Thundrakes in Pale Company (#011), To Ambervale (#022), and Ruby Red (#031) do not know Dragon Force.",
    details: [
      "Capturable + teaches Dragon Force: A Dragon's Aid (#066), Wyrms Awaken (#102).",
      "Learnable from enemy Human Blue Mage (Thundrake is capture-only): Ruby Red (#031).",
      "Capturable-only Thundrakes (no Dragon Force): Pale Company (#011), To Ambervale (#022).",
      "Learnable-only Thundrakes (class ribbon blocks capture): Magewyrm (#034), Wind Sigil (#079), The Worldwyrm (#088).",
    ],
  },
  eldena: {
    instruction: "Select Elda's Cup from Hungry Ghost (#123) on eligible missions and leave a clan slot open to recruit Eldena before accepting Caravan Guard (#168).",
    note: "Use the Cup as your only recruiting item so another item cannot override it. Do not spend it on Caravan Guard (#168) until Eldena has joined.",
  },
  ezel: {
    instruction: "After To Ambervale (#022), complete Resistance (#106) and New Antilaw (#056), choose Gossip at Cadoan's Card Shop, and finish Reconciliation to recruit Ezel.",
    note: "Available both before Royal Valley (#024) and in the postgame (no pre-#024 lockout, though recruiting Ezel early helps in the finale). Bored! in Sagemoon re-recruits him anytime after clearing Reconciliation.",
  },
  "femme-fatale": {
    note: "Great late-story steal; Ritz also joins wearing Femme Fatale in postgame and can be re-recruited via Ritz's Offer.",
  },
  "free-bervenia-087": {
    instruction: "Save before Free Bervenia! (#087), then complete the mission.",
    note: "The old rumor that failing #087 permanently loses it is false: it has a 5-day timeout and reappears in Cyril once other Free-Area missions are cleared (reloading a save is simply faster).",
  },
  "full-life-ability": {
    note: "Convenient early steal; also learnable from Nirvana Staff in repeatable Type 7 rewards (#043, #116, #118).",
  },
  "galmia-set": {
    note: "Nice late-story steal; Shara also joins wearing Galmia Set in postgame and can be re-recruited via A Maiden's Cry.",
  },
  "galmia-shoes": {
    instruction: "Plan your world map so three Sands surround one spot (Gotor Sands #2 in Perfect Ivalice), then collect Galmia Shoes via Treasure Hunt.",
    note: "In single-player, the 3-Sands World Map Treasure Hunt is the only way to obtain Galmia Shoes.",
    details: ["If your map layout lacks a 3-Sands placement, Galmia Shoes cannot be obtained in single-player."],
  },
  "gastra-bow": {
    instruction: "Place three Fields around one spot on the world map (Ozmonfield #23 in Perfect Ivalice) for a Treasure Hunt, or Catch it at Lv. 50.",
    note: "World Map Treasure Hunt (3 Fields) conflicts with Tulwar or Zeus Mace on some layouts; Lv. 50 Catch from a throwing Ninja/Juggler is the other single-player route.",
  },
  "genji-armlets": {
    note: "Strong accessory early; also stealable in recurring Clan League (#043), late-game missions (#096, #098, #099), and postgame battles.",
  },
  "genji-armor": {
    note: "Limited steals only — no random reward pool. Later chances are The Hero Blade (#098), postgame Favoritism (#J07), or 2 Woods + 2 Caves Treasure Hunt.",
  },
  "genji-helm": {
    note: "Finite steal with no random reward pool. Other single-player chances are postgame Favoritism (#J07) or a 2 Fields + 2 Caves Treasure Hunt.",
    details: ["Plan a 2 Fields + 2 Caves spot if you want a Treasure Hunt backup."],
  },
  "genji-shield": {
    note: "Limited steals only — no random reward pool. Later chances include Shadow Clan (#096), postgame Favoritism (#J07), or 2 Towns + 2 Caves Treasure Hunt.",
  },
  goblin: {
    instruction: "Capture a blue Goblin in one of its finite missions before they disappear from the game.",
    note: "Herb Picking (#001) also has Goblins before Hunter is available, so capture one in #032, #037, #044, #049, or #055.",
  },
  "goblin-punch": {
    instruction: "Have a Blue Mage (with Learning) learn Goblin Punch from a blue Goblin in #032, #037, #044, or #049 before those missions are gone.",
    note: "Use Beastmaster Control (Goblin) or Charm to prompt Goblin Punch reliably. The Lv. 6 Goblin in White Flowers (#055) has no A-abilities and is capture-only.",
    details: [
      "Learnable + capturable: Tower Ruins (#032), Village Hunt (#037), Snow in Lutia (#044), A Lost Ring (#049).",
      "Capture-only (no Goblin Punch): Herb Picking (#001, pre-Blue Mage) and White Flowers (#055, Lv. 6 Goblin has no A-abilities).",
      "The Paladin in The Dark Blade (#097) knows Goblin Punch, but that is a one-time No-Flee fight and hard to rely on.",
    ],
  },
  "gupti-aga": {
    note: "Useful early hidden steal; later available in repeatable Type 6 rewards (#057, #117, #119, #236), recurring Clan League (#043), and roaming clans.",
  },
  "hades-bows": {
    instruction: "Steal Hades Bow from the Sniper during Lutia Mop-Up (#072).",
    note: "Lutia Mop-Up (#072) is one-time, so grab it early if you want it now; later copies appear in repeatable Type 5 rewards (#203, #239), #029, and postgame #J03.",
    details: ["Repeatable Type 5 missions: Dig Dig Dig (#203) and For a Flower (#239)."],
  },
  "iceprism-sword": {
    instruction: "Bring Cyril Ice (from repeatable Malboro Hunt #225) to Snow Fairy (#109) and negotiate successfully to receive the Iceprism Greatsword.",
    note: "This negotiation in Snow Fairy (#109) is the only single-player way to obtain Iceprism — fighting instead permanently misses it.",
    details: ["Malboro Hunt (#225) repeats, so stock Cyril Ice before taking Snow Fairy (#109)."],
  },
  "life-crosier": {
    note: "Handy late-story steal; also in repeatable Type 5 rewards (#203, #239), recurring Mythril Rush (#103), and postgame Cleanup Time (#J01).",
  },
  lini: {
    instruction: "Get The Hero Gaol in Oasis Frogs (#062), never discard it, and carry it into any mission that does not use it until Lini offers to join.",
    note: "The Hero Gaol has no replacement if discarded — losing it permanently prevents recruiting Lini.",
  },
  littlevilli: {
    instruction: "Recruit Littlevili during Clan League (#043). If the random join offer does not appear, replay the mission.",
  },
  longbarrel: {
    note: "Great early gun; also guaranteed at Appraise Lv. 25 and in repeatable Type 6 rewards (#057, #117, #119, #236).",
  },
  "lordly-robe": {
    note: "Equip Steal on Marche for the solo Babus fight; later available in repeatable Type 7 rewards (#043, #116, #118) and postgame No Jumping (#J09).",
  },
  "lotus-mace": {
    note: "Great early steal; also Babus's starting gear (re-recruitable) and in repeatable Type 6 rewards (#057, #117, #119, #236).",
  },
  "lv3-def-less": {
    instruction: "Have each Human Blue Mage (with Learning) learn LV3 Def-Less from an Antlion or Jawbreaker while their level is a multiple of 3 (Lv. 48 or lower).",
    note: "Permanently missable on any Human who levels past Lv. 48 (the level cap is 50, so Lv. 48 is the last multiple of 3).",
    details: [
      "Antlions and Jawbreakers appear infinitely in the roaming Antlions clan and in early/mid missions including Desert Peril (#004), Jagd Hunt (#012), S.O.S. (#048), and Old Friends (#107).",
      "Use Beastmaster Control (Bug) so the Antlion or Jawbreaker casts LV3 Def-Less on your Blue Mage.",
    ],
  },
  madu: {
    note: "Teaches Doublecast! Also guaranteed at Negotiation Lv. 40, via 2 Woods + 2 Bogs Treasure Hunt, or Catch (Lv. 35–39).",
  },
  mandragora: {
    note: "Useful early steal; later available in repeatable Type 4 rewards (#120, #202, #226, #231) and recurring Clan League (#043).",
  },
  masamune: {
    note: "Great early katana; later buyable infinitely in Muscadet Shop (24+ turfs) and available in repeatable Type 7 rewards (#043, #116, #118).",
  },
  "master-bow": {
    note: "Strong bow early; later available in repeatable Type 7 rewards (#043, #116, #118) and from roaming clans.",
  },
  "materia-blade": {
    note: "Steal from the Mog Knight in Present Day (#020) Battle 1 — the only other single-player routes are a 2 Towns + 2 Woods Treasure Hunt or Catch (Lv. 40–44).",
    details: ["Teaches Ultima Sword (Gladiator) and Ultima Charge (Mog Knight).", "Without a 2 Towns + 2 Woods layout or Catch window, missing this steal permanently locks out Materia Blade."],
  },
  "max-s-oathbow": {
    note: "Great bow steal; also stealable in recurring Clan League (#043) and postgame No Jumping (#J09).",
  },
  maximillian: {
    note: "Quiet Sands (#018) ends after ~2 rounds when Cid Red-Cards Llednar; Present Day (#020) Battle 2 is Marche solo vs invulnerable Llednar.",
    details: ["Later available in repeatable Type 7 mission rewards (#043, #116, #118)."],
  },
  "mindu-gem": {
    instruction: "Obtain Mindu Gem via World Map Treasure Hunt (4 Sands at Delia Dunes #6 in Perfect Ivalice, or 2 Bogs + 2 Caves) or steal it in postgame No Literacy (#J06).",
    note: "No random reward pool; either plan a qualifying Treasure Hunt layout or steal it during postgame No Literacy (#J06).",
  },
  "mirage-vest": {
    note: "Great early grab; also Babus's starting gear (re-recruitable), in repeatable Type 6 rewards (#057, #117, #119, #236), and recurring Clan League (#043).",
  },
  "mirror-mail": {
    note: "Good armor steal; later available in repeatable Type 5 rewards (#203, #239) and postgame Immunity Pass (#J04).",
  },
  "nike-bow": {
    note: "Good early bow; later available in repeatable Type 6 rewards (#057, #117, #119, #236), Shadow Clan (#096), and roaming clans.",
  },
  "nirvana-staff": {
    note: "Teaches Full-Life; later available in repeatable Type 7 rewards (#043, #116, #118) or 2 Caves + 2 Jagds Treasure Hunt.",
  },
  orichalcum: {
    note: "Strong knife steal; later available in repeatable Type 7 rewards (#043, #116, #118), Moogle Bride (#089), and roaming clans.",
  },
  outsider: {
    note: "Teaches Stopshot; later available in repeatable Type 7 rewards (#043, #116, #118) and recurring Clan League (#043).",
  },
  pallanza: {
    instruction: "Get Wyrmstone in Ruby Red (#031), keep it, and carry it into any mission that does not consume it (including fast dispatch missions) until Pallanza offers to join.",
    note: "A Dragon's Aid (#066) marks Wyrmstone unused, so #066 will not consume it — just do not discard Wyrmstone before Pallanza joins.",
  },
  petalchaser: {
    note: "Teaches Last Breath; later available in repeatable Type 5 rewards (#203, #239), Hit Again! (#061), #029, and roaming clans.",
  },
  quin: {
    instruction: "Save before Missing Prof (#063). Recruit Quin if the random offer appears; otherwise reset and try again.",
    note: "Missing Prof (#063) is Quin's only recruitment opportunity.",
  },
  "r4-anti-law": {
    instruction: "Negotiate successfully in Resistance (#106) by trading a Phoenix Down to receive the consumable R4 Antilaw card.",
    note: "Winning by combat gives R3 Antilaw instead.",
  },
  ribbon: {
    note: "Huge early pickup for Viera status immunity; Ritz and Shara also bring Ribbons in postgame (both re-recruitable), plus 4 Towns Treasure Hunt and #J09.",
  },
  ritz: {
    instruction: "After the story, clear Old Friends (#107) if you have not already, keep an open clan slot, and complete Mortal Snow to recruit Ritz.",
    note: "If missed or dismissed, Ritz can be re-recruited via Ritz's Offer in Kingmoon (no connection to Reconciliation).",
  },
  "rubber-suit": {
    note: "Finite steals with no random reward pool; also available via postgame Kissing Rule (#J03) or a 3 Towns Treasure Hunt (Cadoan #24 in Perfect Ivalice).",
  },
  "save-the-queen": {
    note: "Quiet Sands (#018) ends after ~2 rounds (Cid Red-Cards Llednar); Present Day (#020) Battle 2 is Marche solo vs invulnerable Llednar.",
    details: ["Also available in repeatable Type 5 rewards (#203, #239), recurring Prison Break (#057), and postgame Favoritism (#J07)."],
  },
  "scorpion-tail": {
    note: "Strong late-story steal; also available in repeatable Type 7 rewards (#043, #116, #118) or Catch (Lv. 40–44).",
  },
  "seventh-heaven": {
    note: "Strong early bow; later buyable infinitely in Baguba Port Shop (28+ turfs) and equipped on Shara (re-recruitable).",
  },
  shara: {
    instruction: "After the story, complete the Huntmoon dispatch A Maiden's Cry, then enter a town with an open clan slot to recruit Shara.",
    note: "Complete With Babus first, and do Memories on a separate save before this dispatch if you want the replay. The second posting of A Maiden's Cry in Huntmoon can bring Shara back.",
  },
  "silver-coat": {
    note: "Do not skip this steal unless your world map has a 4-Woods Treasure Hunt spot — those are the only two single-player sources.",
  },
  "spring-staff": {
    note: "Nice mid-game staff; later available in repeatable Type 5 rewards (#203, #239), at Magic Lv. 10, and in Clan Law (#090).",
  },
  "steal-weapon-ability": {
    note: "Stealing it early speeds up all future gear steals; also learnable from Sword Breaker via repeatable Type 6 rewards (#057, #117, #119, #236).",
    details: ["In Fire Sigil (#076), the target is a Mog Knight carrying Steal: Weapon as a secondary A-ability."],
  },
  "stopshot-ability": {
    note: "Useful early steal; also learnable from Outsider (repeatable Type 7 rewards and recurring Clan League #043).",
  },
  "sword-breaker": {
    note: "Teaches Steal: Weapon; also available in repeatable Type 6 rewards (#057, #117, #119, #236) and Catch (Lv. 30–34).",
  },
  thundrake: {
    instruction: "Capture a Thundrake in one of its five capturable missions before they are all completed.",
    note: "Thundrakes in Wind Sigil (#079), Magewyrm (#034), and The Worldwyrm (#088) wear class ribbons and cannot be captured.",
  },
  tulwar: {
    note: "Steal it now: the only other single-player routes are a 2 Towns + 2 Fields Treasure Hunt (conflicts with Zeus Mace/Gastra Bow on some layouts) or Catch (Lv. 40–44).",
  },
  "venus-blade": {
    note: "Great early blade; later available in repeatable Type 7 rewards (#043, #116, #118) and late-game battles (#020, #089, #J03, #J09).",
  },
  vigilante: {
    note: "Nice early blade; later available in repeatable Type 5 rewards (#203, #239), Showdown! (#060), #097, and roaming clans.",
  },
  "zeus-mace": {
    note: "Worth stealing now: the only other single-player chances are a hidden steal from the Sage in postgame Cleanup Time (#J01) or a 2 Fields + 2 Mountains Treasure Hunt.",
  },
};

const playerLabel = (goal: AcquisitionGoal) => {
  if (goal.group === "permanent") return "Missable";
  if (goal.group === "optional") return "Optional";
  if (goal.priority === "strongly-recommended") return "Strongly Recommended";
  if (goal.priority === "recommended") return "Recommended";
  return "Optional";
};

const formatPlayerOpportunity = (
  goal: AcquisitionGoal,
  source: AcquisitionSource,
  missionName: (mission: number) => string,
) => {
  const missions = [...source.missions].sort((a, b) => a - b).map(missionName).join(", ");
  const location = missions || source.locationLabel || "this opportunity";
  const target = source.target ? ` from ${source.target}` : "";
  const method = goal.kind === "steal" ? "Steal" : "Available";
  const qualifiers = [source.rarity, source.hidden ? "hidden" : undefined].filter(Boolean).join(" · ");
  return `${method}${target} during ${location}${qualifiers ? ` (${qualifiers})` : ""}.`;
};

/** Build concise gameplay copy without exposing internal review or migration fields. */
export const getAcquisitionPlayerCopy = (
  goal: AcquisitionGoal,
  missionName: (mission: number) => string = (mission) => `Mission #${String(mission).padStart(3, "0")}`,
  missionContext?: number,
): AcquisitionPlayerCopy => {
  const editorial = playerGuidance[goal.id];
  const orderedSources = [...goal.sources].sort((a, b) =>
    (a.missions.length ? Math.min(...a.missions) : Number.MAX_SAFE_INTEGER) -
    (b.missions.length ? Math.min(...b.missions) : Number.MAX_SAFE_INTEGER),
  );
  const sources = missionContext === undefined
    ? orderedSources
    : orderedSources.flatMap((source) => source.missions.includes(missionContext)
      ? [{ ...source, missions: [missionContext] }]
      : []);
  const primarySource = sources[0];
  const instruction = primarySource && goal.kind === "steal"
    ? formatPlayerOpportunity(goal, primarySource, missionName)
    : editorial?.instruction ?? "Check this opportunity before moving on.";
  const otherOpportunities = goal.kind === "steal"
    ? sources.slice(1).map((source) => formatPlayerOpportunity(goal, source, missionName))
    : missionContext === undefined && (goal.kind === "capture" || goal.kind === "blue-magic")
      ? [...new Set(sources.flatMap((source) => source.missions))].sort((a, b) => a - b).map(missionName)
      : [];
  const details = editorial?.details ?? [];
  const expandable = details.length > 0 || otherOpportunities.length > 0;
  return {
    label: playerLabel(goal),
    instruction,
    note: editorial?.note,
    details,
    otherOpportunities,
    expandable,
  };
};

const refs = {
  quest: { label: "Quest Guide (Terence Fergusson)", url: "https://gamefaqs.gamespot.com/gba/560436-final-fantasy-tactics-advance/faqs/27277" },
  mech: { label: "Mechanics Guide (Terence Fergusson)", url: "https://gamefaqs.gamespot.com/gba/560436-final-fantasy-tactics-advance/faqs/26262" },
  steal: { label: "Stealing Guide (Nyst)", url: "https://gamefaqs.gamespot.com/gba/560436-final-fantasy-tactics-advance/faqs/25875" },
  guild: { label: "Thieves' Guild Guide (jmirk)", url: "https://gamefaqs.gamespot.com/gba/560436-final-fantasy-tactics-advance/faqs/27821" },
  play: { label: "Gameplay Guide (Crono09)", url: "https://gamefaqs.gamespot.com/gba/560436-final-fantasy-tactics-advance/faqs/62342" },
  chars: { label: "Secret Character FAQ (_deframer_)", url: "https://gamefaqs.gamespot.com/gba/560436-final-fantasy-tactics-advance/faqs/26023" },
  prizes: { label: "Mission Prizes FAQ (GlaziusFalconar)", url: "https://gamefaqs.gamespot.com/gba/560436-final-fantasy-tactics-advance/faqs/26849" },
  shop: { label: "Shop Guide (The_Lost_Gamer)", url: "https://gamefaqs.gamespot.com/gba/560436-final-fantasy-tactics-advance/faqs/26352" },
  blue: { label: "Blue Mage Guide (Kikuichimonji3)", url: "https://gamefaqs.gamespot.com/gba/560436-final-fantasy-tactics-advance/faqs/25929" },
  wiki: { label: "Final Fantasy Wiki (FFTA)", url: "https://finalfantasy.fandom.com/wiki/Final_Fantasy_Tactics_Advance" },
};

const canonicalLabel = (value: string) => {
  const cleaned = value
    .replace(/\s*\[Hidden\]/gi, "")
    .replace(/\s*\((?:Very Rare|Rare)\)/gi, "")
    .replace(/\s+/g, " ")
    .trim();
  if (/^steal:? weapon ability$/i.test(cleaned)) return "Steal: Weapon Ability";
  if (/^cinquede?a$/i.test(cleaned)) return "Cinquedea";
  if (/^iceprism(?:\s+sword)?$/i.test(cleaned)) return "Iceprism";
  if (/^hades bows?$/i.test(cleaned)) return "Hades Bow";
  if (/^angel rings?$/i.test(cleaned)) return "Angel Ring";
  if (/^r4 anti-?law$/i.test(cleaned)) return "R4 Antilaw";
  if (/^littlevill?i$/i.test(cleaned)) return "Littlevili";
  return cleaned;
};

// Pin legacy IDs so existing localStorage / Firestore / save-file keys never break
// even when display spellings are corrected to canonical in-game names.
const LEGACY_CANONICAL_IDS: Record<string, string> = {
  cinquedea: "cinqueda",
  iceprism: "iceprism-sword",
  "hades-bow": "hades-bows",
  "angel-ring": "angel-rings",
  "r4-antilaw": "r4-anti-law",
  littlevili: "littlevilli",
};

export const canonicalAcquisitionId = (value: string) => {
  const slug = canonicalLabel(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return LEGACY_CANONICAL_IDS[slug] ?? slug;
};

const extraMissionSources: Record<string, AcquisitionSource[]> = {
  eldena: [{ recordId: 1, missions: [123], target: "Mission reward", method: "Obtain Elda's Cup as a mission item", availability: "One-time mission; #168 Caravan Guard consumes the cup", note: "Hungry Ghost (#123) awards Elda's Cup; recruit Eldena before Caravan Guard (#168) consumes it." }],
  lini: [{ recordId: 2, missions: [62], target: "Mission reward", method: "Obtain The Hero Gaol as a mission item", availability: "One-time mission; no replacement if discarded", note: "Oasis Frogs (#062) awards The Hero Gaol. Never discard it; carry it into any mission that does not consume it." }],
  pallanza: [{ recordId: 3, missions: [31], target: "Mission reward", method: "Obtain Wyrmstone as a mission item", availability: "One-time mission; #066 A Dragon's Aid does not consume Wyrmstone", note: "Ruby Red (#031) awards Wyrmstone. Quest Guide marks it UNUSED in A Dragon's Aid (#066); carry it into any non-consuming mission." }],
  cheney: [{ recordId: 5, missions: [165], target: "Mission reward", method: "Obtain Snake Shield as a mission item", availability: "One-time mission; no replacement if discarded", note: "Hundred-Eye (#165) awards Snake Shield. Never discard it; carry it into any mission that does not consume it." }],
};

const postgameSteal = (locationLabel: string, target: string, note: string): AcquisitionSource => ({
  missions: [],
  locationLabel,
  target,
  method: "Steal",
  availability: "One-time postgame Corrupt Judge mission",
  note,
});

const extraDirectSources: Record<string, AcquisitionSource[]> = {
  "angel-rings": [postgameSteal("Immunity Pass (#J04)", "Corrupt Judge (Mike)", "Take the Angel Ring before the boss KO, which ends the encounter.")],
  "genji-helm": [postgameSteal("Favoritism (#J07)", "Corrupt Judge (Reinhold)", "Use Steal: Helm before defeating the Judge.")],
  "mirror-mail": [postgameSteal("Immunity Pass (#J04)", "Sage", "Take Mirror Mail before finishing the battle.")],
  "lordly-robe": [postgameSteal("No Jumping (#J09)", "Enemy formation", "Inspect the robe slots and take Lordly Robe before the final KO.")],
  "genji-armor": [{
    missions: [98],
    target: "Templar (Buckles)",
    method: "Steal",
    availability: "One-time listed encounter",
    note: "Steal Genji Armor from Templar (Buckles) in The Hero Blade (#098).",
  }, postgameSteal("Favoritism (#J07)", "Corrupt Judge (Reinhold)", "Use Steal: Armor before defeating the Judge.")],
  "genji-shield": [{
    missions: [96],
    target: "Assassin",
    method: "Steal",
    availability: "One-time listed encounter",
    note: "Steal Genji Shield from the Kikuichimonji Assassin in Shadow Clan (#096) before defeating Hanzou.",
  }, postgameSteal("Favoritism (#J07)", "Corrupt Judge (Reinhold)", "Use Steal: Shield before defeating the Judge.")],
  "zeus-mace": [{
    missions: [],
    locationLabel: "Cleanup Time (#J01)",
    target: "Sage (Item)",
    hidden: true,
    method: "Steal",
    availability: "One-time postgame Corrupt Judge mission",
    note: "Hidden steal from the Sage (with Item) during postgame Cleanup Time (#J01).",
  }],
};

type Assessment = Partial<Omit<AcquisitionGoal, "id" | "checkedKey" | "item" | "kind" | "sources" | "extraMissionSources" | "recordIds" | "references">> & { references?: (keyof typeof refs)[] };
const assessment = (
  group: AcquisitionGroup,
  missability: Missability,
  priority: AcquisitionPriority,
  verification: VerificationStatus,
  summary: string,
  details: string[] = [],
  alternatives: string[] = [],
  rationale = "",
  references: (keyof typeof refs)[] = ["quest", "guild"],
): Assessment => ({ group, missability, priority, verification, summary, details, alternatives, rationale, references });

const assessments: Record<string, Assessment> = {
  // --- Permanent Missables (Legacy) ---
  eldena: assessment("permanent", "permanent", "essential", "verified", "Recruit before Caravan Guard (#168) consumes Elda's Cup.", ["Elda's Cup comes from Hungry Ghost (#123).", "Select Elda's Cup on an eligible mission with a free clan slot left.", "Caravan Guard (#168) consumes the cup whether or not Eldena has joined."], ["No replacement source exists for Elda's Cup."], "One-time recruitment item consumed by a later mission.", ["quest", "chars", "guild"]),
  lini: assessment("permanent", "permanent", "essential", "verified", "Never discard The Hero Gaol (#062); no replacement exists.", ["The Hero Gaol is awarded by Oasis Frogs (#062).", "Carry it into any mission that does not consume it (including dispatch missions) to trigger Lini's join offer."], ["No replacement source exists if The Hero Gaol is discarded."], "Mission item has no second source in single-player; discarding it permanently blocks Lini.", ["quest", "chars", "guild"]),
  cheney: assessment("permanent", "permanent", "essential", "verified", "Never discard Snake Shield (#165); no replacement exists.", ["Snake Shield is awarded by Hundred-Eye (#165).", "Carry it into any mission that does not consume it (including dispatch missions) to trigger Cheney's join offer."], ["No replacement source exists if Snake Shield is discarded."], "Mission item has no second source in single-player; discarding it permanently blocks Cheney.", ["quest", "chars", "guild"]),
  quin: assessment("permanent", "permanent", "essential", "verified", "Recruit during Missing Prof (#063); sole recruitment chance.", ["The join offer is random; save before #063 and reset if Quin does not offer to join."], ["No later recruitment mission exists."], "Single non-repeatable recruitment opportunity.", ["quest", "chars", "guild"]),
  ezel: assessment("conditional", "recoverable", "strongly-recommended", "verified", "Complete Reconciliation at Koringwood (great before #024, and also remains available postgame).", ["After To Ambervale (#022), complete Resistance (#106) and New Antilaw (#056), choose Gossip at Cadoan's Card Shop, and finish Reconciliation.", "No pre-#024 lockout exists — Reconciliation stays available in the postgame as well, though recruiting Ezel early is very useful."], ["Remains available postgame; Bored! in Sagemoon re-recruits Ezel anytime after clearing Reconciliation."], "Confirmed available both before #024 and in postgame (legacy pre-#024 cutoff rumor cleared).", ["chars", "quest", "guild"]),
  goblin: assessment("permanent", "permanent", "essential", "verified", "Capture a blue Goblin before its finite missions are exhausted.", ["Capturable in #032, #037, #044, #049, and #055.", "Herb Picking (#001) also has Goblins before Hunter is unlocked."], ["No repeatable single-player Goblin encounter exists after those missions."], "Goblins go extinct once their finite missions are cleared.", ["quest", "guild", "blue"]),
  "goblin-punch": assessment("permanent", "permanent", "essential", "verified", "Learn Goblin Punch from a blue Goblin in #032, #037, #044, or #049 before those missions are exhausted.", ["Available in #032, #037, #044, and #049. White Flowers (#055) has a capture-only Lv. 6 Goblin with no A-abilities, and Herb Picking (#001) is pre-Blue Mage.", "The Paladin in The Dark Blade (#097) knows it, but that is a one-time No-Flee fight and unreliable."], ["Finite Goblin missions (#032, #037, #044, #049); #097 Paladin is not a dependable safeguard."], "Blue Goblins with Goblin Punch go extinct once #032, #037, #044, and #049 are cleared.", ["guild", "blue", "wiki"]),
  thundrake: assessment("permanent", "permanent", "essential", "verified", "Capture a Thundrake in one of its 5 capturable missions before they are exhausted.", ["Capturable in #011 Pale Company, #022 To Ambervale, #031 Ruby Red, #066 A Dragon's Aid, and #102 Wyrms Awaken.", "Thundrakes in #034 Magewyrm, #079 Wind Sigil, and #088 The Worldwyrm wear class ribbons and cannot be captured."], ["No repeatable single-player Thundrake encounter exists."], "Thundrakes go extinct once their finite missions are cleared.", ["quest", "guild", "blue"]),
  "dragon-force": assessment("permanent", "permanent", "essential", "verified", "Learn Dragon Force before its finite missions (#031, #034, #066, #079, #088, #102) are exhausted.", ["Capturable + teaches Dragon Force: A Dragon's Aid (#066) and Wyrms Awaken (#102).", "Learnable from enemy Human Blue Mage (Thundrake is capture-only): Ruby Red (#031).", "Capturable-only Thundrakes (no Dragon Force): Pale Company (#011) and To Ambervale (#022).", "Learnable-only Thundrakes (class ribbon blocks capture): Magewyrm (#034), Wind Sigil (#079), The Worldwyrm (#088)."], ["Finite Dragon Force missions only."], "Dragon Force teachers disappear once their finite missions are cleared.", ["guild", "blue", "wiki"]),
  "iceprism-sword": assessment("permanent", "permanent", "essential", "verified", "Negotiate in Snow Fairy (#109) with Cyril Ice from repeatable Malboro Hunt (#225) to receive Iceprism.", ["Iceprism is a Greatsword (ATK 45, Ice element, nulls Fire & Silence).", "Requires trading Cyril Ice (NOT 'Ice Cream'), obtained from repeatable dispatch #225 Malboro Hunt."], ["No other single-player source exists."], "Single-player exclusive to the #109 Snow Fairy negotiation.", ["quest", "guild", "wiki"]),

  // --- Conditional / Caution (Legacy + Upgraded Finite Map-Layout Steals) ---
  pallanza: assessment("conditional", "recoverable", "recommended", "verified", "Carry Wyrmstone (from #031 Ruby Red) into any mission that does not consume it.", ["A Dragon's Aid (#066) marks Wyrmstone UNUSED, so #066 does not consume it.", "Fast dispatch missions are the quickest way to trigger Pallanza's join offer; just do not discard Wyrmstone."], ["Carry Wyrmstone into any non-consuming mission until Pallanza offers to join."], "Corrects the old warning that #066 consumes Wyrmstone; still retain Wyrmstone until recruited.", ["quest", "chars", "guild"]),
  ritz: assessment("conditional", "recoverable", "recommended", "verified", "Postgame Mortal Snow (requires #107 Old Friends); re-recruitable via Ritz's Offer in Kingmoon.", ["Keep at least one open clan slot (< 24 members) when finishing Mortal Snow.", "No verified link exists between Ritz's recruitment and Reconciliation."], ["Re-recruitable in Kingmoon via Ritz's Offer (re-joining also gives fresh copies of her gear)."], "Recoverable postgame recruit; main failure mode is a full 24-member clan.", ["chars", "quest", "guild"]),
  babus: assessment("conditional", "recoverable", "recommended", "verified", "Postgame: finish Left Behind, enter a town, and immediately accept With Babus before wandering.", ["Do not finish Left Behind and A Maiden's Cry together. Keep an open clan slot.", "Save the Stuffed Bear reward for Memories before clearing A Maiden's Cry if you want to replay the ending."], ["Doned Here! (Bardmoon) can re-recruit Babus after With Babus."], "Postgame recruit with a recurring re-recruitment dispatch.", ["chars", "quest", "guild"]),
  shara: assessment("conditional", "recoverable", "recommended", "verified", "Postgame A Maiden's Cry (Huntmoon dispatch), then enter a town with an open clan slot.", ["Complete With Babus first. Clearing this dispatch closes the Memories replay branch."], ["Recurring Huntmoon mission A Maiden's Cry also re-recruits Shara if missed or dismissed."], "Recoverable postgame recruit with simple timing best practices.", ["chars", "quest", "guild"]),
  cid: assessment("conditional", "conditional", "recommended", "verified", "Complete all 300 numbered missions, visit Bervenia Palace, and finish Cleanup Time (#J01).", ["All 300 numbered missions are solo-completable without linking.", "Avoid discarding required mission items needed to unlock numbered quests."], ["Once recruited, Cid is re-recruitable via Cid's Mission."], "Depends on finishing all 300 numbered missions.", ["quest", "chars", "guild"]),
  "r4-anti-law": assessment("conditional", "conditional", "recommended", "verified", "Trade a Phoenix Down during Resistance (#106) negotiation to receive R4 Antilaw.", ["Winning Resistance (#106) by combat yields R3 Antilaw instead.", "R4 Antilaw is a consumable card (not unique permanent equipment)."], ["One-time negotiation reward in #106; higher-rank Antilaw cards exist in later missions and Ezel's shop."], "Depends on choosing negotiation over combat in #106.", ["quest", "wiki"]),
  "free-bervenia-087": assessment("conditional", "recoverable", "recommended", "verified", "Save before Free Bervenia! (#087) for convenience — the old permanent-loss rumor is false.", ["Free Bervenia! (#087) repeats in Cyril after a 5-day timeout if failed or expired, provided no other Free-Area mission is active.", "Saving beforehand simply saves waiting out the 5-day rotation."], ["Repeats in Cyril after a 5-day timeout once other Free-Area missions are cleared."], "Confirmed permanent-loss rumor is false; repeats after 5-day timeout.", ["quest", "guild"]),
  tulwar: assessment("conditional", "conditional", "strongly-recommended", "verified", "Steal hidden Tulwar in Jagd Hunt (#012); other routes are map-layout or Catch dependent.", ["World Map Treasure Hunt requires 2 Towns + 2 Fields (+TTPP), which conflicts with Zeus Mace/Gastra Bow on some layouts.", "Catch requires a Lv. 40–44 Ninja/Juggler throwing it."], ["2 Towns + 2 Fields Treasure Hunt (+TTPP) or Catch (Lv. 40–44 Ninja/Juggler)."], "Map-layout conflict makes the #012 steal strongly recommended.", ["guild", "mech", "steal"]),
  "zeus-mace": assessment("conditional", "conditional", "strongly-recommended", "verified", "Steal hidden Zeus Mace in Golden Clock (#014) or postgame Cleanup Time (#J01, Sage with Item).", ["Two hidden steal chances: Alchemist in #014 Golden Clock and Sage (with Item) in postgame #J01 Cleanup Time.", "World Map Treasure Hunt requires 2 Fields + 2 Mountains (+PPMM), which can conflict with Tulwar/Gastra Bow."], ["Postgame Cleanup Time (#J01) Sage hidden steal, or 2 Fields + 2 Mountains Treasure Hunt (+PPMM)."], "Finite steals plus layout-dependent Treasure Hunt.", ["guild", "mech", "steal"]),
  "silver-coat": assessment("conditional", "conditional", "strongly-recommended", "verified", "Steal from Summoner in Over the Hill (#023); sole backup is 4 Woods Treasure Hunt.", ["No random reward pool and no other combat steals.", "If missed in #023 without a 4-Woods (+FFFF) map spot, Silver Coat is permanently missed in single-player."], ["4 Woods World Map Treasure Hunt (+FFFF)."], "Only two single-player sources: #023 steal or 4-Woods Treasure Hunt.", ["guild", "steal", "wiki"]),
  "materia-blade": assessment("conditional", "permanent", "strongly-recommended", "verified", "Hidden steal from Mog Knight in Present Day (#020) Battle 1; only backups are Treasure Hunt or Catch.", ["Teaches Ultima Sword (Gladiator) and Ultima Charge (Mog Knight).", "If missed in #020 Battle 1 without a 2 Towns + 2 Woods (+TTFF) layout or Catch window, permanently missed in single-player."], ["2 Towns + 2 Woods Treasure Hunt (+TTFF) or Catch (Lv. 40–44 Ninja/Juggler)."], "Permanent loss is possible; the availability of a backup depends on layout and enemy levels.", ["guild", "mech", "wiki"]),
  "genji-armor": assessment("conditional", "conditional", "strongly-recommended", "verified", "Finite steals (#015, #066, #098, #J07) or 2 Woods + 2 Caves Treasure Hunt; no random reward pool.", ["Stealable in Scouring Time (#015), A Dragon's Aid (#066), The Hero Blade (#098), and postgame Favoritism (#J07)."], ["The Hero Blade (#098), postgame Favoritism (#J07), or 2 Woods + 2 Caves Treasure Hunt (+FFCC)."], "Finite non-repeatable steals and layout-dependent Treasure Hunt.", ["guild", "steal", "wiki"]),
  "genji-shield": assessment("conditional", "conditional", "strongly-recommended", "verified", "Finite steals (#082, #066, #060, #096, #J07) or 2 Towns + 2 Caves Treasure Hunt; no random reward pool.", ["Stealable in Free Muscadet! (#082), A Dragon's Aid (#066), Showdown! (#060), Shadow Clan (#096), and postgame Favoritism (#J07)."], ["Shadow Clan (#096), postgame Favoritism (#J07), or 2 Towns + 2 Caves Treasure Hunt (+TTCC)."], "Finite non-repeatable steals and layout-dependent Treasure Hunt.", ["guild", "steal", "wiki"]),

  // --- Optional / Infinitely Shop-Buyable or Repeating Recruits ---
  littlevilli: assessment("optional", "recoverable", "optional", "verified", "Clan League (#043) repeats every 20 days; retry the random join offer anytime.", ["Saving before #043 only saves time; it is not permanently missable."], ["Replay Clan League (#043) until Littlevili offers to join."], "Infinitely repeatable mission.", ["quest", "chars", "guild"]),
  bracers: assessment("optional", "recoverable", "optional", "verified", "Infinitely buyable in Sprohm Shop (20+ turfs) and common in recurring battles.", ["Lutia Mop-Up (#072) is a one-time early steal, not the sole source.", "Sprohm Shop stocks Bracers infinitely at 20+ turfs (Shop Upgrade 5+), plus recurring #040/#042/#043/#057 and Cid's starting gear."], ["Sprohm Shop (20+ turfs), recurring #040/#042/#043/#057 steals, and Cid's starting gear."], "Shop-buyable and widely available in recurring missions.", ["shop", "guild", "quest"]),

  // --- Recommended Steals (All Verified Recoverable) ---
  "adaman-blade": assessment("recommended", "recoverable", "recommended", "verified", "Early hidden steal in #016; guaranteed fixed reward from #285.", ["Reserve one of the two Adaman Alloys (#131/#184) and a Broken Sword (#156/#189) for #285. Also obtainable via Lv. 50 Catch from a throwing Ninja/Juggler."], ["Guaranteed fixed mission reward from #285; Lv. 50 Catch."], "Recoverable via guaranteed fixed mission reward.", ["guild", "quest", "prizes"]),
  "aegis-shield": assessment("recommended", "recoverable", "recommended", "verified", "Early steals in #010/#060/#104; also Babus's starting gear and repeatable Type 7 rewards.", ["Repeatable Type 7 missions: Clan League (#043), Gulug Ghost (#116), Mirage Tower (#118).", "Also Babus's starting gear (re-recruitable via Doned Here!) and recurring #043D/#057."], ["Babus's starting gear (re-recruitable), repeatable Type 7 (#043, #116, #118), recurring #057/#043D, #090, #J01, #J09."], "Multiple verified renewable sources.", ["guild", "prizes", "quest"]),
  "angel-rings": assessment("recommended", "recoverable", "strongly-recommended", "verified", "Steal early in one-time Lutia Mop-Up (#072); guaranteed at Craft Lv. 20 and stealable in #J04.", ["Lutia Mop-Up (#072) is one-time (flee/reaccept exploit excluded).", "Guaranteed Clan Skill prize at Craft Lv. 20 plus postgame Immunity Pass (#J04) steal."], ["Guaranteed Craft Lv. 20 reward and postgame Immunity Pass (#J04) steal."], "Verified recoverable via Craft Lv. 20 and #J04 while remaining a top early steal.", ["guild", "mech", "quest"]),
  "arch-sword": assessment("recommended", "recoverable", "recommended", "verified", "Early hidden steal in #017; repeatable Type 6 rewards (#057, #117, #119, #236).", ["Also appears in #006, #081, and roaming clans."], ["Repeatable Type 6 rewards (#057, #117, #119, #236) and roaming clans."], "Verified in repeatable Type 6 pool.", ["guild", "prizes", "quest"]),
  "bangaa-helm": assessment("recommended", "recoverable", "recommended", "verified", "Short Llednar steals in #018 and #020 Battle 2; guaranteed fixed reward of Sorry, Friend (#094).", ["#018 Quiet Sands is a 6-unit battle ending after ~2 rounds when Cid Red-Cards Llednar.", "#020 Present Day Battle 2 is Marche solo against invulnerable Llednar."], ["Guaranteed fixed reward of Sorry, Friend (#094) and postgame Favoritism (#J07) steal."], "Verified guaranteed fixed mission reward.", ["guild", "quest", "prizes"]),
  "bone-plate": assessment("recommended", "recoverable", "recommended", "verified", "Early steals in #019 and #021; repeatable Type 7 rewards (#043, #116, #118).", ["Also stealable in recurring Clan League (#043C), #091, #099, #J03, and #J09."], ["Repeatable Type 7 rewards (#043, #116, #118) and recurring Clan League (#043C)."], "Verified in repeatable Type 7 pool and recurring battles.", ["guild", "prizes", "quest"]),
  "brint-set": assessment("recommended", "recoverable", "recommended", "verified", "Early steals in #019 and #023; Ritz's starting gear (infinitely re-recruitable).", ["Dismissing and re-recruiting Ritz via Ritz's Offer yields fresh copies."], ["Ritz's starting gear (re-recruitable via Ritz's Offer)."], "Infinitely recoverable via Ritz.", ["guild", "chars"]),
  cachusha: assessment("recommended", "recoverable", "recommended", "verified", "Early steals in #082 and #053; guaranteed Craft Lv. 30 prize.", ["Also stealable in #104 and postgame No Answers (#J08)."], ["Guaranteed Craft Lv. 30 reward, #104, and postgame No Answers (#J08)."], "Guaranteed Clan Skill prize.", ["guild", "mech", "quest"]),
  "cactus-stick": assessment("recommended", "recoverable", "recommended", "verified", "Early hidden steal in #010; guaranteed Magic Lv. 40 prize.", ["Also via 2 Woods + 2 Fields Treasure Hunt (+FFPP) or Lv. 50 Catch."], ["Guaranteed Magic Lv. 40 reward, 2 Woods + 2 Fields Treasure Hunt, or Lv. 50 Catch."], "Guaranteed Clan Skill prize.", ["guild", "mech", "steal"]),
  "calling-gun": assessment("recommended", "recoverable", "recommended", "verified", "Early hidden steal in #053; guaranteed fixed reward from #284.", ["Very Rare early steal on the Gunner in Flesh & Bones (#053)."], ["Guaranteed fixed mission reward from #284."], "Guaranteed fixed mission reward.", ["guild", "quest", "prizes"]),
  "cheer-staff": assessment("recommended", "recoverable", "recommended", "verified", "Early steals in #017 and #019; repeatable Type 6 rewards (#057, #117, #119, #236).", ["Also stealable in recurring Clan League (#043B/C) and Clan Law (#090)."], ["Repeatable Type 6 rewards (#057, #117, #119, #236) and recurring Clan League (#043)."], "Verified in repeatable Type 6 pool.", ["guild", "prizes", "quest"]),
  "chill-rod": assessment("recommended", "recoverable", "strongly-recommended", "verified", "Early steals in #045 (hidden) and #061; repeatable Type 6 rewards (#057, #117, #119, #236).", ["Stealing in #045 or #061 avoids random-pool grinding."], ["Repeatable Type 6 mission rewards (#057 Prison Break, #117 Water City, #119 A Barren Land, #236 One More Tail)."], "Verified repeatable Type 6 pool; early steal remains strongly recommended.", ["guild", "prizes", "quest"]),
  cinqueda: assessment("recommended", "recoverable", "strongly-recommended", "verified", "Early hidden steal in #009; guaranteed at Negotiation Lv. 30.", ["In-game name is Cinquedea (teaches Steal: Ability).", "Also via 2 Woods + 2 Sands Treasure Hunt (+FFDD) or Catch (Lv. 35–39)."], ["Guaranteed Negotiation Lv. 30 prize, 2 Woods + 2 Sands Treasure Hunt, or Catch (Lv. 35–39)."], "Guaranteed Clan Skill prize; early steal gives Steal: Ability much sooner.", ["guild", "mech", "wiki"]),
  "dark-gear": assessment("recommended", "recoverable", "recommended", "verified", "Early steals in #012 and #082; recurring Clan League (#043D) and roaming clans.", ["Also stealable in #059, #096, #J03, and #J06."], ["Recurring Clan League (#043D), roaming clans, #059, #096, #J03, #J06."], "Verified renewable via recurring battles and roaming clans.", ["guild", "quest"]),
  "femme-fatale": assessment("recommended", "recoverable", "recommended", "verified", "Late-story steal from Ritz in #023; Ritz's starting gear (re-recruitable).", ["Dismissing and re-recruiting Ritz via Ritz's Offer yields fresh copies."], ["Ritz's starting gear (re-recruitable via Ritz's Offer)."], "Infinitely recoverable via Ritz.", ["guild", "chars"]),
  "full-life-ability": assessment("recommended", "recoverable", "recommended", "verified", "Early steal from White Mage in #019; learnable from Nirvana Staff (repeatable Type 7).", ["Nirvana Staff teaches Full-Life and appears in repeatable Type 7 mission rewards (#043, #116, #118)."], ["Learn from Nirvana Staff (repeatable Type 7: #043, #116, #118)."], "Verified renewable via Nirvana Staff.", ["guild", "prizes", "mech"]),
  "galmia-set": assessment("recommended", "recoverable", "recommended", "verified", "Late-story steal from Shara in #023; Shara's starting gear (re-recruitable).", ["Dismissing and re-recruiting Shara via A Maiden's Cry yields fresh copies."], ["Shara's starting gear (re-recruitable via A Maiden's Cry)."], "Infinitely recoverable via Shara.", ["guild", "chars"]),
  "genji-armlets": assessment("recommended", "recoverable", "recommended", "verified", "Early steals in #012, #082, #104, #019; recurring Clan League (#043A/D) and late steals.", ["Also stealable in #096, #098, #099, #J03, and #J06."], ["Recurring Clan League (#043A/D), #096, #098, #099, #J03, #J06."], "Verified renewable via recurring Clan League.", ["guild", "quest"]),
  "gupti-aga": assessment("recommended", "recoverable", "recommended", "verified", "Early hidden steal in #013; repeatable Type 6 rewards (#057, #117, #119, #236).", ["Also stealable in recurring Clan League (#043C) and roaming clans."], ["Repeatable Type 6 rewards (#057, #117, #119, #236), recurring #043C, and roaming clans."], "Verified in repeatable Type 6 pool.", ["guild", "prizes", "quest"]),
  "hades-bows": assessment("recommended", "recoverable", "recommended", "verified", "Early steal in one-time Lutia Mop-Up (#072); repeatable Type 5 rewards (#203, #239).", ["Also available in #029, roaming clans, and postgame Kissing Rule (#J03)."], ["Repeatable Type 5 rewards (#203 Dig Dig Dig, #239 For a Flower), #029, #J03, and roaming clans."], "Verified in repeatable Type 5 pool.", ["guild", "prizes", "quest"]),
  "life-crosier": assessment("recommended", "recoverable", "recommended", "verified", "Late-story steal in #020; repeatable Type 5 rewards (#203, #239) and recurring #103.", ["Also stealable in recurring Mythril Rush (#103) and postgame Cleanup Time (#J01)."], ["Repeatable Type 5 rewards (#203, #239), recurring Mythril Rush (#103), and #J01."], "Verified renewable via Type 5 pool and #103.", ["guild", "prizes", "quest"]),
  longbarrel: assessment("recommended", "recoverable", "recommended", "verified", "Early steal in #061; guaranteed Appraise Lv. 25 prize and repeatable Type 6 rewards.", ["Repeatable Type 6 missions: #057, #117, #119, #236."], ["Guaranteed Appraise Lv. 25 prize and repeatable Type 6 rewards (#057, #117, #119, #236)."], "Guaranteed Clan Skill prize plus repeatable Type 6 pool.", ["guild", "mech", "prizes"]),
  "lordly-robe": assessment("recommended", "recoverable", "recommended", "verified", "Solo Babus steal in #015; repeatable Type 7 rewards (#043, #116, #118).", ["Also stealable in postgame No Jumping (#J09)."], ["Repeatable Type 7 rewards (#043, #116, #118) and postgame No Jumping (#J09)."], "Verified in repeatable Type 7 pool.", ["guild", "prizes", "quest"]),
  "lotus-mace": assessment("recommended", "recoverable", "recommended", "verified", "Early steals from Babus in #010 and #015; Babus's starting gear and repeatable Type 6 rewards.", ["Babus joins equipped with Lotus Mace and is re-recruitable via Doned Here!."], ["Babus's starting gear (re-recruitable), repeatable Type 6 (#057, #117, #119, #236), #090, #J04."], "Multiple verified renewable sources.", ["guild", "chars", "prizes"]),
  madu: assessment("recommended", "recoverable", "recommended", "verified", "Multiple steals (#071, #019, #023); guaranteed Negotiation Lv. 40 prize.", ["Teaches Red Mage Doublecast.", "Also via 2 Woods + 2 Bogs Treasure Hunt (+FFSS) or Catch (Lv. 35–39)."], ["Guaranteed Negotiation Lv. 40 prize, 2 Woods + 2 Bogs Treasure Hunt, or Catch (Lv. 35–39)."], "Guaranteed Clan Skill prize plus multiple steals.", ["guild", "mech", "steal"]),
  mandragora: assessment("recommended", "recoverable", "recommended", "verified", "Early steal in #010; repeatable Type 4 rewards (#120, #202, #226, #231).", ["Also stealable in recurring Clan League (#043B)."], ["Repeatable Type 4 rewards (#120, #202, #226, #231) and recurring Clan League (#043B)."], "Verified in repeatable Type 4 pool.", ["guild", "prizes", "quest"]),
  masamune: assessment("recommended", "recoverable", "recommended", "verified", "Early steals in #082 and #019; buyable infinitely in Muscadet Shop (24+ turfs).", ["Also in repeatable Type 7 rewards (#043, #116, #118) and postgame No Answers (#J08)."], ["Muscadet Shop (24+ turfs, Shop Upgrade 9+), repeatable Type 7 (#043, #116, #118), and #J08."], "Infinitely shop-buyable late game.", ["shop", "guild", "prizes"]),
  "master-bow": assessment("recommended", "recoverable", "recommended", "verified", "Early steals in #082 and #105; repeatable Type 7 rewards (#043, #116, #118).", ["Also available from high-level roaming clans."], ["Repeatable Type 7 rewards (#043, #116, #118) and roaming clans."], "Verified in repeatable Type 7 pool.", ["guild", "prizes", "quest"]),
  "max-s-oathbow": assessment("recommended", "recoverable", "recommended", "verified", "Late-story steal in #023; recurring Clan League (#043C) and #J09.", ["Stealable from Brown Rabbits in recurring Clan League (#043C)."], ["Recurring Clan League (#043C) and postgame No Jumping (#J09)."], "Verified renewable via recurring Clan League.", ["guild", "quest"]),
  maximillian: assessment("recommended", "recoverable", "recommended", "verified", "Short Llednar steals in #018 and #020 Battle 2; repeatable Type 7 rewards (#043, #116, #118).", ["#018 Quiet Sands ends after ~2 rounds when Cid Red-Cards Llednar; #020 Battle 2 is Marche solo."], ["Repeatable Type 7 rewards (#043, #116, #118) and late-game steals."], "Verified in repeatable Type 7 pool.", ["guild", "prizes", "quest"]),
  "mirage-vest": assessment("recommended", "recoverable", "recommended", "verified", "Early steals (#010, #012, #019, #021); Babus's starting gear and repeatable Type 6 rewards.", ["Also stealable in recurring Clan League (#043C) and Mythril Rush (#103)."], ["Babus's starting gear (re-recruitable), repeatable Type 6 (#057, #117, #119, #236), recurring #043C/#103."], "Multiple verified renewable sources.", ["guild", "chars", "prizes"]),
  "mirror-mail": assessment("recommended", "recoverable", "recommended", "verified", "Mid-game steal in #017; repeatable Type 5 rewards (#203, #239).", ["Also stealable in postgame Immunity Pass (#J04)."], ["Repeatable Type 5 rewards (#203, #239) and postgame #J04."], "Verified in repeatable Type 5 pool.", ["guild", "prizes", "quest"]),
  "nike-bow": assessment("recommended", "recoverable", "recommended", "verified", "Late-story steal in #019; repeatable Type 6 rewards (#057, #117, #119, #236).", ["Also stealable in Shadow Clan (#096), postgame #J03, and roaming clans."], ["Repeatable Type 6 rewards (#057, #117, #119, #236), #096, #J03, and roaming clans."], "Verified in repeatable Type 6 pool.", ["guild", "prizes", "quest"]),
  "nirvana-staff": assessment("recommended", "recoverable", "recommended", "verified", "Late-story steal in #023; repeatable Type 7 rewards (#043, #116, #118).", ["Also available via 2 Caves + 2 Jagds Treasure Hunt (+CCJJ)."], ["Repeatable Type 7 rewards (#043, #116, #118) and 2 Caves + 2 Jagds Treasure Hunt."], "Verified in repeatable Type 7 pool.", ["guild", "prizes", "quest"]),
  orichalcum: assessment("recommended", "recoverable", "recommended", "verified", "Late-story steal in #021; repeatable Type 7 rewards (#043, #116, #118).", ["Also stealable in Moogle Bride (#089) and roaming clans."], ["Repeatable Type 7 rewards (#043, #116, #118), #089, and roaming clans."], "Verified in repeatable Type 7 pool.", ["guild", "prizes", "quest"]),
  outsider: assessment("recommended", "recoverable", "recommended", "verified", "Mid-game steal in #053; repeatable Type 7 rewards (#043, #116, #118) and recurring #043D.", ["Teaches Stopshot."], ["Repeatable Type 7 rewards (#043, #116, #118) and recurring Clan League (#043D)."], "Verified in repeatable Type 7 pool and recurring battles.", ["guild", "prizes", "quest"]),
  petalchaser: assessment("recommended", "recoverable", "recommended", "verified", "Early steal in #012; repeatable Type 5 rewards (#203, #239).", ["Also stealable in Hit Again! (#061), #029, and roaming clans."], ["Repeatable Type 5 rewards (#203, #239), #061, #029, and roaming clans."], "Verified in repeatable Type 5 pool.", ["guild", "prizes", "quest"]),
  ribbon: assessment("recommended", "recoverable", "strongly-recommended", "verified", "Early steals in #019 and #023; Ritz & Shara starting gear (both re-recruitable).", ["Grants full status immunity to Viera.", "Also available via 4 Towns Treasure Hunt (+TTTT) and postgame No Jumping (#J09)."], ["Ritz & Shara's starting gear (infinitely re-recruitable), 4 Towns Treasure Hunt, and #J09."], "Infinitely recoverable via Ritz/Shara while hugely valuable early.", ["guild", "chars", "wiki"]),
  "save-the-queen": assessment("recommended", "recoverable", "recommended", "verified", "Steals in #018, #060, #020 Battle 2; repeatable Type 5 rewards and recurring Prison Break (#057).", ["Also stealable in postgame Favoritism (#J07)."], ["Repeatable Type 5 rewards (#203, #239), recurring Prison Break (#057), and #J07."], "Verified renewable via Type 5 pool and recurring #057.", ["guild", "prizes", "quest"]),
  "scorpion-tail": assessment("recommended", "recoverable", "recommended", "verified", "Late-story steals in #020 and #021; repeatable Type 7 rewards (#043, #116, #118).", ["Also obtainable via Catch (Lv. 40–44 Ninja/Juggler)."], ["Repeatable Type 7 rewards (#043, #116, #118) and Catch (Lv. 40–44)."], "Verified in repeatable Type 7 pool.", ["guild", "prizes", "quest"]),
  "seventh-heaven": assessment("recommended", "recoverable", "recommended", "verified", "Late-story steal from Shara in #023; buyable infinitely in Baguba Port Shop (28+ turfs).", ["Also Shara's starting gear (re-recruitable via A Maiden's Cry) and stealable in #J08."], ["Baguba Port Shop (28+ turfs, Shop Upgrade 12+), Shara's starting gear (re-recruitable), and #J08."], "Infinitely shop-buyable late game and on Shara.", ["shop", "guild", "chars"]),
  "spring-staff": assessment("recommended", "recoverable", "recommended", "verified", "Mid-game steal in #017; repeatable Type 5 rewards (#203, #239) and Magic Lv. 10 prize.", ["Also stealable in Clan Law (#090)."], ["Repeatable Type 5 rewards (#203, #239), guaranteed Magic Lv. 10 prize, and #090."], "Verified via Type 5 pool and Magic Lv. 10.", ["guild", "prizes", "mech"]),
  "steal-weapon-ability": assessment("recommended", "recoverable", "strongly-recommended", "verified", "Early steals in #027, #076 (Mog Knight), and #016; learnable from Sword Breaker (repeatable Type 6).", ["In Fire Sigil (#076), the enemy carrying Steal: Weapon as secondary A-ability is a Mog Knight (not a Thief).", "Sword Breaker teaches Steal: Weapon and drops from repeatable Type 6 missions (#057, #117, #119, #236)."], ["Sword Breaker from repeatable Type 6 rewards (#057, #117, #119, #236), plus steals in #059 and Reconciliation."], "Verified renewable via Sword Breaker; stealing early unlocks gear theft immediately.", ["guild", "steal", "prizes"]),
  "stopshot-ability": assessment("recommended", "recoverable", "recommended", "verified", "Early steal in #010; learnable from Outsider (repeatable Type 7 and recurring #043D).", ["Also directly stealable in #043D, #059, #078, and #079."], ["Learn from Outsider (repeatable Type 7: #043, #116, #118) or steal in recurring #043D."], "Verified renewable via Outsider and recurring #043D.", ["guild", "prizes", "steal"]),
  "sword-breaker": assessment("recommended", "recoverable", "strongly-recommended", "verified", "Early steal in Wanted! (#026, Gabbana Brothers); repeatable Type 6 rewards (#057, #117, #119, #236).", ["Teaches Steal: Weapon.", "Also obtainable via Catch (Lv. 30–34 Ninja/Juggler)."], ["Repeatable Type 6 rewards (#057, #117, #119, #236) and Catch (Lv. 30–34)."], "Verified in repeatable Type 6 pool.", ["guild", "prizes", "quest"]),
  "venus-blade": assessment("recommended", "recoverable", "recommended", "verified", "Mid-game steal in #017; repeatable Type 7 rewards (#043, #116, #118).", ["Also stealable in #020, #089, Reconciliation, #J03, and #J09."], ["Repeatable Type 7 rewards (#043, #116, #118) and late-game steals (#020, #089, #J03, #J09)."], "Verified in repeatable Type 7 pool.", ["guild", "prizes", "quest"]),
  vigilante: assessment("recommended", "recoverable", "recommended", "verified", "Early steal in #013; repeatable Type 5 rewards (#203, #239).", ["Also stealable in Showdown! (#060), The Dark Blade (#097), and roaming clans."], ["Repeatable Type 5 rewards (#203, #239), #060, #097, and roaming clans."], "Verified in repeatable Type 5 pool.", ["guild", "prizes", "quest"]),
};

export const acquisitionProgressKey = (goal: Pick<AcquisitionGoal, "id" | "item" | "kind">) =>
  goal.kind === "blue-magic" ? `blue:${goal.item}` : goal.kind === "capture" ? `cap:${goal.item}` : `acquired:${goal.id}`;

const computeCheckedKey = (goal: Pick<AcquisitionGoal, "id" | "item" | "kind">) =>
  acquisitionProgressKey(goal).toLowerCase().replace(/[^a-z0-9]+/g, "-");

const STANDALONE_GOALS: AcquisitionGoal[] = ([
  {
    id: "lv3-def-less",
    item: "LV3 Def-Less",
    kind: "blue-magic",
    group: "permanent",
    missability: "permanent",
    priority: "essential",
    verification: "verified",
    sources: [
      {
        missions: [4, 12, 48, 107],
        locationLabel: "Antlion / Jawbreaker encounters (while Human Lv. <= 48)",
        target: "Antlion or Jawbreaker",
        method: "Learn Blue Magic",
        availability: "Ongoing while Human unit is at or below Lv. 48 (multiple of 3)",
        note: "Permanently missable on any Human who levels past Lv. 48 (level cap is 50). Learn from Antlion or Jawbreaker (roaming Antlions clan, #004, #012, #048, #107) while your Human's level is a multiple of 3.",
      },
    ],
    extraMissionSources: [],
    recordIds: [],
    summary: "Permanently missable per Human after Lv. 48; learn from Antlion or Jawbreaker at a level multiple of 3.",
    details: [
      "Level cap is 50, so Lv. 48 is the last multiple of 3 where LV3 Def-Less can connect.",
      "Antlions and Jawbreakers appear infinitely in the roaming Antlions clan and in #004, #012, #048, and #107; use Beastmaster Control (Bug) with Learning equipped.",
    ],
    alternatives: ["No way to lower a Human's level once past Lv. 48."],
    rationale: "Hard level-cap cutoff (Lv. 48) makes LV3 Def-Less permanently missable per unit.",
    references: [refs.mech, refs.blue, refs.wiki],
  },
  {
    id: "galmia-shoes",
    item: "Galmia Shoes",
    kind: "reward",
    group: "permanent",
    missability: "permanent",
    priority: "essential",
    verification: "verified",
    placements: ["Gotor Sands"],
    sources: [
      {
        missions: [],
        placements: ["Gotor Sands"],
        locationLabel: "World Map Treasure Hunt (3 Sands)",
        target: "3 Sands around one spot (Gotor Sands #2 in Perfect Ivalice)",
        method: "World Map Treasure Hunt",
        availability: "Map-layout exclusive (sole single-player source)",
        note: "Single-player ONLY via World Map Treasure Hunt by placing 3 Sands around a spot (Gotor Sands #2 in Perfect Ivalice).",
      },
    ],
    extraMissionSources: [],
    recordIds: [],
    summary: "Single-player ONLY via World Map Treasure Hunt (3 Sands around one spot — Gotor Sands #2 in Perfect Ivalice).",
    details: [
      "Cannot be bought, stolen, caught, or won from random mission rewards in single-player.",
      "Does not conflict with Tulwar, Zeus Mace, or Gastra Bow in Perfect Ivalice.",
    ],
    alternatives: ["No alternative single-player source exists."],
    rationale: "Sole single-player acquisition method is the 3-Sands World Map Treasure Hunt.",
    references: [refs.guild, refs.mech, refs.wiki],
  },
  {
    id: "gastra-bow",
    item: "Gastra Bow",
    kind: "reward",
    group: "conditional",
    missability: "conditional",
    priority: "strongly-recommended",
    verification: "verified",
    placements: ["Ozmonfield"],
    sources: [
      {
        missions: [],
        placements: ["Ozmonfield"],
        locationLabel: "World Map Treasure Hunt (3 Fields) / Lv. 50 Catch",
        target: "3 Fields around one spot (Ozmonfield #23 in Perfect Ivalice) or Lv. 50 Ninja/Juggler",
        method: "World Map Treasure Hunt / Catch",
        availability: "Map-layout dependent or Lv. 50 Catch",
        note: "World Map Treasure Hunt with 3 Fields (Ozmonfield #23 in Perfect Ivalice) or Lv. 50 Catch from a throwing Ninja/Juggler.",
      },
    ],
    extraMissionSources: [],
    recordIds: [],
    summary: "World Map Treasure Hunt (3 Fields — Ozmonfield #23 in Perfect Ivalice) or Lv. 50 Catch.",
    details: [
      "Conflicts with Tulwar and Zeus Mace on some map layouts — cannot obtain all three solely from Treasure Hunts on one map.",
      "Can also be caught at Lv. 50 from a Ninja (Throw) or Juggler (Hurl) using the Catch reaction ability.",
    ],
    alternatives: ["Lv. 50 Catch (Ninja/Juggler) if your map layout lacks a 3-Fields spot."],
    rationale: "Map-layout Treasure Hunt item whose only single-player backup is Lv. 50 Catch.",
    references: [refs.guild, refs.mech, refs.wiki],
  },
  {
    id: "mindu-gem",
    item: "Mindu Gem",
    kind: "reward",
    group: "conditional",
    missability: "conditional",
    priority: "strongly-recommended",
    verification: "verified",
    placements: ["Delia Dunes"],
    sources: [
      {
        missions: [],
        placements: ["Delia Dunes"],
        locationLabel: "World Map Treasure Hunt (4 Sands / 2 Bogs + 2 Caves)",
        target: "Delia Dunes #6 in Perfect Ivalice",
        method: "World Map Treasure Hunt",
        availability: "Map-layout dependent",
        note: "World Map Treasure Hunt (4 Sands at Delia Dunes #6 in Perfect Ivalice, or 2 Bogs + 2 Caves).",
      },
      postgameSteal("No Literacy (#J06)", "Enemy accessory slot", "Steal Mindu Gem before the final KO. Equip Maintenance against the opposing Thief."),
    ],
    extraMissionSources: [],
    recordIds: [],
    summary: "World Map Treasure Hunt (4 Sands — Delia Dunes #6 in Perfect Ivalice, or 2 Bogs + 2 Caves) or postgame #J06 No Literacy.",
    details: [
      "No random mission reward pool and no shop stock.",
      "Postgame Corrupt Judge mission No Literacy (#J06) provides one stealable copy if skipped on the map.",
    ],
    alternatives: ["Postgame Corrupt Judge mission No Literacy (#J06), 4 Sands (+DDDD), or 2 Bogs + 2 Caves (+SSCC) Treasure Hunt."],
    rationale: "Limited to map-layout Treasure Hunt or a single one-time postgame mission.",
    references: [refs.guild, refs.mech, refs.wiki],
  },
  {
    id: "genji-helm",
    item: "Genji Helm",
    kind: "steal",
    group: "conditional",
    missability: "conditional",
    priority: "strongly-recommended",
    verification: "verified",
    sources: [
      {
        missions: [98],
        target: "Templar (Buckles)",
        method: "Steal",
        availability: "One-time listed encounter",
        note: "Steal from Templar Buckles in The Hero Blade (#098).",
      },
      {
        missions: [],
        locationLabel: "Favoritism (#J07)",
        target: "Judge",
        method: "Steal",
        availability: "One-time postgame Corrupt Judge mission",
        note: "Steal from the Judge in postgame Favoritism (#J07).",
      },
    ],
    extraMissionSources: [],
    recordIds: [],
    summary: "Finite steal in The Hero Blade (#098) and postgame Favoritism (#J07), or 2 Fields + 2 Caves Treasure Hunt.",
    details: [
      "No random reward pool and never sold in town shops.",
      "Permanently missed in single-player if skipped in #098 and #J07 without a 2 Fields + 2 Caves (+PPCC) Treasure Hunt spot.",
    ],
    alternatives: ["Postgame Favoritism (#J07) steal or 2 Fields + 2 Caves Treasure Hunt (+PPCC)."],
    rationale: "Only two finite steals plus a layout-dependent Treasure Hunt.",
    references: [refs.guild, refs.steal, refs.wiki],
  },
  {
    id: "rubber-suit",
    item: "Rubber Suit",
    kind: "steal",
    group: "conditional",
    missability: "conditional",
    priority: "strongly-recommended",
    verification: "verified",
    sources: [
      {
        missions: [13],
        target: "Red Mage",
        method: "Steal",
        availability: "One-time listed encounter",
        note: "Steal from the Red Mage in The Bounty (#013).",
      },
      {
        missions: [19],
        target: "Elementalist",
        method: "Steal",
        availability: "One-time listed encounter",
        note: "Steal from the Elementalist in Materite Now! (#019).",
      },
      {
        missions: [23],
        target: "Assassin",
        method: "Steal",
        availability: "One-time listed encounter",
        note: "Steal from the Assassin in Over the Hill (#023).",
      },
      {
        missions: [],
        locationLabel: "Kissing Rule (#J03)",
        target: "Sniper",
        method: "Steal",
        availability: "One-time postgame Corrupt Judge mission",
        note: "Steal from the Sniper in postgame Kissing Rule (#J03).",
      },
    ],
    extraMissionSources: [],
    recordIds: [],
    summary: "Finite steals in #013, #019, #023, and postgame #J03, or 3 Towns Treasure Hunt (Cadoan #24 in Perfect Ivalice).",
    details: [
      "Viera-only clothing that nullifies Thunder damage; no random reward pool and not sold in town shops.",
      "Permanently missed in single-player if all four steals are skipped without a 3-Towns (+TTT) Treasure Hunt spot.",
    ],
    alternatives: ["Postgame Kissing Rule (#J03) steal or 3 Towns Treasure Hunt (+TTT, Cadoan #24 in Perfect Ivalice)."],
    rationale: "Finite non-repeatable steals plus a layout-dependent Treasure Hunt.",
    references: [refs.guild, refs.steal, refs.wiki],
  },
] as Omit<AcquisitionGoal, "checkedKey">[]).map((goal) => ({
  ...goal,
  checkedKey: computeCheckedKey(goal),
}));

const kindFor = (record: GlobalMissable): AcquisitionGoal["kind"] => {
  if (record.id === 69) return "steal";
  if (record.type === "Recruiting-Related Missions") return "recruit";
  if (record.type === "Monster Bank") return "capture";
  if (record.type === "Blue Magic") return "blue-magic";
  if (record.type === "Important Steals") return "steal";
  if (/Anti-?Law|Free Bervenia/i.test(record.missable.join(" "))) return "mission";
  return "reward";
};

const grouped = new Map<string, { item: string; records: GlobalMissable[] }>();
for (const record of GLOBAL_MISSABLES) {
  for (const raw of record.missable) {
    const item = canonicalLabel(raw);
    const id = canonicalAcquisitionId(item);
    const entry = grouped.get(id) ?? { item, records: [] };
    if (!entry.records.some((source) => source.id === record.id)) entry.records.push(record);
    grouped.set(id, entry);
  }
}

const fallback = (kind: AcquisitionGoal["kind"], sourceCount: number): Assessment => ({
  group: kind === "steal" ? "recommended" : "conditional",
  missability: "unverified",
  priority: kind === "steal" ? "recommended" : "optional",
  verification: "unresolved",
  summary: kind === "steal"
    ? sourceCount > 1
      ? `${sourceCount} listed steal encounters; later availability not yet verified.`
      : "Recommended at this steal; later availability not yet verified."
    : "Keep the source warning visible; alternate availability not yet verified.",
  details: ["No later source is treated as guaranteed until verified."],
  alternatives: [],
  rationale: "Conservative fallback classification.",
  references: [kind === "steal" ? "steal" : "quest"],
});

const sourceAvailability = (record: GlobalMissable): string => {
  if (record.id === 6) return "Repeatable mission (every 20 days); join offer is random";
  if (record.id === 69) return "One-time mission; all three items also have later verified sources";
  if (record.id === 8 || record.id === 9 || record.id === 10) return "Postgame mission; reappears on race month if missed and character is re-recruitable";
  if (record.id === 11) return "Postgame mission unlocked after all 300 numbered missions; re-recruitable";
  if (record.id === 1 || record.id === 2 || record.id === 3 || record.id === 5) return "Carried mission-item recruitment trigger";
  if (record.id === 4) return "One-time mission; random join offer";
  if (record.id === 7) return "Unnumbered recruitment mission (recommended before #024 Royal Valley; also available postgame)";
  return "One-time listed encounter";
};

const makeSource = (record: GlobalMissable, item: string): AcquisitionSource => {
  const kind = kindFor(record);
  const annotatedItem = record.missable.find((raw) => canonicalAcquisitionId(raw) === canonicalAcquisitionId(item)) ?? "";
  const rarity = annotatedItem.match(/\((Very Rare|Rare)\)/i)?.[1];
  const lutiaTarget = record.id === 69
    ? item.toLowerCase().includes("angel") ? "Black Mage" : "Sniper"
    : undefined;
  return {
    recordId: record.id,
    missions: [...new Set(record.mission ?? [])],
    target: lutiaTarget ?? record.warning?.match(/^Target:\s*(.+)$/i)?.[1],
    rarity: rarity ? rarity.toLowerCase() === "very rare" ? "Very Rare" : "Rare" : undefined,
    hidden: /\[Hidden\]/i.test(annotatedItem),
    method: kind === "steal"
      ? "Steal"
      : kind === "capture"
        ? "Capture"
        : kind === "blue-magic"
          ? "Learn Blue Magic"
          : kind === "recruit"
            ? "Recruitment opportunity / mission item"
            : kind === "mission"
              ? "Mission outcome"
              : "Mission reward / opportunity",
    availability: sourceAvailability(record),
    warning: record.warning,
    note: record.note,
  };
};

const legacyGoals: AcquisitionGoal[] = [...grouped.entries()].map(([id, value]) => {
  const kind = kindFor(value.records[0]);
  const a = assessments[id] ?? fallback(kind, value.records.length);
  const goalSources = [
    ...value.records.flatMap((record) => {
      const source = makeSource(record, value.item);
      // The first Chill Rod steal is hidden; the later mission's copy is visible.
      // Keep the two locations distinct so mission cards do not inherit the wrong qualifier.
      if (id === "chill-rod" && source.missions.includes(45) && source.missions.includes(61)) {
        return [
          { ...source, missions: [45], hidden: true, note: "Steal the hidden Chill Rod from a Nu Mou Black Mage." },
          { ...source, missions: [61], hidden: false, note: "Steal Chill Rod from a Nu Mou Black Mage; this copy is not hidden." },
        ];
      }
      return [source];
    }),
    ...(extraDirectSources[id] ?? []),
  ];
  const alternatives = a.alternatives?.length
    ? a.alternatives
    : value.records.length > 1
      ? [`This guide lists ${value.records.length} encounter sources above.`]
      : ["No alternate acquisition path is recorded."];
  return {
    id,
    checkedKey: computeCheckedKey({ id, item: value.item, kind }),
    item: value.item,
    kind,
    group: a.group ?? (kind === "steal" ? "recommended" : "conditional"),
    missability: a.missability ?? "unverified",
    priority: a.priority ?? "recommended",
    verification: a.verification ?? "unresolved",
    sources: goalSources,
    extraMissionSources: extraMissionSources[id] ?? [],
    recordIds: value.records.map((record) => record.id),
    summary: a.summary ?? "",
    details: a.details ?? [],
    alternatives,
    rationale: a.rationale ?? "",
    references: (a.references ?? []).map((key) => refs[key]),
  };
});

export const ACQUISITION_GOALS: AcquisitionGoal[] = [...legacyGoals, ...STANDALONE_GOALS]
  .sort((a, b) => a.item.localeCompare(b.item));

const EMPTY_GOALS: readonly AcquisitionGoal[] = [];
const EMPTY_PREPARATIONS: readonly { goal: AcquisitionGoal; source: AcquisitionSource }[] = [];

const GOALS_BY_DIRECT_MISSION = new Map<number, AcquisitionGoal[]>();
const PREPARATIONS_BY_MISSION = new Map<number, { goal: AcquisitionGoal; source: AcquisitionSource }[]>();
const GOALS_BY_ANY_MISSION = new Map<number, AcquisitionGoal[]>();
const GOAL_BY_RECORD_ID = new Map<number, AcquisitionGoal>();

for (const goal of ACQUISITION_GOALS) {
  for (const recordId of goal.recordIds) {
    if (!GOAL_BY_RECORD_ID.has(recordId)) GOAL_BY_RECORD_ID.set(recordId, goal);
  }
  const directMissions = new Set<number>();
  for (const source of goal.sources) {
    for (const mission of source.missions) directMissions.add(mission);
  }
  for (const mission of directMissions) {
    const list = GOALS_BY_DIRECT_MISSION.get(mission);
    if (list) list.push(goal);
    else GOALS_BY_DIRECT_MISSION.set(mission, [goal]);
  }
  const anyMissions = new Set<number>(directMissions);
  for (const source of goal.extraMissionSources) {
    for (const mission of source.missions) {
      anyMissions.add(mission);
      const preps = PREPARATIONS_BY_MISSION.get(mission);
      if (preps) preps.push({ goal, source });
      else PREPARATIONS_BY_MISSION.set(mission, [{ goal, source }]);
    }
  }
  for (const mission of anyMissions) {
    const list = GOALS_BY_ANY_MISSION.get(mission);
    if (list) list.push(goal);
    else GOALS_BY_ANY_MISSION.set(mission, [goal]);
  }
}

export const getAcquisitionGoalsForMission = (mission: number): readonly AcquisitionGoal[] =>
  GOALS_BY_ANY_MISSION.get(mission) ?? EMPTY_GOALS;
export const getAcquisitionGoalsForDirectMission = (mission: number): readonly AcquisitionGoal[] =>
  GOALS_BY_DIRECT_MISSION.get(mission) ?? EMPTY_GOALS;
export const getAcquisitionPreparationsForMission = (
  mission: number,
): readonly { goal: AcquisitionGoal; source: AcquisitionSource }[] =>
  PREPARATIONS_BY_MISSION.get(mission) ?? EMPTY_PREPARATIONS;
export const getAcquisitionGoalByRecordId = (recordId: number) => GOAL_BY_RECORD_ID.get(recordId);
export const getAcquisitionGoalsByRecordIds = (recordIds: readonly number[]) =>
  [...new Set(recordIds.map(getAcquisitionGoalByRecordId).filter((goal): goal is AcquisitionGoal => !!goal))];
export const acquisitionCheckedKey = (goal: AcquisitionGoal) => goal.checkedKey || computeCheckedKey(goal);

export type AcquisitionGroupCounts = Record<AcquisitionGroup, number>;
export type AcquisitionProgressCounts = { total: AcquisitionGroupCounts; completed: AcquisitionGroupCounts };

const emptyAcquisitionGroupCounts = (): AcquisitionGroupCounts => ({
  permanent: 0,
  recommended: 0,
  conditional: 0,
  optional: 0,
});

const uniqueGoals = (goals: readonly AcquisitionGoal[]) => [...new Map(goals.map((goal) => [goal.id, goal])).values()];

export const getAcquisitionGoalsForMissions = (
  missionNumbers: readonly number[],
  goals: readonly AcquisitionGoal[] = ACQUISITION_GOALS,
) => {
  const missionSet = new Set(missionNumbers);
  return uniqueGoals(goals.filter((goal) =>
    goal.sources.some((source) => source.missions.some((mission) => missionSet.has(mission))),
  ));
};

/**
 * Resolves the canonical goals available in one chronological walkthrough block.
 * Only sources whose mission is part of that block count (plus manual record
 * links and Treasure Hunt goals tied to the block's world map placements);
 * later sources in the same goal remain available to their own later blocks.
 */
export const getAcquisitionGoalsForChapter = (
  missionNumbers: readonly number[],
  manualRecordIds: readonly number[] = [],
  placements: readonly string[] = [],
  goals: readonly AcquisitionGoal[] = ACQUISITION_GOALS,
) => {
  const missionSet = new Set(missionNumbers);
  const recordSet = new Set(manualRecordIds);
  const placementSet = placements.length
    ? new Set(placements.map((placement) => placement.trim().toLowerCase()))
    : null;
  return uniqueGoals(goals.filter((goal) =>
    goal.recordIds.some((recordId) => recordSet.has(recordId)) ||
    goal.sources.some((source) => source.missions.some((mission) => missionSet.has(mission))) ||
    (placementSet !== null && (
      (goal.placements?.some((placement) => placementSet.has(placement.trim().toLowerCase())) ?? false) ||
      goal.sources.some((source) => source.placements?.some((placement) => placementSet.has(placement.trim().toLowerCase())) ?? false)
    )),
  ));
};

/**
 * Filters a walkthrough interval's missions using explicit numbered mission
 * prerequisites. A prerequisite listed earlier in the current interval is
 * allowed because the player can complete that mission first; a prerequisite
 * listed later or in a later interval keeps the acquisition out of the
 * earlier mission row. Non-mission conditions (calendar, placement, cutscene,
 * or required item) remain visible on the mission reference itself and are not
 * guessed here.
 */
export const getChronologicallyAvailableMissionNumbers = (
  missionNumbers: readonly number[],
  previouslyAvailableMissionNumbers: readonly number[],
  prerequisitesByMission: ReadonlyMap<number, readonly string[]>,
) => {
  const candidates = [...new Set(missionNumbers)];
  const available = new Set(previouslyAvailableMissionNumbers);
  const chronologicallyAvailable: number[] = [];
  for (const missionNumber of candidates) {
    const prerequisites = prerequisitesByMission.get(missionNumber) ?? [];
    const referencedMissions = prerequisites.flatMap((prerequisite) =>
      [...prerequisite.matchAll(/\(#(\d+)\)/g)].map((match) => Number(match[1])),
    );
    if (referencedMissions.every((prerequisiteMission) => available.has(prerequisiteMission))) {
      chronologicallyAvailable.push(missionNumber);
      available.add(missionNumber);
    }
  }
  return chronologicallyAvailable;
};

export const getAcquisitionSourceMissions = (goal: AcquisitionGoal, missionNumbers?: readonly number[]) => {
  const sources = new Set(goal.sources.flatMap((source) => source.missions));
  if (missionNumbers) return [...new Set(missionNumbers.filter((mission) => sources.has(mission)))];
  return [...sources];
};

export const getAcquisitionProgressCounts = (
  goals: readonly AcquisitionGoal[],
  checked: Record<string, boolean>,
): AcquisitionProgressCounts => {
  const unique = uniqueGoals(goals);
  const total = emptyAcquisitionGroupCounts();
  const completed = emptyAcquisitionGroupCounts();
  for (const goal of unique) {
    total[goal.group] += 1;
    if (checked[acquisitionCheckedKey(goal)]) completed[goal.group] += 1;
  }
  return { total, completed };
};

export const getAcquisitionCounts = (goals: readonly AcquisitionGoal[] = ACQUISITION_GOALS) => {
  const counts = emptyAcquisitionGroupCounts();
  for (const goal of uniqueGoals(goals)) counts[goal.group] += 1;
  return counts;
};

export const acquisitionDataDiagnostics = () => {
  const ids = ACQUISITION_GOALS.map((goal) => goal.id);
  const recordIds = GLOBAL_MISSABLES.map((record) => record.id);
  const entries = GLOBAL_MISSABLES.flatMap((record) => record.missable.map((item) => ({ record, item })));
  const missions = [...new Set(ACQUISITION_GOALS.flatMap((goal) => [...goal.sources, ...goal.extraMissionSources].flatMap((source) => source.missions)))];
  return {
    records: GLOBAL_MISSABLES.length,
    entries: entries.length,
    goals: ACQUISITION_GOALS.length,
    duplicateIds: ids.filter((id, index) => ids.indexOf(id) !== index),
    duplicateRecordIds: recordIds.filter((id, index) => recordIds.indexOf(id) !== index),
    missingRecordIds: Array.from({ length: GLOBAL_MISSABLES.length }, (_, index) => index + 1).filter((id) => !recordIds.includes(id)),
    unmappedEntries: entries.filter(({ item }) => !ACQUISITION_GOALS.some((goal) => goal.id === canonicalAcquisitionId(item))).map(({ record, item }) => `${record.id}:${item}`),
    invalidMissionNumbers: missions.filter((mission) => mission < 1 || mission > 300),
    permanentGoalsWithoutVerifiedEvidence: ACQUISITION_GOALS.filter((goal) => goal.group === "permanent" && goal.verification !== "verified").map((goal) => goal.id),
    unresolvedGoals: ACQUISITION_GOALS.filter((goal) => goal.verification !== "verified").map((goal) => goal.id),
    verifiedRecoveryGoals: ACQUISITION_GOALS.filter((goal) => goal.missability === "recoverable" && goal.verification === "verified").map((goal) => goal.id),
  };
};

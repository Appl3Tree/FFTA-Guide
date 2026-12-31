export type TownShop = {
  id: string;
  name: string;
  unlockCondition: string;
  cheapRace: string;
  exclusiveNotes: string;
  turfUnlocks: { tier: number; requirement: string; item: string; category: string }[];
};

export type ShopUpgradeTier = {
  tier: number;
  requirement: string;
  unlockedItems: string[];
  townSpecial?: { town: string; item: string };
};

// Stock and discounts: Terence's Mechanics Guide (26262), jmirk's Thieves Guild
// Guide (27821), and Crono09's Gameplay Guide (62342), all on GameFAQs.
// The Lost Gamer's Shop Guide (26352) duplicates Bless Staff and misidentifies Estreledge.
const turfSpecials = [
  { tier: 3, turfs: 10, town: "Baguba Port", item: "Cureall", category: "Medicine" },
  { tier: 4, turfs: 15, town: "Cadoan", item: "Star Armlet", category: "Accessory" },
  { tier: 5, turfs: 20, town: "Sprohm", item: "Bracers", category: "Armlet" },
  { tier: 6, turfs: 21, town: "Muscadet", item: "Hunt Bow", category: "Greatbow" },
  { tier: 7, turfs: 22, town: "Cyril", item: "Estreledge", category: "Broadsword" },
  { tier: 8, turfs: 23, town: "Cyril", item: "Temple Cloth", category: "Clothing" },
  { tier: 9, turfs: 24, town: "Muscadet", item: "Masamune", category: "Katana" },
  { tier: 10, turfs: 25, town: "Baguba Port", item: "Princess Rod", category: "Rod" },
  { tier: 11, turfs: 26, town: "Cadoan", item: "Tiptaptwo", category: "Knife" },
  { tier: 12, turfs: 28, town: "Baguba Port", item: "Seventh Heaven", category: "Greatbow" },
  { tier: 13, turfs: 30, town: "Cyril", item: "Elixir", category: "Medicine" },
];

const townShops: readonly Omit<TownShop, "turfUnlocks">[] = [
  {
    id: "cyril",
    name: "Cyril",
    unlockCondition: "Available from the start in Ivalice.",
    cheapRace: "Human",
    exclusiveNotes: "Discounts swords, blades, sabers, knightswords, greatswords, knives, katana, staves, rods, bows and greatbows.",
  },
  {
    id: "sprohm",
    name: "Sprohm",
    unlockCondition: "Available from the start once Sprohm is placed on the map.",
    cheapRace: "Bangaa",
    exclusiveNotes: "Discounts swords, blades, knightswords, broadswords, staves, spears and knuckles.",
  },
  {
    id: "cadoan",
    name: "Cadoan",
    unlockCondition: "Place Cadoan on the map; its shop is available by #007 Diamond Rain.",
    cheapRace: "Nu Mou",
    exclusiveNotes: "Discounts staves, rods, maces and instruments. Ezel trades Law and Antilaw cards at his separate Card Shop.",
  },
  {
    id: "baguba-port",
    name: "Baguba Port",
    unlockCondition: "Place Baguba Port on the map; its shop is available by the end of #013 The Bounty.",
    cheapRace: "Moogle",
    exclusiveNotes: "Discounts blades, knives, rods, instruments, knuckles and guns.",
  },
  {
    id: "muscadet",
    name: "Muscadet",
    unlockCondition: "Place Muscadet on the map; its shop is available by the end of #017 Desert Patrol.",
    cheapRace: "Viera",
    exclusiveNotes: "Discounts rapiers, katana, staves, bows and greatbows.",
  },
];

export const TOWN_SHOPS: readonly TownShop[] = townShops.map((shop) => ({
  ...shop,
  turfUnlocks: turfSpecials.flatMap(({ tier, turfs, town, item, category }) =>
    town === shop.name ? [{ tier, requirement: `Control ${turfs} turfs`, item, category }] : [],
  ),
}));

export const SHOP_UPGRADE_TIERS: readonly ShopUpgradeTier[] = [
  {
    tier: 0,
    requirement: "Start",
    unlockedItems: [
      "Bronze Helm", "Feather Cap", "Green Beret", "Cuirass", "Bronze Armor", "Leather Garb", "Chain Plate", "Hempen Robe",
      "Shortsword", "Silver Sword", "Sweep Blade", "Barong", "Falchion", "Jack Knife", "Scramasax", "Jambiya",
      "Stinger", "Fleuret", "Scarlette", "White Staff", "Guard Staff", "Judge Staff", "Rod", "Longbow", "Char Bow", "Thorn Bow",
      "Demon Bell", "Glass Bell", "War Trumpet", "Hard Knuckles", "Rising Sun", "Aiot Gun", "Bronze Shield", "Battle Boots", "Gauntlets",
      "Potion", "Hi-Potion", "X-Potion", "Antidote", "Eye Drops", "Echo Screen", "Maiden Kiss", "Soft", "Holy Water", "Bandage", "Phoenix Down",
    ],
  },
  {
    tier: 1,
    requirement: "Complete 10 battles",
    unlockedItems: [
      "Iron Helm", "Iron Armor", "Adaman Vest", "Survival Vest", "Silken Robe", "Buster Sword", "Shadow Blade", "Sun Blade", "Atmos Blade",
      "Blue Saber", "Shamshir", "Apocalypse", "Lionheart", "Ragnarok", "Ancient Sword", "Samson Sword", "Estoc", "Flamberge",
      "Ninja Knife", "Murasame", "Ashura", "Osafune", "Kotetsu", "Pure Staff", "Bless Staff", "Firewheel Rod", "Thunder Rod", "Sleet Rod", "Terre Rod",
      "Battle Mace", "Energy Mace", "Druid Mace", "Sage Crosier", "Silver Bow", "Windslash Bow", "Ranger Bow", "Cranequin",
      "Javelin", "Lava Spear", "Ice Lance", "Partisan", "Conch Shell", "Earth Bell", "Black Quena", "Satyr Flute",
      "Sick Knuckles", "Dream Claws", "Kaiser Knuckles", "Silver Cannon", "Round Shield",
    ],
  },
  {
    tier: 2,
    requirement: "Complete 20 battles",
    unlockedItems: [
      "Opal Helm", "Circlet", "Headband", "Platemail", "Gold Armor", "Brigandine", "Judo Uniform", "Power Sash", "Magus Robe", "Mistle Robe",
      "Burglar Sword", "Flametongue", "Air Blade", "Icebrand", "Kwigon Blade", "Ogun Blade", "Paraiba Blade", "Aqua Saber",
      "Defender", "Lohengrin", "Predator", "Striborg", "Kris Knife", "Khukuri", "Kard", "Rondell Dagger", "Mage Masher", "Kikuichimonji", "Heaven's Cloud",
      "Cure Staff", "Garnet Staff", "Force Rod", "Nail Bow", "Twin Bow", "Gae Bolg", "Dragon Whisker", "Riot Gun", "Chaos Rifle",
      "Opal Shield", "Spiked Boots", "Dash Boots", "Fortune Ring", "Scarab",
    ],
  },
  ...turfSpecials.map(({ tier, turfs, town, item }) => ({
    tier,
    requirement: `Control ${turfs} turfs`,
    unlockedItems: [item],
    townSpecial: { town, item },
  })),
];

export const SHOP_NOTES: readonly string[] = [
  "The first two fights, Snowball Fight and Lizard Men!?, count toward the 10- and 20-battle stock upgrades. The basic stock and those upgrades are shared by all five shops.",
  "A town discounts the regular weapons its featured race can use by 10%. Clan level can reduce prices further. Turf specials, Fortune Ring and Scarab never get a discount.",
  "Turf specials stay in stock only while your clan controls enough turfs. Retake any lost turf if a special disappears.",
  "After helping Ezel in #006 Antilaws, visit his Card Shop in Cadoan to exchange Law and Antilaw cards. Choose Gossip for his requests; after #106 Resistance and #056 New Antilaw, Gossip again and take Reconciliation (great before #024 Royal Valley, and also stays available postgame).",
  "Select Trade Goods at a town shop to buy from Nono after his airship is repaired. You see the item type before you buy, not the exact item. The first stock is available solo; linking with another game restocks it.",
];

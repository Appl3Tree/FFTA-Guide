import type { AcquisitionGoal } from "../acquisitions.ts";
import type { PlaystyleMode } from "../companionStore.ts";

export type RecoveryStatus = "permanent" | "conditional" | "recoverable" | "not-saved";

export type PlaystyleOption = {
  id: PlaystyleMode;
  label: string;
  shortLabel: string;
  description: string;
  tone: "blue" | "gold" | "emerald";
};

export const PLAYSTYLE_OPTIONS: readonly PlaystyleOption[] = [
  {
    id: "story",
    label: "Story & Missables",
    shortLabel: "Story & Missables",
    description:
      "Follow the 24 story missions (#001–#024) and get warnings about things you could miss for good.",
    tone: "blue",
  },
  {
    id: "platinum",
    label: "Missions & Key Collectibles",
    shortLabel: "Missions & Collectibles",
    description:
      "Follow all 300 numbered missions and collect things you can miss or only get in a few ways.",
    tone: "gold",
  },
  {
    id: "100%",
    label: "True 100%",
    shortLabel: "True 100%",
    description:
      "Check off all 300 missions, 20 Blue Magic spells, 20 monster captures, 78 pickups and recruits, and 11 shop specials (Tiers 3–13).",
    tone: "emerald",
  },
];

export const PLAYSTYLE_BY_ID: Readonly<Record<PlaystyleMode, PlaystyleOption>> = {
  story: PLAYSTYLE_OPTIONS[0],
  platinum: PLAYSTYLE_OPTIONS[1],
  "100%": PLAYSTYLE_OPTIONS[2],
};

export const TURF_SHOP_TIERS = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13] as const;
export type TurfShopTier = (typeof TURF_SHOP_TIERS)[number];

export function shopSpecialKey(tier: number): string {
  return `shop-tier-${tier}`;
}

export type ShopRecommendedBuy = {
  item: string;
  reason: string;
  highlight?: boolean;
};

export type InlineShopWindow = {
  id: string;
  routeStopKey: string;
  title: string;
  thresholdBadge: string;
  thresholdKind: "start" | "battles" | "turfs" | "town-unlock" | "delayed";
  townId?: string;
  tiers: readonly number[];
  delayedUntilMission?: number;
  summary: string;
  discountNote?: string;
  recommendedBuys: readonly ShopRecommendedBuy[];
  turfSpecialTiers?: readonly TurfShopTier[];
  checkableTurfTiers?: readonly TurfShopTier[];
  extraNotes?: readonly string[];
};

export const INLINE_SHOP_WINDOWS: readonly InlineShopWindow[] = [
  {
    id: "shop-pre-001-tier-0",
    routeStopKey: "pre-001",
    title: "First Shopping Trip: Cyril and Sprohm",
    thresholdBadge: "Tier 0",
    thresholdKind: "start",
    townId: "cyril",
    tiers: [0],
    summary:
      "Cyril is open now. Put Sprohm in slot #14 to open its shop, too. The Snowball Fight and Lizard Men!? count as 2 of the 10 battles needed for the first stock upgrade.",
    discountNote: "Get 10% off regular Human weapons in Cyril or regular Bangaa weapons in Sprohm.",
    recommendedBuys: [
      { item: "War Trumpet", reason: "Pick one up if you want your Nu Mou to work with monsters later." },
      { item: "Sweep Blade", reason: "Teaches Rush, a good first ability for a Fighter or Gladiator." },
      { item: "Scramasax", reason: "Teaches Steal: Shield (200 AP) to a Thief." },
      { item: "Jambiya", reason: "Teaches Thief Steal: Access. (300 AP) for stealing rare accessories later." },
      { item: "White Staff", reason: "Teaches White Mage Cure (100 AP)." },
      { item: "Guard Staff", reason: "Teaches White Mage Protect (100 AP) and Summoner Ifrit." },
      { item: "Judge Staff", reason: "Teaches White Mage Shell (100 AP) and Bishop Aero." },
      { item: "Glass Bell", reason: "Keeps its wearer from falling asleep." },
      { item: "Thorn Bow", reason: "Teaches Archer Aim: Legs (Immobilize) to pin down melee enemies." },
      { item: "Phoenix Down", reason: "Buy at least five so you can revive knocked-out allies." },
      { item: "Antidote", reason: "Cures Poison." },
      { item: "Bandage", reason: "Cures Immobilize and Disable." },
      { item: "Soft", reason: "Cures Petrify." },
    ],
  },
  {
    id: "shop-post-001-tier-1",
    routeStopKey: "post-002",
    title: "First Shop Upgrade: New Gear for Learning Abilities",
    thresholdBadge: "After 10 battles",
    thresholdKind: "battles",
    tiers: [1],
    summary:
      "All five town shops get the same new stock once you reach 10 battles, including the two opening fights. Fight some roaming clans if Blue Saber and Ranger Bow are not in stock yet.",
    recommendedBuys: [
      { item: "Blue Saber", reason: "Teaches Learning to a Blue Mage (400 AP). Equip Learning on a Human who needs to learn monster spells.", highlight: true },
      { item: "Ranger Bow", reason: "Teaches Capture to a Hunter (200 AP). Bring it to a Goblin fight before you run out of chances.", highlight: true },
      { item: "Earth Bell", reason: "Teaches Dragon (200 AP). Use it under a Beastmaster's Control command to make dragons cast helpful spells on your learner.", highlight: true },
      { item: "Firewheel Rod", reason: "Teaches Time Mage Haste (200 AP) and Black Mage Fira." },
      { item: "Thunder Rod", reason: "Teaches Time Mage Reflect (300 AP) and Black Mage Thundara." },
      { item: "Sleet Rod", reason: "Teaches Time Mage Silence (200 AP) and Black Mage Blizzara." },
      { item: "Pure Staff", reason: "Teaches White Mage Esuna (200 AP) to clear status ailments." },
      { item: "Bless Staff", reason: "Teaches White Mage Life (200 AP) and Bishop Dispel." },
      { item: "Satyr Flute", reason: "Blocks Charm — great protection for boss fights that try to turn your allies against you." },
      { item: "Shadow Blade", reason: "Teaches Beatdown (Fighter / Gladiator) and Mog Rush." },
      { item: "Buster Sword", reason: "Teaches Soldier/Warrior Mindbreak and Dragoon Wyrmtamer." },
      { item: "Ninja Knife", reason: "Unlocks Ninja Throw (100 AP)." },
      { item: "Murasame", reason: "Teaches Ninja Water Veil and Assassin Aphonia (Silence)." },
    ],
  },
  {
    id: "shop-post-003-tier-2",
    routeStopKey: "post-003",
    title: "Second Shop Upgrade: Stealing Tools and Protective Gear",
    thresholdBadge: "After 20 battles",
    thresholdKind: "battles",
    tiers: [2],
    summary:
      "After 20 battles, all five town shops sell more gear. Pick up knives that teach new Steal abilities, weapons that reveal hidden items, and armor that absorbs Holy damage.",
    recommendedBuys: [
      { item: "Rondell Dagger", reason: "Teaches Thief Steal: Armor (300 AP) and blocks Immobilize and Disable — essential for stealing rare armor from mid- and late-game bosses!", highlight: true },
      { item: "Kard", reason: "Teaches Thief Steal: Helm (300 AP) for stealing rare helmets from later bosses. (For accessories like Ribbons, bring Jambiya's Steal: Access.)", highlight: true },
      { item: "Burglar Sword", reason: "Teaches Soldier Sensor (300 AP) to inspect hidden enemy steal slots.", highlight: true },
      { item: "Paraiba Blade", reason: "Teaches Mog Knight Mog Peek (300 AP) to inspect hidden enemy steal slots." },
      { item: "Mistle Robe", reason: "Absorbs Holy damage and blocks instant KO — turns late-game Holy attacks into free healing and protects against instant-KO moves!", highlight: true },
      { item: "Garnet Staff", reason: "Teaches Summoner Carbuncle (party Reflect) and Bishop Barrier." },
      { item: "Cure Staff", reason: "Teaches White Mage/Bishop Cura (200 AP)." },
      { item: "Dash Boots", reason: "Adds Move +1 — great for Thieves closing in on mages or racing short steal windows in later fights." },
      { item: "Fortune Ring", reason: "Blocks Sleep and Doom (never discounted)." },
      { item: "Scarab", reason: "Blocks Immobilize, Disable, and Frog (never discounted)." },
      { item: "Lohengrin", reason: "Teaches Templar Haste (200 AP) and Defender Aura." },
      { item: "Twin Bow", reason: "Teaches Sniper Doubleshot (300 AP) and Hunter Advice." },
      { item: "Heaven's Cloud", reason: "Absorbs Holy and teaches Ninja Unspell." },
    ],
  },
  {
    id: "shop-006-cadoan",
    routeStopKey: "006",
    title: "Cadoan Shop & Ezel's Card Shop · Law Card Exchange",
    thresholdBadge: "Town Arrival · Shop Open by #007 + Card Shop After #006",
    thresholdKind: "town-unlock",
    townId: "cadoan",
    tiers: [4, 11],
    summary:
      "Visit Ezel's Card Shop after #006 to trade cards, then check in with Gossip as you play. Cadoan's regular shop opens by #007 and later sells special stock when you control 15 and 26 areas.",
    discountNote: "Nu Mou 10% discount on staves, rods, maces, and instruments. Turf specials never receive discounts.",
    recommendedBuys: [
      { item: "Star Armlet", reason: "Tier 4 (15 turfs · 15,000 Gil): Blocks Stop and Slow — great protection against time-stopping boss spells.", highlight: true },
      { item: "Tiptaptwo", reason: "Tier 11 (26 turfs · 27,000 Gil): Knife with Speed +15 and Slow immunity." },
    ],
    turfSpecialTiers: [4, 11],
    extraNotes: [
      "Visit Ezel's Card Shop whenever you need Antilaw cards or want to stock Law Cards (such as forbidding Charm or Missile attacks in tough boss fights), and check his Gossip menu as the story advances.",
      "Turf specials remain in stock only while your clan controls enough turfs — retake any lost turf if a special disappears.",
    ],
  },
  {
    id: "shop-post-011-baguba",
    routeStopKey: "post-011",
    title: "Baguba Port Arrival & Tier 3 Turf Special (10 Turfs)",
    thresholdBadge: "Town Placement · Open by #013 + Tier 3 (10 Turfs)",
    thresholdKind: "turfs",
    townId: "baguba-port",
    tiers: [3],
    summary:
      "Place Baguba Port at slot #25 (Ribbon Treasure Hunt). Its shop (Moogle 10% weapon discount) is open by the end of #013 The Bounty — and once your clan controls 10 turfs, Baguba Port stocks Cureall. After #012 Jagd Hunt repairs Nono's airship, check Trade Goods at any town shop.",
    discountNote: "Moogle 10% discount on blades, knives, rods, instruments, knuckles & guns.",
    recommendedBuys: [
      { item: "Cureall", reason: "Tier 3 (10 turfs · 350 Gil): Cures 8 statuses and grants +5/+10 Monster Bank affection (up to 100)!", highlight: true },
    ],
    turfSpecialTiers: [3],
    checkableTurfTiers: [3],
    extraNotes: [
      "Cureall does not remove Charm, Immobilize, Disable, or Zombie. Use Dispel for Charm, Bandage for bind effects, and Holy Water for Zombie.",
      "Nono's Trade Goods (after #012) sells rare Mythril weapons by item category; the first stock is solo-available.",
    ],
  },
  {
    id: "shop-post-014-muscadet-delayed",
    routeStopKey: "post-014",
    title: "Muscadet Placed · Shop Delayed Until #017 Desert Patrol",
    thresholdBadge: "Delayed Shop Activation · Opens After #017",
    thresholdKind: "delayed",
    townId: "muscadet",
    tiers: [],
    delayedUntilMission: 17,
    summary:
      "You place Muscadet on slot #21 right after #014 Golden Clock, but its town shop is NOT usable yet due to the palace search in #015 Scouring Time. Its Viera shop and turf specials (Tier 6 Hunt Bow at 21 turfs, Tier 9 Masamune at 24 turfs) open once you clear #017 Desert Patrol.",
    recommendedBuys: [],
  },
  {
    id: "shop-post-017-midgame-turfs",
    routeStopKey: "post-017",
    title: "Muscadet Shop Opens & Midgame Turf Specials (Tiers 4–6 · 15–21 Turfs)",
    thresholdBadge: "Dynamic Threshold · 15 / 20 / 21 Turfs (Cadoan · Sprohm · Muscadet)",
    thresholdKind: "turfs",
    townId: "muscadet",
    tiers: [4, 5, 6],
    summary:
      "Muscadet's shop is now fully open (Viera 10% discount on rapiers, katana, staves, bows & greatbows). As your turf count climbs through 15–21 liberated areas, check Cadoan, Sprohm, and Muscadet for these threshold-driven specials.",
    discountNote: "Viera 10% discount at Muscadet on regular weapons; Turf Specials are always full price.",
    recommendedBuys: [
      { item: "Star Armlet", reason: "Tier 4 · Cadoan (15 turfs · 15,000 Gil): Nulls Stop & Slow + Magic Pow +6, Speed +2.", highlight: true },
      { item: "Bracers", reason: "Tier 5 · Sprohm (20 turfs · 15,000 Gil): Weapon Atk +5, Def +12 — infinite shop copy.", highlight: true },
      { item: "Hunt Bow", reason: "Tier 6 · Muscadet (21 turfs · 40,000 Gil): Teaches Hunter Hunting (300 AP) & Sniper Aim: Wallet.", highlight: true },
    ],
    turfSpecialTiers: [4, 5, 6],
    checkableTurfTiers: [4, 5, 6],
  },
  {
    id: "shop-post-019-cyril-estreledge",
    routeStopKey: "post-019",
    title: "Cyril High-Turf Specials · Tier 7 Estreledge & Tier 8 Temple Cloth",
    thresholdBadge: "Dynamic Threshold · 22–23 Turfs (Cyril Shop)",
    thresholdKind: "turfs",
    townId: "cyril",
    tiers: [7, 8],
    summary:
      "Once your clan controls 22–23 turfs, return to Cyril for two flagship late-game upgrades — highlighted by Tier 7 Estreledge (77 ATK two-handed Broadsword for Bangaa Warriors/Defenders) and Tier 8 Temple Cloth.",
    recommendedBuys: [
      { item: "Estreledge", reason: "Tier 7 · Cyril (22 turfs · 25,000 Gil): Weapon Atk +77 · Def +5 · Res +5 — premier shop-buyable Broadsword!", highlight: true },
      { item: "Temple Cloth", reason: "Tier 8 · Cyril (23 turfs · 30,000 Gil): High-defense Clothing (Def +36 · Res +16 · Atk +2 · Mag +2).", highlight: true },
    ],
    turfSpecialTiers: [7, 8],
    checkableTurfTiers: [7, 8],
  },
  {
    id: "shop-post-022-late-turfs",
    routeStopKey: "post-022",
    title: "Late-Game Turf Specials · Tiers 9–12 (24–28 Turfs)",
    thresholdBadge: "Dynamic Threshold · 24 / 25 / 26 / 28 Turfs",
    thresholdKind: "turfs",
    tiers: [9, 10, 11, 12],
    summary:
      "As you clear the final turf liberations before #024 Royal Valley, Muscadet, Baguba Port, and Cadoan unlock four powerhouse turf specials — including infinite Masamune and Seventh Heaven (Hunter Ultima Shot).",
    recommendedBuys: [
      { item: "Masamune", reason: "Tier 9 · Muscadet (24 turfs · 25,000 Gil): 65 ATK Katana teaching Ninja/Assassin Oblivion.", highlight: true },
      { item: "Princess Rod", reason: "Tier 10 · Baguba Port (25 turfs · 20,000 Gil): Enhances Wind/Earth/Water & teaches Illusionist Star Cross.", highlight: true },
      { item: "Tiptaptwo", reason: "Tier 11 · Cadoan (26 turfs · 27,000 Gil): Knife with Speed +15 & Nulls Slow.", highlight: true },
      { item: "Seventh Heaven", reason: "Tier 12 · Baguba Port (28 turfs · 23,000 Gil): Holy Greatbow teaching Hunter Ultima Shot (999 AP)!", highlight: true },
    ],
    turfSpecialTiers: [9, 10, 11, 12],
    checkableTurfTiers: [9, 10, 11, 12],
  },
  {
    id: "shop-post-024-tier-13-elixir",
    routeStopKey: "post-024",
    title: "Elixir and the Shop Checklist",
    thresholdBadge: "Tier 13 · Control all 30 areas",
    thresholdKind: "turfs",
    townId: "cyril",
    tiers: [13],
    summary:
      "Holding all 30 turfs unlocks Cyril's final Tier 13 special: infinite Elixirs (20,000 Gil — full HP/MP restore and +10 Monster Bank affection up to 100). Check off every earlier turf special (Tiers 3–13) while you control all 30 areas.",
    recommendedBuys: [
      { item: "Elixir", reason: "Tier 13 · Cyril (30 turfs · 20,000 Gil): Full HP/MP recovery & fastest Monster Bank affection booster.", highlight: true },
      { item: "Estreledge", reason: "Tier 7 · Cyril (22 turfs · 25,000 Gil): Confirm you picked up Cyril's 77 ATK Broadsword while holding turfs." },
    ],
    turfSpecialTiers: [13],
    checkableTurfTiers: [13],
  },
];

export type RouteAlertCategory = "guide" | "steal" | "law" | "blue-magic" | "capture" | "recruit" | "warning";

export type RouteTacticalAlert = {
  id: string;
  routeStopKey: string;
  category: RouteAlertCategory;
  title: string;
  detail: string;
  recovery?: RecoveryStatus;
};

export const ROUTE_TACTICAL_ALERTS: readonly RouteTacticalAlert[] = [
  {
    id: "alert-isekai-laws-cards",
    routeStopKey: "isekai",
    category: "guide",
    title: "Battle Laws and the Judge",
    detail:
      "Press L on the world map to see which moves the Judge has banned. A Yellow Card lets you keep fighting but can cost you Gil, items, or stats afterward; a second violation in the same fight or a knockout with a banned move earns a Red Card and sends the unit to Sprohm Prison. A Red Card for Marche ends the game.",
  },
  {
    id: "alert-pre-001-ap-gear",
    routeStopKey: "pre-001",
    category: "guide",
    title: "Learn Abilities From Gear",
    detail:
      "Earn Ability Points (AP) by finishing missions while wearing gear that teaches your job an ability, such as a White Staff for a White Mage's Cure. When the ability's bar fills, you can keep using it without that gear.",
  },
  {
    id: "alert-001-mission-items",
    routeStopKey: "001",
    category: "warning",
    title: "Keep Your Mission Items",
    detail:
      "Mission Items go in a separate 64-slot bag; some open new missions, and others are used up when you take a job. Never throw away a one-time Mission Item: if the bag fills up, make room only with something you know you can get again.",
    recovery: "permanent",
  },
  {
    id: "alert-post-001-dispatch-intro",
    routeStopKey: "post-001",
    category: "guide",
    title: "Send a Clan Member on a Dispatch Mission",
    detail:
      "Look for the scroll icon at the Pub: on a Dispatch Mission, you send one clan member away for the listed days or battles instead of fighting the mission yourself. Dueling Sub (#115) needs a Soldier; pick one who jumps on the selection screen, since walking and kneeling mean lower odds of success.",
  },
  {
    id: "alert-post-001-save-snow-in-lutia",
    routeStopKey: "post-001",
    category: "warning",
    title: "Leave Snow in Lutia for Later",
    detail:
      "If you are collecting everything, do not finish Snow in Lutia (#044) yet. Leave it on the Pub list and finish Thesis Hunt (#002) first; the next stop shows you how to make the most of this one-time fight.",
  },
  {
    id: "alert-post-002-blue-magic-intro",
    routeStopKey: "post-002",
    category: "guide",
    title: "Learn Blue Magic From Monsters",
    detail:
      "After the 10-battle shop upgrade, buy a Blue Saber and master Learning (400 AP) as a Human Blue Mage, then equip it so that unit learns a monster spell when it lands on them. A Nu Mou Beastmaster can use Control to make a monster use the spell on your learner; equip an instrument that teaches Control for that monster's family, such as War Trumpet for Goblins.",
  },
  {
    id: "alert-post-002-monster-capture-intro",
    routeStopKey: "post-002",
    category: "guide",
    title: "Catch Monsters for the Monster Bank",
    detail:
      "Equip a Ranger Bow on a Hunter to use Capture, then lower the monster's HP while leaving at least one other enemy alive. Keep the target awake and uncharmed; after a successful catch, visit it at the Monster Bank in Cyril.",
  },
  {
    id: "alert-post-001-goblin-punch-blowup",
    routeStopKey: "post-002",
    category: "blue-magic",
    title: "Catch a Goblin and Learn Goblin Punch Before They Disappear",
    detail:
      "Catch a Goblin before finishing #032, #037, #044, #049, and #055. The Goblin in White Flowers (#055) has no action abilities, so learn Goblin Punch in one of the other four fights first. For Blowup, bring a Bomb to critical HP and box it in beside your learner so it uses the move on its own. Control cannot make it use Blowup.",
    recovery: "permanent",
  },
  {
    id: "alert-post-002-pub-queue",
    routeStopKey: "post-002",
    category: "warning",
    title: "A Missing Pub Posting May Be Waiting in the Queue",
    detail:
      "The game tracks up to 64 eligible jobs, but the Pub only shows up to 16 at once (including accepted jobs). Check the posting month and town, then finish a listed job or accept and cancel a low-priority one to free a slot. Most listings cycle through 40 days posted and 20 days off; travel a short loop and recheck while watching accepted deadlines. Fees here are base prices: an unfreed town adds 50%, while liberated town Pubs can give a turf discount.",
    recovery: "recoverable",
  },
  {
    id: "alert-post-002-dispatch-steal-setup",
    routeStopKey: "post-002",
    category: "guide",
    title: "Train a Thief for Early Steals",
    detail:
      "Choose Dispatch Missions that raise Negotiation if you want the Cinquedea at Negotiation Lv. 30. It teaches Steal: Ability, which lets your Thief copy Steal: Weapon from the enemy Thief in Wanted! (#027). If a dispatch lists a required or forbidden job, check it before paying the fee.",
  },
  {
    id: "alert-post-003-mythril-pick",
    routeStopKey: "post-003",
    category: "warning",
    title: "Keep the Mythril Pick for Goblin Town",
    detail:
      "Send #167 Mad Alchemist after #003 and keep the only Mythril Pick. #145 Goblin Town consumes it in the next window; its Monster Guide pays for another mission. Do not discard either item when the mission-item bag fills.",
    recovery: "permanent",
  },
  {
    id: "alert-post-003-lv3-defless",
    routeStopKey: "004",
    category: "blue-magic",
    title: "Learn LV3 Def-Less by Lv. 48",
    detail:
      "Use Beastmaster Control (Bug) to make an Antlion or Jawbreaker cast the spell on your Human with Learning. It only lands at levels divisible by 3, so Lv. 48 is your last chance before the Lv. 50 cap.",
    recovery: "permanent",
  },
  {
    id: "alert-006-card-shop",
    routeStopKey: "006",
    category: "law",
    title: "Use Law Cards and Antilaws",
    detail:
      "Keep Ezel alive in #006, then visit his Card Shop in Cadoan to trade cards. In battle, a white Law Card adds a ban; a dark Antilaw removes a ban, and ranked Antilaws remove all bans of their rank.",
  },
  {
    id: "alert-post-006-pub-cycle",
    routeStopKey: "post-006",
    category: "law",
    title: "Visit Ezel and Rotate the Pub List",
    detail:
      "If a mission is missing, check its town and month, then finish or cancel another job to make room. At Ezel's Card Shop, stock up on Antilaws. During an ally's turn in battle, press B, then Start, and choose Law Cards to add or remove a Law.",
    recovery: "recoverable",
  },
  {
    id: "alert-post-011-jagd-warning",
    routeStopKey: "post-011",
    category: "warning",
    title: "Jagd Dorsa: Revive Everyone Before You Win",
    detail:
      "Visit the Pub in Baguba Port to meet Nono, then place Jagd Dorsa; a Jagd has no Judges, no Laws, and no way to flee. Revive every knocked-out ally before the fight ends or they are lost for good; if that ally is Marche, it's Game Over.",
    recovery: "permanent",
  },
  {
    id: "alert-post-013-adaman-alloy",
    routeStopKey: "post-013",
    category: "warning",
    title: "Reserve Both Adaman Alloys",
    detail:
      "Run repeatable #207 Metal Hunt for two Adamantites, then send #131 at Smithing Lv. 15 for the first Adaman Alloy. Give one Alloy to #285 Blade & Turtle (with a Broken Sword) and the other to #297 Armor & Turtle (with a Rat Tail). #184 Adaman Order after #087 is the only other Alloy. Keep both; losing one prevents a numbered clear.",
    recovery: "permanent",
  },
  {
    id: "alert-post-019-sword-reserves",
    routeStopKey: "post-019",
    category: "warning",
    title: "Do Not Mix Up Rusty, Broken, and Bent Swords",
    detail:
      "Save the Rusty Sword from #155 for #290 or #098; #188 supplies the second. Save the Broken Sword from #156 for #289 or #285; #189 supplies the second. Reserve the Bent Sword from #157 for #286 or #097; #190 supplies the second. These rewards do not repeat. If a job needs the second copy, return after the finale rather than discarding any sword.",
    recovery: "permanent",
  },
  {
    id: "alert-post-006-lini-eldena",
    routeStopKey: "post-006",
    category: "recruit",
    title: "Do NOT Discard The Hero Gaol (#062) or Spend Elda's Cup (#123)!",
    detail:
      "Get The Hero Gaol in Cadoan’s #062, examine it in the mission-item menu and select it on eligible missions for Lini. Finish #172 Frozen Spring for Dragon Bone, then #123 Hungry Ghost for Elda’s Cup. Take the Cup by itself into eligible missions with a free clan slot until Eldena joins. Do this before accepting #168 Caravan Guard, which consumes it.",
    recovery: "permanent",
  },
  {
    id: "alert-007-mighty-guard",
    routeStopKey: "007",
    category: "blue-magic",
    title: "Mighty Guard Requires Beastmaster Control (Dragon) or Charm",
    detail:
      "The Icedrake in #007 Diamond Rain only casts Mighty Guard on enemy allies — equip Earth Bell (Tier 1) on a Beastmaster to order it onto your Blue Mage with Learning.",
    recovery: "recoverable",
  },
  {
    id: "alert-post-007-blue-setup",
    routeStopKey: "post-007",
    category: "blue-magic",
    title: "Inline Blue Magic Setups: Night, Bad Breath & Guard-Off",
    detail:
      "Learn Night from Lamia and Bad Breath from Malboro or Big Malboro. Protect your healer and other allies, not the Blue Mage with Learning equipped: remove Sleep immunity for Night and status immunity or Astra for Bad Breath so the ailments land. Have your healer use Esuna afterward. Learn Guard-Off from Firewyrm (Beastmaster Control (Dragon) or a natural cast).",
    recovery: "recoverable",
  },
  {
    id: "alert-008-charm-law",
    routeStopKey: "008",
    category: "law",
    title: "Law Card Tip: Forbid Charm to Lock Down All 8 Ultima Crystals",
    detail:
      "Ultima Crystals only cast Logos (range 1–3 plus 1-tile splash, which inflicts Charm). Entering #008 Hot Awakening on a Charm-forbidden Law day completely shuts them down!",
    recovery: "recoverable",
  },
  {
    id: "alert-post-008-last-goblin",
    routeStopKey: "post-008",
    category: "capture",
    title: "Last Blue Goblin Window (#032 Tower Ruins)",
    detail:
      "#032 Tower Ruins is the final finite Blue Goblin mission in the route. Confirm BOTH Goblin (Monster Bank capture — never asleep, charmed, or last enemy!) and Goblin Punch (Blue Magic) before clearing #032.",
    recovery: "permanent",
  },
  {
    id: "alert-009-cinquedea",
    routeStopKey: "009",
    category: "steal",
    title: "Hidden Cinquedea Steal (Thief · Teaches Steal: Ability)",
    detail:
      "Use Sensor or Mog Peek to confirm what is hidden. Steal the Thief’s equipped Zorlin Shape first, let him use Item to equip Cinquedea, then steal again before the last KO. Backup routes exist via Negotiation Lv. 30, 2 Woods + 2 Sands Treasure Hunt, or Catch (Lv. 35–39).",
    recovery: "recoverable",
  },
  {
    id: "alert-010-babus-steals",
    routeStopKey: "010",
    category: "steal",
    title: "Priority Steals Before Defeating Babus",
    detail:
      "Steal from Babus (Lotus Mace, Mirage Vest, rare Aegis Shield), the Alchemist (Mandragora, hidden rare Cactus Stick), and the Gunner (Stopshot ability) before ending the mission.",
    recovery: "recoverable",
  },
  {
    id: "alert-011-thundrake-warning",
    routeStopKey: "011",
    category: "capture",
    title: "Finite Thundrake Capture — Does NOT Teach Dragon Force Here!",
    detail:
      "Bring a Hunter with Capture: Thundrakes only exist in 5 capturable missions (#011, #022, #031, #066, #102). Note that #011 Pale Company's and #022 To Ambervale's Thundrakes are capture-only and DO NOT know Dragon Force.",
    recovery: "permanent",
  },
  {
    id: "alert-012-jagd-permadeath-tulwar",
    routeStopKey: "012",
    category: "steal",
    title: "Steal the Hidden Tulwar",
    detail:
      "Steal the Blue Mage's equipped weapon and let him take a turn to equip the hidden Tulwar. Take it before winning; the Perfect Ivalice map doesn't have the Treasure Hunt that gives you another copy. You can also take his Mirage Vest or steal the Ninja's Genji Armlets, Dark Gear, and Petalchaser.",
    recovery: "conditional",
  },
  {
    id: "alert-post-012-dragon-force",
    routeStopKey: "post-012",
    category: "blue-magic",
    title: "Finite Dragon Force Teachers (#031, #034, #066, #079, #088, #102)",
    detail:
      "Dragon Force disappears once its 6 finite missions are cleared! Use Beastmaster Control (Dragon) or Charm on Thundrakes in #066 & #102 (capturable) or #034, #079 & #088 (class-ribbon, non-capturable). In #031 Ruby Red, learn it from the enemy Human Blue Mage — its Thundrake is capture-only!",
    recovery: "permanent",
  },
  {
    id: "alert-013-bounty-steals",
    routeStopKey: "013",
    category: "steal",
    title: "Steal Rubber Suit & Hidden Gupti Aga (Red Mage) + Vigilante (Paladin)",
    detail:
      "Rubber Suit has only 4 finite combat steals (#013, #019, #023, #J03) plus the 3-Towns Treasure Hunt (Cadoan #24). Grab the Red Mage's hidden Gupti Aga and Paladin's Vigilante too.",
    recovery: "conditional",
  },
  {
    id: "alert-post-013-iceprism",
    routeStopKey: "post-013",
    category: "warning",
    title: "Permanent Exclusive: Negotiate With Cyril Ice in #109 Snow Fairy!",
    detail:
      "Run repeatable #225 Malboro Hunt first to stock Cyril Ice, then NEGOTIATE in #109 Snow Fairy to receive the Iceprism Greatsword. Choosing combat permanently locks out Iceprism in single-player!",
    recovery: "permanent",
  },
  {
    id: "alert-014-zeus-mace",
    routeStopKey: "014",
    category: "steal",
    title: "Hidden Zeus Mace Steal (Alchemist)",
    detail:
      "Steal the Alchemist's hidden Zeus Mace before Ritz & Shara defeat it. Only single-player backups are the postgame #J01 Sage hidden steal or a 2 Fields + 2 Mountains Treasure Hunt (Ozmonfield #23).",
    recovery: "conditional",
  },
  {
    id: "alert-015-solo-babus",
    routeStopKey: "015",
    category: "steal",
    title: "Battle 1 Genji Armor (Templar) + Battle 2 Solo Marche Babus Steals!",
    detail:
      "Steal Genji Armor from the Battle 1 Templar carrying Dragon Whisker (finite steals + 2W+2C Treasure Hunt only). Battle 2 is Marche SOLO vs. Babus — equip Steal: Armor / Steal: Weapon on Marche before starting #015 if you want Lordly Robe and Lotus Mace early!",
    recovery: "conditional",
  },
  {
    id: "alert-post-015-cheney-sflare",
    routeStopKey: "post-015",
    category: "recruit",
    title: "Save the Snake Shield for Cheney",
    detail:
      "Never discard the Snake Shield from Hundred-Eye (#165). There is no replacement, and you need it to recruit Cheney.",
    recovery: "permanent",
  },
  {
    id: "alert-post-016-galmia-shoes",
    routeStopKey: "post-016",
    category: "warning",
    title: "Permanent Map-Layout Exclusive: Place Gotor Sands at Slot #2 (Galmia Shoes)",
    detail:
      "Galmia Shoes has NO shop, steal, Catch, or random reward source in single-player — placing 3 Sands around one spot (Gotor Sands #2 in Perfect Ivalice) is the ONLY way to obtain it!",
    recovery: "permanent",
  },
  {
    id: "alert-017-steals",
    routeStopKey: "017",
    category: "steal",
    title: "Desert Patrol Steal Checklist",
    detail:
      "Grab Mirror Mail (Soldier), Venus Blade (Gladiator), Spring Staff & hidden Cheer Staff (Bishop), and hidden Arch Sword (Defender) before clearing.",
    recovery: "recoverable",
  },
  {
    id: "alert-018-llednar-redcard",
    routeStopKey: "018",
    category: "law",
    title: "2-Round Red-Card Window on Invincible Llednar!",
    detail:
      "Llednar is invulnerable in Battle 1 and Cid Red-Cards him automatically after ~2 rounds! Rush Hasted Thieves immediately to steal Save the Queen, Maximillian, and Bangaa Helm (second chance in #020 Battle 2). In Battle 2, equip Mistle Robe to absorb Mateus's Star Cross.",
    recovery: "recoverable",
  },
  {
    id: "alert-post-018-roulette",
    routeStopKey: "post-018",
    category: "blue-magic",
    title: "Blue Magic Setup: Survive Roulette With Angel Ring (Auto-Life)",
    detail:
      "Roulette inflicts instant KO on a random unit. Equip Angel Ring (or cast Auto-Life) on your Blue Mage with Learning so they revive immediately and retain the spell!",
    recovery: "recoverable",
  },
  {
    id: "alert-019-viera-steals",
    routeStopKey: "019",
    category: "steal",
    title: "High-Value Viera Steals (Ribbon, Masamune, Rubber Suit, Madu, Full-Life)",
    detail:
      "Equip Maintenance or disable the Sniper before Aim: Weapon/Armor breaks your gear. Steal very rare Ribbon & Rubber Suit (Elementalist), Madu & Brint Set (Red Mage — strips Doublecast!), Masamune & Genji Armlets (Assassin), Nike Bow & Bone Plate (Sniper), Mirage Vest & Full-Life (White Mage), and Cheer Staff (Summoner).",
    recovery: "conditional",
  },
  {
    id: "alert-020-materia-blade",
    routeStopKey: "020",
    category: "steal",
    title: "Battle 1 Hidden Materia Blade (Mog Knight) + Battle 2 Solo Llednar",
    detail:
      "Steal the Mog Knight's hidden Materia Blade (teaches Ultima Sword & Ultima Charge — permanent miss if skipped without 2T+2W Koringwood #17 or Lv. 40–44 Catch!), plus Life Crosier & Scorpion Tail. Battle 2 is Marche solo surviving 5 turns vs. invulnerable Llednar (steal his gear if missed in #018).",
    recovery: "permanent",
  },
  {
    id: "alert-post-020-quin",
    routeStopKey: "post-020",
    category: "recruit",
    title: "One-Shot Permanent Recruit: SAVE Before #063 Missing Prof (Quin)!",
    detail:
      "Missing Prof (#063) is Quin's ONLY recruitment chance. Save before starting and reset if Quin does not offer to join after victory!",
    recovery: "permanent",
  },
  {
    id: "alert-021-law-card",
    routeStopKey: "021",
    category: "law",
    title: "Law Card Tip: Ban Color Magic or Skills + Steal Orichalcum",
    detail:
      "Ban Color Magic to restrict the Blue Mage, or Skills to restrict the Giga Flare Sage. Plan a legal healing command before adding a ban. Steal Orichalcum (Juggler), Mirage Vest, Bone Plate, and Scorpion Tail.",
    recovery: "recoverable",
  },
  {
    id: "alert-post-022-resistance-r4",
    routeStopKey: "post-022",
    category: "law",
    title: "Negotiate With Phoenix Down in #106 Resistance (R4 Antilaw + Ezel Prereq)",
    detail:
      "Trade a Phoenix Down during #106 Resistance to earn the one-time R4 Antilaw card (winning by combat gives R3 Antilaw). Clearing #106 is also required to unlock Ezel’s recruitment.",
    recovery: "conditional",
  },
  {
    id: "alert-023-dont-ko-ritz",
    routeStopKey: "023",
    category: "steal",
    title: "DO NOT Defeat Ritz First + Ban Missiles Law Card!",
    detail:
      "Defeating Ritz ends #023 immediately! Use a Missile-ban Law Card (or Maintenance) so Shara cannot permanently destroy your gear with Aim: Weapon or Aim: Armor. Steal from the Summoner (Silver Coat — sole backup is 4-Woods Treasure Hunt — plus Nirvana Staff), Assassin (Rubber Suit, Max's Oathbow), Shara (Seventh Heaven, Galmia Set, Ribbon), and Ritz (Femme Fatale, Brint Set, Ribbon) BEFORE defeating Ritz.",
    recovery: "conditional",
  },
  {
    id: "alert-post-023-ezel-ponr",
    routeStopKey: "post-023",
    category: "recruit",
    title: "Recommended Pre-Finale Recruit: Ezel (Reconciliation)",
    detail:
      "Clear #106 Resistance and #056 New Antilaw, choose Gossip at Cadoan’s Card Shop again, and accept Reconciliation from the Pub. Recruiting Ezel before #024 helps in the finale, but the quest stays open in the postgame.",
    recovery: "recoverable",
  },
  {
    id: "alert-024-steals-not-saved",
    routeStopKey: "024",
    category: "warning",
    title: "Royal Valley: You Cannot Keep Stolen Gear",
    detail:
      "The save you get after Royal Valley (#024) does not keep equipment stolen in any of its three fights. Spend those turns on winning instead.",
    recovery: "not-saved",
  },
  {
    id: "alert-post-024-bervenia-save",
    routeStopKey: "post-024",
    category: "warning",
    title: "Save Before #087 Free Bervenia! & Keep 1 Open Clan Slot for Postgame Recruits",
    detail:
      "Save before taking #087 Free Bervenia! for fast retries (the old rumor that failing permanently locks it out is false — it repeats in Cyril after a 5-day timeout once other Free-Area missions are cleared). Finish the remaining turf dispatches and read Gukko’s Return first. Leave at least one clan slot open for the postgame recruits, and do not run the two recruitment dispatches together.",
    recovery: "conditional",
  },
];

export type BossQuickCardEntry = {
  id: string;
  missionNumber: number;
  bestiaryId: string;
  phaseLabel?: string;
  weakness: string;
  immuneOrAbsorb: string;
  mustStealOrBlueMagic: string;
  strategy: string;
  killMoveWarning: string;
  recovery: RecoveryStatus;
  spoilerGated?: boolean;
};

export const BOSS_QUICK_CARDS: readonly BossQuickCardEntry[] = [
  {
    id: "boss-005-famfrit",
    missionNumber: 5,
    bestiaryId: "famfrit",
    phaseLabel: "Moogle Totema",
    weakness: "Vulnerable to Sleep (neutral to all elements)",
    immuneOrAbsorb: "Immune to instant KO, Petrify, and Charm",
    mustStealOrBlueMagic: "Capture Ahriman / Floateye later; no boss steals",
    strategy: "Eliminate the left Ahriman immediately, spread out, and burst Famfrit with Combos (objective: Defeat Boss).",
    killMoveWarning: "Left Ahriman casts Roulette (random instant KO); Famfrit uses Breath of God AoE, Demi & Counter.",
    recovery: "recoverable",
  },
  {
    id: "boss-008-ultima",
    missionNumber: 8,
    bestiaryId: "ultima-crystal",
    phaseLabel: "Nu Mou Totema · 8 Stationary Crystals",
    weakness: "None (0 Move / 0 Evade — guaranteed hit rate)",
    immuneOrAbsorb: "No elemental immunities",
    mustStealOrBlueMagic: "None — clear all 8 stationary crystals",
    strategy: "Enter on a Charm-forbidden Law day to lock down Logos completely, or snipe from Range 4+ / summon Famfrit (10 JP).",
    killMoveWarning: "Logos hits Range 1–3 (+1-tile splash), inflicting Charm and lowering Attack & Magic Power.",
    recovery: "recoverable",
  },
  {
    id: "boss-010-babus",
    missionNumber: 10,
    bestiaryId: "babus",
    phaseLabel: "Runeseeker Boss",
    weakness: "None (vulnerable to Silence / Stop once stripped)",
    immuneOrAbsorb: "Counter reaction & Weapon Def+",
    mustStealOrBlueMagic: "Babus: Lotus Mace, Mirage Vest, rare Aegis Shield · Alchemist: Mandragora, hidden Cactus Stick · Gunner: Stopshot",
    strategy: "Wear Fire protection (Blaze Robe/Flame Shield) and Stop immunity (Dark Gear/Star Armlet/Astra). Complete steals before defeating Babus.",
    killMoveWarning: "Explode (heavy Fire AoE), Stillness (Stop), Quarter (25% HP cut), and Counter in melee.",
    recovery: "recoverable",
  },
  {
    id: "boss-011-adrammelech",
    missionNumber: 11,
    bestiaryId: "adrammelech",
    phaseLabel: "Bangaa Totema + 3 Dragons",
    weakness: "None (flanking Dragons have standard elemental counters)",
    immuneOrAbsorb: "Counter reaction; Lightspeed ignores your reactions",
    mustStealOrBlueMagic: "CAPTURE finite Thundrake (1 of 5 chances! Note: this Thundrake does NOT teach Dragon Force)",
    strategy: "Never line up units in front of Firestream or Breath cones. Wear Fire-absorbing gear, Disable/Blind Dragons, capture Thundrake, then burst Adrammelech.",
    killMoveWarning: "Firestream line AoE (~2× Famfrit's Breath of God), Howl of Rage (Speed↓), Soul Sphere (MP drain).",
    recovery: "permanent",
  },
  {
    id: "boss-015-babus-exodus",
    missionNumber: 15,
    bestiaryId: "exodus-fruit",
    phaseLabel: "Battle 2 · Solo Marche vs. Babus & 8 Exodus Fruits",
    weakness: "Fruits have 0 Move / 0 Evade and fall in 1–2 hits",
    immuneOrAbsorb: "Babus carries Counter & Weapon Def+",
    mustStealOrBlueMagic: "Battle 1 Templar: Genji Armor · Battle 2 Babus (Solo Marche): Lordly Robe & Lotus Mace",
    strategy: "Equip Thief/Steal + Fire/Stop protection on Marche BEFORE starting #015. Steal from Babus, KO Babus first, then sweep all 8 stationary Fruits.",
    killMoveWarning: "Solo Marche has no party healer — Babus's Explode (Fire AoE) and Stillness (Stop) can end the run if unprotected.",
    recovery: "conditional",
  },
  {
    id: "boss-018-llednar",
    missionNumber: 18,
    bestiaryId: "llednar",
    phaseLabel: "Battle 1 · Invincible 2-Round Survival",
    weakness: "Invincible (takes 0 HP damage)",
    immuneOrAbsorb: "Complete damage invulnerability until Cid's Red Card",
    mustStealOrBlueMagic: "RUSH STEAL: Save the Queen, Maximillian, Bangaa Helm before Cid Red-Cards Llednar (~2 rounds)!",
    strategy: "Do NOT try to kill enemies — haste Thieves forward on Turn 1 to strip Llednar before Cid automatically banishes him.",
    killMoveWarning: "Abyss (Poison), Life Render (Doom), Ripcircle/Furycircle AoE; Titanias cast LV?D Holy.",
    recovery: "recoverable",
    spoilerGated: true,
  },
  {
    id: "boss-018-mateus",
    missionNumber: 18,
    bestiaryId: "mateus",
    phaseLabel: "Battle 2 · Human Totema + 4 Vampires",
    weakness: "Vampires are weak to Holy (instant wipe with Phoenix / Full-Life)",
    immuneOrAbsorb: "Vampires absorb Dark; Mateus has high HP & 400+ ATK",
    mustStealOrBlueMagic: "Blue Magic: LV? S-Flare (match ones-digit level to Vampire)",
    strategy: "Equip Mistle Robe / Chameleon Robe / Vitanova so map-wide Star Cross HEALS your party! Wipe Vampires with Phoenix/Full-Life, cast Protect/Shell, and focus Mateus.",
    killMoveWarning: "Map-wide Holy Star Cross, Breath of God, Spellbind (Slow), plus Vampire LV? S-Flare & Zombify.",
    recovery: "recoverable",
    spoilerGated: true,
  },
  {
    id: "boss-020-llednar",
    missionNumber: 20,
    bestiaryId: "llednar",
    phaseLabel: "Battle 2 · Invincible Solo Marche (5-Turn Survival)",
    weakness: "Invincible (survive 5 turns to clear)",
    immuneOrAbsorb: "Complete damage invulnerability",
    mustStealOrBlueMagic: "Battle 1 Mog Knight: HIDDEN Materia Blade (permanent risk!) · Battle 2 Llednar: Save the Queen, Maximillian, Bangaa Helm",
    strategy: "In Battle 1, steal hidden Materia Blade before winning. In Battle 2, equip Dash Boots / Steal on Marche, grab any missed Llednar gear, then kite at maximum range.",
    killMoveWarning: "Close-range Omega deals 200% weapon damage; keep maximum distance after stealing.",
    recovery: "permanent",
    spoilerGated: true,
  },
  {
    id: "boss-023-ritz-shara",
    missionNumber: 23,
    bestiaryId: "ritz",
    phaseLabel: "Clan Ritz · Defeat Boss Ends Battle Immediately",
    weakness: "Ritz loses status immunity once Ribbon is stolen",
    immuneOrAbsorb: "Ritz & Shara wear Ribbons (full status immunity until stolen); Ritz has Doublecast",
    mustStealOrBlueMagic: "BEFORE defeating Ritz: Ritz (Femme Fatale, Brint Set, Ribbon) · Shara (Seventh Heaven, Galmia Set, Ribbon) · Summoner (Silver Coat — finite!, Nirvana Staff) · Assassin (Rubber Suit, Max's Oathbow)",
    strategy: "Enter with a Missile-ban Law Card (or Maintenance) so Shara cannot destroy gear! Cast Carbuncle (Reflect) to bounce Ritz's Red Magic and leave Ritz alive until every rare item is stolen.",
    killMoveWarning: "Defeating Ritz ends #023 on the spot; Shara's Aim: Weapon and Aim: Armor permanently break gear; Assassin Last Breath causes instant KO.",
    recovery: "conditional",
    spoilerGated: true,
  },
  {
    id: "boss-024-remedi-ligrim",
    missionNumber: 24,
    bestiaryId: "li-grim",
    phaseLabel: "3-Battle Finale · Llednar → Queen Remedi → Li-Grim",
    weakness: "Queen Remedi is pure melee and neutral to all elements (Reflex / Strikeback shuts her down completely!)",
    immuneOrAbsorb: "Li-Grim absorbs Holy",
    mustStealOrBlueMagic: "DO NOT STEAL: Battle 1 Llednar steals (Excalibur / Peytral) are NOT saved on the postgame file!",
    strategy: "Battle 1: Cid strips Llednar's barrier — burst him down. Battle 2: Ignore Famfrit/Adrammelech Dephs, apply Guard-Off, and focus Remedi with Reflex/Strikeback. Battle 3: Wear Mistle Robe (absorbs Mateus Deph Star Cross), ignore Dephs, unleash saved Totemas & Combos on Li-Grim.",
    killMoveWarning: "Li-Grim's Genesis: Lawshift randomizes all Laws mid-battle; Amber Gleam dispels buffs; Wicca: Omega (200% hit) & Alpha/Magi heavy AoE.",
    recovery: "not-saved",
    spoilerGated: true,
  },
];

export type PreCutoffGateDef = {
  id: string;
  routeStopKey: string;
  title: string;
  shortCutoffLabel: string;
  isHardPointOfNoReturn?: boolean;
  fromStopKey: string;
  toStopKey: string;
  permanentGoalIds: readonly string[];
  turfShopTiers: readonly TurfShopTier[];
  summary: string;
};

export const PRE_CUTOFF_GATES: readonly PreCutoffGateDef[] = [
  {
    id: "gate-post-006",
    routeStopKey: "post-006",
    title: "Before #007 Diamond Rain · Lini & Eldena Key-Item Cutoff",
    shortCutoffLabel: "Before #007 Diamond Rain (Lini & Eldena)",
    fromStopKey: "pre-001",
    toStopKey: "post-006",
    permanentGoalIds: ["lini", "eldena"],
    turfShopTiers: [],
    summary:
      "Confirm The Hero Gaol (#062) is safe for Lini and recruit Eldena with Elda's Cup (#123) before #168 Caravan Guard in the next interval permanently consumes the cup.",
  },
  {
    id: "gate-post-008",
    routeStopKey: "post-008",
    title: "Before #009 Magic Wood · Final Blue Goblin Extinction Cutoff",
    shortCutoffLabel: "Before #009 Magic Wood (Blue Goblin Extinction)",
    fromStopKey: "007",
    toStopKey: "post-008",
    permanentGoalIds: ["goblin", "goblin-punch", "eldena", "lini", "lv3-def-less"],
    turfShopTiers: [],
    summary:
      "#032 Tower Ruins is the final finite Blue Goblin mission. Lock in Goblin capture, Goblin Punch, Eldena (before #168 consumes Elda's Cup), and LV3 Def-Less (while Humans are ≤ Lv. 48).",
  },
  {
    id: "gate-post-013",
    routeStopKey: "post-013",
    title: "Before #014 Golden Clock · Iceprism Negotiation & Baguba Cutoff",
    shortCutoffLabel: "Before #014 Golden Clock (Iceprism Negotiation)",
    fromStopKey: "009",
    toStopKey: "post-013",
    permanentGoalIds: ["iceprism-sword"],
    turfShopTiers: [3],
    summary:
      "Farm Cyril Ice in #225 Malboro Hunt and negotiate in #109 Snow Fairy for the sole single-player Iceprism Greatsword before advancing.",
  },
  {
    id: "gate-post-017",
    routeStopKey: "post-017",
    title: "Before #018 Quiet Sands · Cheney, Galmia Shoes & Finite Dragon Force Cutoff",
    shortCutoffLabel: "Before #018 Quiet Sands (Cheney & Thundrake)",
    fromStopKey: "014",
    toStopKey: "post-017",
    permanentGoalIds: ["cheney", "galmia-shoes", "thundrake", "dragon-force", "lv3-def-less"],
    turfShopTiers: [4, 5, 6],
    summary:
      "Confirm Cheney (keep Snake Shield from #165), Galmia Shoes (Gotor Sands #2 3-Sands Treasure Hunt), finite Thundrake capture, and Dragon Force before entering #018 Quiet Sands's two-part battle.",
  },
  {
    id: "gate-post-020",
    routeStopKey: "post-020",
    title: "Before #021 Hidden Vein · Quin One-Shot Recruit & Materia Blade Cutoff",
    shortCutoffLabel: "Before #021 Hidden Vein (Quin #063 & Materia Blade)",
    fromStopKey: "018",
    toStopKey: "post-020",
    permanentGoalIds: ["quin", "materia-blade"],
    turfShopTiers: [7, 8],
    summary:
      "Missing Prof (#063) is Quin's ONLY recruitment chance (save and reset if needed), and #020 Battle 1 holds the hidden Materia Blade steal. In True 100%, check Cyril's Tier 7 Estreledge & Tier 8 Temple Cloth too.",
  },
  {
    id: "gate-post-023",
    routeStopKey: "post-023",
    title: "Pre-Finale Prep · Before #024 Royal Valley (Ezel & No-Keep Steals)",
    shortCutoffLabel: "Before #024 Royal Valley · Pre-Finale Prep",
    isHardPointOfNoReturn: true,
    fromStopKey: "021",
    toStopKey: "post-023",
    permanentGoalIds: [
      "quin",
      "cheney",
      "eldena",
      "lini",
      "iceprism-sword",
      "galmia-shoes",
      "goblin",
      "goblin-punch",
      "thundrake",
      "dragon-force",
      "lv3-def-less",
      "materia-blade",
    ],
    turfShopTiers: [9, 10, 11, 12],
    summary:
      "Recruiting Ezel via Reconciliation at Koringwood before entering Ambervale helps in the finale (it also remains available in the postgame, with no pre-#024 lockout). Gear stolen inside #024 is not kept on the clear save.",
  },
  {
    id: "gate-post-024",
    routeStopKey: "post-024",
    title: "Endgame Clan Completion · Before Cid (#J01) & True 100% Seal",
    shortCutoffLabel: "Endgame Cleanup · All 300 Missions & Cid (#J01)",
    fromStopKey: "024",
    toStopKey: "post-024",
    permanentGoalIds: [
      "quin",
      "cheney",
      "eldena",
      "lini",
      "iceprism-sword",
      "galmia-shoes",
      "goblin",
      "goblin-punch",
      "thundrake",
      "dragon-force",
      "lv3-def-less",
      "materia-blade",
    ],
    turfShopTiers: [13],
    summary:
      "Save before #087 Free Bervenia!, complete all 300 numbered missions to unlock Cid (#J01), recruit postgame allies (Ritz, Babus, Shara, Cid), and unlock Cyril's 30-turf Elixir.",
  },
];

export const PERMANENT_BLUE_MAGIC_NAMES: Readonly<Record<string, true>> = {
  "Goblin Punch": true,
  "Dragon Force": true,
  "LV3 Def-Less": true,
};

export const PERMANENT_CAPTURE_NAMES: Readonly<Record<string, true>> = {
  Goblin: true,
  Thundrake: true,
};

export function getGoalRecovery(goal: Pick<AcquisitionGoal, "group" | "missability">): RecoveryStatus {
  if (goal.group === "permanent" || goal.missability === "permanent") return "permanent";
  if (goal.missability === "recoverable") return "recoverable";
  return "conditional";
}

export function getBlueMagicRecovery(spellName: string): RecoveryStatus {
  return Object.hasOwn(PERMANENT_BLUE_MAGIC_NAMES, spellName) ? "permanent" : "recoverable";
}

export function getCaptureRecovery(monsterName: string): RecoveryStatus {
  return Object.hasOwn(PERMANENT_CAPTURE_NAMES, monsterName) ? "permanent" : "recoverable";
}

export const SHOP_WINDOWS_BY_STOP: ReadonlyMap<string, readonly InlineShopWindow[]> = (() => {
  const map = new Map<string, InlineShopWindow[]>();
  for (const windowEntry of INLINE_SHOP_WINDOWS) {
    const list = map.get(windowEntry.routeStopKey);
    if (list) list.push(windowEntry);
    else map.set(windowEntry.routeStopKey, [windowEntry]);
  }
  return map;
})();

export const ALERTS_BY_STOP: ReadonlyMap<string, readonly RouteTacticalAlert[]> = (() => {
  const map = new Map<string, RouteTacticalAlert[]>();
  for (const alert of ROUTE_TACTICAL_ALERTS) {
    const list = map.get(alert.routeStopKey);
    if (list) list.push(alert);
    else map.set(alert.routeStopKey, [alert]);
  }
  return map;
})();

export const BOSS_CARDS_BY_MISSION: ReadonlyMap<number, readonly BossQuickCardEntry[]> = (() => {
  const map = new Map<number, BossQuickCardEntry[]>();
  for (const card of BOSS_QUICK_CARDS) {
    const list = map.get(card.missionNumber);
    if (list) list.push(card);
    else map.set(card.missionNumber, [card]);
  }
  return map;
})();

export const CUTOFF_GATE_BY_STOP: ReadonlyMap<string, PreCutoffGateDef> = new Map(
  PRE_CUTOFF_GATES.map((gate) => [gate.routeStopKey, gate]),
);

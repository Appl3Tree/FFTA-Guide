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
    label: "Story / Casual · Zero Missables",
    shortLabel: "Story · Zero Missables",
    description:
      "Tracks all 24 story battles (#001–#024) plus every permanent missable and Point of No Return cutoff.",
    tone: "blue",
  },
  {
    id: "platinum",
    label: "Platinum / Key Collectibles",
    shortLabel: "Platinum · Key Collectibles",
    description:
      "Tracks all 300 numbered Pub Missions (unlocking Cid #J01) plus every permanent missable and finite layout collectible.",
    tone: "gold",
  },
  {
    id: "100%",
    label: "True 100%",
    shortLabel: "True 100%",
    description:
      "Tracks all 300 Pub Missions, 20 Blue Magic spells, 20 Monster Bank captures, all 78 acquisition goals, and all 11 Turf Shop Specials (Tiers 3–13).",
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
    title: "Cyril & Sprohm Opening Shops · Tier 0 Stock",
    thresholdBadge: "Tier 0 · Start (Cyril & Sprohm)",
    thresholdKind: "start",
    townId: "cyril",
    tiers: [0],
    summary:
      "Cyril is open from the start (Human 10% weapon discount) and Sprohm opens as soon as you place slot #14 (Bangaa 10% weapon discount). Buy early job-enabling AP weapons and recovery supplies — Snowball Fight and Lizard Men!? already count as 2 of the 10 battles toward Tier 1.",
    discountNote: "Buy Human arms in Cyril and Bangaa arms in Sprohm for 10% off regular weapons.",
    recommendedBuys: [
      { item: "War Trumpet", reason: "Teaches Beastmaster Control (Goblin & Panther) — essential for learning missable Goblin Punch!" },
      { item: "Sweep Blade", reason: "Fastest AP starter for Fighter / Gladiator (Rush)." },
      { item: "Scramasax", reason: "Teaches Thief Steal: Shield (200 AP) early toward steal chains." },
      { item: "Jambiya", reason: "Teaches Thief Steal: Access. (300 AP) for early Ribbons & armlets." },
      { item: "White Staff", reason: "Teaches White Mage Cure (100 AP)." },
      { item: "Guard Staff", reason: "Teaches White Mage Protect (100 AP) & Summoner Ifrit." },
      { item: "Judge Staff", reason: "Teaches White Mage Shell (100 AP) & Bishop Aero." },
      { item: "Glass Bell", reason: "Teaches Beastmaster Control (Flan & Lamia) and Nulls Sleep." },
      { item: "Thorn Bow", reason: "Teaches Archer Aim: Legs (Immobilize) to lock down melee bosses." },
      { item: "Phoenix Down", reason: "Stock 5+ for early battles and Jagd emergencies." },
      { item: "Antidote", reason: "Cures Poison and +5 Monster Bank affection for Flankind." },
      { item: "Bandage", reason: "Cures Immobilize & Disable (Cureall later will NOT cure these)." },
      { item: "Soft", reason: "Cures Petrify and +5 affection for Antlionkind." },
    ],
  },
  {
    id: "shop-post-001-tier-1",
    routeStopKey: "post-001",
    title: "Tier 1 Shop Upgrade · Key AP & Collector Weapons",
    thresholdBadge: "Dynamic Threshold · Complete 10 Battles (All 5 Shops)",
    thresholdKind: "battles",
    tiers: [1],
    summary:
      "Tier 1 is battle-count driven — NOT tied to a fixed story mission. As soon as your clan finishes 10 total engagements (Snowball Fight and Lizard Men!? count as 2), every town shop adds these vital AP weapons.",
    recommendedBuys: [
      { item: "Blue Saber", reason: "Teaches Blue Mage Learning (400 AP) — buy immediately so Humans can learn all 20 Blue Magic!", highlight: true },
      { item: "Ranger Bow", reason: "Teaches Hunter Capture (200 AP) — buy immediately before finite Blue Goblins disappear!", highlight: true },
      { item: "Earth Bell", reason: "Teaches Beastmaster Control (Dragon, 200 AP) — use it or Charm to direct Mighty Guard (#007) and Dragon Force onto your learner.", highlight: true },
      { item: "Firewheel Rod", reason: "Teaches Time Mage Haste (200 AP) and Black Mage Fira." },
      { item: "Thunder Rod", reason: "Teaches Time Mage Reflect (300 AP) and Black Mage Thundara." },
      { item: "Sleet Rod", reason: "Teaches Time Mage Silence (200 AP) and Black Mage Blizzara." },
      { item: "Pure Staff", reason: "Teaches White Mage Esuna (200 AP) to clear status locks." },
      { item: "Bless Staff", reason: "Teaches White Mage Life (200 AP) and Bishop Dispel." },
      { item: "Satyr Flute", reason: "Nulls Charm — huge protection heading into #008 Ultima Crystal." },
      { item: "Shadow Blade", reason: "Teaches Beatdown (Fighter / Gladiator) & Mog Rush." },
      { item: "Buster Sword", reason: "Teaches Soldier/Warrior Mindbreak & Dragoon Wyrmtamer." },
      { item: "Ninja Knife", reason: "Unlocks Ninja Throw (100 AP)." },
      { item: "Murasame", reason: "Teaches Ninja Water Veil & Assassin Aphonia (Silence)." },
    ],
  },
  {
    id: "shop-post-003-tier-2",
    routeStopKey: "post-003",
    title: "Tier 2 Shop Upgrade · Steal-Prep, Hidden-Slot & Holy-Absorb Gear",
    thresholdBadge: "Dynamic Threshold · Complete 20 Battles (All 5 Shops)",
    thresholdKind: "battles",
    tiers: [2],
    summary:
      "Tier 2 unlocks across all town shops as soon as your clan completes 20 total battles. Grab Thief steal gear, hidden-item scanners, and Holy-absorbing armor before midgame bosses.",
    recommendedBuys: [
      { item: "Rondell Dagger", reason: "Teaches Thief Steal: Armor (300 AP) & Nulls Immobilize/Disable — essential for Babus, Llednar & Ritz!", highlight: true },
      { item: "Kard", reason: "Teaches Thief Steal: Helm (300 AP) — use it for Llednar’s Bangaa Helm. For Ribbons, bring Jambiya’s Steal: Access.", highlight: true },
      { item: "Burglar Sword", reason: "Teaches Soldier Sensor (300 AP) to inspect hidden enemy steal slots.", highlight: true },
      { item: "Paraiba Blade", reason: "Teaches Mog Knight Mog Peek (300 AP) to inspect hidden enemy steal slots." },
      { item: "Mistle Robe", reason: "Absorbs Holy & Nulls KO — turns Mateus's Star Cross into a party heal and blocks Assassin Last Breath!", highlight: true },
      { item: "Garnet Staff", reason: "Teaches Summoner Carbuncle (party Reflect) & Bishop Barrier." },
      { item: "Cure Staff", reason: "Teaches White Mage/Bishop Cura (200 AP)." },
      { item: "Dash Boots", reason: "Move +1 for Thieves rushing Llednar in #018 or closing on mages." },
      { item: "Fortune Ring", reason: "Nulls Sleep & Doom (never discounted)." },
      { item: "Scarab", reason: "Nulls Immobilize, Disable & Frog (never discounted)." },
      { item: "Lohengrin", reason: "Teaches Templar Haste (200 AP) & Defender Aura." },
      { item: "Twin Bow", reason: "Teaches Sniper Doubleshot (300 AP) & Hunter Advice." },
      { item: "Heaven's Cloud", reason: "Absorbs Holy & teaches Ninja Unspell." },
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
      "Clearing #006 Antilaws opens Ezel's Card Shop in Cadoan to exchange Law and Antilaw cards (and later Gossip for Ezel's Reconciliation before #024). Cadoan's regular shop (Nu Mou 10% weapon discount) opens by #007 Diamond Rain and hosts the 15-turf & 26-turf specials.",
    discountNote: "Nu Mou 10% discount on staves, rods, maces & instruments. Turf specials never receive discounts.",
    recommendedBuys: [
      { item: "Star Armlet", reason: "Tier 4 (15 turfs · 15,000 Gil): Nulls Stop & Slow — shuts down Babus's Stillness!", highlight: true },
      { item: "Tiptaptwo", reason: "Tier 11 (26 turfs · 27,000 Gil): Knife with Speed +15 & Nulls Slow." },
    ],
    turfSpecialTiers: [4, 11],
    extraNotes: [
      "Visit Ezel's Card Shop whenever you need Antilaw cards or want to bank Law Cards (like forbidding Missiles in #023 or Charm in #008).",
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
    title: "Endgame 30-Turf Mastery · Tier 13 Cyril Elixir & Full Turf Special Ledger",
    thresholdBadge: "Tier 13 · Control All 30 Turfs (Cyril Shop)",
    thresholdKind: "turfs",
    townId: "cyril",
    tiers: [13],
    summary:
      "Holding all 30 turfs unlocks Cyril's final Tier 13 special: infinite Elixirs (20,000 Gil — full HP/MP restore and +10 Monster Bank affection up to 100). Verify every earlier turf special (Tiers 3–13) while you control all 30 areas.",
    recommendedBuys: [
      { item: "Elixir", reason: "Tier 13 · Cyril (30 turfs · 20,000 Gil): Full HP/MP recovery & fastest Monster Bank affection booster.", highlight: true },
      { item: "Estreledge", reason: "Tier 7 · Cyril (22 turfs · 25,000 Gil): Confirm you picked up Cyril's 77 ATK Broadsword while holding turfs." },
    ],
    turfSpecialTiers: [13],
    checkableTurfTiers: [13],
  },
];

export type RouteAlertCategory = "steal" | "law" | "blue-magic" | "capture" | "recruit" | "warning";

export type RouteTacticalAlert = {
  id: string;
  routeStopKey: string;
  category: RouteAlertCategory;
  title: string;
  detail: string;
  recovery: RecoveryStatus;
};

export const ROUTE_TACTICAL_ALERTS: readonly RouteTacticalAlert[] = [
  {
    id: "alert-post-002-pub-queue",
    routeStopKey: "post-002",
    category: "warning",
    title: "A Missing Pub Posting May Be Waiting in the Queue",
    detail:
      "The game tracks up to 64 eligible jobs but the Pub only shows up to 16, including accepted jobs. Check the posting month and town, then finish a listed job or accept and cancel a low-priority one to free a slot. Most listings cycle through 40 days posted and 20 days off; travel a short loop and recheck, watching accepted deadlines. Fees here are base prices: an unfreed town adds 50%, while liberated town Pubs can give a turf discount.",
    recovery: "recoverable",
  },
  {
    id: "alert-post-002-dispatch-steal-setup",
    routeStopKey: "post-002",
    category: "steal",
    title: "Dispatch Safely and Train an Early Weapon Thief",
    detail:
      "Before paying for a dispatch, pick a spare clanner who jumps on the selection screen; walking or kneeling signals worse odds. Match any required job, avoid a forbidden job and use recommended jobs as a bonus. Send out Negotiation-building jobs rather than grinding levels if you want an early Cinquedea at Negotiation Lv. 30. Equip it on a Thief for Steal: Ability, then copy Steal: Weapon in #027, or learn it from the Sword Breaker stolen in #026.",
    recovery: "recoverable",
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
    id: "alert-post-006-pub-cycle",
    routeStopKey: "post-006",
    category: "law",
    title: "Visit Ezel and Rotate the Pub List",
    detail:
      "If Cadoan’s Pub is full, clear or cancel a blocking posting or advance through its cooldown. Check the town and month for the missing job. At the separate Card Shop, stock the Antilaws your party will need. During battle press B, then Start → Law Cards: use an Antilaw to remove the relevant ban, or add a Law Card to limit an enemy command. Check the laws before every engagement; cards do not work in Jagds or card-banned tourneys.",
    recovery: "recoverable",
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
    id: "alert-post-001-goblin-punch-blowup",
    routeStopKey: "post-001",
    category: "blue-magic",
    title: "Finite Blue Goblins: Learn Goblin Punch & Capture Early (+ Blowup Setup)",
    detail:
      "Blue Goblins disappear permanently once #032, #037, #044, #049, and #055 are cleared — and #055 White Flowers' Lv. 7 Goblin has NO A-abilities (capture-only!). Learn Goblin Punch in #044/#037/#049/#032 using War Trumpet's Beastmaster Control (Goblin). For Blowup, Beastmaster Control CANNOT trigger it: reduce a Bomb to critical HP so it self-casts naturally on your learner.",
    recovery: "permanent",
  },
  {
    id: "alert-post-003-lv3-defless",
    routeStopKey: "post-003",
    category: "blue-magic",
    title: "Hard Level-Cap Cutoff: LV3 Def-Less (Humans Must Be ≤ Lv. 48)",
    detail:
      "Because the level cap is 50, Lv. 48 is the final multiple of 3. Any Human Blue Mage who passes Lv. 48 can NEVER learn LV3 Def-Less! Use Beastmaster Control (Bug) on an Antlion or Jawbreaker while your Human's level is divisible by 3.",
    recovery: "permanent",
  },
  {
    id: "alert-006-card-shop",
    routeStopKey: "006",
    category: "law",
    title: "Ezel's Card Shop Opens After #006 Antilaws",
    detail:
      "Keep Ezel alive during #006. Afterward, visit his Cadoan Card Shop to swap Law/Antilaw cards — stock Missile-ban and Charm-ban Law Cards for major boss fights.",
    recovery: "recoverable",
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
    title: "Law Card Cheese: Forbid Charm to Lock Down All 8 Ultima Crystals",
    detail:
      "Ultima Crystals only cast Logos (range 1–3 + 1-tile splash, inflicts Charm). Entering #008 Hot Awakening on a Charm-forbidden Law day completely shuts them down!",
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
    title: "Priority Steals Before KO'ing Babus",
    detail:
      "Strip Babus (Lotus Mace, Mirage Vest, rare Aegis Shield), the Alchemist (Mandragora, hidden rare Cactus Stick), and the Gunner (Stopshot ability) before ending the mission.",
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
    category: "law",
    title: "First Jagd Permadeath Zone + Hidden Tulwar Steal!",
    detail:
      "NO JUDGE IN JAGD DORSA: revive every KO'd ally before their 3-turn countdown expires AND before winning, or they are lost permanently! Also steal the Blue Mage's very rare hidden Tulwar (Perfect Ivalice does not place Tulwar on Treasure Hunt) plus Mirage Vest and the Ninja's Genji Armlets / Dark Gear / Petalchaser.",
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
    title: "Battle 1 Genji Armor (Paladin) + Battle 2 Solo Marche Babus Steals!",
    detail:
      "Steal Genji Armor from the Battle 1 Paladin (finite steals + 2W+2C Treasure Hunt only). Battle 2 is Marche SOLO vs. Babus — equip Steal: Armor / Steal: Weapon on Marche before starting #015 if you want Lordly Robe and Lotus Mace early!",
    recovery: "conditional",
  },
  {
    id: "alert-post-015-cheney-sflare",
    routeStopKey: "post-015",
    category: "blue-magic",
    title: "Protect Snake Shield (#165 Cheney) + LV? S-Flare Ones-Digit Setup",
    detail:
      "Never discard Snake Shield from #165 Hundred-Eye — losing it permanently blocks Cheney! For LV? S-Flare (Vampire), match your Blue Mage's ONES-DIGIT level to the Vampire's level (e.g. Lv. 22 hits Lv. 12/22/32) and equip Dark-mitigating or high-HP gear.",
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
      "Trade a Phoenix Down during #106 Resistance to earn the one-time R4 Antilaw card (winning by combat gives R3 Antilaw). Clearing #106 is also mandatory for Ezel's pre-#024 recruitment!",
    recovery: "conditional",
  },
  {
    id: "alert-023-dont-ko-ritz",
    routeStopKey: "023",
    category: "steal",
    title: "DO NOT Defeat Ritz First + Ban Missiles Law Card!",
    detail:
      "KO'ing Ritz ends #023 immediately! Use a Missile-ban Law Card (or Maintenance) so Shara cannot permanently destroy your gear with Aim: Weapon/Armor. Strip Summoner (Silver Coat — sole backup is 4-Woods Treasure Hunt! + Nirvana Staff), Assassin (Rubber Suit, Max's Oathbow), Shara (Seventh Heaven, Galmia Set, Ribbon), and Ritz (Femme Fatale, Brint Set, Ribbon) BEFORE defeating Ritz.",
    recovery: "conditional",
  },
  {
    id: "alert-post-023-ezel-ponr",
    routeStopKey: "post-023",
    category: "recruit",
    title: "HARD POINT OF NO RETURN: Recruit Ezel Before #024 Royal Valley",
    detail:
      "Clear #106 Resistance and #056 New Antilaw, choose Gossip at Cadoan’s Card Shop again, and accept Reconciliation from the Pub. Enter Koringwood with a free clan slot before going to Ambervale for #024.",
    recovery: "permanent",
  },
  {
    id: "alert-024-steals-not-saved",
    routeStopKey: "024",
    category: "warning",
    title: "Royal Valley #024 Battle 1 Steals Are NOT Retained on Your Postgame Save!",
    detail:
      "Any equipment stolen inside #024 Royal Valley (including Llednar's Excalibur, Peytral, and Genji Armlets in Battle 1) is discarded when the postgame clear file saves — do NOT waste turns stealing or count them as permanent pickups! Also prepare for Li-Grim's Genesis: Lawshift randomizing all Laws in Battle 3.",
    recovery: "not-saved",
  },
  {
    id: "alert-post-024-bervenia-save",
    routeStopKey: "post-024",
    category: "warning",
    title: "Save Before #087 Free Bervenia! & Keep 1 Open Clan Slot for Postgame Recruits",
    detail:
      "Keep a backup save before taking #087 Free Bervenia! Finish the remaining turf dispatches and read Gukko’s Return first. Leave at least one clan slot open for the postgame recruits. Do not run the two recruitment dispatches together; the postgame mission walkthrough gives the safe order.",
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
    weakness: "None (neutral to all elements)",
    immuneOrAbsorb: "Immune to Sleep & most disabling statuses",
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
    strategy: "Wear Fire protection (Blaze Robe/Flame Shield) & Stop immunity (Dark Gear/Star Armlet/Astra). Complete steals before KO'ing Babus.",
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
    mustStealOrBlueMagic: "Battle 1 Paladin: Genji Armor · Battle 2 Babus (Solo Marche): Lordly Robe & Lotus Mace",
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
    mustStealOrBlueMagic: "BEFORE KO'ing Ritz: Ritz (Femme Fatale, Brint Set, Ribbon) · Shara (Seventh Heaven, Galmia Set, Ribbon) · Summoner (Silver Coat — finite!, Nirvana Staff) · Assassin (Rubber Suit, Max's Oathbow)",
    strategy: "Enter with a Missile-ban Law Card (or Maintenance) so Shara cannot destroy gear! Cast Carbuncle (Reflect) to bounce Ritz's Red Magic and leave Ritz alive until every rare item is stolen.",
    killMoveWarning: "KO'ing Ritz ends #023 on the spot; Shara's Aim: Weapon/Armor permanently breaks gear; Assassin Last Breath instant-KOs.",
    recovery: "conditional",
    spoilerGated: true,
  },
  {
    id: "boss-024-remedi-ligrim",
    missionNumber: 24,
    bestiaryId: "li-grim",
    phaseLabel: "3-Battle Finale · Llednar → Queen Remedi → Li-Grim",
    weakness: "Queen Remedi is pure melee (Reflex / Strikeback shuts her down completely!)",
    immuneOrAbsorb: "Li-Grim absorbs Holy; Queen Remedi resists Holy/Dark",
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
      "Confirm Cheney (keep Snake Shield from #165), Galmia Shoes (Gotor Sands #2 3-Sands Treasure Hunt), finite Thundrake capture, and Dragon Force before entering Llednar & Mateus's two-part battle.",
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
    title: "HARD POINT OF NO RETURN · Before #024 Royal Valley (Ezel Cutoff)",
    shortCutoffLabel: "Before #024 Royal Valley · Ezel Cutoff",
    isHardPointOfNoReturn: true,
    fromStopKey: "021",
    toStopKey: "post-023",
    permanentGoalIds: [
      "ezel",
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
      "Finish Ezel’s Reconciliation at Koringwood before entering Ambervale. Bored! only helps after that first clear. Gear stolen in #024 is not kept on the clear save.",
  },
  {
    id: "gate-post-024",
    routeStopKey: "post-024",
    title: "Endgame Clan Completion · Before Cid (#J01) & True 100% Seal",
    shortCutoffLabel: "Endgame Cleanup · All 300 Missions & Cid (#J01)",
    fromStopKey: "024",
    toStopKey: "post-024",
    permanentGoalIds: [
      "ezel",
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

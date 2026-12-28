import {
  memo,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import {
  BookOpen,
  Briefcase,
  ChevronDown,
  Crown,
  Eye,
  EyeOff,
  KeyRound,
  MapPin,
  Package,
  Search,
  Skull,
  Sparkles,
  Store,
  TriangleAlert,
  X,
} from "lucide-react";
import { BESTIARY, BESTIARY_FAMILIES, type BestiaryEntry } from "../data/bestiary";
import { EQUIPMENT, EQUIPMENT_CATEGORIES, type EquipmentEntry } from "../data/equipment";
import { JOBS, JOB_RACES, type JobAbility, type JobEntry, type JobRace } from "../data/jobs";
import {
  SHOP_NOTES,
  SHOP_UPGRADE_TIERS,
  TOWN_SHOPS,
  type ShopUpgradeTier,
  type TownShop,
} from "../data/shops";

export type EncyclopediaTab = "bestiary" | "equipment" | "jobs" | "shops";

export type EncyclopediaViewProps = {
  activeTab?: EncyclopediaTab;
  onTabChange?: (tab: EncyclopediaTab) => void;
  initialQuery?: string;
  targetId?: string;
  revealLateBosses?: boolean;
  className?: string;
};

type BestiaryFilter =
  | "all"
  | "monsters"
  | "bosses"
  | "capturable"
  | "blue-magic"
  | "missable";

type EquipmentFilter =
  | "all"
  | "Consumable"
  | "Weapon"
  | "Armor"
  | "Accessory"
  | "missable-rare";

type JobFilter = "all" | JobRace;

const LATE_STORY_BOSS_IDS: Readonly<Record<string, true>> = {
  "queen-remedi": true,
  "li-grim": true,
};
const LATE_STORY_BOSS_COUNT = Object.keys(LATE_STORY_BOSS_IDS).length;
const EQUIPMENT_PAGE_SIZE = 80;

const TAB_CONFIG: readonly {
  id: EncyclopediaTab;
  label: string;
  count: number;
}[] = [
  { id: "bestiary", label: "Bestiary", count: BESTIARY.length },
  { id: "equipment", label: "Items & Equipment", count: EQUIPMENT.length },
  { id: "jobs", label: "Jobs & Unlocks", count: JOBS.length },
  { id: "shops", label: "Town Shops", count: TOWN_SHOPS.length },
];

const BESTIARY_FILTERS: readonly { id: BestiaryFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "monsters", label: "Monsters" },
  { id: "bosses", label: "Totemas & Bosses" },
  { id: "capturable", label: "Capturable" },
  { id: "blue-magic", label: "Teaches Blue Magic" },
  { id: "missable", label: "Missable" },
];

const EQUIPMENT_FILTERS: readonly { id: EquipmentFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "Consumable", label: "Consumables" },
  { id: "Weapon", label: "Weapons" },
  { id: "Armor", label: "Armor" },
  { id: "Accessory", label: "Accessories" },
  { id: "missable-rare", label: "Missable & Rare" },
];

const ABILITY_TYPE_BADGE: Record<JobAbility["type"], { label: string; classes: string }> = {
  A: {
    label: "Action",
    classes:
      "border-indigo-300 bg-indigo-100 text-indigo-900 dark:border-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-200",
  },
  R: {
    label: "Reaction",
    classes:
      "border-amber-300 bg-amber-100 text-amber-950 dark:border-amber-700 dark:bg-amber-950/70 dark:text-amber-200",
  },
  S: {
    label: "Support",
    classes:
      "border-emerald-300 bg-emerald-100 text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-200",
  },
  C: {
    label: "Combo",
    classes:
      "border-rose-300 bg-rose-100 text-rose-900 dark:border-rose-700 dark:bg-rose-950/70 dark:text-rose-200",
  },
};

const TIER_LABEL: Record<JobEntry["tier"], string> = {
  primary: "Primary",
  secondary: "Secondary",
  tertiary: "Advanced",
  secret: "Secret",
};

const EQUIPMENT_MISSABLE_BADGE: Record<
  NonNullable<EquipmentEntry["missable"]>,
  { label: string; classes: string }
> = {
  permanent: {
    label: "Missable",
    classes:
      "border-rose-400 bg-rose-100 text-rose-900 dark:border-rose-600 dark:bg-rose-950/70 dark:text-rose-200",
  },
  conditional: {
    label: "Limited",
    classes:
      "border-amber-400 bg-amber-100 text-amber-950 dark:border-amber-500 dark:bg-amber-950/70 dark:text-amber-200",
  },
  recommended: {
    label: "Recommended",
    classes:
      "border-teal-400 bg-teal-100 text-teal-900 dark:border-teal-600 dark:bg-teal-950/70 dark:text-teal-200",
  },
};

// Precompute lowercase search text once per dataset at module load.
type IndexedBestiary = {
  entry: BestiaryEntry;
  nameLower: string;
  searchText: string;
  isLateBoss: boolean;
};

type IndexedEquipment = {
  entry: EquipmentEntry;
  nameLower: string;
  searchText: string;
};

type IndexedJob = {
  entry: JobEntry;
  nameLower: string;
  disambiguatedNameLower: string;
  parenNameLower: string;
  searchText: string;
};

type IndexedShop = {
  shop: TownShop;
  nameLower: string;
  searchText: string;
};

type IndexedTier = {
  tier: ShopUpgradeTier;
  nameLower: string;
  searchText: string;
};

const INDEXED_BESTIARY: readonly IndexedBestiary[] = BESTIARY.map((entry) => ({
  entry,
  nameLower: entry.name.toLowerCase(),
  isLateBoss: Boolean(LATE_STORY_BOSS_IDS[entry.id]),
  searchText: [
    entry.name,
    entry.family,
    entry.category,
    ...entry.weaknesses,
    ...entry.absorbs,
    ...entry.nulls,
    ...entry.halves,
    ...entry.abilities,
    entry.blueMagic?.spell ?? "",
    entry.blueMagic?.note ?? "",
    ...(entry.notableSteals ?? []),
    ...entry.locations,
    entry.missableWarning ?? "",
    entry.tacticalTip,
  ]
    .join(" ")
    .toLowerCase(),
}));

const INDEXED_EQUIPMENT: readonly IndexedEquipment[] = EQUIPMENT.map((entry) => ({
  entry,
  nameLower: entry.name.toLowerCase(),
  searchText: [
    entry.name,
    entry.group,
    entry.category,
    entry.stats,
    entry.element ?? "",
    ...(entry.effects ?? []),
    ...entry.teaches.flatMap((t) => [t.job, t.ability, `${t.ap} ap`]),
    ...entry.sources,
    entry.shopTier ?? "",
    entry.rewardPool ?? "",
    entry.treasureHunt ?? "",
    entry.note ?? "",
  ]
    .join(" ")
    .toLowerCase(),
}));

const INDEXED_JOBS: readonly IndexedJob[] = JOBS.map((entry) => ({
  entry,
  nameLower: entry.name.toLowerCase(),
  disambiguatedNameLower: `${entry.name} ${entry.race}`.toLowerCase(),
  parenNameLower: `${entry.name} (${entry.race})`.toLowerCase(),
  searchText: [
    entry.name,
    entry.race,
    entry.tier,
    entry.unlockRequirements,
    entry.command,
    entry.growthProfile,
    ...entry.equippable,
    ...entry.standoutAbilities.flatMap((a) => [a.name, a.equipment, a.note ?? ""]),
    entry.roleTip,
  ]
    .join(" ")
    .toLowerCase(),
}));

const INDEXED_TOWN_SHOPS: readonly IndexedShop[] = TOWN_SHOPS.map((shop) => ({
  shop,
  nameLower: shop.name.toLowerCase(),
  searchText: [
    shop.name,
    shop.unlockCondition,
    shop.cheapRace,
    shop.exclusiveNotes,
    ...shop.turfUnlocks.flatMap((u) => [u.requirement, u.item, u.category, `tier ${u.tier}`]),
  ]
    .join(" ")
    .toLowerCase(),
}));

const INDEXED_UPGRADE_TIERS: readonly IndexedTier[] = SHOP_UPGRADE_TIERS.map((tier) => ({
  tier,
  nameLower: `tier ${tier.tier}`,
  searchText: [
    `tier ${tier.tier}`,
    `upgrade ${tier.tier}`,
    tier.requirement,
    ...tier.unlockedItems,
    tier.townSpecial?.town ?? "",
    tier.townSpecial?.item ?? "",
  ]
    .join(" ")
    .toLowerCase(),
}));

const EMPTY_BESTIARY_RESULT: { visible: readonly IndexedBestiary[]; hiddenLateBossCount: number } =
  {
    visible: [],
    hiddenLateBossCount: 0,
  };
const EMPTY_EQUIPMENT: readonly IndexedEquipment[] = [];
const EMPTY_JOBS: readonly IndexedJob[] = [];
const EMPTY_SHOPS: readonly IndexedShop[] = [];
const EMPTY_TIERS: readonly IndexedTier[] = [];

function matchesTokens(searchTextLower: string, tokens: readonly string[]): boolean {
  if (tokens.length === 0) return true;
  for (const token of tokens) {
    if (!searchTextLower.includes(token)) return false;
  }
  return true;
}

function sortByTargetAndExactName<T>(
  items: T[],
  isTarget: (item: T) => boolean,
  isExactName: (item: T) => boolean,
): T[] {
  const rank = (item: T): number => {
    if (isTarget(item)) return 0;
    if (isExactName(item)) return 1;
    return 2;
  };
  items.sort((a, b) => rank(a) - rank(b));
  return items;
}

function filterPillClass(active: boolean): string {
  return active
    ? "inline-flex min-h-10 cursor-pointer items-center justify-center rounded-full border border-indigo-800 bg-indigo-900 px-3.5 py-2 text-xs font-semibold text-amber-50 shadow-xs transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 dark:border-amber-400 dark:bg-amber-400 dark:text-slate-950 dark:focus-visible:outline-amber-300"
    : "inline-flex min-h-10 cursor-pointer items-center justify-center rounded-full border border-stone-300 bg-[#fcfaf5] px-3.5 py-2 text-xs font-medium text-stone-800 transition hover:border-indigo-400 hover:bg-amber-50/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 dark:border-slate-700 dark:bg-[#191f33] dark:text-slate-200 dark:hover:border-amber-400/60 dark:hover:bg-slate-800 dark:focus-visible:outline-amber-300";
}

const BestiaryCard = memo(function BestiaryCard({
  cardId,
  entry,
  defaultOpen,
}: {
  cardId: string;
  entry: BestiaryEntry;
  defaultOpen: boolean;
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  useEffect(() => {
    if (defaultOpen) setIsOpen(true);
  }, [defaultOpen]);

  const blowup = entry.blueMagic ? /\bblowup\b/i.test(entry.blueMagic.spell) : false;

  return (
    <details
      id={cardId}
      open={isOpen}
      onToggle={(event) => setIsOpen(event.currentTarget.open)}
      className="group rounded-xl border border-stone-300/90 bg-[#fcfaf5] shadow-xs dark:border-slate-700/80 dark:bg-[#191f33]"
    >
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 hover:bg-amber-50/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 dark:hover:bg-slate-800/80 dark:focus-visible:outline-amber-300 [&::-webkit-details-marker]:hidden">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <span className="text-sm font-bold text-stone-950 dark:text-slate-50">
            {entry.name}
          </span>
          <span className="rounded bg-stone-200/90 px-2 py-0.5 text-xs font-medium text-stone-800 dark:bg-slate-800 dark:text-slate-200">
            {entry.family}
          </span>
          {entry.category !== "monster" && (
            <span className="rounded-full border border-amber-400 bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-950 dark:border-amber-500/70 dark:bg-amber-950/70 dark:text-amber-200">
              {entry.category === "totema" ? "Totema" : "Boss"}
            </span>
          )}
          {entry.capturable && (
            <span className="rounded-full border border-emerald-400 bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-900 dark:border-emerald-600/70 dark:bg-emerald-950/70 dark:text-emerald-200">
              Capturable
            </span>
          )}
          {entry.blueMagic && (
            <span className="rounded-full border border-sky-400 bg-sky-100 px-2 py-0.5 text-xs font-semibold text-sky-900 dark:border-sky-600/70 dark:bg-sky-950/70 dark:text-sky-200">
              Blue: {entry.blueMagic.spell}
            </span>
          )}
          {entry.missableWarning && (
            <span className="rounded-full border border-rose-400 bg-rose-100 px-2 py-0.5 text-xs font-semibold text-rose-900 dark:border-rose-600/70 dark:bg-rose-950/70 dark:text-rose-200">
              Missable
            </span>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-2 text-xs text-stone-600 dark:text-slate-300">
          <span className="hidden font-mono sm:inline">
            M{entry.move}/J{entry.jump}
          </span>
          <ChevronDown
            className="h-4 w-4 transition-transform duration-150 group-open:rotate-180"
            aria-hidden="true"
          />
        </div>
      </summary>

      {isOpen && (
        <div className="space-y-3 border-t border-stone-200 px-4 py-3 text-xs leading-relaxed text-stone-800 dark:border-slate-700/80 dark:text-slate-200">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-stone-700 dark:text-slate-300">
            <span>
              <strong className="text-stone-950 dark:text-slate-100">Move:</strong> {entry.move}
            </span>
            <span>
              <strong className="text-stone-950 dark:text-slate-100">Jump:</strong> {entry.jump}
            </span>
            {entry.evade !== undefined && (
              <span>
                <strong className="text-stone-950 dark:text-slate-100">Evade:</strong> {entry.evade}
              </span>
            )}
            <span>
              <strong className="text-stone-950 dark:text-slate-100">Capturable:</strong>{" "}
              {entry.capturable ? "Yes (Hunter)" : "No"}
            </span>
          </div>

          {(entry.weaknesses.length > 0 ||
            entry.absorbs.length > 0 ||
            entry.nulls.length > 0 ||
            entry.halves.length > 0) && (
            <div className="flex flex-wrap gap-1.5">
              {entry.weaknesses.length > 0 && (
                <span className="rounded-md border border-rose-300 bg-rose-50 px-2 py-0.5 font-semibold text-rose-900 dark:border-rose-700/70 dark:bg-rose-950/60 dark:text-rose-200">
                  Weak: {entry.weaknesses.join(", ")}
                </span>
              )}
              {entry.absorbs.length > 0 && (
                <span className="rounded-md border border-emerald-300 bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-900 dark:border-emerald-700/70 dark:bg-emerald-950/60 dark:text-emerald-200">
                  Absorbs: {entry.absorbs.join(", ")}
                </span>
              )}
              {entry.nulls.length > 0 && (
                <span className="rounded-md border border-indigo-300 bg-indigo-50 px-2 py-0.5 font-semibold text-indigo-900 dark:border-indigo-700/70 dark:bg-indigo-950/60 dark:text-indigo-200">
                  Nulls: {entry.nulls.join(", ")}
                </span>
              )}
              {entry.halves.length > 0 && (
                <span className="rounded-md border border-stone-300 bg-stone-100 px-2 py-0.5 font-semibold text-stone-800 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200">
                  Halves: {entry.halves.join(", ")}
                </span>
              )}
            </div>
          )}

          {entry.blueMagic && (
            <div className="rounded-lg border border-sky-300 bg-sky-50/90 p-2.5 dark:border-sky-700/70 dark:bg-sky-950/40">
              <div className="flex flex-wrap items-center gap-2">
                <Sparkles
                  className="h-3.5 w-3.5 text-sky-800 dark:text-sky-300"
                  aria-hidden="true"
                />
                <span className="font-bold text-sky-950 dark:text-sky-100">
                  Blue Magic: {entry.blueMagic.spell}
                </span>
                {blowup ? (
                  <span className="rounded-full border border-rose-400 bg-rose-100 px-2 py-0.5 text-[11px] font-bold text-rose-900 dark:border-rose-600 dark:bg-rose-950/80 dark:text-rose-200">
                    Natural Cast Only
                  </span>
                ) : entry.blueMagic.requiresControl ? (
                  <span className="rounded-full border border-indigo-400 bg-indigo-100 px-2 py-0.5 text-[11px] font-bold text-indigo-900 dark:border-indigo-500 dark:bg-indigo-950/80 dark:text-indigo-200">
                    Beastmaster Control Required
                  </span>
                ) : (
                  <span className="rounded-full border border-emerald-400 bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-900 dark:border-emerald-600 dark:bg-emerald-950/80 dark:text-emerald-200">
                    Casts Naturally (Control Optional)
                  </span>
                )}
              </div>
              {entry.blueMagic.note && (
                <p className="mt-1 text-sky-950 dark:text-sky-200">{entry.blueMagic.note}</p>
              )}
            </div>
          )}

          {entry.abilities.length > 0 && (
            <div>
              <strong className="text-stone-950 dark:text-slate-100">Abilities: </strong>
              <span>{entry.abilities.join(", ")}</span>
            </div>
          )}

          {entry.notableSteals && entry.notableSteals.length > 0 && (
            <div>
              <strong className="text-stone-950 dark:text-slate-100">Notable Steals: </strong>
              <span>{entry.notableSteals.join(", ")}</span>
            </div>
          )}

          {entry.locations.length > 0 && (
            <div>
              <strong className="text-stone-950 dark:text-slate-100">Locations: </strong>
              <span>{entry.locations.join(" · ")}</span>
            </div>
          )}

          {entry.missableWarning && (
            <div className="flex items-start gap-2 rounded-lg border border-rose-300 bg-rose-50 px-2.5 py-2 text-rose-900 dark:border-rose-700/70 dark:bg-rose-950/50 dark:text-rose-200">
              <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{entry.missableWarning}</span>
            </div>
          )}

          {entry.tacticalTip && (
            <p className="rounded-lg border-l-2 border-amber-600 bg-amber-50/75 px-3 py-2 text-stone-800 dark:border-amber-400 dark:bg-amber-950/25 dark:text-slate-200">
              <strong className="text-amber-950 dark:text-amber-200">Tactical Tip: </strong>
              {entry.tacticalTip}
            </p>
          )}
        </div>
      )}
    </details>
  );
});

const EquipmentCard = memo(function EquipmentCard({
  cardId,
  entry,
  defaultOpen,
}: {
  cardId: string;
  entry: EquipmentEntry;
  defaultOpen: boolean;
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  useEffect(() => {
    if (defaultOpen) setIsOpen(true);
  }, [defaultOpen]);

  const missableMeta = entry.missable ? EQUIPMENT_MISSABLE_BADGE[entry.missable] : null;

  return (
    <details
      id={cardId}
      open={isOpen}
      onToggle={(event) => setIsOpen(event.currentTarget.open)}
      className="group rounded-xl border border-stone-300/90 bg-[#fcfaf5] shadow-xs dark:border-slate-700/80 dark:bg-[#191f33]"
    >
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 hover:bg-amber-50/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 dark:hover:bg-slate-800/80 dark:focus-visible:outline-amber-300 [&::-webkit-details-marker]:hidden">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <span className="text-sm font-bold text-stone-950 dark:text-slate-50">
            {entry.name}
          </span>
          <span className="rounded bg-stone-200/90 px-2 py-0.5 text-xs font-medium text-stone-800 dark:bg-slate-800 dark:text-slate-200">
            {entry.category}
          </span>
          {entry.element && (
            <span className="rounded-full border border-sky-300 bg-sky-100 px-2 py-0.5 text-xs font-semibold text-sky-900 dark:border-sky-600/70 dark:bg-sky-950/70 dark:text-sky-200">
              {entry.element}
            </span>
          )}
          {entry.teaches.length > 0 && (
            <span className="rounded-full border border-indigo-300 bg-indigo-100 px-2 py-0.5 text-xs font-semibold text-indigo-900 dark:border-indigo-700/70 dark:bg-indigo-950/70 dark:text-indigo-200">
              Teaches {entry.teaches.length}
            </span>
          )}
          {missableMeta && (
            <span
              className={`rounded-full border px-2 py-0.5 text-xs font-semibold ${missableMeta.classes}`}
            >
              {missableMeta.label}
            </span>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-2 text-xs text-stone-600 dark:text-slate-300">
          <span className="hidden max-w-[200px] truncate md:inline">{entry.stats}</span>
          <ChevronDown
            className="h-4 w-4 transition-transform duration-150 group-open:rotate-180"
            aria-hidden="true"
          />
        </div>
      </summary>

      {isOpen && (
        <div className="space-y-3 border-t border-stone-200 px-4 py-3 text-xs leading-relaxed text-stone-800 dark:border-slate-700/80 dark:text-slate-200">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold text-stone-950 dark:text-slate-100">Stats:</span>
            <span>{entry.stats}</span>
            <span className="rounded bg-stone-100 px-2 py-0.5 text-stone-700 dark:bg-slate-800 dark:text-slate-300">
              {entry.group}
            </span>
          </div>

          {entry.effects && entry.effects.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <strong className="text-stone-950 dark:text-slate-100">Effects:</strong>
              {entry.effects.map((effect) => (
                <span
                  key={effect}
                  className="rounded-md border border-amber-300 bg-amber-50 px-2 py-0.5 font-medium text-amber-950 dark:border-amber-700/70 dark:bg-amber-950/50 dark:text-amber-200"
                >
                  {effect}
                </span>
              ))}
            </div>
          )}

          {entry.teaches.length > 0 && (
            <div>
              <div className="mb-1 font-bold text-stone-950 dark:text-slate-100">
                Taught Abilities
              </div>
              <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                {entry.teaches.map((taught) => (
                  <div
                    key={`${taught.job}-${taught.ability}`}
                    className="flex items-center justify-between gap-2 rounded-lg bg-stone-100 px-2.5 py-1.5 dark:bg-slate-800/90"
                  >
                    <span>
                      <strong className="text-indigo-900 dark:text-indigo-200">
                        {taught.job}:
                      </strong>{" "}
                      {taught.ability}
                    </span>
                    <span className="shrink-0 font-mono text-[11px] font-bold text-stone-700 dark:text-amber-200">
                      {taught.ap} AP
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-1 rounded-lg bg-[#f5efe2]/80 p-2.5 dark:bg-[#131726]">
            {entry.shopTier && (
              <div>
                <strong className="text-stone-950 dark:text-slate-100">Shop Availability: </strong>
                <span>{entry.shopTier}</span>
              </div>
            )}
            {entry.treasureHunt && (
              <div>
                <strong className="text-stone-950 dark:text-slate-100">Treasure Hunt: </strong>
                <span>{entry.treasureHunt}</span>
              </div>
            )}
            {entry.rewardPool && (
              <div>
                <strong className="text-stone-950 dark:text-slate-100">Reward Pool: </strong>
                <span>{entry.rewardPool}</span>
              </div>
            )}
            {entry.sources.length > 0 && (
              <div>
                <strong className="text-stone-950 dark:text-slate-100">Sources: </strong>
                <span>{entry.sources.join(" · ")}</span>
              </div>
            )}
            {entry.note && (
              <p className="pt-0.5 italic text-stone-700 dark:text-slate-300">{entry.note}</p>
            )}
          </div>
        </div>
      )}
    </details>
  );
});

const JobCard = memo(function JobCard({
  cardId,
  entry,
  defaultOpen,
}: {
  cardId: string;
  entry: JobEntry;
  defaultOpen: boolean;
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  useEffect(() => {
    if (defaultOpen) setIsOpen(true);
  }, [defaultOpen]);

  return (
    <details
      id={cardId}
      open={isOpen}
      onToggle={(event) => setIsOpen(event.currentTarget.open)}
      className="group rounded-xl border border-stone-300/90 bg-[#fcfaf5] shadow-xs dark:border-slate-700/80 dark:bg-[#191f33]"
    >
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 hover:bg-amber-50/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 dark:hover:bg-slate-800/80 dark:focus-visible:outline-amber-300 [&::-webkit-details-marker]:hidden">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <span className="text-sm font-bold text-stone-950 dark:text-slate-50">
            {entry.name}
          </span>
          <span className="rounded-full border border-indigo-300 bg-indigo-100 px-2 py-0.5 text-xs font-semibold text-indigo-900 dark:border-indigo-700/70 dark:bg-indigo-950/70 dark:text-indigo-200">
            {entry.race}
          </span>
          <span className="rounded bg-stone-200/90 px-2 py-0.5 text-xs font-medium text-stone-800 dark:bg-slate-800 dark:text-slate-200">
            {TIER_LABEL[entry.tier]}
          </span>
          <span className="text-xs text-stone-600 dark:text-slate-300">· {entry.command}</span>
        </div>
        <div className="flex shrink-0 items-center gap-2 text-xs text-stone-600 dark:text-slate-300">
          <span className="hidden font-mono sm:inline">
            M{entry.move}/J{entry.jump}/E{entry.evade}
          </span>
          <ChevronDown
            className="h-4 w-4 transition-transform duration-150 group-open:rotate-180"
            aria-hidden="true"
          />
        </div>
      </summary>

      {isOpen && (
        <div className="space-y-3 border-t border-stone-200 px-4 py-3 text-xs leading-relaxed text-stone-800 dark:border-slate-700/80 dark:text-slate-200">
          <div className="flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50/90 px-3 py-2 dark:border-amber-700/60 dark:bg-amber-950/35">
            <KeyRound
              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-900 dark:text-amber-300"
              aria-hidden="true"
            />
            <div>
              <strong className="text-amber-950 dark:text-amber-200">
                Unlock Requirements:{" "}
              </strong>
              <span>{entry.unlockRequirements}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-stone-700 dark:text-slate-300">
            <span>
              <strong className="text-stone-950 dark:text-slate-100">Command:</strong>{" "}
              {entry.command}
            </span>
            <span>
              <strong className="text-stone-950 dark:text-slate-100">Move:</strong> {entry.move}
            </span>
            <span>
              <strong className="text-stone-950 dark:text-slate-100">Jump:</strong> {entry.jump}
            </span>
            <span>
              <strong className="text-stone-950 dark:text-slate-100">Evade:</strong> {entry.evade}
            </span>
          </div>

          <div>
            <strong className="text-stone-950 dark:text-slate-100">Growth Profile: </strong>
            <span>{entry.growthProfile}</span>
          </div>

          {entry.equippable.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <strong className="text-stone-950 dark:text-slate-100">Equippable:</strong>
              {entry.equippable.map((gear) => (
                <span
                  key={gear}
                  className="rounded border border-stone-300 bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  {gear}
                </span>
              ))}
            </div>
          )}

          {entry.standoutAbilities.length > 0 && (
            <div>
              <div className="mb-1.5 font-bold text-stone-950 dark:text-slate-100">
                Standout Abilities
              </div>
              <div className="space-y-1.5">
                {entry.standoutAbilities.map((ability) => {
                  const badge = ABILITY_TYPE_BADGE[ability.type];
                  return (
                    <div
                      key={`${entry.id}-${ability.name}`}
                      className="rounded-lg bg-stone-100 px-2.5 py-2 dark:bg-slate-800/90"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`rounded border px-1.5 py-0.5 text-[10px] font-bold uppercase ${badge.classes}`}
                          >
                            {badge.label}
                          </span>
                          <span className="font-bold text-stone-950 dark:text-slate-50">
                            {ability.name}
                          </span>
                          <span className="text-stone-600 dark:text-slate-300">
                            via {ability.equipment}
                          </span>
                        </div>
                        <span className="font-mono text-[11px] font-bold text-stone-700 dark:text-amber-200">
                          {ability.ap} AP
                        </span>
                      </div>
                      {ability.note && (
                        <p className="mt-1 text-stone-700 dark:text-slate-300">{ability.note}</p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {entry.roleTip && (
            <p className="rounded-lg border-l-2 border-indigo-700 bg-indigo-50/75 px-3 py-2 text-stone-800 dark:border-indigo-400 dark:bg-indigo-950/30 dark:text-slate-200">
              <strong className="text-indigo-950 dark:text-indigo-200">Role Tip: </strong>
              {entry.roleTip}
            </p>
          )}
        </div>
      )}
    </details>
  );
});

export function EncyclopediaView({
  activeTab: controlledTab,
  onTabChange,
  initialQuery,
  targetId,
  revealLateBosses,
  className = "",
}: EncyclopediaViewProps) {
  const [uncontrolledTab, setUncontrolledTab] = useState<EncyclopediaTab>(
    controlledTab ?? "bestiary",
  );
  const currentTab = controlledTab ?? uncontrolledTab;

  const [query, setQuery] = useState<string>(initialQuery ?? "");
  const [bestiaryFilter, setBestiaryFilter] = useState<BestiaryFilter>("all");
  const [bestiaryFamily, setBestiaryFamily] = useState<string>("all");
  const [showLateBosses, setShowLateBosses] = useState<boolean>(!!revealLateBosses);
  const [equipmentFilter, setEquipmentFilter] = useState<EquipmentFilter>("all");
  const [equipmentCategory, setEquipmentCategory] = useState<string>("all");
  const [visibleLimit, setVisibleLimit] = useState<number>(EQUIPMENT_PAGE_SIZE);
  const [jobFilter, setJobFilter] = useState<JobFilter>("all");

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const tabRefs = useRef<Partial<Record<EncyclopediaTab, HTMLButtonElement | null>>>({});
  const focusRevealFrameRef = useRef<number | null>(null);

  const searchInputId = useId();
  const familySelectId = useId();
  const categorySelectId = useId();

  useEffect(() => {
    if (initialQuery !== undefined) {
      setQuery(initialQuery);
    }
  }, [initialQuery]);

  useEffect(() => {
    if (revealLateBosses) {
      setShowLateBosses(true);
    }
  }, [revealLateBosses]);

  useEffect(() => {
    setVisibleLimit(EQUIPMENT_PAGE_SIZE);
  }, [query, equipmentFilter, equipmentCategory]);

  useEffect(() => {
    return () => {
      if (focusRevealFrameRef.current !== null) {
        window.cancelAnimationFrame(focusRevealFrameRef.current);
      }
    };
  }, []);

  const handleSelectTab = useCallback(
    (tab: EncyclopediaTab) => {
      if (controlledTab === undefined) {
        setUncontrolledTab(tab);
      }
      onTabChange?.(tab);
    },
    [controlledTab, onTabChange],
  );

  const handleTabKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
      let nextIndex: number | null = null;
      if (event.key === "ArrowRight") {
        nextIndex = (currentIndex + 1) % TAB_CONFIG.length;
      } else if (event.key === "ArrowLeft") {
        nextIndex = (currentIndex - 1 + TAB_CONFIG.length) % TAB_CONFIG.length;
      } else if (event.key === "Home") {
        nextIndex = 0;
      } else if (event.key === "End") {
        nextIndex = TAB_CONFIG.length - 1;
      }

      if (nextIndex === null) return;
      event.preventDefault();
      const nextTab = TAB_CONFIG[nextIndex].id;
      handleSelectTab(nextTab);
      tabRefs.current[nextTab]?.focus();
    },
    [handleSelectTab],
  );

  const normalizedQuery = useMemo(
    () => query.toLowerCase().replace(/\s+/g, " ").trim(),
    [query],
  );

  const queryTokens = useMemo(
    () => (normalizedQuery ? normalizedQuery.split(" ") : []),
    [normalizedQuery],
  );

  const bestiaryResult = useMemo(() => {
    if (currentTab !== "bestiary") return EMPTY_BESTIARY_RESULT;

    const visible: IndexedBestiary[] = [];
    let hiddenLateBossCount = 0;

    for (const item of INDEXED_BESTIARY) {
      const { entry } = item;
      if (bestiaryFilter === "monsters" && entry.category !== "monster") continue;
      if (
        bestiaryFilter === "bosses" &&
        entry.category !== "totema" &&
        entry.category !== "boss"
      ) {
        continue;
      }
      if (bestiaryFilter === "capturable" && !entry.capturable) continue;
      if (bestiaryFilter === "blue-magic" && !entry.blueMagic) continue;
      if (bestiaryFilter === "missable" && !entry.missableWarning) continue;
      if (bestiaryFamily !== "all" && entry.family !== bestiaryFamily) continue;
      if (!matchesTokens(item.searchText, queryTokens)) continue;

      if (!showLateBosses && item.isLateBoss) {
        hiddenLateBossCount += 1;
        continue;
      }
      visible.push(item);
    }

    if (targetId || normalizedQuery) {
      sortByTargetAndExactName(
        visible,
        (item) => item.entry.id === targetId,
        (item) => normalizedQuery !== "" && item.nameLower === normalizedQuery,
      );
    }

    return { visible, hiddenLateBossCount };
  }, [
    currentTab,
    bestiaryFilter,
    bestiaryFamily,
    queryTokens,
    showLateBosses,
    targetId,
    normalizedQuery,
  ]);

  const filteredBestiary = bestiaryResult.visible;
  const hiddenLateBossCount = bestiaryResult.hiddenLateBossCount;

  const filteredEquipment = useMemo(() => {
    if (currentTab !== "equipment") return EMPTY_EQUIPMENT;

    const matched: IndexedEquipment[] = [];
    for (const item of INDEXED_EQUIPMENT) {
      const { entry } = item;
      if (
        equipmentFilter === "Consumable" ||
        equipmentFilter === "Weapon" ||
        equipmentFilter === "Armor" ||
        equipmentFilter === "Accessory"
      ) {
        if (entry.group !== equipmentFilter) continue;
      } else if (equipmentFilter === "missable-rare") {
        if (!entry.missable && !entry.treasureHunt) continue;
      }
      if (equipmentCategory !== "all" && entry.category !== equipmentCategory) continue;
      if (!matchesTokens(item.searchText, queryTokens)) continue;
      matched.push(item);
    }

    if (targetId || normalizedQuery) {
      sortByTargetAndExactName(
        matched,
        (item) => item.entry.id === targetId,
        (item) => normalizedQuery !== "" && item.nameLower === normalizedQuery,
      );
    }

    return matched;
  }, [currentTab, equipmentFilter, equipmentCategory, queryTokens, targetId, normalizedQuery]);

  const visibleEquipment = useMemo(
    () => filteredEquipment.slice(0, visibleLimit),
    [filteredEquipment, visibleLimit],
  );

  const handleShowAllEquipment = () => {
    const firstNew = filteredEquipment[visibleEquipment.length];
    setVisibleLimit(filteredEquipment.length);
    if (firstNew) {
      if (focusRevealFrameRef.current !== null) {
        window.cancelAnimationFrame(focusRevealFrameRef.current);
      }
      focusRevealFrameRef.current = window.requestAnimationFrame(() => {
        focusRevealFrameRef.current = null;
        const card = document.getElementById(`encyclopedia-equipment-${firstNew.entry.id}`);
        const summary = card?.querySelector<HTMLElement>(":scope > summary");
        summary?.focus();
      });
    }
  };

  const filteredJobs = useMemo(() => {
    if (currentTab !== "jobs") return EMPTY_JOBS;

    const matched: IndexedJob[] = [];
    for (const item of INDEXED_JOBS) {
      if (jobFilter !== "all" && item.entry.race !== jobFilter) continue;
      if (!matchesTokens(item.searchText, queryTokens)) continue;
      matched.push(item);
    }

    if (targetId || normalizedQuery) {
      sortByTargetAndExactName(
        matched,
        (item) => item.entry.id === targetId,
        (item) =>
          normalizedQuery !== "" &&
          (item.nameLower === normalizedQuery ||
            item.disambiguatedNameLower === normalizedQuery ||
            item.parenNameLower === normalizedQuery),
      );
    }

    return matched;
  }, [currentTab, jobFilter, queryTokens, targetId, normalizedQuery]);

  const filteredTownShops = useMemo(() => {
    if (currentTab !== "shops") return EMPTY_SHOPS;

    const matched =
      queryTokens.length === 0
        ? [...INDEXED_TOWN_SHOPS]
        : INDEXED_TOWN_SHOPS.filter((item) => matchesTokens(item.searchText, queryTokens));

    if (targetId || normalizedQuery) {
      sortByTargetAndExactName(
        matched,
        (item) => targetId === `shop-${item.shop.id}` || targetId === item.shop.id,
        (item) => normalizedQuery !== "" && item.nameLower === normalizedQuery,
      );
    }

    return matched;
  }, [currentTab, queryTokens, targetId, normalizedQuery]);

  const filteredUpgradeTiers = useMemo(() => {
    if (currentTab !== "shops") return EMPTY_TIERS;

    const matched =
      queryTokens.length === 0
        ? [...INDEXED_UPGRADE_TIERS]
        : INDEXED_UPGRADE_TIERS.filter((item) => matchesTokens(item.searchText, queryTokens));

    if (targetId || normalizedQuery) {
      sortByTargetAndExactName(
        matched,
        (item) => targetId === `tier-${item.tier.tier}`,
        (item) => normalizedQuery !== "" && item.nameLower === normalizedQuery,
      );
    }

    return matched;
  }, [currentTab, queryTokens, targetId, normalizedQuery]);

  // Scroll targeted card into view and place focus on its summary/container.
  useEffect(() => {
    if (!targetId) return;
    const frameId = window.requestAnimationFrame(() => {
      const directEl = document.getElementById(`encyclopedia-${currentTab}-${targetId}`);
      const targetEl =
        directEl ??
        (currentTab === "shops"
          ? document.getElementById(`encyclopedia-shops-shop-${targetId}`)
          : null) ??
        (currentTab === "bestiary" && !showLateBosses && Boolean(LATE_STORY_BOSS_IDS[targetId])
          ? document.getElementById("encyclopedia-bestiary-spoiler-card")
          : null);

      if (!targetEl) return;
      const prefersReduced =
        typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (typeof targetEl.scrollIntoView === "function") {
        targetEl.scrollIntoView({
          behavior: prefersReduced ? "auto" : "smooth",
          block: "nearest",
        });
      }
      const focusTarget = targetEl.querySelector<HTMLElement>(":scope > summary") ?? targetEl;
      if (typeof focusTarget.focus === "function") {
        focusTarget.focus({ preventScroll: true });
      }
    });
    return () => window.cancelAnimationFrame(frameId);
  }, [targetId, currentTab, showLateBosses]);

  const tabIcon = (tab: EncyclopediaTab) => {
    switch (tab) {
      case "bestiary":
        return <Skull className="h-4 w-4 shrink-0" aria-hidden="true" />;
      case "equipment":
        return <Package className="h-4 w-4 shrink-0" aria-hidden="true" />;
      case "jobs":
        return <Briefcase className="h-4 w-4 shrink-0" aria-hidden="true" />;
      case "shops":
        return <Store className="h-4 w-4 shrink-0" aria-hidden="true" />;
    }
  };

  const totalVisibleBestiary = showLateBosses
    ? BESTIARY.length
    : BESTIARY.length - LATE_STORY_BOSS_COUNT;

  const targetIsHiddenLateBoss =
    !showLateBosses && targetId !== undefined && Boolean(LATE_STORY_BOSS_IDS[targetId]);

  const spoilerCard = !showLateBosses && (hiddenLateBossCount > 0 || targetIsHiddenLateBoss) && (
    <div
      id="encyclopedia-bestiary-spoiler-card"
      tabIndex={-1}
      className="flex flex-col items-start justify-between gap-3 rounded-xl border border-amber-400/80 bg-amber-50/90 p-3.5 text-xs text-amber-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 sm:flex-row sm:items-center dark:border-amber-500/50 dark:bg-amber-950/35 dark:text-amber-100 dark:focus-visible:outline-amber-300"
    >
      <div className="space-y-0.5">
        <p className="font-bold">Late-story bosses (#024 Royal Valley) hidden</p>
        <p className="text-amber-900 dark:text-amber-200/90">
          {hiddenLateBossCount > 0
            ? `${hiddenLateBossCount} final-battle ${hiddenLateBossCount === 1 ? "entry is" : "entries are"} concealed to avoid story spoilers.`
            : "Final-battle boss dossiers stay concealed until Mission #024 is complete or revealed."}
        </p>
      </div>
      <button
        type="button"
        onClick={() => setShowLateBosses(true)}
        className="inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-amber-700 bg-amber-900 px-3.5 py-2 text-xs font-semibold text-amber-50 transition hover:bg-amber-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 dark:border-amber-400 dark:bg-amber-400 dark:text-slate-950 dark:hover:bg-amber-300 dark:focus-visible:outline-amber-300"
      >
        <Eye className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>Show late-story bosses (#024)</span>
      </button>
    </div>
  );

  return (
    <section
      aria-label="Ivalice Reference Encyclopedia"
      className={[
        "rounded-2xl border border-stone-300 bg-[#f6f1e6] p-3 shadow-sm sm:p-5",
        "dark:border-slate-700/80 dark:bg-[#131726]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {/* Grimoire Header */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-900 dark:text-amber-300">
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            <span>Ivalice Grimoire</span>
          </div>
          <h2 className="mt-0.5 text-xl font-bold text-stone-950 dark:text-slate-50">
            Reference Encyclopedia
          </h2>
          <p className="text-xs text-stone-700 dark:text-slate-300">
            Search monsters, elemental affinities, equipment abilities, job unlocks, and town shop tiers.
          </p>
        </div>

        {/* Instant Search Input */}
        <div className="relative w-full sm:max-w-sm">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-600 dark:text-slate-300"
            aria-hidden="true"
          />
          <input
            ref={searchInputRef}
            id={searchInputId}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.currentTarget.value)}
            aria-label="Search encyclopedia"
            placeholder="Search monsters, items, abilities, jobs, shops..."
            className="min-h-10 w-full rounded-xl border border-stone-300 bg-[#fcfaf5] py-2 pl-9 pr-11 text-sm text-stone-950 placeholder:text-stone-600 focus:border-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-600/30 dark:border-slate-600 dark:bg-[#191f33] dark:text-slate-100 dark:placeholder:text-slate-400 dark:focus:border-amber-400 dark:focus:ring-amber-400/25"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                searchInputRef.current?.focus();
              }}
              aria-label="Clear search"
              className="absolute right-0.5 top-1/2 inline-flex size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-stone-600 hover:bg-stone-200 hover:text-stone-950 focus-visible:outline-2 focus-visible:outline-indigo-700 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white dark:focus-visible:outline-amber-300"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* WAI-ARIA Tabs with Roving Tabindex & Arrow/Home/End Navigation */}
      <div
        role="tablist"
        aria-label="Encyclopedia sections"
        className="mb-4 flex flex-wrap gap-2 border-b border-stone-300 pb-3 dark:border-slate-700/80"
      >
        {TAB_CONFIG.map((tab, idx) => {
          const selected = currentTab === tab.id;
          return (
            <button
              key={tab.id}
              ref={(node) => {
                tabRefs.current[tab.id] = node;
              }}
              type="button"
              role="tab"
              id={`encyclopedia-tab-${tab.id}`}
              tabIndex={selected ? 0 : -1}
              aria-selected={selected}
              aria-controls={`encyclopedia-panel-${tab.id}`}
              onClick={() => handleSelectTab(tab.id)}
              onKeyDown={(event) => handleTabKeyDown(event, idx)}
              className={[
                "inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 dark:focus-visible:outline-amber-300",
                selected
                  ? "bg-indigo-900 text-amber-50 shadow-sm ring-1 ring-amber-300/40 dark:bg-amber-400 dark:text-slate-950"
                  : "border border-stone-300 bg-[#fcfaf5] text-stone-800 hover:bg-amber-50 dark:border-slate-700 dark:bg-[#191f33] dark:text-slate-200 dark:hover:bg-slate-800",
              ].join(" ")}
            >
              {tabIcon(tab.id)}
              <span>{tab.label}</span>
              <span
                className={
                  selected
                    ? "rounded-full bg-white/15 px-1.5 py-0.5 font-mono text-xs text-amber-100 dark:bg-slate-950/15 dark:text-slate-950"
                    : "rounded-full bg-stone-200 px-1.5 py-0.5 font-mono text-xs text-stone-700 dark:bg-slate-800 dark:text-slate-300"
                }
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* BESTIARY TABPANEL (always mounted so aria-controls resolves) */}
      <div
        id="encyclopedia-panel-bestiary"
        role="tabpanel"
        tabIndex={0}
        aria-labelledby="encyclopedia-tab-bestiary"
        hidden={currentTab !== "bestiary"}
        className="space-y-3 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 dark:focus-visible:outline-amber-300"
      >
        {currentTab === "bestiary" && (
          <>
            <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Bestiary filters">
                {BESTIARY_FILTERS.map((filter) => (
                  <button
                    key={filter.id}
                    type="button"
                    aria-pressed={bestiaryFilter === filter.id}
                    onClick={() => setBestiaryFilter(filter.id)}
                    className={filterPillClass(bestiaryFilter === filter.id)}
                  >
                    {filter.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  aria-pressed={showLateBosses}
                  onClick={() => setShowLateBosses((prev) => !prev)}
                  className={filterPillClass(showLateBosses)}
                >
                  {showLateBosses ? (
                    <Eye className="mr-1.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  ) : (
                    <EyeOff className="mr-1.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  )}
                  <span>Show late-story bosses (#024)</span>
                </button>

                <div className="flex items-center gap-2">
                  <label
                    htmlFor={familySelectId}
                    className="text-xs font-semibold text-stone-700 dark:text-slate-300"
                  >
                    Family:
                  </label>
                  <select
                    id={familySelectId}
                    value={bestiaryFamily}
                    onChange={(event) => setBestiaryFamily(event.currentTarget.value)}
                    className="min-h-10 rounded-lg border border-stone-300 bg-[#fcfaf5] px-2.5 py-1.5 text-xs font-medium text-stone-900 focus:border-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-600/25 dark:border-slate-600 dark:bg-[#191f33] dark:text-slate-100 dark:focus:border-amber-400"
                  >
                    <option value="all">All Families</option>
                    {BESTIARY_FAMILIES.map((family) => (
                      <option key={family} value={family}>
                        {family}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div role="status" className="text-xs font-medium text-stone-700 dark:text-slate-300">
              Showing {filteredBestiary.length} of {totalVisibleBestiary} bestiary entries
              {!showLateBosses && hiddenLateBossCount > 0
                ? ` · ${hiddenLateBossCount} late-story ${hiddenLateBossCount === 1 ? "boss" : "bosses"} hidden`
                : ""}
            </div>

            {targetIsHiddenLateBoss && spoilerCard}

            {filteredBestiary.length === 0 ? (
              hiddenLateBossCount > 0 ? (
                !targetIsHiddenLateBoss ? spoilerCard : null
              ) : (
                <div className="rounded-xl border border-stone-300 bg-[#fcfaf5] p-6 text-center text-sm text-stone-700 dark:border-slate-700 dark:bg-[#191f33] dark:text-slate-300">
                  No monsters match your current search and filter.
                </div>
              )
            ) : (
              <>
                <div className="space-y-2">
                  {filteredBestiary.map((item) => {
                    const exactNameMatch =
                      normalizedQuery !== "" && item.nameLower === normalizedQuery;
                    return (
                      <BestiaryCard
                        key={item.entry.id}
                        cardId={`encyclopedia-bestiary-${item.entry.id}`}
                        entry={item.entry}
                        defaultOpen={
                          item.entry.id === targetId ||
                          filteredBestiary.length === 1 ||
                          exactNameMatch
                        }
                      />
                    );
                  })}
                </div>
                {!targetIsHiddenLateBoss && spoilerCard}
              </>
            )}
          </>
        )}
      </div>

      {/* EQUIPMENT TABPANEL */}
      <div
        id="encyclopedia-panel-equipment"
        role="tabpanel"
        tabIndex={0}
        aria-labelledby="encyclopedia-tab-equipment"
        hidden={currentTab !== "equipment"}
        className="space-y-3 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 dark:focus-visible:outline-amber-300"
      >
        {currentTab === "equipment" && (
          <>
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Equipment filters">
                {EQUIPMENT_FILTERS.map((filter) => (
                  <button
                    key={filter.id}
                    type="button"
                    aria-pressed={equipmentFilter === filter.id}
                    onClick={() => setEquipmentFilter(filter.id)}
                    className={filterPillClass(equipmentFilter === filter.id)}
                  >
                    {filter.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <label
                  htmlFor={categorySelectId}
                  className="text-xs font-semibold text-stone-700 dark:text-slate-300"
                >
                  Category:
                </label>
                <select
                  id={categorySelectId}
                  value={equipmentCategory}
                  onChange={(event) => setEquipmentCategory(event.currentTarget.value)}
                  className="min-h-10 rounded-lg border border-stone-300 bg-[#fcfaf5] px-2.5 py-1.5 text-xs font-medium text-stone-900 focus:border-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-600/25 dark:border-slate-600 dark:bg-[#191f33] dark:text-slate-100 dark:focus:border-amber-400"
                >
                  <option value="all">All Categories</option>
                  {EQUIPMENT_CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div role="status" className="text-xs font-medium text-stone-700 dark:text-slate-300">
              Showing {visibleEquipment.length} of {filteredEquipment.length} matching items (
              {EQUIPMENT.length} total)
            </div>

            {filteredEquipment.length === 0 ? (
              <div className="rounded-xl border border-stone-300 bg-[#fcfaf5] p-6 text-center text-sm text-stone-700 dark:border-slate-700 dark:bg-[#191f33] dark:text-slate-300">
                No items or equipment match your current search and filter.
              </div>
            ) : (
              <>
                <div className="space-y-2">
                  {visibleEquipment.map((item) => {
                    const exactNameMatch =
                      normalizedQuery !== "" && item.nameLower === normalizedQuery;
                    return (
                      <EquipmentCard
                        key={item.entry.id}
                        cardId={`encyclopedia-equipment-${item.entry.id}`}
                        entry={item.entry}
                        defaultOpen={
                          item.entry.id === targetId ||
                          filteredEquipment.length === 1 ||
                          exactNameMatch
                        }
                      />
                    );
                  })}
                </div>
                {visibleEquipment.length < filteredEquipment.length && (
                  <div className="pt-1 text-center">
                    <button
                      type="button"
                      onClick={handleShowAllEquipment}
                      className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-xl border border-indigo-800 bg-indigo-900 px-4 py-2 text-xs font-semibold text-amber-50 transition hover:bg-indigo-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 dark:border-amber-400 dark:bg-amber-400 dark:text-slate-950 dark:hover:bg-amber-300 dark:focus-visible:outline-amber-300"
                    >
                      Show all {filteredEquipment.length} matching items
                    </button>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>

      {/* JOBS TABPANEL */}
      <div
        id="encyclopedia-panel-jobs"
        role="tabpanel"
        tabIndex={0}
        aria-labelledby="encyclopedia-tab-jobs"
        hidden={currentTab !== "jobs"}
        className="space-y-3 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 dark:focus-visible:outline-amber-300"
      >
        {currentTab === "jobs" && (
          <>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Job race filters">
              <button
                type="button"
                aria-pressed={jobFilter === "all"}
                onClick={() => setJobFilter("all")}
                className={filterPillClass(jobFilter === "all")}
              >
                All Races
              </button>
              {JOB_RACES.map((race) => (
                <button
                  key={race}
                  type="button"
                  aria-pressed={jobFilter === race}
                  onClick={() => setJobFilter(race)}
                  className={filterPillClass(jobFilter === race)}
                >
                  {race}
                </button>
              ))}
            </div>

            <div role="status" className="text-xs font-medium text-stone-700 dark:text-slate-300">
              Showing {filteredJobs.length} of {JOBS.length} jobs
            </div>

            {filteredJobs.length === 0 ? (
              <div className="rounded-xl border border-stone-300 bg-[#fcfaf5] p-6 text-center text-sm text-stone-700 dark:border-slate-700 dark:bg-[#191f33] dark:text-slate-300">
                No jobs match your current search and filter.
              </div>
            ) : (
              <div className="space-y-2">
                {filteredJobs.map((item) => {
                  const exactNameMatch =
                    normalizedQuery !== "" &&
                    (item.nameLower === normalizedQuery ||
                      item.disambiguatedNameLower === normalizedQuery ||
                      item.parenNameLower === normalizedQuery);
                  return (
                    <JobCard
                      key={item.entry.id}
                      cardId={`encyclopedia-jobs-${item.entry.id}`}
                      entry={item.entry}
                      defaultOpen={
                        item.entry.id === targetId ||
                        filteredJobs.length === 1 ||
                        exactNameMatch
                      }
                    />
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>

      {/* TOWN SHOPS TABPANEL */}
      <div
        id="encyclopedia-panel-shops"
        role="tabpanel"
        tabIndex={0}
        aria-labelledby="encyclopedia-tab-shops"
        hidden={currentTab !== "shops"}
        className="space-y-5 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 dark:focus-visible:outline-amber-300"
      >
        {currentTab === "shops" && (
          <>
            <div role="status" className="text-xs font-medium text-stone-700 dark:text-slate-300">
              Showing {filteredTownShops.length} of {TOWN_SHOPS.length} town shops ·{" "}
              {filteredUpgradeTiers.length} of {SHOP_UPGRADE_TIERS.length} upgrade tiers
            </div>

            {/* 5 Town Shop Cards */}
            <div>
              <h3 className="mb-2.5 flex items-center gap-1.5 text-sm font-bold text-stone-950 dark:text-slate-100">
                <MapPin className="h-4 w-4 text-indigo-800 dark:text-amber-300" aria-hidden="true" />
                <span>Town Shops &amp; Race Discounts ({filteredTownShops.length})</span>
              </h3>

              {filteredTownShops.length === 0 ? (
                <p className="rounded-xl border border-stone-300 bg-[#fcfaf5] p-4 text-xs text-stone-700 dark:border-slate-700 dark:bg-[#191f33] dark:text-slate-300">
                  No town shops match your search.
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {filteredTownShops.map(({ shop }) => {
                    const isTargeted =
                      targetId === `shop-${shop.id}` || targetId === shop.id;
                    return (
                      <article
                        key={shop.id}
                        id={`encyclopedia-shops-shop-${shop.id}`}
                        tabIndex={-1}
                        className={[
                          "rounded-xl border bg-[#fcfaf5] p-3.5 shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 dark:bg-[#191f33] dark:focus-visible:outline-amber-300",
                          isTargeted
                            ? "border-indigo-700 ring-2 ring-indigo-600/30 dark:border-amber-400 dark:ring-amber-400/30"
                            : "border-stone-300/90 dark:border-slate-700/80",
                        ].join(" ")}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h4 className="text-base font-bold text-stone-950 dark:text-slate-50">
                            {shop.name}
                          </h4>
                          <span className="rounded-full border border-emerald-400 bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-900 dark:border-emerald-600/70 dark:bg-emerald-950/70 dark:text-emerald-200">
                            Discount: {shop.cheapRace}
                          </span>
                        </div>

                        <p className="mt-1.5 text-xs text-stone-700 dark:text-slate-300">
                          <strong className="text-stone-950 dark:text-slate-100">Unlock: </strong>
                          {shop.unlockCondition}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-stone-800 dark:text-slate-200">
                          {shop.exclusiveNotes}
                        </p>

                        {shop.turfUnlocks.length > 0 && (
                          <div className="mt-2.5 border-t border-stone-200 pt-2 dark:border-slate-700/80">
                            <div className="mb-1 text-[11px] font-bold uppercase tracking-wide text-stone-700 dark:text-amber-200/90">
                              Special &amp; Turf Unlocks
                            </div>
                            <ul className="space-y-1 text-xs">
                              {shop.turfUnlocks.map((unlock) => (
                                <li
                                  key={`${shop.id}-${unlock.tier}-${unlock.item}`}
                                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-stone-100 px-2.5 py-1.5 dark:bg-slate-800/90"
                                >
                                  <div>
                                    <span className="font-bold text-stone-950 dark:text-slate-50">
                                      {unlock.item}
                                    </span>{" "}
                                    <span className="text-stone-600 dark:text-slate-300">
                                      ({unlock.category})
                                    </span>
                                  </div>
                                  <span className="text-[11px] font-medium text-indigo-900 dark:text-indigo-200">
                                    Tier {unlock.tier} · {unlock.requirement}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 14-Tier Shop Upgrade Timeline */}
            <div>
              <h3 className="mb-2.5 flex items-center gap-1.5 text-sm font-bold text-stone-950 dark:text-slate-100">
                <Crown className="h-4 w-4 text-amber-700 dark:text-amber-300" aria-hidden="true" />
                <span>
                  Shop Upgrade Timeline (Tiers 0–13 · Showing {filteredUpgradeTiers.length})
                </span>
              </h3>

              {filteredUpgradeTiers.length === 0 ? (
                <p className="rounded-xl border border-stone-300 bg-[#fcfaf5] p-4 text-xs text-stone-700 dark:border-slate-700 dark:bg-[#191f33] dark:text-slate-300">
                  No upgrade tiers match your search.
                </p>
              ) : (
                <ol className="space-y-2">
                  {filteredUpgradeTiers.map(({ tier }) => {
                    const isTargeted = targetId === `tier-${tier.tier}`;
                    const highlightEstreledge =
                      tier.tier === 7 ||
                      /estreledge/i.test(tier.townSpecial?.item ?? "") ||
                      tier.unlockedItems.some((item) => /estreledge/i.test(item));
                    return (
                      <li
                        key={tier.tier}
                        id={`encyclopedia-shops-tier-${tier.tier}`}
                        tabIndex={-1}
                        className={[
                          "rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 dark:focus-visible:outline-amber-300",
                          highlightEstreledge
                            ? "border-2 border-amber-500 bg-amber-50/95 p-3.5 shadow-sm dark:border-amber-400 dark:bg-amber-950/35"
                            : "border border-stone-300/90 bg-[#fcfaf5] p-3 shadow-xs dark:border-slate-700/80 dark:bg-[#191f33]",
                          isTargeted
                            ? "ring-2 ring-indigo-600/35 dark:ring-amber-400/40"
                            : "",
                        ]
                          .filter(Boolean)
                          .join(" ")}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={
                                highlightEstreledge
                                  ? "rounded-full bg-amber-800 px-2.5 py-0.5 font-mono text-xs font-bold text-amber-50 dark:bg-amber-400 dark:text-slate-950"
                                  : "rounded-full bg-indigo-900 px-2.5 py-0.5 font-mono text-xs font-bold text-amber-50 dark:bg-slate-700 dark:text-slate-100"
                              }
                            >
                              Upgrade {tier.tier}
                            </span>
                            <span className="text-xs font-semibold text-stone-800 dark:text-slate-200">
                              {tier.requirement}
                            </span>
                          </div>

                          {tier.townSpecial && (
                            <span
                              className={
                                highlightEstreledge
                                  ? "inline-flex items-center gap-1 rounded-full border border-amber-600 bg-amber-200 px-2.5 py-0.5 text-xs font-bold text-amber-950 dark:border-amber-400 dark:bg-amber-500/25 dark:text-amber-200"
                                  : "inline-flex items-center gap-1 rounded-full border border-indigo-300 bg-indigo-100 px-2.5 py-0.5 text-xs font-semibold text-indigo-900 dark:border-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-200"
                              }
                            >
                              {highlightEstreledge && (
                                <Crown className="h-3 w-3" aria-hidden="true" />
                              )}
                              <span>
                                {tier.townSpecial.item} @ {tier.townSpecial.town}
                              </span>
                            </span>
                          )}
                        </div>

                        {tier.unlockedItems.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {tier.unlockedItems.map((item) => (
                              <span
                                key={`${tier.tier}-${item}`}
                                className="rounded-md border border-stone-300/90 bg-white px-2 py-0.5 text-xs font-medium text-stone-800 dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-200"
                              >
                                {item}
                              </span>
                            ))}
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ol>
              )}
            </div>

            {/* Shop Notes */}
            {SHOP_NOTES.length > 0 && (
              <div className="rounded-xl border border-stone-300 bg-[#fcfaf5] p-3.5 dark:border-slate-700/80 dark:bg-[#191f33]">
                <h3 className="text-xs font-bold uppercase tracking-wide text-stone-700 dark:text-amber-200">
                  Shop Mechanics &amp; Buying Notes
                </h3>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-xs leading-relaxed text-stone-800 dark:text-slate-200">
                  {SHOP_NOTES.map((note) => (
                    <li key={note}>{note}</li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}

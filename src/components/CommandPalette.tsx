import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { flushSync } from "react-dom";
import {
  CornerDownLeft,
  Search,
  X,
} from "lucide-react";
import {
  BlueMagicIcon,
  CaptureNetIcon,
  ClanCrestIcon,
  EquipmentBladeIcon,
  GbaCursorIcon,
  IvaliceCompassIcon,
  LawCardsIcon,
  PubMissionScrollIcon,
  TotemaCrystalIcon,
  TownShopSignIcon,
} from "./ui/GameIcons";
import {
  ACQUISITION_GOALS,
  getAcquisitionPlayerCopy,
  type AcquisitionGoal,
} from "../acquisitions";
import { BESTIARY } from "../data/bestiary";
import { EQUIPMENT } from "../data/equipment";
import { JOBS } from "../data/jobs";
import { SHOP_UPGRADE_TIERS, TOWN_SHOPS } from "../data/shops";
import { AccessibleDialog } from "./AccessibleDialog";
import type { EncyclopediaTab } from "./EncyclopediaView";

export type CommandPaletteMission = {
  number: number;
  name: string;
  description?: string;
  type?: string;
  location?: string;
  reward?: string[];
  req_items?: string[];
  enemies?: string[];
  req_job?: string;
  forbidden_job?: string;
};

export type CommandPaletteBlock = {
  key: string;
  kind: string;
  title: string;
  subtitle?: string;
  placements?: string[];
  blue?: string[];
  caps?: string[];
  sidequests?: number[];
};

export type CommandPaletteBlueMagic = {
  name: string;
  mp?: number | string;
  desc?: string;
  from?: string[];
  notes?: string;
};

export type CommandPaletteCapture = {
  monster: string;
  family?: string;
  missions?: string[];
  areas?: string[];
  notes?: string;
};

export type CommandPaletteMapPlacement = {
  number: number;
  title: string;
  reward?: string[] | null;
};

export type CommandPaletteProps = {
  open: boolean;
  onClose: () => void;
  missions: readonly CommandPaletteMission[];
  blocks: readonly CommandPaletteBlock[];
  blueMagic: readonly CommandPaletteBlueMagic[];
  captures: readonly CommandPaletteCapture[];
  mapPlacements:
    | Readonly<Record<string, CommandPaletteMapPlacement>>
    | readonly CommandPaletteMapPlacement[];
  onSelectMission: (missionNumber: number) => void;
  onSelectBlock: (blockKey: string) => void;
  onSelectGoal: (goal: AcquisitionGoal) => void;
  onSelectEncyclopedia: (tab: EncyclopediaTab, query?: string, targetId?: string) => void;
  onSelectBlueMagic?: (spellName: string) => void;
  onSelectCapture?: (monsterName: string) => void;
  onSelectMapPlacement?: (blockKey: string, slotNumber: number) => void;
  revealLateBosses?: boolean;
};

type SearchCategory =
  | "mission"
  | "goal"
  | "block"
  | "blue-magic"
  | "capture"
  | "map"
  | "bestiary"
  | "equipment"
  | "job"
  | "shop";

type PaletteFilter = "all" | SearchCategory;

type SearchAction =
  | { type: "mission"; missionNumber: number }
  | { type: "goal"; goal: AcquisitionGoal }
  | { type: "block"; blockKey: string }
  | { type: "blue-magic"; spellName: string }
  | { type: "capture"; monsterName: string }
  | {
      type: "map";
      blockKey?: string;
      slotNumber: number;
      fallbackReward?: string;
      title: string;
    }
  | {
      type: "encyclopedia";
      tab: EncyclopediaTab;
      query?: string;
      targetId?: string;
    };

type SearchItem = {
  id: string;
  category: SearchCategory;
  title: string;
  subtitle: string;
  badgeText: string;
  titleLower: string;
  exactCodes: readonly string[];
  searchText: string;
  priority: number;
  featured?: boolean;
  action: SearchAction;
};

const MAX_RESULTS = 30;
const LATE_BOSS_REDACTED_TITLE = "Late-Story Boss (Story Spoiler)";

const CATEGORY_META: Record<
  SearchCategory,
  {
    label: string;
    tone: "gold" | "red" | "blue" | "emerald" | "violet" | "teal" | "copper";
  }
> = {
  mission: { label: "Mission", tone: "gold" },
  goal: { label: "Goal", tone: "red" },
  block: { label: "Chapter", tone: "blue" },
  "blue-magic": { label: "Blue Magic", tone: "blue" },
  capture: { label: "Capture", tone: "emerald" },
  map: { label: "Map Slot", tone: "violet" },
  bestiary: { label: "Bestiary", tone: "red" },
  equipment: { label: "Equipment", tone: "teal" },
  job: { label: "Job", tone: "blue" },
  shop: { label: "Shop", tone: "copper" },
};

const PALETTE_FILTERS: readonly { id: PaletteFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "mission", label: "Missions" },
  { id: "goal", label: "Goals" },
  { id: "block", label: "Chapters" },
  { id: "blue-magic", label: "Blue Magic" },
  { id: "capture", label: "Captures" },
  { id: "map", label: "Map" },
  { id: "bestiary", label: "Bestiary" },
  { id: "equipment", label: "Items" },
  { id: "job", label: "Jobs" },
  { id: "shop", label: "Shops" },
];

function renderCategoryIcon(category: SearchCategory) {
  switch (category) {
    case "mission":
      return <PubMissionScrollIcon className="h-4 w-4 shrink-0" />;
    case "goal":
      return <LawCardsIcon className="h-4 w-4 shrink-0" />;
    case "block":
      return <IvaliceCompassIcon className="h-4 w-4 shrink-0" />;
    case "blue-magic":
      return <BlueMagicIcon className="h-4 w-4 shrink-0" />;
    case "capture":
      return <CaptureNetIcon className="h-4 w-4 shrink-0" />;
    case "map":
      return <IvaliceCompassIcon className="h-4 w-4 shrink-0" />;
    case "bestiary":
      return <TotemaCrystalIcon className="h-4 w-4 shrink-0" />;
    case "equipment":
      return <EquipmentBladeIcon className="h-4 w-4 shrink-0" />;
    case "job":
      return <ClanCrestIcon className="h-4 w-4 shrink-0" />;
    case "shop":
      return <TownShopSignIcon className="h-4 w-4 shrink-0" />;
  }
}

function scoreSearchItem(
  item: SearchItem,
  normalizedQuery: string,
  tokens: readonly string[],
): number {
  if (item.exactCodes.includes(normalizedQuery)) {
    return 1000;
  }

  for (const token of tokens) {
    if (!item.searchText.includes(token)) {
      return -1;
    }
  }

  if (item.titleLower === normalizedQuery) return 900;
  if (item.titleLower.startsWith(normalizedQuery)) return 750;
  if (tokens.every((token) => item.titleLower.includes(token))) return 600;
  if (item.titleLower.includes(normalizedQuery)) return 520;

  let titleHits = 0;
  for (const token of tokens) {
    if (item.titleLower.includes(token)) titleHits += 1;
  }
  return 240 + titleHits * 45;
}

export function CommandPalette({
  open,
  onClose,
  missions,
  blocks,
  blueMagic,
  captures,
  mapPlacements,
  onSelectMission,
  onSelectBlock,
  onSelectGoal,
  onSelectEncyclopedia,
  onSelectBlueMagic,
  onSelectCapture,
  onSelectMapPlacement,
  revealLateBosses = false,
}: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<PaletteFilter>("all");
  const [activeIndex, setActiveIndex] = useState(0);
  const [restoreFocusOnClose, setRestoreFocusOnClose] = useState(true);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const optionRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const listboxId = useId();
  const inputId = useId();

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setCategoryFilter("all");
    setActiveIndex(0);
    setRestoreFocusOnClose(true);
    const frameId = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    return () => window.cancelAnimationFrame(frameId);
  }, [open]);

  const index = useMemo<SearchItem[]>(() => {
    const items: SearchItem[] = [];
    const missionNameLookup = new Map<number, string>();
    for (const mission of missions) {
      missionNameLookup.set(
        mission.number,
        `${mission.name} (#${String(mission.number).padStart(3, "0")})`,
      );
    }

    const placementToBlockKey = new Map<string, string>();
    for (const block of blocks) {
      for (const place of block.placements ?? []) {
        const key = place.toLowerCase();
        if (!placementToBlockKey.has(key)) {
          placementToBlockKey.set(key, block.key);
        }
      }
    }

    const formatMissionName = (num: number) =>
      missionNameLookup.get(num) ?? `Mission #${String(num).padStart(3, "0")}`;

    // 1. Missions (300+)
    for (const mission of missions) {
      const padded =
        mission.number >= 0
          ? String(mission.number).padStart(3, "0")
          : String(mission.number);
      const code = `#${padded}`;
      const title = `${code} — ${mission.name}`;
      const subtitleParts = [
        mission.location,
        mission.type,
        !(mission.number === 24 && !revealLateBosses) && mission.reward && mission.reward.length > 0
          ? `Reward: ${mission.reward.slice(0, 2).join(", ")}`
          : undefined,
      ].filter(Boolean);

      const redactMissionSpoilers = mission.number === 24 && !revealLateBosses;
      const searchText = [
        code,
        padded,
        String(mission.number),
        mission.name,
        mission.location ?? "",
        mission.type ?? "",
        ...(redactMissionSpoilers ? [] : (mission.enemies ?? [])),
        ...(redactMissionSpoilers ? [] : (mission.reward ?? [])),
        ...(mission.req_items ?? []),
        mission.req_job ?? "",
        mission.forbidden_job ?? "",
      ]
        .join(" ")
        .toLowerCase();

      items.push({
        id: `mission:${mission.number}`,
        category: "mission",
        title,
        subtitle: subtitleParts.join(" · ") || "Mission",
        badgeText: "Mission",
        titleLower: title.toLowerCase(),
        exactCodes: [code.toLowerCase(), padded.toLowerCase(), String(mission.number)],
        searchText,
        priority: 1,
        featured: mission.number === 1 || mission.number === 9 || mission.number === 10,
        action: { type: "mission", missionNumber: mission.number },
      });
    }

    // 2. Acquisition Goals
    for (const goal of ACQUISITION_GOALS) {
      const copy = getAcquisitionPlayerCopy(goal, formatMissionName);
      const missionCodes = [...goal.sources, ...goal.extraMissionSources].flatMap((source) =>
        source.missions.map((num) => `#${String(num).padStart(3, "0")}`),
      );
      const targets = goal.sources.map((source) => source.target ?? "").filter(Boolean);
      const qualifiers = goal.sources
        .flatMap((source) => [source.rarity ?? "", source.hidden ? "hidden" : ""])
        .filter(Boolean);

      const searchText = [
        goal.item,
        goal.kind,
        copy.label,
        copy.instruction,
        copy.note ?? "",
        ...copy.details,
        ...missionCodes,
        ...targets,
        ...qualifiers,
      ]
        .join(" ")
        .toLowerCase();

      items.push({
        id: `goal:${goal.id}`,
        category: "goal",
        title: goal.item,
        subtitle: copy.instruction,
        badgeText: copy.label,
        titleLower: goal.item.toLowerCase(),
        exactCodes: [],
        searchText,
        priority: 2,
        featured:
          goal.group === "permanent" && (goal.id === "eldena" || goal.id === "quin"),
        action: { type: "goal", goal },
      });
    }

    // 3. Chapter Blocks
    for (const block of blocks) {
      const subtitleParts = [
        block.subtitle,
        block.kind === "story" ? "Story Chapter" : "Between-Story",
        block.placements && block.placements.length > 0
          ? `Place: ${block.placements.join(", ")}`
          : undefined,
      ].filter(Boolean);

      const searchText = [
        block.title,
        block.subtitle ?? "",
        block.kind,
        ...(block.placements ?? []),
        ...(block.blue ?? []),
        ...(block.caps ?? []),
        ...(block.sidequests ?? []).map((num) => `#${String(num).padStart(3, "0")}`),
      ]
        .join(" ")
        .toLowerCase();

      items.push({
        id: `block:${block.key}`,
        category: "block",
        title: block.title,
        subtitle: subtitleParts.join(" · "),
        badgeText: block.kind === "story" ? "Story" : "Chapter",
        titleLower: block.title.toLowerCase(),
        exactCodes: [],
        searchText,
        priority: 3,
        featured: block.key === "001" || block.key === "post-001",
        action: { type: "block", blockKey: block.key },
      });
    }

    // 4. Blue Magic (20)
    for (const spell of blueMagic) {
      const fromText = spell.from && spell.from.length > 0 ? `From: ${spell.from.join(", ")}` : "";
      const mpText = spell.mp !== undefined ? `MP ${spell.mp}` : "";
      const subtitle = [mpText, fromText, spell.desc].filter(Boolean).join(" · ");

      const searchText = [
        spell.name,
        "blue magic",
        ...(spell.from ?? []),
        spell.desc ?? "",
        spell.notes ?? "",
      ]
        .join(" ")
        .toLowerCase();

      items.push({
        id: `blue:${spell.name}`,
        category: "blue-magic",
        title: spell.name,
        subtitle: subtitle || "Blue Magic spell",
        badgeText: "Blue Magic",
        titleLower: spell.name.toLowerCase(),
        exactCodes: [],
        searchText,
        priority: 4,
        featured: spell.name === "Goblin Punch" || spell.name === "Night",
        action: { type: "blue-magic", spellName: spell.name },
      });
    }

    // 5. Captures (20)
    for (const capture of captures) {
      const subtitle = [
        capture.family ? `${capture.family} family` : undefined,
        capture.missions && capture.missions.length > 0
          ? capture.missions.slice(0, 2).join(", ")
          : undefined,
      ]
        .filter(Boolean)
        .join(" · ");

      const searchText = [
        capture.monster,
        "capture monster bank",
        capture.family ?? "",
        ...(capture.missions ?? []),
        ...(capture.areas ?? []),
        capture.notes ?? "",
      ]
        .join(" ")
        .toLowerCase();

      items.push({
        id: `capture:${capture.monster}`,
        category: "capture",
        title: `${capture.monster} (Capture)`,
        subtitle: subtitle || "Monster Bank capture",
        badgeText: "Capture",
        titleLower: capture.monster.toLowerCase(),
        exactCodes: [],
        searchText,
        priority: 5,
        action: { type: "capture", monsterName: capture.monster },
      });
    }

    // 6. Map Placements (26)
    const placementList: readonly CommandPaletteMapPlacement[] = Array.isArray(mapPlacements)
      ? mapPlacements
      : Object.values(mapPlacements);

    for (const placement of placementList) {
      const slotCode = `#${placement.number}`;
      const rewards = placement.reward && placement.reward.length > 0 ? placement.reward : [];
      const subtitle =
        rewards.length > 0
          ? `Slot ${slotCode} · Treasure Hunt: ${rewards.join(", ")}`
          : `World Map Slot ${slotCode}`;

      const searchText = [
        placement.title,
        `slot ${placement.number}`,
        slotCode,
        "map placement treasure hunt",
        ...rewards,
      ]
        .join(" ")
        .toLowerCase();

      const blockKey = placementToBlockKey.get(placement.title.toLowerCase());

      items.push({
        id: `map:${placement.number}:${placement.title}`,
        category: "map",
        title: `${placement.title} (Slot ${slotCode})`,
        subtitle,
        badgeText: "Map Slot",
        titleLower: placement.title.toLowerCase(),
        exactCodes: [`slot ${placement.number}`],
        searchText,
        priority: 6,
        featured: placement.number === 2 || placement.number === 23,
        action: {
          type: "map",
          blockKey,
          slotNumber: placement.number,
          fallbackReward: rewards[0],
          title: placement.title,
        },
      });
    }

    // 7. Bestiary
    for (const entry of BESTIARY) {
      const redactSpoiler = !revealLateBosses && Boolean(entry.spoiler);
      const title = redactSpoiler ? LATE_BOSS_REDACTED_TITLE : entry.name;
      const subtitle = redactSpoiler
        ? "Late-story / postgame boss · Hidden to avoid story spoilers"
        : [
            entry.family,
            entry.weaknesses.length > 0 ? `Weak: ${entry.weaknesses.join(", ")}` : undefined,
            entry.blueMagic ? `Blue: ${entry.blueMagic.spell}` : undefined,
          ]
            .filter(Boolean)
            .join(" · ");

      const searchText = redactSpoiler
        ? ["final boss", "#024", "024", "royal valley", "postgame", "story spoiler", "boss"]
            .join(" ")
            .toLowerCase()
        : [
            entry.name,
            entry.family,
            entry.category,
            ...entry.weaknesses,
            ...entry.absorbs,
            ...entry.nulls,
            ...entry.halves,
            ...entry.abilities,
            entry.blueMagic?.spell ?? "",
            ...(entry.notableSteals ?? []),
            ...entry.locations,
            entry.tacticalTip,
          ]
            .join(" ")
            .toLowerCase();

      items.push({
        id: `bestiary:${entry.id}`,
        category: "bestiary",
        title,
        subtitle,
        badgeText: redactSpoiler
          ? "Boss"
          : entry.category === "monster"
            ? "Bestiary"
            : entry.category === "totema"
              ? "Totema"
              : entry.category === "job"
                ? "Enemy Job"
                : "Boss",
        titleLower: title.toLowerCase(),
        exactCodes: [],
        searchText,
        priority: 7,
        action: {
          type: "encyclopedia",
          tab: "bestiary",
          query: redactSpoiler ? "" : entry.name,
          targetId: entry.id,
        },
      });
    }

    // 8. Equipment & Items
    for (const entry of EQUIPMENT) {
      const taughtPreview =
        entry.teaches.length > 0
          ? `Teaches: ${entry.teaches
              .slice(0, 2)
              .map((t) => `${t.ability} (${t.job})`)
              .join(", ")}`
          : undefined;
      const subtitle = [entry.category, entry.stats, taughtPreview].filter(Boolean).join(" · ");

      const searchText = [
        entry.name,
        entry.group,
        entry.category,
        entry.stats,
        entry.element ?? "",
        ...(entry.effects ?? []),
        ...entry.teaches.flatMap((t) => [t.job, t.ability]),
        ...entry.sources,
        entry.shopTier ?? "",
        entry.treasureHunt ?? "",
        entry.rewardPool ?? "",
        entry.note ?? "",
      ]
        .join(" ")
        .toLowerCase();

      items.push({
        id: `equipment:${entry.id}`,
        category: "equipment",
        title: entry.name,
        subtitle,
        badgeText: entry.category,
        titleLower: entry.name.toLowerCase(),
        exactCodes: [],
        searchText,
        priority: 8,
        featured: /^(cinquedea|cinqueda|estreledge|galmia shoes)$/i.test(entry.name),
        action: {
          type: "encyclopedia",
          tab: "equipment",
          query: entry.name,
          targetId: entry.id,
        },
      });
    }

    // 9. Jobs (race-disambiguated query + deterministic targetId)
    for (const entry of JOBS) {
      const subtitle = `${entry.race} · ${entry.command} · Unlock: ${entry.unlockRequirements}`;
      const searchText = [
        entry.name,
        entry.race,
        entry.tier,
        entry.command,
        entry.unlockRequirements,
        ...entry.equippable,
        ...entry.standoutAbilities.flatMap((a) => [a.name, a.equipment]),
        entry.roleTip,
      ]
        .join(" ")
        .toLowerCase();

      items.push({
        id: `job:${entry.id}`,
        category: "job",
        title: `${entry.name} (${entry.race})`,
        subtitle,
        badgeText: "Job",
        titleLower: entry.name.toLowerCase(),
        exactCodes: [],
        searchText,
        priority: 9,
        featured: entry.name === "Blue Mage" || entry.name === "Assassin",
        action: {
          type: "encyclopedia",
          tab: "jobs",
          query: `${entry.name} ${entry.race}`,
          targetId: entry.id,
        },
      });
    }

    // 10. Town Shops & Upgrade Tiers
    for (const shop of TOWN_SHOPS) {
      const subtitle = `Discount: ${shop.cheapRace} · ${shop.unlockCondition}`;
      const searchText = [
        shop.name,
        "town shop",
        shop.cheapRace,
        shop.unlockCondition,
        shop.exclusiveNotes,
        ...shop.turfUnlocks.flatMap((u) => [u.item, u.category, u.requirement]),
      ]
        .join(" ")
        .toLowerCase();

      items.push({
        id: `shop:town:${shop.id}`,
        category: "shop",
        title: `${shop.name} Shop`,
        subtitle,
        badgeText: "Town Shop",
        titleLower: `${shop.name} shop`.toLowerCase(),
        exactCodes: [],
        searchText,
        priority: 10,
        featured: /^cyril$/i.test(shop.name),
        action: {
          type: "encyclopedia",
          tab: "shops",
          query: shop.name,
          targetId: `shop-${shop.id}`,
        },
      });
    }

    for (const tier of SHOP_UPGRADE_TIERS) {
      const title = tier.townSpecial
        ? `Shop Upgrade ${tier.tier} — ${tier.townSpecial.item} @ ${tier.townSpecial.town}`
        : `Shop Upgrade ${tier.tier}`;
      const subtitle = `${tier.requirement} · ${tier.unlockedItems.slice(0, 4).join(", ")}`;
      const searchText = [
        `shop upgrade ${tier.tier}`,
        `tier ${tier.tier}`,
        tier.requirement,
        ...tier.unlockedItems,
        tier.townSpecial?.item ?? "",
        tier.townSpecial?.town ?? "",
      ]
        .join(" ")
        .toLowerCase();

      items.push({
        id: `shop:tier:${tier.tier}`,
        category: "shop",
        title,
        subtitle,
        badgeText: `Tier ${tier.tier}`,
        titleLower: title.toLowerCase(),
        exactCodes: [],
        searchText,
        priority: 11,
        featured: tier.tier === 7,
        action: {
          type: "encyclopedia",
          tab: "shops",
          query: tier.townSpecial?.item ?? `Tier ${tier.tier}`,
          targetId: `tier-${tier.tier}`,
        },
      });
    }

    return items;
  }, [missions, blocks, blueMagic, captures, mapPlacements, revealLateBosses]);

  const handleSelectItem = useCallback(
    (item: SearchItem) => {
      // Commit restoreFocusOnClose=false before onClose unmounts AccessibleDialog
      // so focus moves cleanly to the destination rather than snapping back to the trigger.
      flushSync(() => {
        setRestoreFocusOnClose(false);
      });

      const { action } = item;
      switch (action.type) {
        case "mission":
          onSelectMission(action.missionNumber);
          break;
        case "goal":
          onSelectGoal(action.goal);
          break;
        case "block":
          onSelectBlock(action.blockKey);
          break;
        case "blue-magic":
          if (onSelectBlueMagic) {
            onSelectBlueMagic(action.spellName);
          } else {
            onSelectEncyclopedia("bestiary", action.spellName);
          }
          break;
        case "capture":
          if (onSelectCapture) {
            onSelectCapture(action.monsterName);
          } else {
            onSelectEncyclopedia("bestiary", action.monsterName);
          }
          break;
        case "map":
          if (action.blockKey) {
            if (onSelectMapPlacement) {
              onSelectMapPlacement(action.blockKey, action.slotNumber);
            } else {
              onSelectBlock(action.blockKey);
            }
          } else if (action.fallbackReward) {
            onSelectEncyclopedia("equipment", action.fallbackReward);
          } else {
            onSelectEncyclopedia("shops", action.title);
          }
          break;
        case "encyclopedia":
          onSelectEncyclopedia(action.tab, action.query, action.targetId);
          break;
      }

      onClose();
    },
    [
      onClose,
      onSelectMission,
      onSelectGoal,
      onSelectBlock,
      onSelectBlueMagic,
      onSelectCapture,
      onSelectMapPlacement,
      onSelectEncyclopedia,
    ],
  );

  const results = useMemo<SearchItem[]>(() => {
    const normalized = query.toLowerCase().replace(/\s+/g, " ").trim();
    const pool =
      categoryFilter === "all"
        ? index
        : index.filter((item) => item.category === categoryFilter);

    if (!normalized) {
      if (categoryFilter === "all") {
        const featured = pool.filter((item) => item.featured);
        if (featured.length > 0) return featured.slice(0, MAX_RESULTS);
      }
      return pool.slice(0, MAX_RESULTS);
    }

    const tokens = normalized.split(" ");
    const scored: { item: SearchItem; score: number }[] = [];

    for (const item of pool) {
      const score = scoreSearchItem(item, normalized, tokens);
      if (score >= 0) {
        scored.push({ item, score });
      }
    }

    scored.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (a.item.priority !== b.item.priority) return a.item.priority - b.item.priority;
      return a.item.title.localeCompare(b.item.title);
    });

    return scored.slice(0, MAX_RESULTS).map((entry) => entry.item);
  }, [index, query, categoryFilter]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, categoryFilter]);

  const clampedActiveIndex = results.length === 0 ? -1 : Math.min(activeIndex, results.length - 1);
  const activeItem = clampedActiveIndex >= 0 ? results[clampedActiveIndex] : undefined;

  useEffect(() => {
    if (!activeItem) return;
    const node = optionRefs.current.get(activeItem.id);
    if (node && typeof node.scrollIntoView === "function") {
      node.scrollIntoView({ block: "nearest" });
    }
  }, [activeItem]);

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (results.length === 0) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % results.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
    } else if (event.key === "Enter" && activeItem) {
      if (event.nativeEvent.isComposing) return;
      event.preventDefault();
      handleSelectItem(activeItem);
    }
  };

  return (
    <AccessibleDialog
      open={open}
      onClose={onClose}
      restoreFocusOnClose={restoreFocusOnClose}
      title="Search Ivalice Grimoire"
      description="Jump to any mission, missable, chapter, Blue Magic spell, capture, map slot, monster, item, job, or town shop."
      maxWidthClass="max-w-2xl"
      closeLabel="Close search"
      headerRight={
        <kbd className="hidden rounded-[3px] border border-[#fbbf24]/50 bg-white/10 px-2 py-0.5 font-mono text-[11px] font-medium text-[#fde68a] sm:inline-block">
          Esc
        </kbd>
      }
    >
      <div className="space-y-3">
        {/* Search Box */}
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            id={inputId}
            data-autofocus
            type="text"
            role="combobox"
            aria-label="Search missions, goals, bestiary, equipment, jobs, and shops"
            aria-expanded={results.length > 0}
            aria-controls={listboxId}
            aria-activedescendant={
              clampedActiveIndex >= 0 ? `${listboxId}-opt-${clampedActiveIndex}` : undefined
            }
            aria-autocomplete="list"
            value={query}
            onChange={(event) => setQuery(event.currentTarget.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type #010, Cinquedea, Goblin Punch, Galmia Shoes, Estreledge..."
            className="codex-input min-h-11 w-full py-2.5 pl-10 pr-11"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
              aria-label="Clear search query"
              className="absolute right-0.5 top-1/2 inline-flex size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-[4px] text-ink-soft hover:bg-folio-alt hover:text-ink focus-visible:outline-2 focus-visible:outline-cobalt dark:focus-visible:outline-gold"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Category Filter Pills */}
        <div
          className="flex flex-wrap gap-1.5"
          role="group"
          aria-label="Filter search categories"
        >
          {PALETTE_FILTERS.map((filter) => {
            const active = categoryFilter === filter.id;
            return (
              <button
                key={filter.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setCategoryFilter(filter.id);
                  inputRef.current?.focus();
                }}
                className="codex-pill"
              >
                {filter.label}
              </button>
            );
          })}
        </div>

        {/* Results List (pure aria-activedescendant listbox) */}
        <div
          id={listboxId}
          role="listbox"
          aria-label="Search results"
          hidden={results.length === 0}
          className="folio-recess max-h-[55vh] space-y-1 overflow-y-auto p-1.5"
        >
          {results.map((item, idx) => {
            const isActive = idx === clampedActiveIndex;
            const meta = CATEGORY_META[item.category];
            return (
              <button
                key={item.id}
                ref={(node) => {
                  if (node) {
                    optionRefs.current.set(item.id, node);
                  } else {
                    optionRefs.current.delete(item.id);
                  }
                }}
                id={`${listboxId}-opt-${idx}`}
                type="button"
                role="option"
                tabIndex={-1}
                aria-selected={isActive}
                onMouseDown={(event) => event.preventDefault()}
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => handleSelectItem(item)}
                className={[
                  "flex w-full cursor-pointer items-start justify-between gap-3 rounded-[4px] border px-3 py-2 text-left transition",
                  isActive
                    ? "border-[#1d4ed8] bg-[#153787] text-[#fffbf0] dark:border-[#fbbf24] dark:bg-[#192f5d] dark:text-[#f2ece1]"
                    : "border-brass-rule bg-folio text-ink hover:border-brass hover:bg-folio-alt",
                ].join(" ")}
              >
                <div className="flex min-w-0 flex-1 items-start gap-2.5">
                  <span
                    className="mt-1 inline-flex w-4 shrink-0 items-center justify-center"
                    aria-hidden="true"
                  >
                    {isActive ? (
                      <GbaCursorIcon className="h-3.5 w-4" />
                    ) : (
                      <span className="block h-1.5 w-1.5 rotate-45 bg-brass/45" />
                    )}
                  </span>
                  <span
                    className={
                      isActive
                        ? "mt-1 text-[#fde68a]"
                        : "mt-1 text-cobalt"
                    }
                  >
                    {renderCategoryIcon(item.category)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="truncate text-base font-bold">{item.title}</span>
                      {isActive ? (
                        <span className="rounded-[3px] border border-[#fbbf24]/70 bg-white/15 px-2 py-0.5 font-mono text-[11px] font-medium text-[#fde68a]">
                          {item.badgeText}
                        </span>
                      ) : (
                        <span data-tone={meta.tone} className="law-badge">
                          {item.badgeText}
                        </span>
                      )}
                    </div>
                    <p
                      className={
                        isActive
                          ? "mt-0.5 line-clamp-1 text-sm text-[#dce9ff]"
                          : "mt-0.5 line-clamp-1 text-sm text-ink-soft"
                      }
                    >
                      {item.subtitle}
                    </p>
                  </div>
                </div>
                {isActive && (
                  <span className="mt-1 hidden shrink-0 items-center gap-1 font-mono text-[11px] font-medium text-[#fde68a] sm:inline-flex">
                    <CornerDownLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Empty State (outside role="listbox") */}
        {results.length === 0 && (
          <div
            role="status"
            className="folio-recess px-4 py-8 text-center text-base text-ink-soft"
          >
            No matches found for &ldquo;{query}&rdquo;. Try a mission number, item name, spell, or job.
          </div>
        )}

        {/* Keyboard Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-soft">
          <div className="flex flex-wrap items-center gap-3">
            <span>
              <kbd className="rounded-[3px] border border-brass-rule bg-folio-alt px-1.5 py-0.5 font-mono text-[11px] font-medium text-ink">
                ↑↓
              </kbd>{" "}
              Navigate
            </span>
            <span>
              <kbd className="rounded-[3px] border border-brass-rule bg-folio-alt px-1.5 py-0.5 font-mono text-[11px] font-medium text-ink">
                Enter
              </kbd>{" "}
              Open
            </span>
            <span>
              <kbd className="rounded-[3px] border border-brass-rule bg-folio-alt px-1.5 py-0.5 font-mono text-[11px] font-medium text-ink">
                Esc
              </kbd>{" "}
              Close
            </span>
          </div>
          <span
            aria-live={results.length > 0 ? "polite" : undefined}
            className="font-mono font-medium"
          >
            {query.trim()
              ? results.length === MAX_RESULTS
                ? `Showing top ${MAX_RESULTS} matches`
                : `${results.length} ${results.length === 1 ? "match" : "matches"}`
              : "Quick Jump"}
          </span>
        </div>
      </div>
    </AccessibleDialog>
  );
}

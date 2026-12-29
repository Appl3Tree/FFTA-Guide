import {
  ACQUISITION_GOALS,
  acquisitionCheckedKey,
  getAcquisitionGoalsForChapter,
  getChronologicallyAvailableMissionNumbers,
  type AcquisitionGoal,
} from "../acquisitions.ts";
import type { PlaystyleMode } from "../companionStore.ts";
import {
  BLUE_MAGIC_REF,
  CAPTURE_REF,
  MISSION_REF,
  ROUTE_STOPS,
  type Block,
} from "../data/guide.ts";
import { SHOP_UPGRADE_TIERS } from "../data/shops.ts";
import {
  ALERTS_BY_STOP,
  CUTOFF_GATE_BY_STOP,
  PRE_CUTOFF_GATES,
  SHOP_WINDOWS_BY_STOP,
  TURF_SHOP_TIERS,
  getBlueMagicRecovery,
  getCaptureRecovery,
  getGoalRecovery,
  shopSpecialKey,
  type PreCutoffGateDef,
  type RecoveryStatus,
} from "../data/companionData.ts";

const keyify = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, "-");

const missionByNumber = new Map(MISSION_REF.map((mission) => [mission.number, mission] as const));
const goalById = new Map(ACQUISITION_GOALS.map((goal) => [goal.id, goal] as const));
const shopTierByNumber = new Map(SHOP_UPGRADE_TIERS.map((tier) => [tier.tier, tier] as const));
const stopIndexByKey = new Map(ROUTE_STOPS.map((stop, index) => [stop.key, index] as const));

const questKeyByNumber = new Map<number, string>(
  MISSION_REF.map((entry) => [entry.number, keyify(`quest-global:${entry.number}`)]),
);
const blueKeyByName = new Map<string, string>(
  BLUE_MAGIC_REF.map((entry) => [entry.name, keyify(`blue:${entry.name}`)]),
);
const capKeyByMonster = new Map<string, string>(
  CAPTURE_REF.map((entry) => [entry.monster, keyify(`cap:${entry.monster}`)]),
);

const missionPrerequisitesByNumber = new Map(
  MISSION_REF.map((mission) => [mission.number, mission.prerequisites ?? []] as const),
);

const chapterGoalsByStopKey = (() => {
  const map = new Map<string, readonly AcquisitionGoal[]>();
  const previouslyAvailable = new Set<number>();
  for (const stop of ROUTE_STOPS) {
    const storyMission =
      stop.kind === "story" && /^\d+$/.test(stop.key) ? [Number(stop.key)] : [];
    const candidates = [
      ...new Set([...storyMission, ...(stop.sidequests ?? [])].filter((num) => num > 0)),
    ];
    const available = getChronologicallyAvailableMissionNumbers(
      candidates,
      [...previouslyAvailable],
      missionPrerequisitesByNumber,
    );
    for (const num of available) previouslyAvailable.add(num);
    map.set(
      stop.key,
      getAcquisitionGoalsForChapter(available, stop.missables ?? [], stop.placements ?? []),
    );
  }
  return map;
})();

const STORY_MISSION_KEYS: readonly string[] = Array.from({ length: 24 }, (_, idx) => {
  const num = idx + 1;
  return questKeyByNumber.get(num) ?? keyify(`quest-global:${num}`);
});

const ALL_NUMBERED_MISSION_KEYS: readonly string[] = MISSION_REF
  .filter((mission) => mission.number >= 1)
  .map((mission) => questKeyByNumber.get(mission.number) ?? keyify(`quest-global:${mission.number}`));

const PERMANENT_TRACKED_KEYS: readonly string[] = [
  ...new Set(
    ACQUISITION_GOALS.filter(
      (goal) => goal.group === "permanent" || goal.missability === "permanent",
    ).map(acquisitionCheckedKey),
  ),
];

const PLATINUM_GOAL_KEYS: readonly string[] = [
  ...new Set(
    ACQUISITION_GOALS.filter(
      (goal) =>
        goal.group === "permanent" ||
        goal.missability === "permanent" ||
        goal.group === "conditional",
    ).map(acquisitionCheckedKey),
  ),
];

const ALL_BLUE_KEYS: readonly string[] = BLUE_MAGIC_REF.map(
  (entry) => blueKeyByName.get(entry.name) ?? keyify(`blue:${entry.name}`),
);

const ALL_CAPTURE_KEYS: readonly string[] = CAPTURE_REF.map(
  (entry) => capKeyByMonster.get(entry.monster) ?? keyify(`cap:${entry.monster}`),
);

const ALL_ACQUISITION_KEYS: readonly string[] = [
  ...new Set(ACQUISITION_GOALS.map(acquisitionCheckedKey)),
];

const ALL_TURF_SHOP_KEYS: readonly string[] = TURF_SHOP_TIERS.map((tier) => shopSpecialKey(tier));

const PLAYSTYLE_KEY_SETS: Readonly<Record<PlaystyleMode, readonly string[]>> = {
  story: [...new Set([...STORY_MISSION_KEYS, ...PERMANENT_TRACKED_KEYS])],
  platinum: [...new Set([...ALL_NUMBERED_MISSION_KEYS, ...PLATINUM_GOAL_KEYS])],
  "100%": [
    ...new Set([
      ...ALL_NUMBERED_MISSION_KEYS,
      ...ALL_BLUE_KEYS,
      ...ALL_CAPTURE_KEYS,
      ...ALL_ACQUISITION_KEYS,
      ...ALL_TURF_SHOP_KEYS,
    ]),
  ],
};

export type PlaystyleBreakdownItem = {
  label: string;
  done: number;
  total: number;
  tone: "gold" | "red" | "blue" | "emerald" | "copper" | "teal";
};

export type PlaystyleProgress = {
  playstyle: PlaystyleMode;
  done: number;
  total: number;
  percent: number;
  breakdown: readonly PlaystyleBreakdownItem[];
};

function countChecked(keys: readonly string[], checked: Record<string, boolean>): number {
  let done = 0;
  for (const key of keys) {
    if (checked[key] === true) done += 1;
  }
  return done;
}

export function getPlaystyleTrackedKeys(playstyle: PlaystyleMode): readonly string[] {
  return PLAYSTYLE_KEY_SETS[playstyle];
}

export function completionPercent(done: number, total: number): number {
  if (total === 0) return 0;
  return done >= total ? 100 : Math.min(99, Math.round((done / total) * 100));
}

export function computePlaystyleProgress(
  playstyle: PlaystyleMode,
  checked: Record<string, boolean>,
): PlaystyleProgress {
  const keys = PLAYSTYLE_KEY_SETS[playstyle];
  const total = keys.length;
  const done = countChecked(keys, checked);
  const percent = completionPercent(done, total);

  if (playstyle === "story") {
    return {
      playstyle,
      done,
      total,
      percent,
      breakdown: [
        {
          label: "Story Battles",
          done: countChecked(STORY_MISSION_KEYS, checked),
          total: STORY_MISSION_KEYS.length,
          tone: "gold",
        },
        {
          label: "Permanent Missables",
          done: countChecked(PERMANENT_TRACKED_KEYS, checked),
          total: PERMANENT_TRACKED_KEYS.length,
          tone: "red",
        },
      ],
    };
  }

  if (playstyle === "platinum") {
    const conditionalKeys = ACQUISITION_GOALS.filter(
      (goal) => goal.group === "conditional" && goal.missability !== "permanent",
    ).map(acquisitionCheckedKey);
    return {
      playstyle,
      done,
      total,
      percent,
      breakdown: [
        {
          label: "Pub Missions",
          done: countChecked(ALL_NUMBERED_MISSION_KEYS, checked),
          total: ALL_NUMBERED_MISSION_KEYS.length,
          tone: "gold",
        },
        {
          label: "Permanent Missables",
          done: countChecked(PERMANENT_TRACKED_KEYS, checked),
          total: PERMANENT_TRACKED_KEYS.length,
          tone: "red",
        },
        {
          label: "Finite / Layout Gear",
          done: countChecked(conditionalKeys, checked),
          total: conditionalKeys.length,
          tone: "copper",
        },
      ],
    };
  }

  return {
    playstyle,
    done,
    total,
    percent,
    breakdown: [
      {
        label: "Pub Missions",
        done: countChecked(ALL_NUMBERED_MISSION_KEYS, checked),
        total: ALL_NUMBERED_MISSION_KEYS.length,
        tone: "gold",
      },
      {
        label: "Permanent Missables",
        done: countChecked(PERMANENT_TRACKED_KEYS, checked),
        total: PERMANENT_TRACKED_KEYS.length,
        tone: "red",
      },
      {
        label: "Blue Magic",
        done: countChecked(ALL_BLUE_KEYS, checked),
        total: ALL_BLUE_KEYS.length,
        tone: "blue",
      },
      {
        label: "Captures",
        done: countChecked(ALL_CAPTURE_KEYS, checked),
        total: ALL_CAPTURE_KEYS.length,
        tone: "emerald",
      },
      {
        label: "Acquisitions",
        done: countChecked(ALL_ACQUISITION_KEYS, checked),
        total: ALL_ACQUISITION_KEYS.length,
        tone: "teal",
      },
      {
        label: "Turf Specials",
        done: countChecked(ALL_TURF_SHOP_KEYS, checked),
        total: ALL_TURF_SHOP_KEYS.length,
        tone: "copper",
      },
    ],
  };
}

export type CutoffGateItemCategory =
  | "missable"
  | "mission"
  | "blue-magic"
  | "capture"
  | "steal"
  | "shop";

export type CutoffGateItem = {
  key: string;
  label: string;
  detail: string;
  category: CutoffGateItemCategory;
  recovery: RecoveryStatus;
  missionNumber?: number;
};

export type CutoffGateEvaluation = {
  gate: PreCutoffGateDef;
  totalCount: number;
  checkedItems: readonly CutoffGateItem[];
  remainingItems: readonly CutoffGateItem[];
  permanentRemainingCount: number;
  isSafeToAdvance: boolean;
};

function buildGateItemsForPlaystyle(
  gate: PreCutoffGateDef,
  playstyle: PlaystyleMode,
): readonly CutoffGateItem[] {
  const byKey = new Map<string, CutoffGateItem>();

  const addItem = (item: CutoffGateItem) => {
    const existing = byKey.get(item.key);
    if (!existing) {
      byKey.set(item.key, item);
      return;
    }
    // Always preserve the strictest recovery status if the same canonical key
    // appears from both a Blue Magic/Capture row and an AcquisitionGoal.
    if (existing.recovery !== "permanent" && item.recovery === "permanent") {
      byKey.set(item.key, item);
    }
  };

  // 1. Permanent missables for this cutoff are ALWAYS included in EVERY mode (including Story!).
  for (const goalId of gate.permanentGoalIds) {
    const goal = goalById.get(goalId);
    if (!goal) continue;
    const primaryMission = goal.sources.flatMap((s) => s.missions)[0];
    addItem({
      key: acquisitionCheckedKey(goal),
      label: goal.item,
      detail: goal.summary,
      category:
        goal.kind === "blue-magic"
          ? "blue-magic"
          : goal.kind === "capture"
            ? "capture"
            : goal.kind === "steal"
              ? "steal"
              : "missable",
      recovery: getGoalRecovery(goal),
      missionNumber: primaryMission,
    });
  }

  const fromIdx = stopIndexByKey.get(gate.fromStopKey) ?? 0;
  const toIdx = stopIndexByKey.get(gate.toStopKey) ?? fromIdx;
  const spanStops = ROUTE_STOPS.slice(Math.min(fromIdx, toIdx), Math.max(fromIdx, toIdx) + 1);

  for (const stop of spanStops) {
    const stopMissions = (stop.sidequests ?? []).filter((num) => num >= 1);

    // 2. Story missions in span (all modes), plus side missions in platinum & 100%.
    for (const num of stopMissions) {
      const isStoryMission = stop.kind === "story" && num >= 1 && num <= 24;
      if (playstyle === "story" && !isStoryMission) continue;
      const mission = missionByNumber.get(num);
      addItem({
        key: questKeyByNumber.get(num) ?? keyify(`quest-global:${num}`),
        label: `#${String(num).padStart(3, "0")} ${mission?.name ?? stop.title}`,
        detail: isStoryMission
          ? `Story battle (${mission?.location ?? stop.subtitle ?? "Ivalice"})`
          : `Pub mission (${mission?.type ?? "Mission"}${mission?.location ? ` · ${mission.location}` : ""})`,
        category: "mission",
        recovery: num === 87 ? "conditional" : "recoverable",
        missionNumber: num,
      });
    }

    // 3. Chapter acquisition goals (permanent in all modes; conditional in platinum; all in 100%).
    const chapterGoals = chapterGoalsByStopKey.get(stop.key) ?? [];
    for (const goal of chapterGoals) {
      const recovery = getGoalRecovery(goal);
      const include =
        recovery === "permanent" ||
        (playstyle === "platinum" && goal.group === "conditional") ||
        playstyle === "100%";
      if (!include) continue;
      const primaryMission = goal.sources.flatMap((s) => s.missions)[0];
      addItem({
        key: acquisitionCheckedKey(goal),
        label: goal.item,
        detail: goal.summary,
        category:
          goal.kind === "blue-magic"
            ? "blue-magic"
            : goal.kind === "capture"
              ? "capture"
              : goal.kind === "steal"
                ? "steal"
                : "missable",
        recovery,
        missionNumber: primaryMission,
      });
    }

    // 4. Blue Magic & Monster Bank captures in span (permanent ones always; all in True 100%).
    for (const spellName of stop.blue ?? []) {
      const recovery = getBlueMagicRecovery(spellName);
      if (playstyle !== "100%" && recovery !== "permanent") continue;
      addItem({
        key: blueKeyByName.get(spellName) ?? keyify(`blue:${spellName}`),
        label: `Blue Magic: ${spellName}`,
        detail:
          recovery === "permanent"
            ? "Finite / level-capped Blue Magic opportunity in this route window."
            : "Blue Magic spell available in this route window.",
        category: "blue-magic",
        recovery,
      });
    }

    for (const monsterName of stop.caps ?? []) {
      const recovery = getCaptureRecovery(monsterName);
      if (playstyle !== "100%" && recovery !== "permanent") continue;
      addItem({
        key: capKeyByMonster.get(monsterName) ?? keyify(`cap:${monsterName}`),
        label: `Capture: ${monsterName}`,
        detail:
          recovery === "permanent"
            ? "Finite Monster Bank capture — expires when its missions are cleared."
            : "Monster Bank capture available in this route window.",
        category: "capture",
        recovery,
      });
    }
  }

  // 5. True 100% checkable Turf Shop Specials for this gate's turf progression tier window.
  if (playstyle === "100%") {
    for (const tierNum of gate.turfShopTiers) {
      const tier = shopTierByNumber.get(tierNum);
      if (!tier?.townSpecial) continue;
      addItem({
        key: shopSpecialKey(tierNum),
        label: `Tier ${tierNum} Shop Special: ${tier.townSpecial.item} (${tier.townSpecial.town})`,
        detail: `${tier.requirement} — stays stocked while your clan holds the required turfs.`,
        category: "shop",
        recovery: "recoverable",
      });
    }
  }

  // Sort permanent items first, then conditional, then recoverable, preserving logical grouping.
  const priorityRank = (item: CutoffGateItem): number => {
    if (item.recovery === "permanent") return 0;
    if (item.recovery === "conditional") return 1;
    if (item.category === "shop") return 2;
    if (item.category === "steal" || item.category === "blue-magic" || item.category === "capture") {
      return 3;
    }
    return 4;
  };

  return [...byKey.values()].sort((a, b) => priorityRank(a) - priorityRank(b));
}

const GATE_ITEMS_CACHE = new Map<string, readonly CutoffGateItem[]>();

export function getGateItems(
  gate: PreCutoffGateDef,
  playstyle: PlaystyleMode,
): readonly CutoffGateItem[] {
  const cacheKey = `${gate.id}:${playstyle}`;
  const cached = GATE_ITEMS_CACHE.get(cacheKey);
  if (cached) return cached;
  const computed = buildGateItemsForPlaystyle(gate, playstyle);
  GATE_ITEMS_CACHE.set(cacheKey, computed);
  return computed;
}

export function evaluateCutoffGate(
  gate: PreCutoffGateDef,
  playstyle: PlaystyleMode,
  checked: Record<string, boolean>,
): CutoffGateEvaluation {
  const items = getGateItems(gate, playstyle);
  const checkedItems: CutoffGateItem[] = [];
  const remainingItems: CutoffGateItem[] = [];
  let permanentRemainingCount = 0;

  for (const item of items) {
    if (checked[item.key] === true) {
      checkedItems.push(item);
    } else {
      remainingItems.push(item);
      if (item.recovery === "permanent") permanentRemainingCount += 1;
    }
  }

  return {
    gate,
    totalCount: items.length,
    checkedItems,
    remainingItems,
    permanentRemainingCount,
    // Gate Release Invariant: NEVER Safe to Advance while any tracked item remains unchecked!
    isSafeToAdvance: remainingItems.length === 0,
  };
}

export function evaluateAllCutoffGates(
  playstyle: PlaystyleMode,
  checked: Record<string, boolean>,
): readonly CutoffGateEvaluation[] {
  return PRE_CUTOFF_GATES.map((gate) => evaluateCutoffGate(gate, playstyle, checked));
}

export type NextCutoffSummary = {
  evaluation: CutoffGateEvaluation;
  label: string;
} | null;

export function getNextCutoffSummary(
  playstyle: PlaystyleMode,
  checked: Record<string, boolean>,
  fromStopKey?: string,
): NextCutoffSummary {
  const evaluations = evaluateAllCutoffGates(playstyle, checked);
  const startIndex = fromStopKey !== undefined ? (stopIndexByKey.get(fromStopKey) ?? 0) : 0;

  // Prefer the earliest unresolved cutoff gate at or ahead of the current stop;
  // fall back to any earlier unresolved cutoff so missed permanents stay flagged!
  const ahead = evaluations.find((entry) => {
    const gateIndex = stopIndexByKey.get(entry.gate.routeStopKey) ?? 0;
    return gateIndex >= startIndex && !entry.isSafeToAdvance;
  });
  const target = ahead ?? evaluations.find((entry) => !entry.isSafeToAdvance);
  if (!target) return null;

  const remaining = target.remainingItems.length;
  const suffix =
    target.permanentRemainingCount > 0
      ? `${target.permanentRemainingCount} permanent · ${remaining} left`
      : `${remaining} left`;
  return {
    evaluation: target,
    label: `${target.gate.shortCutoffLabel} (${suffix})`,
  };
}

export function isStopVisibleInPlaystyle(stop: Block, playstyle: PlaystyleMode): boolean {
  if (playstyle !== "story" || stop.kind === "story") return true;
  if (
    stop.placements?.length ||
    CUTOFF_GATE_BY_STOP.has(stop.key) ||
    SHOP_WINDOWS_BY_STOP.has(stop.key) ||
    ALERTS_BY_STOP.has(stop.key)
  ) return true;
  const goals = chapterGoalsByStopKey.get(stop.key) ?? [];
  if (goals.some((goal) => goal.group === "permanent" || goal.missability === "permanent")) {
    return true;
  }
  if ((stop.blue ?? []).some((name) => getBlueMagicRecovery(name) === "permanent")) return true;
  if ((stop.caps ?? []).some((name) => getCaptureRecovery(name) === "permanent")) return true;
  return false;
}

export function getPlaystyleRouteStops(playstyle: PlaystyleMode): readonly Block[] {
  return ROUTE_STOPS.filter((stop) => isStopVisibleInPlaystyle(stop, playstyle));
}

export function formatStopLabel(stop: Block): string {
  if (stop.kind === "story") {
    return stop.subtitle ? `${stop.title} · ${stop.subtitle}` : stop.title;
  }
  const parenMatch = /\(([^)]+)\)/.exec(stop.title);
  if (parenMatch) return parenMatch[1];
  return stop.title;
}

/**
 * Returns the single primary mission key(s) safe to mark complete when clicking
 * "Complete Step & Advance" in Focus Mode. Multi-mission between-story intervals
 * intentionally return an empty list so advancing never blindly bulk-checks
 * unplayed sidequests or missables.
 */
export function getStepPrimaryCheckKeys(stopKey: string): readonly string[] {
  const stop = ROUTE_STOPS.find((entry) => entry.key === stopKey);
  if (!stop || stop.kind !== "story") return [];
  return (stop.sidequests ?? [])
    .filter((num) => num >= 1)
    .map((num) => questKeyByNumber.get(num) ?? keyify(`quest-global:${num}`));
}

export function getStepCompletionKeys(stopKey: string, playstyle: PlaystyleMode): readonly string[] {
  const stop = ROUTE_STOPS.find((entry) => entry.key === stopKey);
  if (!stop) return [];

  if (stop.kind === "story") {
    return getStepPrimaryCheckKeys(stopKey);
  }

  // For between-story intervals, return the stop's mode-relevant items for next-step detection:
  const keys = new Set<string>();
  const goals = chapterGoalsByStopKey.get(stop.key) ?? [];
  for (const goal of goals) {
    const recovery = getGoalRecovery(goal);
    if (
      recovery === "permanent" ||
      (playstyle === "platinum" && goal.group === "conditional") ||
      playstyle === "100%"
    ) {
      keys.add(acquisitionCheckedKey(goal));
    }
  }
  if (playstyle !== "story") {
    for (const num of stop.sidequests ?? []) {
      if (num >= 1) keys.add(questKeyByNumber.get(num) ?? keyify(`quest-global:${num}`));
    }
  }
  if (playstyle === "100%") {
    for (const name of stop.blue ?? []) {
      keys.add(blueKeyByName.get(name) ?? keyify(`blue:${name}`));
    }
    for (const monster of stop.caps ?? []) {
      keys.add(capKeyByMonster.get(monster) ?? keyify(`cap:${monster}`));
    }
  }
  return [...keys];
}

export function getNextUncheckedStopKey(
  playstyle: PlaystyleMode,
  checked: Record<string, boolean>,
): string {
  const stops = getPlaystyleRouteStops(playstyle);
  for (const stop of stops) {
    // Skip tutorial/isekai unnumbered fights (-1, 0) when finding the next trackable step
    const keys = getStepCompletionKeys(stop.key, playstyle);
    if (keys.length > 0 && keys.some((key) => checked[key] !== true)) {
      return stop.key;
    }
    const gate = CUTOFF_GATE_BY_STOP.get(stop.key);
    if (gate && !evaluateCutoffGate(gate, playstyle, checked).isSafeToAdvance) {
      return stop.key;
    }
  }
  return stops[stops.length - 1]?.key ?? ROUTE_STOPS[0]?.key ?? "001";
}

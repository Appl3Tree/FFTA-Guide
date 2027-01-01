import React, {
  Suspense,
  lazy,
  memo,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  Focus,
  Search,
  ShieldAlert,
  Sun,
  Trash2,
  Upload,
} from "lucide-react";
import mapGif from "./assets/ffta-map.gif";
import { AuthSyncControl, type ProgressKeyLabel } from "./AuthSyncControl";
import { useProgress } from "./progress";
import {
  ACQUISITION_GOALS,
  GLOBAL_MISSABLES,
  acquisitionCheckedKey,
  getAcquisitionGoalsForChapter,
  getAcquisitionGoalsForDirectMission,
  getAcquisitionPlayerCopy,
  getAcquisitionPreparationsForMission,
  getAcquisitionProgressCounts,
  getAcquisitionSourceMissions,
  getChronologicallyAvailableMissionNumbers,
  type AcquisitionGoal,
  type AcquisitionGroup,
} from "./acquisitions";
import {
  MAX_SAVE_BYTES,
  buildProgressSave,
  isProgressKey,
  parseProgressSave,
  type ParsedProgressSave,
} from "./progressSave";
import {
  ACQUISITION_TRACKER_COLOR,
  TRACKER_COLOR,
  TRACKER_PALETTE,
  type TrackerColor,
} from "./trackerPalette";
import {
  BLUE_MAGIC_REF,
  CAPTURE_REF,
  MAP_PLACEMENTS,
  MISSION_REF,
  ROUTE_STOPS,
  SPECIAL_MISSION_REF,
  type BlueRef,
  type CapRef,
  type QuestRef,
  type SpecialMissionRef,
} from "./data/guide";
import { SHOP_UPGRADE_TIERS } from "./data/shops";
import {
  ALERTS_BY_STOP,
  BOSS_CARDS_BY_MISSION,
  CUTOFF_GATE_BY_STOP,
  PLAYSTYLE_BY_ID,
  PLAYSTYLE_OPTIONS,
  SHOP_WINDOWS_BY_STOP,
  getBlueMagicRecovery,
  getCaptureRecovery,
  getGoalRecovery,
} from "./data/companionData";
import {
  completionPercent,
  computePlaystyleProgress,
  evaluateCutoffGate,
  formatStopLabel,
  getNextCutoffSummary,
  getNextUncheckedStopKey,
  getPlaystyleRouteStops,
  getStepPrimaryCheckKeys,
} from "./lib/companionLogic";
import { useCompanion } from "./hooks/useCompanion";
import { useWakeLock, type WakeLockStatus } from "./hooks/useWakeLock";
import { AccessibleDialog } from "./components/AccessibleDialog";
import type { EncyclopediaTab } from "./components/EncyclopediaView";
import { LedgerText } from "./components/LedgerText";
import { PerfectIvaliceSvg } from "./components/PerfectIvaliceSvg";
import { RecoveryBadge } from "./components/RecoveryBadge";
import { ThemeToggle } from "./components/ThemeToggle";
import { GameEmblem } from "./components/ui/GameEmblem";
import {
  BlueMagicIcon,
  CaptureNetIcon,
  ClanCrestIcon,
  GbaCursorIcon,
  GranGrimoireIcon,
  IvaliceCompassIcon,
  JudgeScalesIcon,
  LawCardsIcon,
  PubMissionScrollIcon,
} from "./components/ui/GameIcons";

const LazyEncyclopediaView = lazy(() =>
  import("./components/EncyclopediaView").then((m) => ({ default: m.EncyclopediaView })),
);
const LazyCommandPalette = lazy(() =>
  import("./components/CommandPalette").then((m) => ({ default: m.CommandPalette })),
);
const LazyMissionEnemyDossiers = lazy(() =>
  import("./components/InlineDossiers").then((m) => ({ default: m.MissionEnemyDossiers })),
);
const LazyMissionBattleBriefDossier = lazy(() =>
  import("./components/InlineDossiers").then((m) => ({ default: m.MissionBattleBriefDossier })),
);
const LazyMissionEquipmentDossiers = lazy(() =>
  import("./components/InlineDossiers").then((m) => ({ default: m.MissionEquipmentDossiers })),
);
const LazyMissionJobDossiers = lazy(() =>
  import("./components/InlineDossiers").then((m) => ({ default: m.MissionJobDossiers })),
);
const LazyInlineAcquisitionDetails = lazy(() =>
  import("./components/InlineDossiers").then((m) => ({ default: m.InlineAcquisitionDetails })),
);
const LazyInlineRouteAlerts = lazy(() =>
  import("./components/InlineCompanionCards").then((m) => ({ default: m.InlineRouteAlerts })),
);
const LazyInlineRouteShopDisclosures = lazy(() =>
  import("./components/InlineCompanionCards").then((m) => ({
    default: m.InlineRouteShopDisclosures,
  })),
);
const LazyMissionBossQuickCards = lazy(() =>
  import("./components/InlineCompanionCards").then((m) => ({ default: m.MissionBossQuickCards })),
);
const LazyPreCutoffGateCard = lazy(() =>
  import("./components/InlineCompanionCards").then((m) => ({ default: m.PreCutoffGateCard })),
);

const STORAGE_KEY_EXPANDED = "fftaProgress.expanded";
const STORAGE_KEY_VIEW = "fftaProgress.view";
const INITIAL_GLOBAL_MISSIONS_CAP = 60;
const SCHEMATIC_SLOTS = new Set([2, 4, 5, 6, 8, 12, 13, 14, 17, 18, 19, 22, 23, 24, 25]);
const CHECKBOX_FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt dark:focus-visible:outline-gold";

const keyify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");
const WAKE_LOCK_LABEL: Record<WakeLockStatus, string> = {
  active: "Keep Screen Awake · On",
  pending: "Keep Screen Awake",
  unavailable: "Keep Screen Awake · Off",
  idle: "Keep Screen Awake",
};

function readSafeBoolMap(storageKey: string): Record<string, boolean> {
  const safe: Record<string, boolean> = Object.create(null);
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return safe;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return safe;
    for (const [key, value] of Object.entries(parsed)) {
      if (isProgressKey(key) && value === true) {
        safe[key] = true;
      }
    }
  } catch {
    return safe;
  }
  return safe;
}

function writeSafeBoolMap(storageKey: string, value: Record<string, boolean>) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(value));
  } catch {
    // Ignore storage quota / private-mode restrictions.
  }
}

function toggleSafeKey(prev: Record<string, boolean>, key: string): Record<string, boolean> {
  const next: Record<string, boolean> = Object.assign(Object.create(null), prev);
  if (next[key]) {
    delete next[key];
  } else {
    next[key] = true;
  }
  return next;
}

function setSafeKeyTrue(prev: Record<string, boolean>, key: string): Record<string, boolean> {
  if (prev[key]) return prev;
  const next: Record<string, boolean> = Object.assign(Object.create(null), prev);
  next[key] = true;
  return next;
}

function renderStrategyParagraph(paragraph: string, keyPrefix: string): React.ReactNode {
  const nodes: React.ReactNode[] = [];
  const tokenPattern = /\*\*([^*]+)\*\*|\*([^*]+)\*/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;
  while ((match = tokenPattern.exec(paragraph)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(
        <React.Fragment key={`${keyPrefix}-tx-${idx++}`}>
          <LedgerText>{paragraph.slice(lastIndex, match.index)}</LedgerText>
        </React.Fragment>,
      );
    }
    if (match[1] !== undefined) {
      nodes.push(
        <strong key={`${keyPrefix}-st-${idx++}`} className="font-bold text-ink">
          <LedgerText>{match[1]}</LedgerText>
        </strong>,
      );
    } else if (match[2] !== undefined) {
      nodes.push(
        <em key={`${keyPrefix}-em-${idx++}`} className="codex-ability">
          {match[2]}
        </em>,
      );
    }
    lastIndex = tokenPattern.lastIndex;
  }
  if (lastIndex < paragraph.length) {
    nodes.push(
      <React.Fragment key={`${keyPrefix}-tx-${idx}`}>
        <LedgerText>{paragraph.slice(lastIndex)}</LedgerText>
      </React.Fragment>,
    );
  }
  return nodes;
}

function renderStrategyBlocks(strategy: string, mission: string | number): React.ReactNode {
  const paragraphs = strategy
    .trim()
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
  return paragraphs.map((paragraph, index) => (
    <p key={`strat-${mission}-${index}`} className="codex-prose">
      {renderStrategyParagraph(paragraph, `strat-${mission}-${index}`)}
    </p>
  ));
}

const LATE_STORY_TACTICAL_PREVIEW: Readonly<Record<number, string>> = {
  17: "Bring six units. Take out the Bishop first to stop enemy healing, but watch for Return Magic. Use spells on the Gladiator and Dragoon once the Bishop is down.",
  18: "Send thieves forward right away if you want Bangaa Helm, Maximillian, or Save the Queen; a Red Card ends the first fight after about two rounds. In the second fight, cast Protect and Shell. A Vampire's LV? S-Flare hits units whose levels end in the same digit as its own. Keep the Vampires busy while you attack the boss.",
  19: "Bring six units and equip gear that blocks instant knockouts. Take out the Assassin and stop the Sniper before Aim: Armor or Aim: Weapon can break your gear. Steal the Red Mage's Madu to take away Doublecast. Spread out so Madeen hits fewer allies.",
  20: "In the first fight, watch for Bonecrusher and Strikeback. Steal the Mog Knight's hidden Materia Blade and take the Alchemist's Life Crosier to stop Death. In the second fight, keep Marche far away from Omega and survive five turns.",
  21: "Put three units on each side. Steal the Juggler's knife early. Use a Law Card to ban Color Magic against the Blue Mage or Skills against the Sage's Giga Flare. Don't line up in front of the White Monk's Earth Render.",
  22: "Defeat the Coeurl first so Blaster cannot turn anyone to stone. Check which units have levels divisible by 3 or 5 before moving toward the Jawbreaker. Keep someone ready to cure Bad Breath and capture the Thundrake if you still need one.",
  23: "Stop just short of the bridge and let the enemy come to you. Take out the fast Assassin before she can use Last Breath, and stay spread out against Madeen. Steal the Summoner's Silver Coat before you beat the boss.",
  24: "Recruiting Ezel via Reconciliation at Koringwood before going to Ambervale helps (and it remains available postgame too). Bring a White Mage for three fights in a row and focus on each boss rather than its helpers. When the Laws change during the last fight, check the new bans before taking another action.",
};

type Row = Record<string, unknown>;

type Column<T extends Row> = {
  key: keyof T;
  header: string;
  className?: string;
  cell?: (value: T[keyof T], row: T, rowIndex: number) => React.ReactNode;
};

type CollapsibleTwoTablesProps<L extends Row, R extends Row> = {
  title: string;
  defaultOpen?: boolean;
  open?: boolean;
  onToggle?: (next: boolean) => void;
  className?: string;
  leftTitle: string;
  leftRows: ReadonlyArray<L>;
  leftColumns: ReadonlyArray<Column<L>>;
  rightTitle: string;
  rightRows: ReadonlyArray<R>;
  rightColumns: ReadonlyArray<Column<R>>;
  tone?: "neutral" | "blue" | "green" | "red" | "amber" | "purple";
};

const toneDefaults = {
  neutral: {
    border: "border-brass",
    text: "text-ink",
    rowBg: "bg-folio",
    headerBg: "bg-folio-alt",
  },
  green: {
    border: "border-[#15734b] dark:border-[#34d399]",
    text: "text-[#0e4f34] dark:text-[#bbf7d0]",
    rowBg: "bg-[#f4fbf7] dark:bg-[#0f221d]",
    headerBg: "bg-[#e5f5ec] dark:bg-[#0f2a22]",
  },
  blue: {
    border: "border-[#1d4ed8] dark:border-[#60a5fa]",
    text: "text-[#153482] dark:text-[#dbeafe]",
    rowBg: "bg-[#f6f9ff] dark:bg-[#111e38]",
    headerBg: "bg-[#e8f0fe] dark:bg-[#13264d]",
  },
  red: {
    border: "border-[#b91c2e] dark:border-[#f87171]",
    text: "text-[#7f1422] dark:text-[#fecdd3]",
    rowBg: "bg-[#fff7f7] dark:bg-[#22121a]",
    headerBg: "bg-[#fdeceb] dark:bg-[#33121b]",
  },
  amber: {
    border: "border-[#b45309] dark:border-[#fbbf24]",
    text: "text-[#6d3304] dark:text-[#fde68a]",
    rowBg: "bg-[#fffaf0] dark:bg-[#1e1911]",
    headerBg: "bg-[#fef3cf] dark:bg-[#2c1f0a]",
  },
  purple: {
    border: "border-[#6d28d9] dark:border-[#a78bfa]",
    text: "text-[#43207d] dark:text-[#ddd6fe]",
    rowBg: "bg-[#f9f6ff] dark:bg-[#18142b]",
    headerBg: "bg-[#efeafd] dark:bg-[#22183b]",
  },
} as const;

function rowKey(row: Row, fallback: number): string | number {
  if ("id" in row && (typeof row.id === "string" || typeof row.id === "number")) {
    return row.id;
  }
  if ("item" in row && typeof row.item === "string") {
    return row.item;
  }
  return fallback;
}

function TableSection<T extends Row>({
  title,
  rows,
  columns,
  borderCls,
  textCls,
  rowBgCls,
  headerBgCls,
}: {
  title: string;
  rows: ReadonlyArray<T>;
  columns: ReadonlyArray<Column<T>>;
  borderCls: string;
  textCls: string;
  rowBgCls: string;
  headerBgCls: string;
}) {
  return (
    <div className={`overflow-x-auto rounded-[4px] border ${borderCls}`}>
      <table className="w-full min-w-[300px] table-auto border-separate border-spacing-0 text-sm">
        {title && (
          <caption className={`border-b border-brass-rule px-3 py-2 text-center font-display text-xs font-bold uppercase tracking-wider ${textCls} ${headerBgCls}`}>
            {title}
          </caption>
        )}
        <thead className={headerBgCls}>
          <tr>
            {columns.map((c) => (
              <th
                key={String(c.key)}
                scope="col"
                className={[
                  "border-b border-r border-brass-rule px-3 py-2 text-left font-display text-xs font-bold uppercase tracking-wide last:border-r-0",
                  textCls,
                  c.className ?? "",
                ].join(" ")}
              >
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-transparent">
          {rows.length === 0 ? (
            <tr>
              <td className={`px-3 py-3 text-sm ${textCls}`} colSpan={columns.length}>
                No entries.
              </td>
            </tr>
          ) : (
            rows.map((row, rowIdx) => (
              <tr key={rowKey(row, rowIdx)} className={textCls}>
                {columns.map((c, colIdx) => {
                  const raw = row[c.key];
                  const defaultContent =
                    colIdx === 1 && Array.isArray(raw) && raw.every((x) => typeof x === "string") ? (
                      <ul className="list-disc space-y-1 pl-5">
                        {raw.map((s) => (
                          <li key={s}>{s}</li>
                        ))}
                      </ul>
                    ) : (
                      (raw as React.ReactNode) ?? ""
                    );
                  const content = c.cell ? c.cell(row[c.key], row, rowIdx) : defaultContent;
                  return (
                    <td
                      key={String(c.key)}
                      className={[
                        "min-w-0 break-words whitespace-normal border-b border-r border-brass-rule/80 px-3 py-2 align-top last:border-r-0",
                        rowBgCls,
                        c.className ?? "",
                      ].join(" ")}
                    >
                      {content}
                    </td>
                  );
                })}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

function CollapsibleTwoTables<L extends Row, R extends Row>({
  title,
  defaultOpen = false,
  open: controlledOpen,
  onToggle,
  className = "",
  leftTitle,
  leftRows,
  leftColumns,
  rightTitle,
  rightRows,
  rightColumns,
  tone = "neutral",
}: CollapsibleTwoTablesProps<L, R>) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : uncontrolledOpen;
  const contentId = useId();
  const toggle = () => (isControlled ? onToggle?.(!open) : setUncontrolledOpen(!open));
  const d = toneDefaults[tone];

  return (
    <div className={`mb-3 overflow-hidden rounded-[4px] border ${d.border} ${className}`}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={contentId}
        onClick={toggle}
        className={`flex min-h-10 w-full cursor-pointer items-center justify-between px-4 py-2.5 text-left font-display text-xs font-bold uppercase tracking-wider ${d.text} ${d.headerBg} transition-colors hover:brightness-95 dark:hover:brightness-125 ${CHECKBOX_FOCUS_RING}`}
      >
        <span>{title}</span>
        {open ? (
          <ChevronUp className="h-4 w-4 shrink-0" aria-hidden="true" />
        ) : (
          <ChevronDown className="h-4 w-4 shrink-0" aria-hidden="true" />
        )}
      </button>
      <div id={contentId} hidden={!open}>
        {open && (
          <div className="p-3 sm:p-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <TableSection
                title={leftTitle}
                rows={leftRows}
                columns={leftColumns}
                borderCls={d.border}
                textCls={d.text}
                rowBgCls={d.rowBg}
                headerBgCls={d.headerBg}
              />
              <TableSection
                title={rightTitle}
                rows={rightRows}
                columns={rightColumns}
                borderCls={d.border}
                textCls={d.text}
                rowBgCls={d.rowBg}
                headerBgCls={d.headerBg}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const goalKey = acquisitionCheckedKey;

const missionByNumber = new Map<number, QuestRef>(MISSION_REF.map((entry) => [entry.number, entry]));
const blueMagicByName = new Map<string, BlueRef>(BLUE_MAGIC_REF.map((entry) => [entry.name, entry]));
const captureByMonster = new Map<string, CapRef>(CAPTURE_REF.map((entry) => [entry.monster, entry]));
const numberedMissions = MISSION_REF.filter((entry) => entry.number >= 1);

const questKeyByNumber = new Map<number, string>(
  MISSION_REF.map((entry) => [entry.number, keyify(`quest-global:${entry.number}`)]),
);
const blueKeyByName = new Map<string, string>(
  BLUE_MAGIC_REF.map((entry) => [entry.name, keyify(`blue:${entry.name}`)]),
);
const capKeyByMonster = new Map<string, string>(
  CAPTURE_REF.map((entry) => [entry.monster, keyify(`cap:${entry.monster}`)]),
);
const missionItemDossierNamesByNumber = new Map<number, readonly string[]>(
  MISSION_REF.map((entry) => [entry.number, [...(entry.reward ?? []), ...(entry.req_items ?? [])]]),
);

const acquisitionMissionLabel = (number: number) => {
  const mission = missionByNumber.get(number);
  return mission
    ? `${mission.name} (#${String(number).padStart(3, "0")})`
    : `Mission #${String(number).padStart(3, "0")}`;
};

const acquisitionGroupPresentation: Record<
  AcquisitionGroup,
  {
    panelTitle: string;
    chapterTitle: string;
    color: TrackerColor;
    border: string;
    button: string;
    tone: TrackerColor;
  }
> = {
  permanent: {
    panelTitle: "Missables",
    chapterTitle: "Missables Now Available",
    color: ACQUISITION_TRACKER_COLOR.permanent,
    border: TRACKER_PALETTE[ACQUISITION_TRACKER_COLOR.permanent].border,
    button: TRACKER_PALETTE[ACQUISITION_TRACKER_COLOR.permanent].button,
    tone: ACQUISITION_TRACKER_COLOR.permanent,
  },
  recommended: {
    panelTitle: "Recommended Acquisitions",
    chapterTitle: "Recommended Acquisitions Now Available",
    color: ACQUISITION_TRACKER_COLOR.recommended,
    border: TRACKER_PALETTE[ACQUISITION_TRACKER_COLOR.recommended].border,
    button: TRACKER_PALETTE[ACQUISITION_TRACKER_COLOR.recommended].button,
    tone: ACQUISITION_TRACKER_COLOR.recommended,
  },
  conditional: {
    panelTitle: "Use Caution",
    chapterTitle: "Use Caution: Opportunities Now Available",
    color: ACQUISITION_TRACKER_COLOR.conditional,
    border: TRACKER_PALETTE[ACQUISITION_TRACKER_COLOR.conditional].border,
    button: TRACKER_PALETTE[ACQUISITION_TRACKER_COLOR.conditional].button,
    tone: ACQUISITION_TRACKER_COLOR.conditional,
  },
  optional: {
    panelTitle: "Optional Collectibles & Recruitment",
    chapterTitle: "Optional Opportunities Now Available",
    color: ACQUISITION_TRACKER_COLOR.optional,
    border: TRACKER_PALETTE[ACQUISITION_TRACKER_COLOR.optional].border,
    button: TRACKER_PALETTE[ACQUISITION_TRACKER_COLOR.optional].button,
    tone: ACQUISITION_TRACKER_COLOR.optional,
  },
};

const PERMANENT_GOALS = ACQUISITION_GOALS.filter((goal) => goal.group === "permanent");
const RECOMMENDED_GOALS = ACQUISITION_GOALS.filter((goal) => goal.group === "recommended");
const CONDITIONAL_GOALS = ACQUISITION_GOALS.filter((goal) => goal.group === "conditional");
const OPTIONAL_GOALS = ACQUISITION_GOALS.filter((goal) => goal.group === "optional");

function missionAcquisitionMask(missionNumber: number, checked: Record<string, boolean>): string {
  const goals = getAcquisitionGoalsForDirectMission(missionNumber);
  if (goals.length === 0) return "";
  let mask = "";
  for (const goal of goals) {
    mask += checked[goalKey(goal)] ? "1" : "0";
  }
  return mask;
}

function Tag({ color, children }: { color: TrackerColor; children: React.ReactNode }) {
  return (
    <span data-tone={color} className={TRACKER_PALETTE[color].badge}>
      {children}
    </span>
  );
}

function ProgressBar({
  done,
  total,
  label,
  color,
}: {
  done: number;
  total: number;
  label: string;
  color: TrackerColor;
}) {
  const percent = completionPercent(done, total);
  const max = Math.max(total, 1);
  return (
    <div data-tone={color} className="text-xs">
      <div className="mb-1 flex flex-wrap items-end justify-between gap-1.5">
        <span className="font-display text-[11px] font-bold uppercase tracking-wider text-ink">
          {label}
        </span>
        <span className="font-mono text-xs font-medium text-ink-soft">
          {done}/{total} ({percent}%)
        </span>
      </div>
      <progress
        className={`ffta-progress ${TRACKER_PALETTE[color].progress}`}
        value={Math.min(done, max)}
        max={max}
        aria-label={label}
        aria-valuetext={`${done} of ${total} ${label}`}
      />
    </div>
  );
}

function Panel({
  id,
  title,
  subtitle,
  icon,
  border: _border,
  buttonColor,
  children,
  right,
  tone = "neutral",
  open,
  onToggle,
  headingLevel = "h2",
}: {
  id?: string;
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  border: string;
  buttonColor: string;
  children: React.ReactNode;
  right?: React.ReactNode;
  tone?: "neutral" | TrackerColor;
  open: boolean;
  onToggle: () => void;
  headingLevel?: "h2" | "h3" | "h4";
}) {
  const contentId = useId();
  const HeadingTag = headingLevel;

  return (
    <div
      id={id}
      tabIndex={id ? -1 : undefined}
      data-tone={tone === "neutral" ? undefined : tone}
      className="catalog-panel"
    >
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <HeadingTag className="catalog-heading">
            <span className="catalog-heading-marker" aria-hidden="true">
              {icon ?? <span className="block h-2 w-2 rotate-45 bg-current" />}
            </span>
            <span>{title}</span>
          </HeadingTag>
          {subtitle && (
            <p className="mt-0.5 text-sm leading-snug text-ink-soft">
              <LedgerText>{subtitle}</LedgerText>
            </p>
          )}
        </div>
        <div className="flex w-full items-center justify-between gap-2.5 sm:w-auto sm:justify-end">
          {right}
          <button
            type="button"
            data-tone={tone === "neutral" ? "blue" : tone}
            aria-expanded={open}
            aria-controls={contentId}
            aria-label={`${open ? "Hide" : "Show"} ${title}`}
            className={`${buttonColor} min-w-18 shrink-0`}
            onClick={onToggle}
          >
            {open ? "Hide" : "Show"}
          </button>
        </div>
      </div>
      <div id={contentId} hidden={!open}>
        {open && <div className="mt-3.5">{children}</div>}
      </div>
    </div>
  );
}

const AcquisitionGoalCard = memo(function AcquisitionGoalCard({
  goal,
  done,
  setCheck,
  missionContext,
  showLabel,
}: {
  goal: AcquisitionGoal;
  done: boolean;
  setCheck: (key: string, next?: boolean) => void;
  missionContext?: number;
  showLabel?: boolean;
}) {
  const inputId = useId();
  const presentation = acquisitionGroupPresentation[goal.group];
  const copy = useMemo(
    () => getAcquisitionPlayerCopy(goal, acquisitionMissionLabel, missionContext),
    [goal, missionContext],
  );
  const colors = TRACKER_PALETTE[presentation.color];
  const showPriority = showLabel ?? (goal.group === "recommended" || goal.group === "conditional");
  const obtainedAction =
    goal.kind === "recruit"
      ? "Recruited"
      : goal.kind === "blue-magic"
        ? "Learned"
        : goal.kind === "capture"
          ? "Captured"
          : "Obtained";

  return (
    <li
      id={missionContext === undefined ? `global-goal-${goal.id}` : undefined}
      tabIndex={missionContext === undefined ? -1 : undefined}
      data-tone={presentation.color}
      className="folio-item min-w-0"
    >
      <div className="flex min-w-0 items-start gap-2.5">
        <input
          id={inputId}
          type="checkbox"
          className={`mt-1 h-5 w-5 shrink-0 cursor-pointer ${colors.accent} ${CHECKBOX_FOCUS_RING}`}
          checked={done}
          onChange={(event) => setCheck(goalKey(goal), event.currentTarget.checked)}
          aria-label={`${copy.label}: ${obtainedAction} ${goal.item}`}
        />
        <div className="min-w-0 flex-1 text-base text-ink">
          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
            <label
              htmlFor={inputId}
              className="min-w-0 cursor-pointer font-bold text-ink"
            >
              {goal.item}
            </label>
            {showPriority && <Tag color={presentation.color}>{copy.label}</Tag>}
            <RecoveryBadge status={getGoalRecovery(goal)} compact />
          </div>
          <p className="mt-1 text-base leading-relaxed text-ink">
            <LedgerText>{copy.instruction}</LedgerText>
          </p>
          {copy.note && (
            <p className="mt-1 text-sm leading-relaxed text-ink-soft">
              <LedgerText>{copy.note}</LedgerText>
            </p>
          )}
          <Suspense fallback={null}>
            <LazyMissionEquipmentDossiers item={goal.item} compact />
          </Suspense>
          {copy.expandable && (
            <details className="mt-2 text-sm leading-relaxed">
              <summary className="inline-flex min-h-10 w-fit cursor-pointer items-center rounded-[3px] py-1 font-semibold text-cobalt underline decoration-brass-rule underline-offset-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt dark:text-gold dark:focus-visible:outline-gold">
                {goal.kind === "capture" || goal.kind === "blue-magic"
                  ? "Available encounters and details"
                  : copy.otherOpportunities.length
                    ? "Other opportunities and details"
                    : "More details"}
              </summary>
              <div className="mt-1 space-y-2 border-l-2 border-brass pl-3">
                {copy.otherOpportunities.length > 0 && (
                  <div>
                    <p className="font-semibold">
                      {goal.kind === "capture" || goal.kind === "blue-magic"
                        ? "Available encounters"
                        : "Other opportunities"}
                    </p>
                    <ul className="list-disc pl-5">
                      {copy.otherOpportunities.map((opportunity) => (
                        <li key={opportunity}>{opportunity}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {copy.details.length > 0 && (
                  <div>
                    <p className="font-semibold">Important</p>
                    <ul className="list-disc pl-5">
                      {copy.details.map((detail) => (
                        <li key={detail}>{detail}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </details>
          )}
        </div>
      </div>
    </li>
  );
});

const MissionAcquisitionList = memo(function MissionAcquisitionList({
  missionNumber,
  acqMask,
  setCheck,
  chronologicallyAvailable = true,
}: {
  missionNumber: number;
  acqMask: string;
  setCheck: (key: string, next?: boolean) => void;
  chronologicallyAvailable?: boolean;
}) {
  if (!chronologicallyAvailable) return null;
  const goals = getAcquisitionGoalsForDirectMission(missionNumber);
  const preparations = getAcquisitionPreparationsForMission(missionNumber);
  if (goals.length === 0 && preparations.length === 0) return null;

  const doneById = new Map<string, boolean>();
  for (let i = 0; i < goals.length; i += 1) {
    doneById.set(goals[i].id, acqMask[i] === "1");
  }

  const groupOrder: AcquisitionGroup[] = ["permanent", "recommended", "conditional", "optional"];
  const groups = groupOrder
    .map((group) => ({ group, goals: goals.filter((goal) => goal.group === group) }))
    .filter(({ goals: groupGoals }) => groupGoals.length > 0);

  const titleFor = (group: AcquisitionGroup, groupGoals: AcquisitionGoal[]) =>
    group === "permanent"
      ? "Missables"
      : group === "recommended"
        ? groupGoals.every((goal) => goal.kind === "steal")
          ? "Recommended Steals"
          : "Recommended Acquisitions"
        : group === "conditional"
          ? "Use Caution"
          : "Optional Collectibles & Recruitment";

  const recruitmentPreparation = (goal: AcquisitionGoal) => {
    const copy: Record<string, string> = {
      eldena:
        "Get Elda's Cup here. Select it on a mission that allows item-based recruits, and keep a clan slot open. Recruit Eldena before accepting Caravan Guard (#168), which consumes the Cup.",
      lini: "Get The Hero Gaol here. Select it on an eligible mission with an open clan slot to roll for Lini, and examine it in the item list to unlock its quests. Never discard it.",
      pallanza:
        "Get Wyrmstone here. Carry it into any mission that does not consume it (including quick dispatch missions or A Dragon's Aid #066) to recruit Pallanza.",
      cheney:
        "Get Snake Shield here. Never discard it — carry it into a mission that does not consume it to recruit Cheney.",
    };
    return copy[goal.id] ?? `Keep this item for ${goal.item}'s recruitment opportunity.`;
  };

  return (
    <div
      className="mt-2.5 space-y-2"
      role="group"
      aria-label={`Acquisition opportunities for mission #${String(missionNumber).padStart(3, "0")}`}
    >
      {groups.map(({ group, goals: groupGoals }) => {
        const presentation = acquisitionGroupPresentation[group];
        const headingColor = TRACKER_PALETTE[presentation.color].text;
        return (
          <div
            key={group}
            role="group"
            className={`rounded-[4px] border-l-3 ${presentation.border} pl-3`}
            aria-label={titleFor(group, groupGoals)}
          >
            <p className={`mb-1.5 font-display text-xs font-bold uppercase tracking-wider ${headingColor}`}>
              {titleFor(group, groupGoals)}
            </p>
            <ul className="space-y-2">
              {groupGoals.map((goal) => (
                <AcquisitionGoalCard
                  key={`mission-${missionNumber}-${goal.id}`}
                  goal={goal}
                  done={!!doneById.get(goal.id)}
                  setCheck={setCheck}
                  missionContext={missionNumber}
                />
              ))}
            </ul>
          </div>
        );
      })}
      {preparations.length > 0 && (
        <div role="group" aria-label="Recruitment preparation" className="rounded-[4px] border-l-3 border-gold pl-3">
          <p className="mb-1 font-display text-xs font-bold uppercase tracking-wider text-gold">
            Recruitment preparation
          </p>
          <ul className="space-y-1 text-sm leading-relaxed text-ink">
            {preparations.map(({ goal, source }) => (
              <li key={`prep-${missionNumber}-${goal.id}-${source.recordId}`}>
                <span className="font-bold">{goal.item}:</span>{" "}
                <LedgerText>{recruitmentPreparation(goal)}</LedgerText>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
});

const ChapterAcquisitionRow = memo(function ChapterAcquisitionRow({
  goal,
  missionNumbers,
  done,
  setCheck,
  onJumpToMission,
}: {
  goal: AcquisitionGoal;
  missionNumbers: readonly number[];
  done: boolean;
  setCheck: (key: string, next?: boolean) => void;
  onJumpToMission: (missionNumber: number) => void;
}) {
  const inputId = useId();
  const presentation = acquisitionGroupPresentation[goal.group];
  const missions = useMemo(
    () => getAcquisitionSourceMissions(goal, missionNumbers),
    [goal, missionNumbers],
  );
  const copy = useMemo(
    () => getAcquisitionPlayerCopy(goal, acquisitionMissionLabel, missions[0]),
    [goal, missions],
  );
  const colors = TRACKER_PALETTE[presentation.color];
  const obtainedAction =
    goal.kind === "recruit"
      ? "Recruited"
      : goal.kind === "blue-magic"
        ? "Learned"
        : goal.kind === "capture"
          ? "Captured"
          : "Obtained";

  const primaryMission = missions[0] !== undefined ? missionByNumber.get(missions[0]) : undefined;
  const missionSummary = useMemo(
    () =>
      primaryMission
        ? {
            number: primaryMission.number,
            name: primaryMission.name,
            location: primaryMission.location,
            type: primaryMission.type,
            enemies: primaryMission.enemies,
          }
        : undefined,
    [primaryMission],
  );

  return (
    <li data-tone={presentation.color} className="folio-item">
      <div className="flex min-w-0 items-start gap-2.5">
        <input
          id={inputId}
          type="checkbox"
          className={`mt-1 h-5 w-5 shrink-0 cursor-pointer ${colors.accent} ${CHECKBOX_FOCUS_RING}`}
          checked={done}
          onChange={(event) => setCheck(goalKey(goal), event.currentTarget.checked)}
          aria-label={`${copy.label}: ${obtainedAction} ${goal.item}`}
        />
        <div className="min-w-0 flex-1 text-base">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <label
              htmlFor={inputId}
              className="min-w-0 cursor-pointer font-bold text-ink"
            >
              {goal.item}
            </label>
            <Tag color={presentation.color}>{copy.label}</Tag>
            <RecoveryBadge status={getGoalRecovery(goal)} compact />
          </div>
          <p className="mt-1 text-sm leading-relaxed text-ink">
            <LedgerText>{copy.instruction}</LedgerText>
          </p>
          <Suspense fallback={null}>
            <LazyInlineAcquisitionDetails
              goal={goal}
              copy={copy}
              missionSummary={missionSummary}
              onJumpToMission={missions.length > 0 ? onJumpToMission : undefined}
            />
          </Suspense>
        </div>
      </div>
    </li>
  );
});

const BlueMagicRow = memo(function BlueMagicRow({
  entry,
  isChecked,
  setCheck,
  anchorPrefix,
}: {
  entry: BlueRef;
  isChecked: boolean;
  setCheck: (key: string, next?: boolean) => void;
  anchorPrefix?: string;
}) {
  const inputId = useId();
  const storeKey = blueKeyByName.get(entry.name) ?? keyify(`blue:${entry.name}`);
  const clans = entry.sources.filter((s) => s.type === "Clan");
  const missions = entry.sources.filter((s) => s.type === "Mission");
  const turfs = entry.sources.filter((s) => s.type === "Turf");

  const body = (
    <>
      {entry.desc && (
        <div className="mt-0.5 text-base text-ink">
          <LedgerText>{entry.desc}</LedgerText>
        </div>
      )}
      <div className="mt-1 space-y-1 text-sm text-ink-soft">
        <div>
          <span className="font-semibold text-ink">From:</span>{" "}
          {entry.from.join(", ")}
        </div>
        {clans.length > 0 && (
          <div>
            <span className="font-semibold text-ink">Clans:</span>{" "}
            {clans.map((s) => s.name).join(", ")}
          </div>
        )}
        {missions.length > 0 && (
          <div>
            <span className="font-semibold text-ink">Missions:</span>{" "}
            <LedgerText>{missions.map((s) => s.name).join(", ")}</LedgerText>
          </div>
        )}
        {turfs.length > 0 && (
          <div>
            <span className="font-semibold text-ink">Turf Defense:</span>{" "}
            {turfs.map((s) => s.name).join(", ")}
          </div>
        )}
        {entry.notes && (
          <div className="italic text-ink-soft">
            <LedgerText>{entry.notes}</LedgerText>
          </div>
        )}
      </div>
      <Suspense fallback={null}>
        <LazyMissionEnemyDossiers enemies={entry.from} />
      </Suspense>
    </>
  );

  return (
    <li
      id={anchorPrefix ? `${anchorPrefix}-${keyify(entry.name)}` : undefined}
      tabIndex={anchorPrefix ? -1 : undefined}
      data-tone={TRACKER_COLOR.blueMagic}
      className="folio-item whitespace-pre-line"
    >
      <div className="flex items-start gap-2.5">
        <input
          id={inputId}
          type="checkbox"
          className={`mt-1 h-4 w-4 shrink-0 cursor-pointer ${CHECKBOX_FOCUS_RING}`}
          checked={isChecked}
          onChange={() => setCheck(storeKey)}
          aria-label={`Learn ${entry.name}`}
        />
        <div className="min-w-0 flex-1">
          <label
            htmlFor={inputId}
            className="flex w-fit cursor-pointer select-none flex-wrap items-center gap-2 font-bold text-[#153482] dark:text-[#93c5fd]"
          >
            <span>{entry.name}</span>
            <span data-tone="blue" className="law-badge">
              MP {entry.mp}
            </span>
            <RecoveryBadge status={getBlueMagicRecovery(entry.name)} compact />
          </label>
          {isChecked ? (
            <details className="mt-1">
              <summary className="inline-flex min-h-9 cursor-pointer items-center text-sm font-semibold text-cobalt underline underline-offset-3 dark:text-gold">
                Show spell sources &amp; enemy info
              </summary>
              <div className="mt-1">{body}</div>
            </details>
          ) : (
            body
          )}
        </div>
      </div>
    </li>
  );
});

const CaptureRow = memo(function CaptureRow({
  entry,
  isChecked,
  setCheck,
  anchorPrefix,
}: {
  entry: CapRef;
  isChecked: boolean;
  setCheck: (key: string, next?: boolean) => void;
  anchorPrefix?: string;
}) {
  const inputId = useId();
  const storeKey = capKeyByMonster.get(entry.monster) ?? keyify(`cap:${entry.monster}`);

  const body = (
    <>
      <div className="mt-1 space-y-1 text-sm text-ink">
        {entry.clans && entry.clans.length > 0 && (
          <div>
            <span className="font-semibold">Random Battles:</span>
            <ul className="ml-4 list-inside list-disc">
              {entry.clans.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </div>
        )}
        {entry.missions.length > 0 && (
          <div>
            <span className="font-semibold">Missions:</span>
            <ul className="ml-4 list-inside list-disc">
              {entry.missions.map((m) => (
                <li key={m}>
                  <LedgerText>{m}</LedgerText>
                </li>
              ))}
            </ul>
          </div>
        )}
        {entry.areas && entry.areas.length > 0 && (
          <div>
            <span className="font-semibold">Turf Defense:</span>
            <ul className="ml-4 list-inside list-disc">
              {entry.areas.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </div>
        )}
        {entry.enjoys && entry.enjoys.length > 0 && (
          <div>
            <div className="font-semibold">Enjoys:</div>
            <ul className="ml-4 list-inside list-disc">
              {entry.enjoys.map((e) => (
                <li key={e.item}>
                  {e.item}{" "}
                  <span className="font-mono text-xs text-ink-soft">
                    (Affection +{e.aff})
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
        {entry.spits && entry.spits.length > 0 && (
          <div>
            <div className="font-semibold">Spits back:</div>
            <ul className="ml-4 list-inside list-disc">
              {entry.spits.map((e) => (
                <li key={e.item}>
                  {e.item}{" "}
                  <span className="font-mono text-xs text-ink-soft">
                    (Affection +{e.aff})
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      {entry.notes && (
        <div className="mt-1 text-sm italic text-ink-soft">
          <LedgerText>{entry.notes}</LedgerText>
        </div>
      )}
      <Suspense fallback={null}>
        <LazyMissionEnemyDossiers enemy={entry.monster} />
      </Suspense>
    </>
  );

  return (
    <li
      id={anchorPrefix ? `${anchorPrefix}-${keyify(entry.monster)}` : undefined}
      tabIndex={anchorPrefix ? -1 : undefined}
      data-tone={TRACKER_COLOR.captures}
      className="folio-item whitespace-pre-line"
    >
      <div className="flex items-start gap-2.5">
        <input
          id={inputId}
          type="checkbox"
          className={`mt-1 h-4 w-4 shrink-0 cursor-pointer ${CHECKBOX_FOCUS_RING}`}
          checked={isChecked}
          onChange={() => setCheck(storeKey)}
          aria-label={`Capture ${entry.monster}`}
        />
        <div className="min-w-0 flex-1">
          <label
            htmlFor={inputId}
            className="flex w-fit cursor-pointer select-none flex-wrap items-center gap-2 font-bold text-[#0e4f34] dark:text-[#6ee7b7]"
          >
            <span>{entry.monster}</span>
            <span className="font-mono text-xs font-normal text-ink-soft">
              ({entry.family})
            </span>
            <RecoveryBadge status={getCaptureRecovery(entry.monster)} compact />
          </label>
          {isChecked ? (
            <details className="mt-1">
              <summary className="inline-flex min-h-9 cursor-pointer items-center text-sm font-semibold text-cobalt underline underline-offset-3 dark:text-gold">
                Show Monster Bank feeding &amp; locations
              </summary>
              <div className="mt-1">{body}</div>
            </details>
          ) : (
            body
          )}
        </div>
      </div>
    </li>
  );
});

function KV({ l, v }: { l: string; v?: string }) {
  return v ? (
    <div>
      <span className="font-semibold text-ink">{l}:</span> <LedgerText>{v}</LedgerText>
    </div>
  ) : null;
}

function BulletList({ l, a }: { l: string; a?: readonly string[] }) {
  return a && a.length > 0 ? (
    <div>
      <div className="font-semibold text-ink">{l}:</div>
      <ul className="list-inside list-disc">
        {a.map((s, i) => (
          <li key={`${l}-${i}-${s}`}>
            <LedgerText>{s}</LedgerText>
          </li>
        ))}
      </ul>
    </div>
  ) : null;
}

function MissionTiming({ mission }: { mission: Pick<QuestRef, "pub" | "available_for" | "recommended_dispatch"> }) {
  const { activeDays = 40, timeoutDays = 20, month, town, repeat } = mission.pub ?? {};
  const posting = activeDays === "always" ? "Always once unlocked" : `${activeDays} days when posted`;
  const returns = typeof repeat === "number"
    ? `After ${repeat} days (subject to the posting conditions)`
    : repeat === "turf"
      ? "If the turf is lost"
      : repeat === "league"
        ? "On the next Clan League cycle"
        : "No";

  return (
    <>
      <KV l="Pub listing" v={`${posting}${month ? ` · Opens in ${month}` : ""}${town ? ` · ${town} Pub only` : ""}`} />
      <KV l="After accepting" v={mission.available_for === "Forever" ? "No battle deadline" : mission.available_for} />
      {timeoutDays !== null && <KV l="Before a failed or canceled posting can return" v={`Wait ${timeoutDays} days`} />}
      <KV l="Repeat after winning" v={returns} />
      <KV l="Dispatch bonuses (optional)" v={mission.recommended_dispatch} />
    </>
  );
}

const specialMissionById = new Map(SPECIAL_MISSION_REF.map((mission) => [mission.id, mission]));
const specialMissionGroups = [
  ["league", "Clan League Qualifiers"],
  ["recruits", "Recruitment and Replay Missions"],
  ["judges", "Corrupt Judge Campaign"],
] as const;

function SpecialMissionRow({
  mission,
  storyCompleted,
}: {
  mission: SpecialMissionRef;
  storyCompleted: boolean;
}) {
  const [open, setOpen] = useState(false);
  return (
    <li className="folio-item">
      <details onToggle={(event) => setOpen(event.currentTarget.open)}>
        <summary className="min-h-10 cursor-pointer py-2 font-bold text-ink">
          {mission.group === "judges" && <span className="ledger-number text-gold">#{mission.id} · </span>}
          {mission.name}
          <span className="ml-2 font-mono text-xs font-normal text-ink-soft">{mission.type}{mission.location ? ` · ${mission.location}` : ""}</span>
        </summary>
        {open && (
          <div className="mt-1 space-y-1.5 text-sm text-ink">
            <KV l="Base fee" v={mission.cost} />
            <KV l="Dispatch return" v={mission.dispatch_time} />
            <MissionTiming mission={mission} />
            <BulletList l="Prerequisites" a={mission.prerequisites} />
            <BulletList l="Required items" a={mission.req_items} />
            <BulletList l="Enemies" a={mission.enemies} />
            <BulletList l="Priority steals" a={mission.steals} />
            {renderStrategyBlocks(mission.strategy, mission.id)}
            <BulletList l="Rewards" a={mission.reward} />
            <KV l="Recruit" v={mission.recruit} />
            <Suspense fallback={null}>
              <LazyMissionBattleBriefDossier missionKey={mission.id} />
              <LazyMissionEnemyDossiers
                enemies={mission.enemies}
                revealLateBosses={storyCompleted}
              />
            </Suspense>
          </div>
        )}
      </details>
    </li>
  );
}

function SpecialMissionSection({ ids, storyCompleted }: { ids?: readonly string[]; storyCompleted: boolean }) {
  const [open, setOpen] = useState(false);
  const missions = open
    ? (ids ? ids.map((id) => specialMissionById.get(id)!) : SPECIAL_MISSION_REF)
    : undefined;

  return (
    <details className="folio-recess p-3" onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary className="min-h-10 cursor-pointer py-2 font-display text-sm font-bold text-ink">
        Extra Missions
      </summary>
      {missions && (
        <div className="space-y-3">
          <p className="text-sm text-ink-soft">These missions do not count toward the 300 numbered missions.</p>
          {specialMissionGroups.map(([group, label]) => {
            const rows = missions.filter((mission) => mission.group === group && (storyCompleted || mission.scope !== "postgame"));
            return rows.length > 0 && (
              <div key={group} role="group" aria-label={label}>
                <p className="mb-1 font-display text-xs font-bold uppercase text-gold">{label}</p>
                <ul className="space-y-1.5">
                  {rows.map((mission) => (
                    <SpecialMissionRow
                      key={mission.id}
                      mission={mission}
                      storyCompleted={storyCompleted}
                    />
                  ))}
                </ul>
              </div>
            );
          })}
          {!storyCompleted && missions.some((mission) => mission.scope === "postgame") && (
            <p className="text-sm text-ink-soft">Mark Royal Valley (#024) complete to reveal the postgame missions.</p>
          )}
        </div>
      )}
    </details>
  );
}

const GlobalMissionRow = memo(function GlobalMissionRow({
  mission,
  isChecked,
  acqMask,
  setCheck,
  storyCompleted,
}: {
  mission: QuestRef;
  isChecked: boolean;
  acqMask: string;
  setCheck: (key: string, next?: boolean) => void;
  storyCompleted: boolean;
}) {
  const inputId = useId();
  const storeKey = questKeyByNumber.get(mission.number) ?? keyify(`quest-global:${mission.number}`);
  const itemDossierNames = missionItemDossierNamesByNumber.get(mission.number);
  const hideFinaleSpoilers = mission.number === 24 && !storyCompleted && !isChecked;

  const detailsBody = (
    <>
      <div className="mt-1 flex flex-wrap gap-1.5 font-mono text-xs text-ink-soft">
        <span>{mission.type}</span>
        {mission.location && <span>· {mission.location}</span>}
        {mission.difficulty && <span>· {mission.difficulty}</span>}
        {mission.cost && <span>· Base fee: {mission.cost}</span>}
        {mission.dispatch_time && <span>· Dispatch: {mission.dispatch_time}</span>}
      </div>
      {mission.description && (
        <div className="mt-1 text-base text-ink">{mission.description}</div>
      )}
      <div className="mt-1.5 space-y-1 text-sm text-ink">
        {mission.number >= 25 && <MissionTiming mission={mission} />}
        <KV l="Required Job" v={mission.req_job} />
        <KV l="Forbidden Job" v={mission.forbidden_job} />
        <KV l="Required Skill" v={mission.req_skill} />
        <BulletList l="Prerequisites" a={mission.prerequisites} />
        <BulletList l="Required Items" a={mission.req_items} />
        {!hideFinaleSpoilers && <BulletList l="Rewards" a={mission.reward} />}
        {!hideFinaleSpoilers && <BulletList l="Enemies" a={mission.enemies} />}
        {mission.number >= 25 && mission.strategy && renderStrategyBlocks(mission.strategy, mission.number)}
      </div>
      {hideFinaleSpoilers ? (
        <details className="folio-recess mt-2.5 p-2.5">
          <summary className="inline-flex min-h-10 cursor-pointer items-center font-display text-xs font-bold uppercase tracking-wider text-cobalt underline underline-offset-3 dark:text-gold">
            Reveal #024 enemy &amp; final-boss info
          </summary>
          <div className="mt-2 space-y-1.5 text-sm text-ink">
            <BulletList l="Enemies" a={mission.enemies} />
            <Suspense fallback={null}>
              <LazyMissionBattleBriefDossier missionKey={mission.number} />
              <LazyMissionEnemyDossiers
                enemies={mission.enemies}
                missionNumber={mission.number}
                revealLateBosses={true}
              />
            </Suspense>
          </div>
        </details>
      ) : (
        <Suspense fallback={null}>
          <LazyMissionBattleBriefDossier missionKey={mission.number} />
          <LazyMissionEnemyDossiers
            enemies={mission.enemies}
            missionNumber={mission.number}
            revealLateBosses={storyCompleted}
          />
          <LazyMissionEquipmentDossiers items={itemDossierNames} title="Items & Rewards" />
          <LazyMissionJobDossiers reqJob={mission.req_job} forbiddenJob={mission.forbidden_job} />
        </Suspense>
      )}
      <MissionAcquisitionList
        missionNumber={mission.number}
        acqMask={acqMask}
        setCheck={setCheck}
      />
    </>
  );

  return (
    <li
      id={`global-mission-${mission.number}`}
      tabIndex={-1}
      data-tone={TRACKER_COLOR.missions}
      className="folio-item whitespace-pre-line"
    >
      <div className="flex items-start gap-2.5">
        <input
          id={inputId}
          type="checkbox"
          className={`mt-1 h-4 w-4 shrink-0 cursor-pointer ${CHECKBOX_FOCUS_RING}`}
          checked={isChecked}
          onChange={() => setCheck(storeKey)}
          aria-label={`Mark mission #${String(mission.number).padStart(3, "0")} ${mission.name} complete`}
        />
        <div className="min-w-0 flex-1">
          <label
            htmlFor={inputId}
            className="block w-fit cursor-pointer font-bold text-ink"
          >
            <span className="ledger-number text-gold">
              #{String(mission.number).padStart(3, "0")}
            </span>{" "}
            — {mission.name}
          </label>
          {isChecked ? (
            <details className="mt-1">
              <summary className="inline-flex min-h-9 cursor-pointer items-center text-sm font-semibold text-cobalt underline underline-offset-3 dark:text-gold">
                Show completed mission details &amp; enemy info
              </summary>
              <div className="mt-1">{detailsBody}</div>
            </details>
          ) : (
            detailsBody
          )}
        </div>
      </div>
    </li>
  );
});

const SideMissionRow = memo(function SideMissionRow({
  num,
  mission,
  isChecked,
  acqMask,
  setCheck,
  chronologicallyAvailable,
  showMonsterSystems = true,
}: {
  num: number;
  mission: QuestRef | undefined;
  isChecked: boolean;
  acqMask: string;
  setCheck: (key: string, next?: boolean) => void;
  chronologicallyAvailable: boolean;
  showMonsterSystems?: boolean;
}) {
  const inputId = useId();
  const storeKey = questKeyByNumber.get(num) ?? keyify(`quest-global:${num}`);
  const itemDossierNames = missionItemDossierNamesByNumber.get(num);
  const labelText = mission
    ? `Mark side mission #${String(num).padStart(3, "0")} — ${mission.name} complete`
    : `Mark side mission #${String(num).padStart(3, "0")} complete`;

  const missionBody = mission ? (
    <>
      <MissionAcquisitionList
        missionNumber={num}
        acqMask={acqMask}
        setCheck={setCheck}
        chronologicallyAvailable={chronologicallyAvailable}
      />
      <div className="mt-2 space-y-1.5 text-sm text-ink">
        {mission.description && (
          <p className="text-base leading-relaxed text-ink">
            {mission.description}
          </p>
        )}
        <MissionTiming mission={mission} />
        <BulletList l="Prerequisites" a={mission.prerequisites} />
        <KV l="Required Job" v={mission.req_job} />
        <KV l="Forbidden Job" v={mission.forbidden_job} />
        <KV l="Required Skill" v={mission.req_skill} />
        <BulletList l="Required Items" a={mission.req_items} />
        <BulletList l="Rewards" a={mission.reward} />
        <BulletList l="Enemies" a={mission.enemies} />
        {mission.strategy && renderStrategyBlocks(mission.strategy, num)}
        <Suspense fallback={null}>
          <LazyMissionBattleBriefDossier missionKey={num} />
          <LazyMissionEnemyDossiers
            enemies={mission.enemies}
            missionNumber={num}
            showMonsterSystems={showMonsterSystems}
          />
          <LazyMissionEquipmentDossiers items={itemDossierNames} title="Items & Rewards" />
          <LazyMissionJobDossiers reqJob={mission.req_job} forbiddenJob={mission.forbidden_job} />
        </Suspense>
      </div>
    </>
  ) : null;

  return (
    <li
      id={`chapter-mission-${num}`}
      tabIndex={-1}
      data-tone={TRACKER_COLOR.sidequests}
      className="folio-item space-y-2"
    >
      <div className="flex w-full items-start gap-2.5">
        <input
          id={inputId}
          type="checkbox"
          className={`mt-1 h-4 w-4 shrink-0 cursor-pointer ${CHECKBOX_FOCUS_RING}`}
          checked={isChecked}
          onChange={() => setCheck(storeKey)}
          aria-label={labelText}
        />
        <div className="min-w-0 flex-1 text-ink">
          {mission ? (
            <>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <label
                  htmlFor={inputId}
                  className="block w-fit cursor-pointer font-bold text-ink"
                >
                  <span className="ledger-number text-gold">
                    #{String(mission.number).padStart(3, "0")}
                  </span>{" "}
                  — {mission.name}
                </label>
                <span className="rounded-[3px] border border-brass-rule bg-folio-alt px-1.5 py-0.5 font-mono text-[11px] font-medium text-ink">
                  {mission.type}
                </span>
                {mission.location && (
                  <span className="font-mono text-xs text-ink-soft">
                    {mission.location}
                  </span>
                )}
                {mission.difficulty && (
                  <span className="font-mono text-xs text-ink-soft">
                    · {mission.difficulty}
                  </span>
                )}
                {mission.cost && (
                  <span className="font-mono text-xs text-ink-soft">
                    · Base fee: {mission.cost}
                  </span>
                )}
                {mission.dispatch_time && (
                  <span className="font-mono text-xs font-medium text-cobalt dark:text-gold">
                    · {mission.dispatch_time}
                  </span>
                )}
              </div>
              {isChecked ? (
                <details className="mt-1">
                  <summary className="inline-flex min-h-9 cursor-pointer items-center text-sm font-semibold text-cobalt underline underline-offset-3 dark:text-gold">
                    Show completed mission details &amp; enemy info
                  </summary>
                  <div className="mt-1">{missionBody}</div>
                </details>
              ) : (
                missionBody
              )}
            </>
          ) : (
            <div className="font-semibold">
              <span className="ledger-number">#{String(num).padStart(3, "0")}</span> — Unknown mission
            </div>
          )}
        </div>
      </div>
    </li>
  );
});

const formatProgressKey = (key: string): ProgressKeyLabel => {
  const blue = BLUE_MAGIC_REF.find((entry) => blueKeyByName.get(entry.name) === key);
  if (blue) return { category: "Blue Magic", item: blue.name };

  const capture = CAPTURE_REF.find((entry) => capKeyByMonster.get(entry.monster) === key);
  if (capture) return { category: "Capture", item: capture.monster };

  const missable = GLOBAL_MISSABLES.find((entry) => keyify(`miss-global:${entry.id}`) === key);
  if (missable) {
    return { category: "Earlier checklist", item: missable.missable.join(", ") };
  }

  const missionMatch = key.match(/^quest-global-(-?\d+)$/);
  if (missionMatch) {
    const number = Number(missionMatch[1]);
    const mission = missionByNumber.get(number);
    if (mission) {
      return {
        category: "Mission",
        item: `#${String(mission.number).padStart(3, "0")} ${mission.name}`,
      };
    }
  }

  const acquisition = ACQUISITION_GOALS.find((goal) => goalKey(goal) === key);
  if (acquisition) {
    const copy = getAcquisitionPlayerCopy(acquisition, acquisitionMissionLabel);
    return {
      category: copy.label,
      item: acquisition.item,
      subItem: [copy.instruction, copy.note].filter(Boolean).join(" "),
    };
  }

  const shopTierMatch = key.match(/^shop-tier-(\d+)$/);
  if (shopTierMatch) {
    const tierNumber = Number(shopTierMatch[1]);
    const tier = SHOP_UPGRADE_TIERS.find((entry) => entry.tier === tierNumber);
    if (tier?.townSpecial) {
      return {
        category: "Shop Special",
        item: `Tier ${tier.tier} · ${tier.townSpecial.item} (${tier.townSpecial.town})`,
      };
    }
  }

  return { category: "Checklist", item: "Other saved item" };
};

const AFFECTION_RANGES = [
  { id: 1, affection: "0-29", response: "Grrurr... (What are you looking at?)" },
  { id: 2, affection: "30-79", response: "(Gimmie food.)" },
  { id: 3, affection: "80-99", response: "(Thanks for dropping by.)" },
  { id: 4, affection: "100", response: "(I love you, Marche. No, really, I love you!)" },
] as const;

const AFFECTION_ITEMS = [
  { id: 1, item: "Potion", affection: "1", max: "29" },
  { id: 2, item: "Hi-Potion", affection: "2", max: "29" },
  { id: 3, item: "X-Potion", affection: "2", max: "79" },
  { id: 4, item: "Ether", affection: "4", max: "100" },
  { id: 5, item: "Elixir", affection: "10", max: "100" },
  { id: 6, item: "Antidote", affection: "2", max: "79" },
  { id: 7, item: "Eye Drops", affection: "2", max: "79" },
  { id: 8, item: "Echo Screen", affection: "2", max: "79" },
  { id: 9, item: "Maiden Kiss", affection: "3", max: "79" },
  { id: 10, item: "Soft", affection: "3", max: "79" },
  { id: 11, item: "Holy Water", affection: "4", max: "79" },
  { id: 12, item: "Bandage", affection: "1", max: "79" },
  { id: 13, item: "Cureall", affection: "5", max: "100" },
  { id: 14, item: "Phoenix Down", affection: "10", max: "79" },
] as const;

const REPEATABLE_ITEMS_LEFT = [
  { item: "Adamantite", quest: ["Metal Hunt (#207)"] },
  { item: "Ancient Medal", quest: ["Ruins Survey (#202) — repeatable"] },
  { item: "Badge", quest: ["White Kupos [League]"] },
  { item: "Body Ceffyl", quest: ["Body Ceffyl (#197)"] },
  { item: "Choco Bread", quest: ["Chocobo Work (#226)"] },
  { item: "Chocobo Egg", quest: ["Chocobo Help! (#200) — repeatable"] },
  { item: "Chocobo Skin", quest: ["Skinning Time (#214) — repeatable"] },
  { item: "Cyril Ice", quest: ["Malboro Hunt (#225)"] },
  { item: "Danbukwood", quest: ["Relax Time! (#237) — Huntmoon repeatable"] },
  { item: "Earth Sigil", quest: ["A Barren Land (#119) — repeatable"] },
  { item: "Encyclopedia", quest: ["Book Mess (#235)"] },
  { item: "Fight Trophy", quest: ["Sprohm Meet (#121)"] },
  { item: "Fire Sigil", quest: ["Gulug Ghost (#116) — repeatable"] },
  { item: "Gysahl Greens", quest: ["New Fields (#222)"] },
  { item: "Helje Key", quest: ["Prison Break (#057)"] },
  { item: "Jerky", quest: ["Jerky Days (#221)"] },
  { item: "Leestone", quest: ["The Wormhole (#206)"] },
] as const;

const REPEATABLE_ITEMS_RIGHT = [
  { item: "Magic Cloth", quest: ["Magic Cloth (#216) — repeatable"] },
  { item: "Magic Cotton", quest: ["Cotton Guard (#217)"] },
  { item: "Magic Trophy", quest: ["Cadoan Meet (#120)"] },
  { item: "Magic Vellum", quest: ["Magic Vellum (#231)"] },
  { item: "Materite", quest: ["Materite (#205)"] },
  { item: "Mind Ceffyl", quest: ["Mind Ceffyl (#196)"] },
  { item: "Moonwood", quest: ["Foma Jungle (#238)"] },
  { item: "Panther Hide", quest: ["Into The Wood (#220)"] },
  { item: "Rabbit Tail", quest: ["One More Tail (#236)"] },
  {
    item: "Silvril",
    quest: [
      "Mythril Rush (#103) — repeatable every 20 days",
      "Seeking Silver (#204) — Kingmoon repeatable",
    ],
  },
  { item: "Spiritstone", quest: ["The Spiritstone (#198)"] },
  { item: "Telaq Flower", quest: ["For A Flower (#239)"] },
  { item: "Water Sigil", quest: ["Water City (#117) — repeatable"] },
  { item: "Wind Sigil", quest: ["Mirage Tower (#118) — repeatable"] },
  { item: "Zodiac Ore", quest: ["Dig Dig Dig (#203)"] },
] as const;

const missionPrerequisitesByNumber = new Map(
  MISSION_REF.map((mission) => [mission.number, mission.prerequisites ?? []] as const),
);

type ChapterStaticMeta = {
  chapterMissionNumbers: readonly number[];
  chapterMissionSet: ReadonlySet<number>;
  localAcquisitions: readonly AcquisitionGoal[];
  localAcquisitionsByGroup: Readonly<Record<AcquisitionGroup, readonly AcquisitionGoal[]>>;
  highlightSlots: readonly number[];
  hasNonSchematicSlot: boolean;
};

const chapterMetaByBlock = (() => {
  const byBlock = new Map<string, ChapterStaticMeta>();
  const previouslyAvailable = new Set<number>();
  for (const block of ROUTE_STOPS) {
    const storyMission =
      block.kind === "story" && /^\d+$/.test(block.key) ? [Number(block.key)] : [];
    const chapterCandidates = [
      ...new Set([...storyMission, ...(block.sidequests ?? [])].filter((m) => m > 0)),
    ];
    const available = getChronologicallyAvailableMissionNumbers(
      chapterCandidates,
      [...previouslyAvailable],
      missionPrerequisitesByNumber,
    );
    available.forEach((m) => previouslyAvailable.add(m));

    const localAcquisitions = getAcquisitionGoalsForChapter(
      available,
      block.missables ?? [],
      block.placements ?? [],
    );
    const localAcquisitionsByGroup: Record<AcquisitionGroup, AcquisitionGoal[]> = {
      permanent: localAcquisitions.filter((goal) => goal.group === "permanent"),
      recommended: localAcquisitions.filter((goal) => goal.group === "recommended"),
      conditional: localAcquisitions.filter((goal) => goal.group === "conditional"),
      optional: localAcquisitions.filter((goal) => goal.group === "optional"),
    };
    const highlightSlots = (block.placements ?? [])
      .map((loc) => MAP_PLACEMENTS[loc]?.number)
      .filter((n): n is number => typeof n === "number");
    const hasNonSchematicSlot = highlightSlots.some((slot) => !SCHEMATIC_SLOTS.has(slot));

    byBlock.set(block.key, {
      chapterMissionNumbers: available,
      chapterMissionSet: new Set(available),
      localAcquisitions,
      localAcquisitionsByGroup,
      highlightSlots,
      hasNonSchematicSlot,
    });
  }
  return byBlock;
})();

const blockByMissionNumber = (() => {
  const map = new Map<number, (typeof ROUTE_STOPS)[number]>();
  for (const block of ROUTE_STOPS) {
    for (const num of block.sidequests ?? []) {
      map.set(num, block);
    }
  }
  return map;
})();

type PendingImport = {
  fileName: string;
  parsed: ParsedProgressSave;
  uid: string | null;
};

const FFTAProgressionGuide: React.FC = () => {
  const { checked, setCheck, replaceChecked, user } = useProgress();
  const { playstyle, focusMode, setPlaystyle, setFocusMode, toggleFocusMode, syncTelemetry } =
    useCompanion();
  const [wakeLockEnabled, setWakeLockEnabled] = useState(false);
  const wakeLock = useWakeLock(wakeLockEnabled);
  const [focusedStopKey, setFocusedStopKey] = useState<string | null>(null);
  const [pinnedStopKey, setPinnedStopKey] = useState<string | null>(null);
  const [activeSurface, setActiveSurface] = useState<"walkthrough" | "encyclopedia">("walkthrough");
  const [encyclopediaTab, setEncyclopediaTab] = useState<EncyclopediaTab>("bestiary");
  const [encyclopediaQuery, setEncyclopediaQuery] = useState("");
  const [encyclopediaTargetId, setEncyclopediaTargetId] = useState<string | undefined>(undefined);
  const [encyclopediaNavSeq, setEncyclopediaNavSeq] = useState(0);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteEverOpened, setPaletteEverOpened] = useState(false);
  const [clearDialogOpen, setClearDialogOpen] = useState(false);
  const [pendingImport, setPendingImport] = useState<PendingImport | null>(null);
  const [selectedChapter, setSelectedChapter] = useState(ROUTE_STOPS[0]?.key ?? "");
  const [globalMissionQuery, setGlobalMissionQuery] = useState("");
  const [showAllGlobalMissions, setShowAllGlobalMissions] = useState(false);
  const [backupFeedback, setBackupFeedback] = useState<{
    tone: "ok" | "error";
    text: string;
  } | null>(null);

  const [expanded, setExpanded] = useState<Record<string, boolean>>(() =>
    readSafeBoolMap(STORAGE_KEY_EXPANDED),
  );
  const [panelView, setPanelView] = useState<Record<string, boolean>>(() =>
    readSafeBoolMap(STORAGE_KEY_VIEW),
  );

  useEffect(() => {
    writeSafeBoolMap(STORAGE_KEY_EXPANDED, expanded);
  }, [expanded]);

  useEffect(() => {
    writeSafeBoolMap(STORAGE_KEY_VIEW, panelView);
  }, [panelView]);

  const openPalette = useCallback(() => {
    setPaletteEverOpened(true);
    setPaletteOpen(true);
  }, []);

  const closePalette = useCallback(() => {
    setPaletteOpen(false);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.altKey || event.isComposing || event.defaultPrevented) return;
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        if (!paletteOpen && document.querySelector('dialog[open], [role="dialog"][aria-modal="true"]')) return;
        event.preventDefault();
        setPaletteEverOpened(true);
        setPaletteOpen((open) => !open);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [paletteOpen]);

  const loadInputRef = useRef<HTMLInputElement | null>(null);
  const activeUidRef = useRef<string | null>(user?.uid ?? null);
  useEffect(() => {
    activeUidRef.current = user?.uid ?? null;
  }, [user]);

  const toggleBlock = useCallback((key: string) => {
    setExpanded((prev) => toggleSafeKey(prev, key));
  }, []);

  const togglePanel = useCallback((key: string) => {
    setPanelView((prev) => toggleSafeKey(prev, key));
  }, []);

  const scrollToElement = useCallback((elementId: string) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const el = document.getElementById(elementId);
        if (el) {
          el.focus({ preventScroll: true });
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    });
  }, []);

  const navigateToBlock = useCallback(
    (blockKey: string) => {
      setActiveSurface("walkthrough");
      setSelectedChapter(blockKey);
      setFocusedStopKey(blockKey);
      setPinnedStopKey(blockKey);
      setExpanded((prev) => setSafeKeyTrue(prev, blockKey));
      scrollToElement(`block-${keyify(blockKey)}`);
    },
    [scrollToElement],
  );

  const navigateToMapPlacement = useCallback(
    (blockKey: string, slotNumber: number) => {
      setActiveSurface("walkthrough");
      setSelectedChapter(blockKey);
      setFocusedStopKey(blockKey);
      setPinnedStopKey(blockKey);
      setExpanded((prev) => setSafeKeyTrue(prev, blockKey));
      setPanelView((prev) => setSafeKeyTrue(prev, `panel:${blockKey}:map`));
      scrollToElement(`map-slot-${slotNumber}`);
    },
    [scrollToElement],
  );

  const navigateToMission = useCallback(
    (missionNumber: number) => {
      setActiveSurface("walkthrough");
      const block = blockByMissionNumber.get(missionNumber);
      if (block) {
        setSelectedChapter(block.key);
        setFocusedStopKey(block.key);
        setPinnedStopKey(block.key);
        setExpanded((prev) => setSafeKeyTrue(prev, block.key));
        if (block.kind === "between") {
          setPanelView((prev) => setSafeKeyTrue(prev, `panel:${block.key}:sideNow`));
        }
        scrollToElement(`chapter-mission-${missionNumber}`);
        return;
      }
      setFocusMode(false);
      setShowAllGlobalMissions(true);
      setPanelView((prev) => setSafeKeyTrue(prev, "panel:global:missions"));
      scrollToElement(`global-mission-${missionNumber}`);
    },
    [scrollToElement, setFocusMode],
  );

  const navigateToGoal = useCallback(
    (goal: AcquisitionGoal) => {
      setActiveSurface("walkthrough");
      setFocusMode(false);
      setPanelView((prev) => setSafeKeyTrue(prev, `panel:global:acquisitions:${goal.group}`));
      scrollToElement(`global-goal-${goal.id}`);
    },
    [scrollToElement, setFocusMode],
  );

  const navigateToBlueMagic = useCallback(
    (spellName: string) => {
      setActiveSurface("walkthrough");
      setFocusMode(false);
      setPanelView((prev) => setSafeKeyTrue(prev, "panel:global:blueMagic"));
      scrollToElement(`global-blue-${keyify(spellName)}`);
    },
    [scrollToElement, setFocusMode],
  );

  const navigateToCapture = useCallback(
    (monsterName: string) => {
      setActiveSurface("walkthrough");
      setFocusMode(false);
      setPanelView((prev) => setSafeKeyTrue(prev, "panel:global:captures"));
      scrollToElement(`global-cap-${keyify(monsterName)}`);
    },
    [scrollToElement, setFocusMode],
  );

  const navigateToEncyclopedia = useCallback(
    (tab: EncyclopediaTab, query?: string, targetId?: string) => {
      setEncyclopediaTab(tab);
      setEncyclopediaQuery(query ?? "");
      setEncyclopediaTargetId(targetId);
      setEncyclopediaNavSeq((n) => n + 1);
      setActiveSurface("encyclopedia");
    },
    [],
  );

  const applyImportedSave = useCallback(
    (fileName: string, parsed: ParsedProgressSave) => {
      replaceChecked(parsed.checked);
      if (parsed.version === 2) {
        setExpanded(parsed.expanded ?? Object.create(null));
        setPanelView(parsed.panelView ?? Object.create(null));
      }
      setBackupFeedback({
        tone: "ok",
        text: `Loaded ${Object.keys(parsed.checked).length} checked items from ${fileName}.`,
      });
    },
    [replaceChecked],
  );

  const saveProgressToFile = () => {
    try {
      const payload = buildProgressSave(checked, expanded, panelView);
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "ffta_progress_backup.json";
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setBackupFeedback({
        tone: "ok",
        text: "Saved your progress backup file.",
      });
    } catch (error) {
      setBackupFeedback({
        tone: "error",
        text: error instanceof Error && error.message === "Save file exceeds maximum key count"
          ? "There are too many entries to save a backup file. Close some sections and try again."
          : "Could not save your backup file. Please try again.",
      });
    }
  };

  const handleFilePicked: React.ChangeEventHandler<HTMLInputElement> = async (e) => {
    const input = e.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    const startUid = activeUidRef.current;
    try {
      if (file.size > MAX_SAVE_BYTES) {
        setBackupFeedback({ tone: "error", text: "Choose a backup file that is 1 MB or smaller." });
        return;
      }
      const text = await file.text();
      if (activeUidRef.current !== startUid) {
        setBackupFeedback({
          tone: "error",
          text: "Your account changed while reading the backup file. Please try loading it again.",
        });
        return;
      }
      const parsed = parseProgressSave(text);
      const currentCount = Object.keys(checked).length;
      if (currentCount > 0 || startUid !== null) {
        setPendingImport({ fileName: file.name, parsed, uid: startUid });
      } else {
        applyImportedSave(file.name, parsed);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "";
      let text = "Could not read the backup file. Try choosing it again.";
      if (error instanceof SyntaxError || message.startsWith("Invalid save format")) {
        text = "This file is not a valid backup for this guide.";
      } else if (message === "Save file exceeds maximum allowed size (1 MiB)") {
        text = "Choose a backup file that is 1 MB or smaller.";
      } else if (message === "Save file exceeds maximum key count") {
        text = "Could not load the backup file because it has too many entries.";
      }
      setBackupFeedback({ tone: "error", text });
    } finally {
      input.value = "";
    }
  };

  const confirmImportSave = () => {
    if (!pendingImport) return;
    if (activeUidRef.current !== pendingImport.uid) {
      setPendingImport(null);
      setBackupFeedback({
        tone: "error",
        text: "Account changed before import was confirmed. Load cancelled.",
      });
      return;
    }
    applyImportedSave(pendingImport.fileName, pendingImport.parsed);
    setPendingImport(null);
  };

  const confirmClearProgress = () => {
    replaceChecked({});
    setExpanded(Object.create(null));
    setPanelView(Object.create(null));
    try {
      localStorage.removeItem(STORAGE_KEY_EXPANDED);
      localStorage.removeItem(STORAGE_KEY_VIEW);
    } catch {
      // Ignore storage errors.
    }
    setClearDialogOpen(false);
    setBackupFeedback({ tone: "ok", text: "Cleared all saved progress from this browser." });
  };

  const blueTotal = BLUE_MAGIC_REF.length;
  const blueDone = useMemo(
    () =>
      BLUE_MAGIC_REF.reduce((n, b) => n + (checked[blueKeyByName.get(b.name) ?? ""] ? 1 : 0), 0),
    [checked],
  );
  const capTotal = CAPTURE_REF.length;
  const capDone = useMemo(
    () =>
      CAPTURE_REF.reduce((n, c) => n + (checked[capKeyByMonster.get(c.monster) ?? ""] ? 1 : 0), 0),
    [checked],
  );
  const questTotal = numberedMissions.length;
  const questDone = useMemo(
    () =>
      numberedMissions.reduce(
        (n, q) => n + (checked[questKeyByNumber.get(q.number) ?? ""] ? 1 : 0),
        0,
      ),
    [checked],
  );
  const acquisitionProgress = useMemo(
    () => getAcquisitionProgressCounts(ACQUISITION_GOALS, checked),
    [checked],
  );
  const storyCompleted = !!checked[questKeyByNumber.get(24) ?? "quest-global-24"];

  const playstyleMeta = PLAYSTYLE_BY_ID[playstyle];
  const playstyleProgress = useMemo(
    () => computePlaystyleProgress(playstyle, checked),
    [playstyle, checked],
  );
  const activeRouteStops = useMemo(() => getPlaystyleRouteStops(playstyle), [playstyle]);
  const autoNextStopKey = useMemo(
    () => getNextUncheckedStopKey(playstyle, checked),
    [playstyle, checked],
  );

  const focusSequence = useMemo(() => {
    if (!pinnedStopKey || activeRouteStops.some((stop) => stop.key === pinnedStopKey)) {
      return activeRouteStops;
    }
    return ROUTE_STOPS.filter(
      (stop) => stop.key === pinnedStopKey || activeRouteStops.some((s) => s.key === stop.key),
    );
  }, [activeRouteStops, pinnedStopKey]);

  const effectiveFocusKey =
    focusedStopKey && focusSequence.some((stop) => stop.key === focusedStopKey)
      ? focusedStopKey
      : autoNextStopKey;

  const focusedStopIndex = Math.max(
    0,
    focusSequence.findIndex((stop) => stop.key === effectiveFocusKey),
  );
  const focusedStop = focusSequence[focusedStopIndex] ?? ROUTE_STOPS[0];

  const nextCutoffSummary = useMemo(
    () => getNextCutoffSummary(playstyle, checked, focusMode ? focusedStop?.key : autoNextStopKey),
    [playstyle, checked, focusMode, focusedStop, autoNextStopKey],
  );

  const telemetryStop = useMemo(
    () =>
      focusMode
        ? focusedStop
        : (ROUTE_STOPS.find((stop) => stop.key === autoNextStopKey) ?? focusedStop),
    [focusMode, focusedStop, autoNextStopKey],
  );

  useEffect(() => {
    syncTelemetry(
      telemetryStop ? formatStopLabel(telemetryStop) : null,
      nextCutoffSummary ? nextCutoffSummary.label : null,
    );
  }, [syncTelemetry, telemetryStop, nextCutoffSummary]);

  const focusedStopGateEval = useMemo(() => {
    if (!focusedStop) return null;
    const gate = CUTOFF_GATE_BY_STOP.get(focusedStop.key);
    return gate ? evaluateCutoffGate(gate, playstyle, checked) : null;
  }, [focusedStop, playstyle, checked]);

  const handlePrevStep = useCallback(() => {
    if (focusedStopIndex <= 0) return;
    const prevStop = focusSequence[focusedStopIndex - 1];
    if (!prevStop) return;
    setFocusedStopKey(prevStop.key);
    setSelectedChapter(prevStop.key);
    scrollToElement(`block-${keyify(prevStop.key)}`);
  }, [focusSequence, focusedStopIndex, scrollToElement]);

  const handleNextStep = useCallback(() => {
    if (focusedStopIndex >= focusSequence.length - 1) return;
    const nextStop = focusSequence[focusedStopIndex + 1];
    if (!nextStop) return;
    setFocusedStopKey(nextStop.key);
    setSelectedChapter(nextStop.key);
    scrollToElement(`block-${keyify(nextStop.key)}`);
  }, [focusSequence, focusedStopIndex, scrollToElement]);

  const handleCompleteStepAndAdvance = useCallback(() => {
    if (!focusedStop) return;
    const primaryKeys = getStepPrimaryCheckKeys(focusedStop.key);
    for (const key of primaryKeys) {
      if (!checked[key]) setCheck(key, true);
    }
    const nextStop = focusSequence[focusedStopIndex + 1];
    if (nextStop) {
      setFocusedStopKey(nextStop.key);
      setSelectedChapter(nextStop.key);
      scrollToElement(`block-${keyify(nextStop.key)}`);
    }
  }, [focusedStop, checked, setCheck, focusSequence, focusedStopIndex, scrollToElement]);

  const displayedRouteStops = useMemo(() => {
    if (focusMode && focusedStop) return [focusedStop];
    return focusSequence;
  }, [focusMode, focusedStop, focusSequence]);

  const nextUncheckedStory = useMemo(() => {
    for (const block of ROUTE_STOPS) {
      if (block.kind !== "story") continue;
      for (const num of block.sidequests ?? []) {
        if (num >= 1 && !checked[questKeyByNumber.get(num) ?? ""]) {
          return { block, num };
        }
      }
    }
    return null;
  }, [checked]);

  const filteredGlobalMissions = useMemo(() => {
    const q = globalMissionQuery.trim().toLowerCase();
    if (!q) return numberedMissions;
    return numberedMissions.filter((m) => {
      const numStr = `#${String(m.number).padStart(3, "0")}`;
      const redactFinale = m.number === 24 && !storyCompleted;
      return (
        numStr.includes(q) ||
        String(m.number) === q ||
        m.name.toLowerCase().includes(q) ||
        (m.location?.toLowerCase().includes(q) ?? false) ||
        (!redactFinale && (m.reward?.some((r) => r.toLowerCase().includes(q)) ?? false)) ||
        (!redactFinale && (m.enemies?.some((e) => e.toLowerCase().includes(q)) ?? false))
      );
    });
  }, [globalMissionQuery, storyCompleted]);

  const visibleGlobalMissions = showAllGlobalMissions
    ? filteredGlobalMissions
    : filteredGlobalMissions.slice(0, INITIAL_GLOBAL_MISSIONS_CAP);

  const renderAcquisitionCards = (goals: readonly AcquisitionGoal[], label: string) => (
    <ul className="space-y-2" aria-label={label}>
      {goals.map((goal) => (
        <AcquisitionGoalCard
          key={goal.id}
          goal={goal}
          done={!!checked[goalKey(goal)]}
          setCheck={setCheck}
        />
      ))}
    </ul>
  );

  return (
    <>
      {/* Persistent Cobalt Judge Top Rail with Hub Back-Link */}
      <header role="banner" className="judge-rail">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 px-3 py-2 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <a
              href="https://appl3tree.github.io/FF-Guides/"
              className="rail-control hub-back-link min-h-11"
            >
              ← All Guides
            </a>
            <span className="hidden items-center gap-1.5 border-l border-[#fbbf24]/35 pl-2.5 font-display text-xs font-bold uppercase tracking-widest text-[#fde68a] md:inline-flex">
              <JudgeScalesIcon className="h-4 w-4 shrink-0" />
              <span>St. Ivalice Judge Codex</span>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={openPalette}
              className="rail-control min-h-11 cursor-pointer"
              aria-label="Search guide (Ctrl+K)"
            >
              <Search className="h-4 w-4 shrink-0 text-[#fde68a]" aria-hidden="true" />
              <span>Search</span>
              <kbd className="hidden rounded-[3px] border border-[#fbbf24]/40 bg-[#081124]/60 px-1.5 py-0.5 font-mono text-[11px] font-medium text-[#fde68a] sm:inline">
                Ctrl+K
              </kbd>
            </button>
            <ThemeToggle className="min-h-11" />
            <AuthSyncControl formatProgressKey={formatProgressKey} />
          </div>
        </div>
      </header>

      <main
        id="guide-content"
        className="mx-auto w-full max-w-6xl flex-1 px-3 py-4 sm:px-6 sm:py-5 lg:px-8"
      >
        {/* Two-Page Open St. Ivalice Gran Grimoire & Tabbed Pub Ledger Header */}
        <section
          aria-label="St. Ivalice Grimoire overview"
          className="grimoire-stage"
        >
          {/* Authentic GBA Olive-Gold / Antique-Brass Double-Beveled Header Strip */}
          <div className="gba-bar-header">
            <span className="inline-flex items-center gap-2">
              <GranGrimoireIcon className="h-4 w-4 shrink-0" />
              <span>Gran Grimoire · Cyril Pub Guide</span>
            </span>
            <span className="hidden sm:inline">GBA 100% Clan &amp; Law Codex · #001–#300</span>
          </div>

          {/* Open Illustrated Ivalice Parchment Title Stage */}
          <div className="grimoire-emblem-stage">
            <h1 className="sr-only">
              Final Fantasy Tactics Advance — 100% Progression &amp; Completion Guide
            </h1>
            <GameEmblem />
          </div>

          {/* Two-Page Open Grimoire Spread: Overview & Law Cards (Left) + Tabbed Pub Menu (Right) */}
          <div className="grimoire-spread">
            <div className="grimoire-spread-left flex flex-col justify-between gap-3.5">
              <div>
                <p className="font-mono text-xs font-medium uppercase tracking-widest text-cobalt dark:text-gold">
                  Guide Overview · Snows of St. Ivalice to Ambervale
                </p>
                <p className="mt-1.5 text-base leading-relaxed text-ink">
                  Track all <span className="ledger-number font-semibold text-gold">#001–#300</span>{" "}
                  Pub Missions, permanent missables and steal cutoffs, Blue Magic, Monster Bank
                  captures, the Perfect Ivalice world map, and the full Reference Encyclopedia.
                </p>
              </div>

              {/* Active Playstyle Completion Gauge & Mode-Recalculated Summary Strip */}
              <div className="space-y-2.5" aria-label="Active playstyle completion summary">
                <ProgressBar
                  label={`${playstyleMeta.label} Completion`}
                  done={playstyleProgress.done}
                  total={playstyleProgress.total}
                  color={playstyleMeta.tone}
                />
                <div className="flex flex-wrap gap-1.5">
                  {playstyleProgress.breakdown.map((item) => (
                    <span key={item.label} data-tone={item.tone} className="law-card-mini">
                      <span>
                        {item.label} {item.done}/{item.total}
                      </span>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Folio: GBA Tabbed Pub Ledger Command Menu with Pointing-Finger Cursor */}
            <nav
              aria-label="Guide sections"
              className="grimoire-spread-right flex flex-col justify-center gap-2"
            >
              <span className="font-mono text-[11px] font-medium uppercase tracking-widest text-ink-soft">
                Pub Command · Select Section
              </span>
              <button
                type="button"
                onClick={() => setActiveSurface("walkthrough")}
                aria-current={activeSurface === "walkthrough" ? "page" : undefined}
                className="gba-menu-tab"
              >
                <span className="gba-cursor-slot" aria-hidden="true">
                  {activeSurface === "walkthrough" ? (
                    <GbaCursorIcon className="gba-cursor-active h-4 w-5" />
                  ) : (
                    <span className="block h-1.5 w-1.5 rotate-45 bg-brass/65" />
                  )}
                </span>
                <IvaliceCompassIcon className="h-4 w-4 shrink-0" />
                <span>Walkthrough &amp; Checklists</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveSurface("encyclopedia")}
                aria-current={activeSurface === "encyclopedia" ? "page" : undefined}
                className="gba-menu-tab"
              >
                <span className="gba-cursor-slot" aria-hidden="true">
                  {activeSurface === "encyclopedia" ? (
                    <GbaCursorIcon className="gba-cursor-active h-4 w-5" />
                  ) : (
                    <span className="block h-1.5 w-1.5 rotate-45 bg-brass/65" />
                  )}
                </span>
                <GranGrimoireIcon className="h-4 w-4 shrink-0" />
                <span>
                  Encyclopedia{" "}
                  <span className="hidden text-xs font-semibold opacity-90 sm:inline">
                    (Bestiary · Items · Jobs · Shops)
                  </span>
                </span>
              </button>
              {nextUncheckedStory && activeSurface === "walkthrough" && (
                <button
                  type="button"
                  data-tone="gold"
                  onClick={() => navigateToMission(nextUncheckedStory.num)}
                  className="clan-btn mt-0.5 w-full justify-start"
                >
                  <PubMissionScrollIcon className="h-4 w-4 shrink-0" />
                  <span className="truncate">Resume: {nextUncheckedStory.block.title}</span>
                </button>
              )}
            </nav>
          </div>
          <div className="gba-bar-footer" aria-hidden="true" />
        </section>

        {/* Progress Backup Toolbar */}
        <div className="folio-recess mt-3 flex flex-col gap-2 px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2 text-sm text-ink">
            <ClanCrestIcon className="h-4 w-4 shrink-0 text-cobalt dark:text-gold" />
            <span className="font-display text-xs font-bold uppercase tracking-wider text-cobalt dark:text-gold">
              Save &amp; Backup Progress
            </span>
            <span aria-hidden="true" className="text-ink-soft">·</span>
            <span className="font-mono text-xs font-medium text-ink-soft">
              {questDone}/{questTotal} missions · {acquisitionProgress.completed.permanent}/
              {PERMANENT_GOALS.length} missables
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={saveProgressToFile}
              className="clan-btn-secondary text-sm"
            >
              <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Save Backup File</span>
            </button>
            <button
              type="button"
              onClick={() => loadInputRef.current?.click()}
              className="clan-btn-secondary text-sm"
            >
              <Upload className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Load Backup File</span>
            </button>
            <input
              ref={loadInputRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              aria-label="Choose progress backup file"
              onChange={handleFilePicked}
            />
            <button
              type="button"
              onClick={() => setClearDialogOpen(true)}
              className="clan-btn-secondary text-sm"
              title="Clear all saved progress from this browser"
            >
              <Trash2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Clear Progress</span>
            </button>
          </div>
        </div>

        {backupFeedback && (
          <div
            role={backupFeedback.tone === "error" ? "alert" : "status"}
            data-tone={backupFeedback.tone === "error" ? "red" : "emerald"}
            className="catalog-panel mt-2.5 flex items-center justify-between gap-2 py-2.5 text-sm font-medium"
          >
            <span>{backupFeedback.text}</span>
            <button
              type="button"
              onClick={() => setBackupFeedback(null)}
              className={`min-h-10 cursor-pointer rounded-[4px] px-2.5 py-1 text-xs font-semibold underline hover:no-underline ${CHECKBOX_FOCUS_RING}`}
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Main Content Surface */}
        {activeSurface === "encyclopedia" ? (
          <div className="mt-3">
            <Suspense
              fallback={
                <div
                  role="status"
                  className="folio-shell p-6 text-center text-base text-ink-soft"
                >
                  Loading Ivalice Encyclopedia…
                </div>
              }
            >
              <LazyEncyclopediaView
                key={encyclopediaNavSeq}
                activeTab={encyclopediaTab}
                onTabChange={setEncyclopediaTab}
                initialQuery={encyclopediaQuery}
                targetId={encyclopediaTargetId}
                revealLateBosses={storyCompleted}
              />
            </Suspense>
          </div>
        ) : (
          <div className="folio-shell mt-3 space-y-5">
            {/* Playstyle Selector, Focus Mode, Keep Screen Awake & Next Cutoff Banner */}
            <section
              aria-label="Playstyle and companion controls"
              className="space-y-3 border-b border-brass-rule pb-4"
            >
              <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
                <div className="space-y-1">
                  <span className="font-mono text-[11px] font-medium uppercase tracking-widest text-ink-soft">
                    Playstyle
                  </span>
                  <div
                    role="group"
                    aria-label="Select playthrough playstyle"
                    className="flex flex-wrap gap-1.5"
                  >
                    {PLAYSTYLE_OPTIONS.map((option) => (
                      <button
                        key={option.id}
                        type="button"
                        aria-pressed={playstyle === option.id}
                        onClick={() => {
                          setPlaystyle(option.id);
                          setPinnedStopKey(null);
                        }}
                        className="codex-pill text-sm"
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    aria-pressed={focusMode}
                    onClick={() => {
                      if (!focusMode) setFocusedStopKey(autoNextStopKey);
                      toggleFocusMode();
                    }}
                    className="codex-pill min-h-11"
                  >
                    <Focus className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{focusMode ? "Focus Mode · On" : "Focus Mode"}</span>
                  </button>

                  <button
                    type="button"
                    aria-pressed={wakeLockEnabled}
                    disabled={!wakeLock.supported}
                    onClick={() => setWakeLockEnabled((prev) => !prev)}
                    className="codex-pill min-h-11 disabled:cursor-not-allowed disabled:opacity-60"
                    title={
                      wakeLock.supported
                        ? "Keep your phone or tablet screen awake while following the walkthrough"
                        : "Keeping the screen awake is not supported by this browser"
                    }
                  >
                    <Sun className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      {!wakeLock.supported
                        ? "Keep Screen Awake"
                        : wakeLockEnabled
                          ? WAKE_LOCK_LABEL[wakeLock.status]
                          : "Keep Screen Awake"}
                    </span>
                  </button>
                </div>
              </div>

              <p className="text-sm text-ink-soft">{playstyleMeta.description}</p>

              {/* Live Next Missable Cutoff Callout */}
              {nextCutoffSummary ? (
                <div
                  role="status"
                  data-tone={
                    nextCutoffSummary.evaluation.gate.isHardPointOfNoReturn ||
                    nextCutoffSummary.evaluation.permanentRemainingCount > 0
                      ? "red"
                      : "copper"
                  }
                  className="catalog-panel flex flex-col gap-2 py-2.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-2 text-sm">
                    <ShieldAlert
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#b91c2e] dark:text-[#f87171]"
                      aria-hidden="true"
                    />
                    <div>
                      <span className="font-display text-xs font-bold uppercase tracking-wider text-ink">
                        Next Missable Cutoff:{" "}
                      </span>
                      <span className="font-semibold text-ink">
                        <LedgerText>{nextCutoffSummary.label}</LedgerText>
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    data-tone={
                      nextCutoffSummary.evaluation.gate.isHardPointOfNoReturn ? "red" : "copper"
                    }
                    onClick={() => navigateToBlock(nextCutoffSummary.evaluation.gate.routeStopKey)}
                    className="clan-btn shrink-0"
                  >
                    <span>Review Cutoff</span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <div data-tone="emerald" className="gate-safe-banner text-sm">
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>No remaining cutoffs on the {playstyleMeta.shortLabel} checklist.</span>
                </div>
              )}
            </section>

            {/* Judge Law-Card Legend & Grimoire Note */}
            {!focusMode && (
              <div className="folio-recess flex flex-col gap-2.5 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-base text-ink">
                  Check off tasks as you play — enemy info, town shop upgrades, boss quick-cards,
                  and cutoff checklists open right inside each mission section.
                </p>
                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  <span data-tone="red" className="law-badge">Permanent — Gone Forever</span>
                  <span data-tone="copper" className="law-badge">Limited Chances</span>
                  <span data-tone="emerald" className="law-badge">Available Again Later</span>
                </div>
              </div>
            )}

            {/* Section 1: Global Clan Reference Lists (tucked away during Focus Mode) */}
            {!focusMode && (
            <>
            <div className="space-y-3">
              <div className="section-plate">
                <span className="section-plate-crest">
                  <GranGrimoireIcon className="h-3.5 w-3.5 shrink-0" />
                  <span>Part I</span>
                </span>
                <h2 className="text-lg font-bold text-ink">Clan Reference Lists</h2>
              </div>
              <div className="grid grid-cols-1 gap-3">
            <Panel
              id="global-blue-panel"
              title="Blue Magic Reference"
              subtitle="Find where to learn each of the 20 spells."
              icon={<BlueMagicIcon className="h-4 w-4" />}
              border={TRACKER_PALETTE[TRACKER_COLOR.blueMagic].border}
              buttonColor={TRACKER_PALETTE[TRACKER_COLOR.blueMagic].button}
              tone={TRACKER_COLOR.blueMagic}
              open={!!panelView["panel:global:blueMagic"]}
              onToggle={() => togglePanel("panel:global:blueMagic")}
              right={
                <div className="w-full sm:w-auto sm:min-w-[200px]">
                  <ProgressBar
                    label="Blue Magic"
                    done={blueDone}
                    total={blueTotal}
                    color={TRACKER_COLOR.blueMagic}
                  />
                </div>
              }
            >
              <p className="mb-2 text-sm text-ink-soft">
                Teach a Blue Mage Learning (Blue Saber, 400 AP), then equip it on any Human to learn the spells.
              </p>
              <ul className="space-y-2">
                {BLUE_MAGIC_REF.map((entry) => (
                  <BlueMagicRow
                    key={entry.name}
                    entry={entry}
                    isChecked={!!checked[blueKeyByName.get(entry.name) ?? ""]}
                    setCheck={setCheck}
                    anchorPrefix="global-blue"
                  />
                ))}
              </ul>
            </Panel>

            <Panel
              id="global-captures-panel"
              title="Capturable Monsters Reference"
              subtitle="A monster cannot be captured while asleep or charmed, or when it is the last enemy on the field."
              icon={<CaptureNetIcon className="h-4 w-4" />}
              border={TRACKER_PALETTE[TRACKER_COLOR.captures].border}
              buttonColor={TRACKER_PALETTE[TRACKER_COLOR.captures].button}
              tone={TRACKER_COLOR.captures}
              open={!!panelView["panel:global:captures"]}
              onToggle={() => togglePanel("panel:global:captures")}
              right={
                <div className="w-full sm:w-auto sm:min-w-[200px]">
                  <ProgressBar
                    label="Captures"
                    done={capDone}
                    total={capTotal}
                    color={TRACKER_COLOR.captures}
                  />
                </div>
              }
            >
              <CollapsibleTwoTables
                title="Affection & Items Cheatsheet"
                tone="green"
                leftTitle="Affection Ranges"
                leftRows={AFFECTION_RANGES}
                leftColumns={[
                  { key: "affection", header: "Affection" },
                  { key: "response", header: "Response" },
                ]}
                rightTitle="Items That Increase Affection"
                rightRows={AFFECTION_ITEMS}
                rightColumns={[
                  { key: "item", header: "Item" },
                  { key: "affection", header: "Affection" },
                  { key: "max", header: "Max" },
                ]}
              />
              <ul className="space-y-2">
                {CAPTURE_REF.map((entry) => (
                  <CaptureRow
                    key={entry.monster}
                    entry={entry}
                    isChecked={!!checked[capKeyByMonster.get(entry.monster) ?? ""]}
                    setCheck={setCheck}
                    anchorPrefix="global-cap"
                  />
                ))}
              </ul>
            </Panel>

            <Panel
              id="global-missions-panel"
              title="Mission Reference (All 300 Missions)"
              subtitle="Fees are before turf adjustments. Unfreed towns add 50%; holding turf can reduce the fee at liberated towns. Check the posting month and town if a mission is missing."
              icon={<PubMissionScrollIcon className="h-4 w-4" />}
              border={TRACKER_PALETTE[TRACKER_COLOR.missions].border}
              buttonColor={TRACKER_PALETTE[TRACKER_COLOR.missions].button}
              tone={TRACKER_COLOR.missions}
              open={!!panelView["panel:global:missions"]}
              onToggle={() => togglePanel("panel:global:missions")}
              right={
                <div className="w-full sm:w-auto sm:min-w-[200px]">
                  <ProgressBar
                    label="Missions"
                    done={questDone}
                    total={questTotal}
                    color={TRACKER_COLOR.missions}
                  />
                </div>
              }
            >
              <div className="mb-3">
                <SpecialMissionSection storyCompleted={storyCompleted} />
              </div>
              <p className="mb-2 text-sm text-ink-soft">
                You can hold 64 mission items. When you run out of room, discard only items you can replace. Keep Adaman Alloy, Mythril Pick and the recruit items until their jobs or recruitments are done.
              </p>
              <CollapsibleTwoTables
                title="Replaceable Mission Items (Repeatable Sources)"
                tone="amber"
                leftTitle="Repeatable Mission Items (A–L)"
                leftRows={REPEATABLE_ITEMS_LEFT}
                leftColumns={[
                  { key: "item", header: "Mission Item" },
                  { key: "quest", header: "Repeatable Source(s)" },
                ]}
                rightTitle="Repeatable Mission Items (M–Z)"
                rightRows={REPEATABLE_ITEMS_RIGHT}
                rightColumns={[
                  { key: "item", header: "Mission Item" },
                  { key: "quest", header: "Repeatable Source(s)" },
                ]}
              />
              <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <input
                  type="search"
                  value={globalMissionQuery}
                  onChange={(event) => {
                    setGlobalMissionQuery(event.currentTarget.value);
                    setShowAllGlobalMissions(false);
                  }}
                  placeholder="Filter missions by #number, name, location, enemy, or reward…"
                  aria-label="Filter Mission Reference"
                  className="codex-input w-full px-3 py-1.5 sm:max-w-md"
                />
                <span role="status" className="font-mono text-xs font-medium text-ink-soft">
                  Showing {visibleGlobalMissions.length} of {filteredGlobalMissions.length} missions
                </span>
              </div>
              <ul className="space-y-2">
                {visibleGlobalMissions.map((mission) => (
                  <GlobalMissionRow
                    key={mission.number}
                    mission={mission}
                    isChecked={!!checked[questKeyByNumber.get(mission.number) ?? ""]}
                    acqMask={missionAcquisitionMask(mission.number, checked)}
                    setCheck={setCheck}
                    storyCompleted={storyCompleted}
                  />
                ))}
              </ul>
              {!showAllGlobalMissions && filteredGlobalMissions.length > INITIAL_GLOBAL_MISSIONS_CAP && (
                <div className="mt-3 text-center">
                  <button
                    type="button"
                    data-tone="gold"
                    onClick={() => setShowAllGlobalMissions(true)}
                    className="clan-btn"
                  >
                    Show all {filteredGlobalMissions.length} matching missions
                  </button>
                </div>
              )}
            </Panel>
              </div>
            </div>

            {/* Section 2: Judge's Acquisition & Law Warnings */}
            <div className="space-y-3">
              <div className="section-plate">
                <span className="section-plate-crest">
                  <LawCardsIcon className="h-3.5 w-3.5 shrink-0" />
                  <span>Part II</span>
                </span>
                <h2 className="text-lg font-bold text-ink">
                  Missables &amp; Rare Gear Checklists
                </h2>
              </div>
              <div className="grid grid-cols-1 gap-3">
            <Panel
              id="global-acquisitions-permanent"
              title="Missables"
              subtitle="These characters, abilities, or items can become permanently unavailable. Complete them before passing their cutoff points."
              icon={<LawCardsIcon className="h-4 w-4" />}
              border={acquisitionGroupPresentation.permanent.border}
              buttonColor={acquisitionGroupPresentation.permanent.button}
              tone={acquisitionGroupPresentation.permanent.tone}
              open={!!panelView["panel:global:acquisitions:permanent"]}
              onToggle={() => togglePanel("panel:global:acquisitions:permanent")}
              right={
                <div className="w-full sm:w-auto sm:min-w-[200px]">
                  <ProgressBar
                    label="Missables"
                    done={acquisitionProgress.completed.permanent}
                    total={PERMANENT_GOALS.length}
                    color={acquisitionGroupPresentation.permanent.color}
                  />
                </div>
              }
            >
              {renderAcquisitionCards(PERMANENT_GOALS, "Missables")}
            </Panel>

            <Panel
              id="global-acquisitions-recommended"
              title="Recommended Acquisitions"
              subtitle="Collect these when you encounter them to save late-game farming or shop grinding."
              icon={<ClanCrestIcon className="h-4 w-4" />}
              border={acquisitionGroupPresentation.recommended.border}
              buttonColor={acquisitionGroupPresentation.recommended.button}
              tone={acquisitionGroupPresentation.recommended.tone}
              open={!!panelView["panel:global:acquisitions:recommended"]}
              onToggle={() => togglePanel("panel:global:acquisitions:recommended")}
              right={
                <div className="w-full sm:w-auto sm:min-w-[200px]">
                  <ProgressBar
                    label="Recommended Acquisitions"
                    done={acquisitionProgress.completed.recommended}
                    total={RECOMMENDED_GOALS.length}
                    color={acquisitionGroupPresentation.recommended.color}
                  />
                </div>
              }
            >
              {renderAcquisitionCards(RECOMMENDED_GOALS, "Recommended Acquisitions")}
            </Panel>

            <Panel
              id="global-acquisitions-conditional"
              title="Use Caution"
              subtitle="These depend on map placement layouts, negotiation choices, or limited steal windows. Check their instructions before moving on."
              icon={<LawCardsIcon className="h-4 w-4" />}
              border={acquisitionGroupPresentation.conditional.border}
              buttonColor={acquisitionGroupPresentation.conditional.button}
              tone={acquisitionGroupPresentation.conditional.tone}
              open={!!panelView["panel:global:acquisitions:conditional"]}
              onToggle={() => togglePanel("panel:global:acquisitions:conditional")}
              right={
                <div className="w-full sm:w-auto sm:min-w-[200px]">
                  <ProgressBar
                    label="Use Caution"
                    done={acquisitionProgress.completed.conditional}
                    total={CONDITIONAL_GOALS.length}
                    color={acquisitionGroupPresentation.conditional.color}
                  />
                </div>
              }
            >
              {renderAcquisitionCards(CONDITIONAL_GOALS, "Use Caution")}
            </Panel>

            {OPTIONAL_GOALS.length > 0 && (
              <Panel
                id="global-acquisitions-optional"
                title="Optional Collectibles & Recruitment"
                subtitle="Optional goals with guaranteed shop or repeatable clan alternatives."
                icon={<PubMissionScrollIcon className="h-4 w-4" />}
                border={acquisitionGroupPresentation.optional.border}
                buttonColor={acquisitionGroupPresentation.optional.button}
                tone={acquisitionGroupPresentation.optional.tone}
                open={!!panelView["panel:global:acquisitions:optional"]}
                onToggle={() => togglePanel("panel:global:acquisitions:optional")}
                right={
                  <div className="w-full sm:w-auto sm:min-w-[200px]">
                    <ProgressBar
                      label="Optional Opportunities"
                      done={acquisitionProgress.completed.optional}
                      total={OPTIONAL_GOALS.length}
                      color={acquisitionGroupPresentation.optional.color}
                    />
                  </div>
                }
              >
                {renderAcquisitionCards(OPTIONAL_GOALS, "Optional Collectibles and Recruitment")}
              </Panel>
            )}
              </div>
            </div>
            </>
            )}

            {/* Section 3: Chronological Story & Between-Story Route */}
            <div className="space-y-3">
              <div className="section-plate flex-wrap justify-between">
                <div className="flex items-center gap-3">
                  <span className="section-plate-crest">
                    <IvaliceCompassIcon className="h-3.5 w-3.5 shrink-0" />
                    <span>{focusMode ? "Focus Step" : "Part III"}</span>
                  </span>
                  <h2 className="text-lg font-bold text-ink">
                    {focusMode
                      ? `Current Step (${focusedStopIndex + 1} of ${focusSequence.length})`
                      : "Story & Between-Story Route"}
                  </h2>
                </div>
                <div className="flex w-full min-w-0 items-center gap-2 sm:w-auto">
                  <label
                    htmlFor="chapter-jump-select"
                    className="shrink-0 font-mono text-xs font-medium text-ink-soft"
                  >
                    {focusMode ? "Step:" : "Chapter:"}
                  </label>
                  <select
                    id="chapter-jump-select"
                    value={focusMode ? effectiveFocusKey : selectedChapter}
                    onChange={(event) => {
                      const nextKey = event.currentTarget.value;
                      setSelectedChapter(nextKey);
                      if (focusMode) setFocusedStopKey(nextKey);
                    }}
                    className="codex-input min-w-0 flex-1 max-w-full px-2.5 py-1.5 text-sm sm:w-64"
                  >
                    {(focusMode ? focusSequence : ROUTE_STOPS).map((stop) => (
                      <option key={stop.key} value={stop.key}>
                        {stop.title}
                      </option>
                    ))}
                  </select>
                  {!focusMode && (
                    <button
                      type="button"
                      data-tone="blue"
                      onClick={() => {
                        if (selectedChapter) navigateToBlock(selectedChapter);
                      }}
                      className="clan-btn shrink-0"
                    >
                      Jump
                    </button>
                  )}
                </div>
              </div>

              {playstyle === "story" && !focusMode && (
                <div data-tone="blue" className="folio-recess flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-sm text-ink">
                  <span>
                    <strong>Story &amp; Missables</strong> tracks the 24 story missions and
                    permanent missables. Map placements, shops, and cutoff warnings stay in the route.
                  </span>
                  <button
                    type="button"
                    onClick={() => setPlaystyle("100%")}
                    className="cursor-pointer font-semibold text-cobalt underline underline-offset-3 dark:text-gold"
                  >
                    Track all collectibles (True 100%)
                  </button>
                </div>
              )}

              {/* Walkthrough Blocks */}
              <div className="space-y-2.5">
            {displayedRouteStops.map((b) => {
              const isOpen = focusMode || !!expanded[b.key];
              const blueNames = b.blue ?? [];
              const capNames = b.caps ?? [];
              const quest = b.sidequests ?? [];
              const meta = chapterMetaByBlock.get(b.key)!;
              const {
                chapterMissionNumbers,
                chapterMissionSet,
                localAcquisitions,
                localAcquisitionsByGroup,
                highlightSlots,
                hasNonSchematicSlot,
              } = meta;

              const stopAlerts = ALERTS_BY_STOP.get(b.key) ?? [];
              const stopShopWindows = SHOP_WINDOWS_BY_STOP.get(b.key) ?? [];
              const stopCutoffGate = CUTOFF_GATE_BY_STOP.get(b.key);
              const stopCutoffEval = stopCutoffGate
                ? evaluateCutoffGate(stopCutoffGate, playstyle, checked)
                : null;

              const localAcquisitionProgress = getAcquisitionProgressCounts(
                [...localAcquisitions],
                checked,
              );

              const blueDoneLocal = blueNames.reduce(
                (n, name) => n + (checked[blueKeyByName.get(name) ?? ""] ? 1 : 0),
                0,
              );
              const capDoneLocal = capNames.reduce(
                (n, name) => n + (checked[capKeyByMonster.get(name) ?? ""] ? 1 : 0),
                0,
              );
              const questDoneLocal = quest.reduce(
                (n, qNum) => n + (checked[questKeyByNumber.get(qNum) ?? ""] ? 1 : 0),
                0,
              );

              return (
                <div
                  key={b.key}
                  id={`block-${keyify(b.key)}`}
                  tabIndex={-1}
                  data-kind={b.kind}
                  className="chapter-plate"
                >
                  <h3>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`block-content-${keyify(b.key)}`}
                      className="chapter-plate-trigger"
                      onClick={() => {
                        if (!focusMode) toggleBlock(b.key);
                      }}
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            data-tone={b.kind === "story" ? "gold" : "blue"}
                            className="law-badge uppercase"
                          >
                            {b.kind === "story" ? "Story" : "Pub Interval"}
                          </span>
                          <span className="font-display text-base font-bold text-ink sm:text-lg">
                            <LedgerText>{b.title}</LedgerText>
                          </span>
                          {b.subtitle && (
                            <span className="font-serif text-sm font-normal italic text-ink-soft">
                              ({b.subtitle})
                            </span>
                          )}
                          {stopCutoffEval && (
                            <Tag
                              color={
                                stopCutoffEval.isSafeToAdvance
                                  ? "emerald"
                                  : stopCutoffEval.gate.isHardPointOfNoReturn ||
                                      stopCutoffEval.permanentRemainingCount > 0
                                    ? "red"
                                    : "copper"
                              }
                            >
                              {stopCutoffEval.isSafeToAdvance
                                ? "Safe to Advance"
                                : `Cutoff: ${stopCutoffEval.remainingItems.length} left`}
                            </Tag>
                          )}
                          {stopShopWindows.length > 0 && (
                            <Tag color="gold">
                              Shop Tier {stopShopWindows.flatMap((w) => w.tiers).join("/") || "Notice"}
                            </Tag>
                          )}
                          {highlightSlots.length > 0 && (
                            <Tag color={TRACKER_COLOR.mapPlacements}>
                              <IvaliceCompassIcon className="h-3.5 w-3.5 shrink-0" />
                              Place #{highlightSlots.join(", #")}
                            </Tag>
                          )}
                          {blueNames.length > 0 && (
                            <Tag color="blue">
                              Blue Magic {blueDoneLocal}/{blueNames.length}
                            </Tag>
                          )}
                          {capNames.length > 0 && (
                            <Tag color={TRACKER_COLOR.captures}>
                              Captures {capDoneLocal}/{capNames.length}
                            </Tag>
                          )}
                          {b.kind === "between" && quest.length > 0 && playstyle !== "story" && (
                            <Tag color="amber">
                              Sidequests {questDoneLocal}/{quest.length}
                            </Tag>
                          )}
                          {localAcquisitionsByGroup.permanent.length > 0 && (
                            <Tag color={ACQUISITION_TRACKER_COLOR.permanent}>
                              Missables {localAcquisitionProgress.completed.permanent}/
                              {localAcquisitionsByGroup.permanent.length}
                            </Tag>
                          )}
                          {playstyle === "100%" && localAcquisitionsByGroup.recommended.length > 0 && (
                            <Tag color={ACQUISITION_TRACKER_COLOR.recommended}>
                              Recommended {localAcquisitionProgress.completed.recommended}/
                              {localAcquisitionsByGroup.recommended.length}
                            </Tag>
                          )}
                          {playstyle !== "story" && localAcquisitionsByGroup.conditional.length > 0 && (
                            <Tag color={ACQUISITION_TRACKER_COLOR.conditional}>
                              Use Caution {localAcquisitionProgress.completed.conditional}/
                              {localAcquisitionsByGroup.conditional.length}
                            </Tag>
                          )}
                          {playstyle === "100%" && localAcquisitionsByGroup.optional.length > 0 && (
                            <Tag color={ACQUISITION_TRACKER_COLOR.optional}>
                              Optional {localAcquisitionProgress.completed.optional}/
                              {localAcquisitionsByGroup.optional.length}
                            </Tag>
                          )}
                        </div>
                      </div>
                      {!focusMode &&
                        (isOpen ? (
                          <ChevronUp
                            className="h-5 w-5 shrink-0 text-ink-soft"
                            aria-hidden="true"
                          />
                        ) : (
                          <ChevronDown
                            className="h-5 w-5 shrink-0 text-ink-soft"
                            aria-hidden="true"
                          />
                        ))}
                    </button>
                  </h3>

                  <div id={`block-content-${keyify(b.key)}`} hidden={!isOpen}>
                    {isOpen && (
                      <div className="space-y-4 border-t border-brass-rule bg-folio-alt/45 p-3 sm:p-4">
                        {stopAlerts.length > 0 && (
                          <Suspense fallback={null}>
                            <LazyInlineRouteAlerts alerts={stopAlerts} />
                          </Suspense>
                        )}

                        {b.kind === "story" && (
                          <ul className="space-y-3">
                            {quest.map((num) => {
                              const id = questKeyByNumber.get(num) ?? keyify(`quest-global:${num}`);
                              const q = missionByNumber.get(num);
                              const isChecked = !!checked[id];
                              const tacticalPreview = LATE_STORY_TACTICAL_PREVIEW[num];
                              const gateLateStoryPlot =
                                num >= 17 && !storyCompleted && !isChecked && !!tacticalPreview;
                              const bossQuickCards = BOSS_CARDS_BY_MISSION.get(num) ?? [];

                              return (
                                <li
                                  key={num}
                                  id={`chapter-mission-${num}`}
                                  tabIndex={-1}
                                  className="folio-card p-4"
                                >
                                  {/* Mission header & completion control ABOVE strategy on every viewport */}
                                  <div className="flex flex-col gap-2.5 border-b border-brass-rule pb-3 sm:flex-row sm:items-center sm:justify-between">
                                    <div className="min-w-0">
                                      <h4 className="font-display text-base font-bold text-ink sm:text-lg">
                                        {num >= 1 ? (
                                          <>
                                            <span className="ledger-number text-gold">
                                              #{String(num).padStart(3, "0")}
                                            </span>{" "}
                                            — {q?.name ?? b.title}
                                          </>
                                        ) : (
                                          q?.name ?? b.title
                                        )}
                                      </h4>
                                      {q && (
                                        <div className="mt-1.5 flex flex-wrap items-center gap-2 font-mono text-xs text-ink-soft">
                                          {num >= 0 && (
                                            <span data-tone="gold" className="law-badge">
                                              {q.type}
                                            </span>
                                          )}
                                          {q.location && <span>Location: {q.location}</span>}
                                          {q.difficulty && <span>{num >= 0 || q.location ? "· " : ""}Difficulty: {q.difficulty}</span>}
                                          {q.cost && <span>· Base fee: {q.cost}</span>}
                                        </div>
                                      )}
                                    </div>

                                    {num >= 1 && (
                                      <button
                                        type="button"
                                        onClick={() => setCheck(id)}
                                        aria-pressed={isChecked}
                                        aria-label={`Complete mission #${String(num).padStart(3, "0")}${q ? ` — ${q.name}` : ""}`}
                                        className={[
                                          "inline-flex min-h-10 w-fit shrink-0 cursor-pointer select-none items-center gap-2 rounded-[4px] border px-3.5 py-1.5 font-display text-xs font-bold uppercase tracking-wide transition-colors",
                                          CHECKBOX_FOCUS_RING,
                                          isChecked
                                            ? "border-[#15734b] bg-[#e5f5ec] text-[#0e4f34] hover:bg-[#d2efe0] dark:border-[#34d399] dark:bg-[#0f2a22] dark:text-[#bbf7d0] dark:hover:bg-[#14382d]"
                                            : "border-brass bg-folio-alt text-ink hover:bg-folio-hover",
                                        ].join(" ")}
                                      >
                                        <span
                                          className={[
                                            "inline-flex h-4 w-4 items-center justify-center rounded-[2px] border",
                                            isChecked
                                              ? "border-[#15734b] bg-[#15734b] text-white dark:border-[#34d399] dark:bg-[#34d399] dark:text-[#0c121e]"
                                              : "border-brass bg-transparent",
                                          ].join(" ")}
                                        >
                                          {isChecked && <Check className="h-3 w-3" aria-hidden="true" />}
                                        </span>
                                        <span>{isChecked ? "Completed" : "Mark Complete"}</span>
                                      </button>
                                    )}
                                  </div>

                                  {q ? (
                                    <div className="mt-3 text-ink">
                                      {q.description && (
                                        <p className="mb-2 text-base italic text-ink-soft">
                                          {q.description}
                                        </p>
                                      )}

                                      {/* Compact Mid-Combat Totema / Boss Quick-Cards */}
                                      {bossQuickCards.length > 0 && (
                                        <Suspense fallback={null}>
                                          <LazyMissionBossQuickCards
                                            cards={bossQuickCards}
                                            gateLateStoryPlot={gateLateStoryPlot}
                                          />
                                        </Suspense>
                                      )}

                                      {/* Acquisition warnings & steals BEFORE strategy */}
                                      <MissionAcquisitionList
                                        missionNumber={num}
                                        acqMask={missionAcquisitionMask(num, checked)}
                                        setCheck={setCheck}
                                        chronologicallyAvailable={chapterMissionSet.has(num)}
                                      />

                                      {q.strategy &&
                                        (gateLateStoryPlot ? (
                                          <div className="mt-3 space-y-2.5">
                                            <div data-tone="blue" className="catalog-panel text-base">
                                              <p className="font-display text-xs font-bold uppercase tracking-wider text-cobalt dark:text-gold">
                                                Spoiler-Safe Tactical Briefing
                                              </p>
                                              <p className="mt-1 leading-relaxed text-ink">
                                                <LedgerText>{tacticalPreview}</LedgerText>
                                              </p>
                                            </div>
                                            <details className="folio-recess p-3">
                                              <summary className="inline-flex min-h-10 cursor-pointer items-center font-display text-xs font-bold uppercase tracking-wider text-cobalt underline underline-offset-3 dark:text-gold">
                                                Reveal full story walkthrough &amp; boss identities
                                              </summary>
                                              <div className="mt-2.5 space-y-2.5">
                                                {renderStrategyBlocks(q.strategy, num)}
                                              </div>
                                            </details>
                                          </div>
                                        ) : (
                                          <div className="mt-3 space-y-2.5">
                                            {renderStrategyBlocks(q.strategy, num)}
                                          </div>
                                        ))}

                                      <div className="mt-3 space-y-1 text-sm text-ink-soft">
                                        <BulletList l="Prerequisites" a={q.prerequisites} />
                                        {!(num === 24 && gateLateStoryPlot) && (
                                          <BulletList l="Rewards" a={q.reward} />
                                        )}
                                        {!(num === 24 && gateLateStoryPlot) && (
                                          <BulletList l="Enemies" a={q.enemies} />
                                        )}
                                      </div>

                                      {num === 24 && gateLateStoryPlot ? (
                                        <details className="folio-recess mt-2.5 p-2.5">
                                          <summary className="inline-flex min-h-10 cursor-pointer items-center font-display text-xs font-bold uppercase tracking-wider text-cobalt underline underline-offset-3 dark:text-gold">
                                            Reveal #024 enemy &amp; final-boss info
                                          </summary>
                                          <div className="mt-2">
                                            <Suspense fallback={null}>
                                              <LazyMissionBattleBriefDossier missionKey={num} />
                                              <LazyMissionEnemyDossiers
                                                enemies={q.enemies}
                                                missionNumber={num}
                                                revealLateBosses={true}
                                              />
                                            </Suspense>
                                          </div>
                                        </details>
                                      ) : (
                                        <Suspense fallback={null}>
                                          <LazyMissionBattleBriefDossier missionKey={num} />
                                          <LazyMissionEnemyDossiers
                                            enemies={q.enemies}
                                            missionNumber={num}
                                            revealLateBosses={storyCompleted}
                                          />
                                          <LazyMissionEquipmentDossiers
                                            items={q.reward}
                                            title="Mission Rewards"
                                          />
                                        </Suspense>
                                      )}
                                    </div>
                                  ) : (
                                    <div className="mt-3 font-semibold">No strategy available.</div>
                                  )}
                                </li>
                              );
                            })}
                          </ul>
                        )}

                        {stopShopWindows.length > 0 && (
                          <Suspense fallback={null}>
                            <LazyInlineRouteShopDisclosures
                              windows={stopShopWindows}
                              checked={checked}
                              setCheck={setCheck}
                            />
                          </Suspense>
                        )}

                        {b.placements && b.placements.length > 0 && (
                          <Panel
                            headingLevel="h4"
                            title="World Map Placements (Perfect Ivalice)"
                            subtitle={
                              b.key === "pre-001"
                                ? "Place each new map symbol on its numbered slot below. Surrounding a spot with matching terrain types triggers bonus Treasure Hunts for rare gear."
                                : "Place new symbols on these numbered slots to unlock Galmia Shoes, Mindu Gem, Materia Blade, Gastra Bow, and Zeus Mace in one save."
                            }
                            icon={<IvaliceCompassIcon className="h-4 w-4" />}
                            border={TRACKER_PALETTE[TRACKER_COLOR.mapPlacements].border}
                            buttonColor={TRACKER_PALETTE[TRACKER_COLOR.mapPlacements].button}
                            tone={TRACKER_COLOR.mapPlacements}
                            open={!!panelView[`panel:${b.key}:map`]}
                            onToggle={() => togglePanel(`panel:${b.key}:map`)}
                          >
                            <div className="space-y-3">
                              <div className="grid grid-cols-1 gap-2 text-sm md:grid-cols-2">
                                {b.placements.map((loc) => {
                                  const m = MAP_PLACEMENTS[loc];
                                  if (!m) return null;
                                  return (
                                    <div
                                      key={loc}
                                      id={`map-slot-${m.number}`}
                                      tabIndex={-1}
                                      data-tone="violet"
                                      className="folio-item flex items-start gap-2"
                                    >
                                      <span data-tone="violet" className="law-badge shrink-0">
                                        #{m.number}
                                      </span>
                                      <div className="flex-1 text-base">
                                        <span className="font-bold text-ink">
                                          {m.title}
                                        </span>
                                        {m.reward && m.reward.length > 0 && (
                                          <span className="ml-1.5 text-sm text-ink-soft">
                                            ({m.reward.join(", ")})
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                              {hasNonSchematicSlot && (
                                <p data-tone="violet" className="law-badge w-full py-2 font-serif text-sm">
                                  This location is not on the Treasure Hunt map. Use the full 26-slot map below to find where it goes.
                                </p>
                              )}
                              <PerfectIvaliceSvg highlightSlots={highlightSlots} />
                              <details
                                open={hasNonSchematicSlot}
                                className="folio-recess text-sm"
                              >
                                <summary className="flex min-h-10 cursor-pointer items-center px-3 py-2 font-display text-xs font-bold uppercase tracking-wider text-ink">
                                  Show full 26-slot numbered Ivalice reference map
                                </summary>
                                <div className="px-3 pb-3">
                                  <img
                                    src={mapGif}
                                    width={240}
                                    height={354}
                                    loading="lazy"
                                    decoding="async"
                                    alt="Numbered 26-slot Final Fantasy Tactics Advance World Map"
                                    className="mx-auto max-w-full rounded-[4px] border border-brass"
                                  />
                                </div>
                              </details>
                            </div>
                          </Panel>
                        )}

                        {blueNames.length > 0 && (
                          <Panel
                            headingLevel="h4"
                            title="Blue Magic Now Available"
                            icon={<BlueMagicIcon className="h-4 w-4" />}
                            border={TRACKER_PALETTE[TRACKER_COLOR.blueMagic].border}
                            buttonColor={TRACKER_PALETTE[TRACKER_COLOR.blueMagic].button}
                            tone={TRACKER_COLOR.blueMagic}
                            open={!!panelView[`panel:${b.key}:blueNow`]}
                            onToggle={() => togglePanel(`panel:${b.key}:blueNow`)}
                            right={
                              <div className="w-full sm:w-auto sm:min-w-[180px]">
                                <ProgressBar
                                  label="Blue Magic"
                                  done={blueDoneLocal}
                                  total={blueNames.length}
                                  color={TRACKER_COLOR.blueMagic}
                                />
                              </div>
                            }
                          >
                            <ul className="space-y-2">
                              {blueNames.map((name) => {
                                const entry = blueMagicByName.get(name);
                                return entry ? (
                                  <BlueMagicRow
                                    key={name}
                                    entry={entry}
                                    isChecked={!!checked[blueKeyByName.get(name) ?? ""]}
                                    setCheck={setCheck}
                                  />
                                ) : null;
                              })}
                            </ul>
                          </Panel>
                        )}

                        {capNames.length > 0 && (
                          <Panel
                            headingLevel="h4"
                            title="Capturable Monsters Now Available"
                            icon={<CaptureNetIcon className="h-4 w-4" />}
                            border={TRACKER_PALETTE[TRACKER_COLOR.captures].border}
                            buttonColor={TRACKER_PALETTE[TRACKER_COLOR.captures].button}
                            tone={TRACKER_COLOR.captures}
                            open={!!panelView[`panel:${b.key}:capNow`]}
                            onToggle={() => togglePanel(`panel:${b.key}:capNow`)}
                            right={
                              <div className="w-full sm:w-auto sm:min-w-[180px]">
                                <ProgressBar
                                  label="Captures"
                                  done={capDoneLocal}
                                  total={capNames.length}
                                  color={TRACKER_COLOR.captures}
                                />
                              </div>
                            }
                          >
                            <ul className="space-y-2">
                              {capNames.map((monster) => {
                                const entry = captureByMonster.get(monster);
                                return entry ? (
                                  <CaptureRow
                                    key={monster}
                                    entry={entry}
                                    isChecked={!!checked[capKeyByMonster.get(monster) ?? ""]}
                                    setCheck={setCheck}
                                  />
                                ) : null;
                              })}
                            </ul>
                          </Panel>
                        )}

                        {b.key === "post-022" && b.specialMissions && (
                          <SpecialMissionSection ids={b.specialMissions} storyCompleted={storyCompleted} />
                        )}

                        {b.kind === "between" && quest.length > 0 && (
                          <Panel
                            headingLevel="h4"
                            title="Side Missions Now Available"
                            icon={<PubMissionScrollIcon className="h-4 w-4" />}
                            border={TRACKER_PALETTE[TRACKER_COLOR.sidequests].border}
                            buttonColor={TRACKER_PALETTE[TRACKER_COLOR.sidequests].button}
                            tone={TRACKER_COLOR.sidequests}
                            open={!!panelView[`panel:${b.key}:sideNow`]}
                            onToggle={() => togglePanel(`panel:${b.key}:sideNow`)}
                            right={
                              <div className="w-full sm:w-auto sm:min-w-[180px]">
                                <ProgressBar
                                  label="Sidequests"
                                  done={questDoneLocal}
                                  total={quest.length}
                                  color={TRACKER_COLOR.sidequests}
                                />
                              </div>
                            }
                          >
                            <ul className="space-y-2.5 text-sm">
                              {quest.map((num) => (
                                <SideMissionRow
                                  key={num}
                                  num={num}
                                  mission={missionByNumber.get(num)}
                                  isChecked={!!checked[questKeyByNumber.get(num) ?? ""]}
                                  acqMask={missionAcquisitionMask(num, checked)}
                                  setCheck={setCheck}
                                  chronologicallyAvailable={chapterMissionSet.has(num)}
                                  showMonsterSystems={b.key !== "post-001"}
                                />
                              ))}
                            </ul>
                          </Panel>
                        )}

                        {b.key !== "post-022" && b.specialMissions && (
                          <SpecialMissionSection ids={b.specialMissions} storyCompleted={storyCompleted} />
                        )}

                        {(["permanent", "recommended", "conditional", "optional"] as const).map(
                          (group) => {
                            const groupGoals = localAcquisitionsByGroup[group];
                            if (groupGoals.length === 0) return null;
                            if (
                              playstyle === "story" &&
                              group !== "permanent" &&
                              !groupGoals.some((goal) => goal.missability === "permanent")
                            ) {
                              return null;
                            }
                            const presentation = acquisitionGroupPresentation[group];
                            const subtitle =
                              group === "permanent"
                                ? "These can become permanently unavailable. Complete them before their cutoff points."
                                : group === "recommended"
                                  ? "Strong gear opportunities to grab while you are here."
                                  : group === "conditional"
                                    ? "Read these before finishing the mission; later chances are layout-dependent or limited."
                                    : "Optional goals with guaranteed shop or repeatable clan alternatives.";
                            const panelKey = `panel:${b.key}:acquisitions:${group}`;
                            return (
                              <Panel
                                key={`${b.key}-${group}`}
                                headingLevel="h4"
                                title={presentation.chapterTitle}
                                subtitle={subtitle}
                                icon={<LawCardsIcon className="h-4 w-4" />}
                                border={presentation.border}
                                buttonColor={presentation.button}
                                tone={presentation.tone}
                                open={!!panelView[panelKey]}
                                onToggle={() => togglePanel(panelKey)}
                              >
                                <ul className="space-y-2" aria-label={presentation.chapterTitle}>
                                  {groupGoals.map((goal) => (
                                    <ChapterAcquisitionRow
                                      key={goal.id}
                                      goal={goal}
                                      missionNumbers={chapterMissionNumbers}
                                      done={!!checked[goalKey(goal)]}
                                      setCheck={setCheck}
                                      onJumpToMission={navigateToMission}
                                    />
                                  ))}
                                </ul>
                              </Panel>
                            );
                          },
                        )}

                        {/* Live Pre-Cutoff Gate ("Before You Leave / Safe to Advance?") */}
                        {stopCutoffEval && (
                          <Suspense fallback={null}>
                            <LazyPreCutoffGateCard
                              evaluation={stopCutoffEval}
                              setCheck={setCheck}
                              onJumpToMission={navigateToMission}
                            />
                          </Suspense>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
              </div>

              {/* Thumb-Friendly Sticky Focus Mode Navigation Bar */}
              {focusMode && focusedStop && (
                <nav
                  aria-label="Focus mode step controls"
                  className="focus-sticky-nav flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={focusedStopIndex <= 0}
                      onClick={handlePrevStep}
                      className="clan-btn-secondary min-h-12 flex-1 sm:flex-initial"
                    >
                      <span>← Prev</span>
                    </button>
                    <button
                      type="button"
                      disabled={focusedStopIndex >= focusSequence.length - 1}
                      onClick={handleNextStep}
                      className="clan-btn-secondary min-h-12 flex-1 sm:flex-initial"
                    >
                      <span>Skip →</span>
                    </button>
                  </div>

                  <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center">
                    {focusedStopGateEval && !focusedStopGateEval.isSafeToAdvance && (
                      <span
                        data-tone={
                          focusedStopGateEval.gate.isHardPointOfNoReturn ||
                          focusedStopGateEval.permanentRemainingCount > 0
                            ? "red"
                            : "copper"
                        }
                        className="law-badge justify-center py-1"
                      >
                        Cutoff: {focusedStopGateEval.remainingItems.length} left
                      </span>
                    )}
                    <button
                      type="button"
                      data-tone="emerald"
                      onClick={handleCompleteStepAndAdvance}
                      className="clan-btn min-h-12 px-4 text-sm"
                    >
                      <span>
                        {focusedStopIndex >= focusSequence.length - 1
                          ? "Complete Final Step"
                          : "Complete Step & Advance →"}
                      </span>
                    </button>
                  </div>
                </nav>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Accessible Import Confirmation Dialog */}
      <AccessibleDialog
        open={pendingImport !== null}
        onClose={() => setPendingImport(null)}
        title="Restore Progress Backup?"
        description={
          pendingImport
            ? `Replace your current checklist (${Object.keys(checked).length} checked) with ${pendingImport.fileName} (${Object.keys(pendingImport.parsed.checked).length} checked).`
            : undefined
        }
        maxWidthClass="max-w-md"
      >
        {pendingImport && (
          <div className="space-y-4">
            <p className="text-base text-ink-soft">
              {user
                ? "Because you are signed in to your cloud account, loading this backup file will replace your synced cloud progress too."
                : "This replaces the progress saved on this device with your backup file."}
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                data-autofocus=""
                onClick={() => setPendingImport(null)}
                className="clan-btn-secondary"
              >
                Cancel
              </button>
              <button
                type="button"
                data-tone="blue"
                onClick={confirmImportSave}
                className="clan-btn"
              >
                Replace progress
              </button>
            </div>
          </div>
        )}
      </AccessibleDialog>

      {/* Accessible Delete Confirmation Dialog */}
      <AccessibleDialog
        open={clearDialogOpen}
        onClose={() => setClearDialogOpen(false)}
        title="Clear Saved Progress?"
        description="This removes all checked missions, Blue Magic, captures, rare gear goals, and open section settings saved on this device."
        maxWidthClass="max-w-md"
      >
        <div className="space-y-4">
          <p className="text-base text-ink-soft">
            Consider saving a backup file first. If you are signed in to your cloud account, clearing
            this checklist will also clear your synced cloud progress unless you sign out first.
          </p>
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              data-autofocus=""
              onClick={() => setClearDialogOpen(false)}
              className="clan-btn-secondary"
            >
              Cancel
            </button>
            <button
              type="button"
              data-tone="red"
              onClick={confirmClearProgress}
              className="clan-btn"
            >
              Yes, clear progress
            </button>
          </div>
        </div>
      </AccessibleDialog>

      {/* Global Ctrl+K Command Palette (sticky lazy mount preserves search index across opens) */}
      {paletteEverOpened && (
        <Suspense
          fallback={
            paletteOpen ? (
              <div role="status" className="sr-only">
                Opening search…
              </div>
            ) : null
          }
        >
          <LazyCommandPalette
            open={paletteOpen}
            onClose={closePalette}
            missions={numberedMissions}
            blocks={ROUTE_STOPS}
            blueMagic={BLUE_MAGIC_REF}
            captures={CAPTURE_REF}
            mapPlacements={MAP_PLACEMENTS}
            revealLateBosses={storyCompleted}
            onSelectMission={navigateToMission}
            onSelectBlock={navigateToBlock}
            onSelectMapPlacement={navigateToMapPlacement}
            onSelectGoal={navigateToGoal}
            onSelectEncyclopedia={navigateToEncyclopedia}
            onSelectBlueMagic={navigateToBlueMagic}
            onSelectCapture={navigateToCapture}
          />
        </Suspense>
      )}
    </>
  );
};

export default FFTAProgressionGuide;

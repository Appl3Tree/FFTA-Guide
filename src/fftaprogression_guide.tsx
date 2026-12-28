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
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Compass,
  Download,
  MapPin,
  Search,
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
  type BlueRef,
  type CapRef,
  type QuestRef,
} from "./data/guide";
import { AccessibleDialog } from "./components/AccessibleDialog";
import type { EncyclopediaTab } from "./components/EncyclopediaView";
import { PerfectIvaliceSvg } from "./components/PerfectIvaliceSvg";
import { ThemeToggle } from "./components/ThemeToggle";

const LazyEncyclopediaView = lazy(() =>
  import("./components/EncyclopediaView").then((m) => ({ default: m.EncyclopediaView })),
);
const LazyCommandPalette = lazy(() =>
  import("./components/CommandPalette").then((m) => ({ default: m.CommandPalette })),
);
const LazyMissionEnemyDossiers = lazy(() =>
  import("./components/InlineDossiers").then((m) => ({ default: m.MissionEnemyDossiers })),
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

const STORAGE_KEY_EXPANDED = "fftaProgress.expanded";
const STORAGE_KEY_VIEW = "fftaProgress.view";
const INITIAL_GLOBAL_MISSIONS_CAP = 60;
const SCHEMATIC_SLOTS = new Set([2, 4, 5, 6, 8, 12, 13, 14, 17, 18, 19, 22, 23, 24, 25]);
const CHECKBOX_FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:focus-visible:outline-amber-300";

const keyify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");
const pct = (a: number, b: number) => (b === 0 ? 0 : Math.round((a / b) * 100));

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
  const parts = paragraph.split(/\*([^*]+)\*/g);
  return parts.map((segment, index) =>
    index % 2 === 1 ? (
      <em
        key={`${keyPrefix}-em-${index}`}
        className="font-medium not-italic text-indigo-950 underline decoration-indigo-300/70 underline-offset-2 dark:text-amber-200 dark:decoration-amber-500/50"
      >
        {segment}
      </em>
    ) : (
      <React.Fragment key={`${keyPrefix}-tx-${index}`}>{segment}</React.Fragment>
    ),
  );
}

function renderStrategyBlocks(strategy: string, missionNumber: number): React.ReactNode {
  const paragraphs = strategy
    .trim()
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
  return paragraphs.map((paragraph, index) => (
    <p key={`strat-${missionNumber}-${index}`} className="text-sm leading-relaxed text-stone-800 dark:text-slate-200">
      {renderStrategyParagraph(paragraph, `strat-${missionNumber}-${index}`)}
    </p>
  ));
}

const LATE_STORY_TACTICAL_PREVIEW: Readonly<Record<number, string>> = {
  17: "Party of 6 vs. mostly physical Bangaa & Humans plus one Bishop with Return Magic. Eliminate the Bishop first, then focus the Gladiator and Dragoon with magic.",
  18: "Two-part battle: Battle 1 ends automatically after ~2 rounds via Red Card (rush thieves immediately for Bangaa Helm / Maximillian / Save the Queen). Battle 2: cast Protect & Shell, control Vampires (watch LV? S-Flare ones-digit levels), and focus-fire the Totema.",
  19: "Party of 6 vs. all-Viera clan. Equip instant-KO protection against the Assassin (Shadowbind / Last Breath), disable the Sniper (Aim: Armor / Aim: Weapon) early, steal the Red Mage's Madu to remove Doublecast, and spread out against Summoner Madeen.",
  20: "Two-part battle in a tight arena. Battle 1: watch Bonecrusher/Strikeback reactions, steal hidden Materia Blade from the Mog Knight and Life Crosier from the Alchemist (removes Death). Battle 2: solo Marche survival for 5 turns — keep maximum distance to avoid close-range Omega.",
  21: "Split 3 units on each flank. Neutralize the Juggler (steal knife), ban Color Magic or Skills with Law Cards to cripple the Blue Mage and Giga Flare Sage, and avoid lining up against White Monk Earth Render.",
  22: "Advance front-to-back: burst the Coeurl (Blaster petrify) first, check unit levels against Jawbreaker's LV3 Def-Less / LV5 Death, cleanse Big Malboro's Bad Breath, and capture the Thundrake if you still need it.",
  23: "Hold short of the bridge vs. an all-Viera clan. Neutralize the fast Ninja-Tabi Assassin first (Last Breath), steal the rare Silver Coat from the Summoner before finishing the boss, and spread out against Madeen.",
  24: "Point of No Return for Ezel's Reconciliation — recruit Ezel first! Items stolen inside #024 are NOT kept after the credits. Three consecutive battles: burst the first boss with White Mage support; ignore the Deph summons in Battle 2 and focus-fire the boss; focus-fire the final boss in Battle 3 while watching Lawshift and Wicca (Omega/Alpha).",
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
    border: "border-stone-300 dark:border-slate-700",
    text: "text-stone-900 dark:text-slate-100",
    rowBg: "bg-[#fcfaf5] dark:bg-slate-900/50",
    headerBg: "bg-stone-100/90 dark:bg-slate-800/80",
  },
  green: {
    border: "border-emerald-600/40",
    text: "text-emerald-950 dark:text-emerald-100",
    rowBg: "bg-emerald-50/40 dark:bg-emerald-950/20",
    headerBg: "bg-emerald-100/70 dark:bg-emerald-900/30",
  },
  blue: {
    border: "border-blue-600/40",
    text: "text-blue-950 dark:text-blue-100",
    rowBg: "bg-blue-50/40 dark:bg-blue-950/20",
    headerBg: "bg-blue-100/70 dark:bg-blue-900/30",
  },
  red: {
    border: "border-rose-600/40",
    text: "text-rose-950 dark:text-rose-100",
    rowBg: "bg-rose-50/40 dark:bg-rose-950/20",
    headerBg: "bg-rose-100/70 dark:bg-rose-900/30",
  },
  amber: {
    border: "border-amber-600/40",
    text: "text-amber-950 dark:text-amber-100",
    rowBg: "bg-amber-50/40 dark:bg-amber-950/20",
    headerBg: "bg-amber-100/70 dark:bg-amber-900/30",
  },
  purple: {
    border: "border-violet-600/40",
    text: "text-violet-950 dark:text-violet-100",
    rowBg: "bg-violet-50/40 dark:bg-violet-950/20",
    headerBg: "bg-violet-100/70 dark:bg-violet-900/30",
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
    <div className={`overflow-x-auto rounded-lg border ${borderCls}`}>
      <table className="w-full min-w-[300px] table-auto border-separate border-spacing-0 text-sm">
        {title && (
          <caption className={`border-b border-stone-300/70 px-3 py-2 text-center text-sm font-semibold dark:border-slate-700/70 ${textCls} ${headerBgCls}`}>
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
                  "border-b border-r border-stone-300/70 px-3 py-2 text-left text-sm font-semibold last:border-r-0 dark:border-slate-700/70",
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
                        "min-w-0 break-words whitespace-normal border-b border-r border-stone-200/80 px-3 py-2 align-top last:border-r-0 dark:border-slate-700/60",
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
    <div className={`mb-3 overflow-hidden rounded-xl border ${d.border} ${className}`}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={contentId}
        onClick={toggle}
        className={`flex min-h-10 w-full items-center justify-between px-4 py-2.5 text-left text-sm font-semibold ${d.text} ${d.headerBg} transition-colors hover:brightness-95 dark:hover:brightness-125 ${CHECKBOX_FOCUS_RING}`}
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
    <span
      className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-xs font-medium ring-1 ring-stone-950/10 dark:ring-white/10 ${TRACKER_PALETTE[color].badge}`}
    >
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
  const percent = pct(done, total);
  const max = Math.max(total, 1);
  return (
    <div className="text-xs">
      <div className="mb-1 flex flex-wrap items-end justify-between gap-1">
        <span className="font-medium text-stone-800 dark:text-slate-200">{label}</span>
        <span className="text-stone-600 dark:text-slate-400">
          {done}/{total} ({percent}%)
        </span>
      </div>
      <progress
        className={`ffta-progress ${TRACKER_PALETTE[color].text}`}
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
  border,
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
  const panelBackground =
    tone === "neutral" ? "bg-[#fcfaf5] dark:bg-slate-800/80" : TRACKER_PALETTE[tone].panel;

  return (
    <div
      id={id}
      tabIndex={id ? -1 : undefined}
      className={`rounded-2xl border-l-4 p-2.5 ring-1 ring-stone-950/10 transition-colors sm:p-3.5 dark:ring-white/10 ${border} ${panelBackground}`}
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <HeadingTag className="font-bold text-stone-900 dark:text-slate-100">{title}</HeadingTag>
          {subtitle && (
            <p className="mt-0.5 text-xs text-stone-700 dark:text-slate-300">{subtitle}</p>
          )}
        </div>
        <div className="flex w-full items-center justify-between gap-2 sm:w-auto sm:justify-end">
          {right}
          <button
            type="button"
            aria-expanded={open}
            aria-controls={contentId}
            aria-label={`${open ? "Hide" : "Show"} ${title}`}
            className={`${buttonColor} min-h-10 min-w-16 shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium text-white ${CHECKBOX_FOCUS_RING}`}
            onClick={onToggle}
          >
            {open ? "Hide" : "Show"}
          </button>
        </div>
      </div>
      <div id={contentId} hidden={!open}>
        {open && <div className="mt-3">{children}</div>}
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
      className={`min-w-0 rounded-xl border ${colors.cardBorder} bg-white p-2.5 dark:bg-slate-800/90`}
    >
      <div className="flex min-w-0 items-start gap-2.5">
        <input
          id={inputId}
          type="checkbox"
          className={`mt-1 h-5 w-5 shrink-0 ${colors.accent} ${CHECKBOX_FOCUS_RING}`}
          checked={done}
          onChange={(event) => setCheck(goalKey(goal), event.currentTarget.checked)}
          aria-label={`${copy.label}: ${obtainedAction} ${goal.item}`}
        />
        <div className="min-w-0 flex-1 text-sm text-stone-800 dark:text-slate-200">
          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
            <label
              htmlFor={inputId}
              className="min-w-0 cursor-pointer font-semibold text-stone-950 dark:text-slate-100"
            >
              {goal.item}
            </label>
            {showPriority && <Tag color={presentation.color}>{copy.label}</Tag>}
          </div>
          <p className="mt-1 text-sm leading-5 text-stone-700 dark:text-slate-300">
            {copy.instruction}
          </p>
          {copy.note && (
            <p className="mt-1 text-xs leading-5 text-stone-600 dark:text-slate-400">{copy.note}</p>
          )}
          <Suspense fallback={null}>
            <LazyMissionEquipmentDossiers item={goal.item} compact />
          </Suspense>
          {copy.expandable && (
            <details className="mt-2 text-xs leading-5 marker:text-stone-500">
              <summary className="inline-flex min-h-10 w-fit cursor-pointer items-center rounded-sm py-1 font-medium text-indigo-800 underline decoration-indigo-300 underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:text-amber-300 dark:decoration-amber-600 dark:focus-visible:outline-amber-300">
                {goal.kind === "capture" || goal.kind === "blue-magic"
                  ? "Available encounters and details"
                  : copy.otherOpportunities.length
                    ? "Other opportunities and details"
                    : "More details"}
              </summary>
              <div className="mt-1 space-y-2 border-l-2 border-stone-300 pl-3 dark:border-slate-600">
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
        "Get Elda's Cup here. Recruit Eldena on a Viera-eligible mission before Caravan Guard (#168) consumes it.",
      lini: "Get The Hero Gaol here. Never discard it — keep it until Lini joins your clan.",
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
            className={`rounded-lg border-l-2 ${presentation.border} pl-2.5`}
            aria-label={titleFor(group, groupGoals)}
          >
            <p className={`mb-1 text-xs font-semibold ${headingColor}`}>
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
        <div role="group" aria-label="Recruitment preparation" className="rounded-lg border-l-2 border-amber-600 pl-2.5">
          <p className="mb-1 text-xs font-semibold text-amber-900 dark:text-amber-300">
            Recruitment preparation
          </p>
          <ul className="space-y-1 text-xs leading-5 text-stone-700 dark:text-slate-300">
            {preparations.map(({ goal, source }) => (
              <li key={`prep-${missionNumber}-${goal.id}-${source.recordId}`}>
                <span className="font-semibold">{goal.item}:</span> {recruitmentPreparation(goal)}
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
    <li className={`rounded-xl border ${colors.cardBorder} bg-white p-2.5 dark:bg-slate-800/90`}>
      <div className="flex min-w-0 items-start gap-2.5">
        <input
          id={inputId}
          type="checkbox"
          className={`mt-1 h-5 w-5 shrink-0 ${colors.accent} ${CHECKBOX_FOCUS_RING}`}
          checked={done}
          onChange={(event) => setCheck(goalKey(goal), event.currentTarget.checked)}
          aria-label={`${copy.label}: ${obtainedAction} ${goal.item}`}
        />
        <div className="min-w-0 flex-1 text-sm">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <label
              htmlFor={inputId}
              className="min-w-0 cursor-pointer font-semibold text-stone-950 dark:text-slate-100"
            >
              {goal.item}
            </label>
            <Tag color={presentation.color}>{copy.label}</Tag>
          </div>
          <p className="mt-1 text-xs leading-5 text-stone-700 dark:text-slate-300">
            {copy.instruction}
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
  const cardBorder = TRACKER_PALETTE[TRACKER_COLOR.blueMagic].cardBorder;
  const clans = entry.sources.filter((s) => s.type === "Clan");
  const missions = entry.sources.filter((s) => s.type === "Mission");
  const turfs = entry.sources.filter((s) => s.type === "Turf");

  const body = (
    <>
      {entry.desc && (
        <div className="mt-0.5 text-sm text-stone-800 dark:text-slate-200">{entry.desc}</div>
      )}
      <div className="mt-1 space-y-1 text-xs text-stone-700 dark:text-slate-300">
        <div>
          <span className="font-semibold text-stone-900 dark:text-slate-100">From:</span>{" "}
          {entry.from.join(", ")}
        </div>
        {clans.length > 0 && (
          <div>
            <span className="font-semibold text-stone-900 dark:text-slate-100">Clans:</span>{" "}
            {clans.map((s) => s.name).join(", ")}
          </div>
        )}
        {missions.length > 0 && (
          <div>
            <span className="font-semibold text-stone-900 dark:text-slate-100">Missions:</span>{" "}
            {missions.map((s) => s.name).join(", ")}
          </div>
        )}
        {turfs.length > 0 && (
          <div>
            <span className="font-semibold text-stone-900 dark:text-slate-100">Turf Defense:</span>{" "}
            {turfs.map((s) => s.name).join(", ")}
          </div>
        )}
        {entry.notes && (
          <div className="italic text-stone-700 dark:text-slate-300">{entry.notes}</div>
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
      className={`rounded-xl border bg-white p-2.5 whitespace-pre-line dark:bg-slate-800/90 ${cardBorder}`}
    >
      <div className="flex items-start gap-2.5">
        <input
          id={inputId}
          type="checkbox"
          className={`mt-1 h-4 w-4 shrink-0 accent-blue-600 dark:accent-blue-400 ${CHECKBOX_FOCUS_RING}`}
          checked={isChecked}
          onChange={() => setCheck(storeKey)}
          aria-label={`Learn ${entry.name}`}
        />
        <div className="min-w-0 flex-1">
          <label
            htmlFor={inputId}
            className="block w-fit cursor-pointer select-none font-semibold text-blue-800 dark:text-blue-300"
          >
            {entry.name}{" "}
            <span className="text-xs font-normal text-stone-600 dark:text-slate-400">
              MP {entry.mp}
            </span>
          </label>
          {isChecked ? (
            <details className="mt-1">
              <summary className="inline-flex min-h-9 cursor-pointer items-center text-xs font-medium text-indigo-800 underline underline-offset-2 dark:text-amber-300">
                Show spell sources &amp; enemy dossier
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
  const cardBorder = TRACKER_PALETTE[TRACKER_COLOR.captures].cardBorder;

  const body = (
    <>
      <div className="mt-1 space-y-1 text-xs text-stone-800 dark:text-slate-200">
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
                <li key={m}>{m}</li>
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
                  <span className="text-stone-600 dark:text-slate-400">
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
                  <span className="text-stone-600 dark:text-slate-400">
                    (Affection +{e.aff})
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      {entry.notes && (
        <div className="mt-1 text-xs italic text-stone-700 dark:text-slate-300">
          {entry.notes}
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
      className={`rounded-xl border bg-white p-2.5 whitespace-pre-line dark:bg-slate-800/90 ${cardBorder}`}
    >
      <div className="flex items-start gap-2.5">
        <input
          id={inputId}
          type="checkbox"
          className={`mt-1 h-4 w-4 shrink-0 accent-emerald-600 dark:accent-emerald-400 ${CHECKBOX_FOCUS_RING}`}
          checked={isChecked}
          onChange={() => setCheck(storeKey)}
          aria-label={`Capture ${entry.monster}`}
        />
        <div className="min-w-0 flex-1">
          <label
            htmlFor={inputId}
            className="block w-fit cursor-pointer select-none font-semibold text-emerald-800 dark:text-emerald-300"
          >
            {entry.monster}{" "}
            <span className="text-xs font-normal text-stone-600 dark:text-slate-400">
              ({entry.family})
            </span>
          </label>
          {isChecked ? (
            <details className="mt-1">
              <summary className="inline-flex min-h-9 cursor-pointer items-center text-xs font-medium text-indigo-800 underline underline-offset-2 dark:text-amber-300">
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
      <span className="font-semibold text-stone-900 dark:text-slate-100">{l}:</span> {v}
    </div>
  ) : null;
}

function BulletList({ l, a }: { l: string; a?: string[] }) {
  return a && a.length > 0 ? (
    <div>
      <div className="font-semibold text-stone-900 dark:text-slate-100">{l}:</div>
      <ul className="list-inside list-disc">
        {a.map((s, i) => (
          <li key={`${l}-${i}-${s}`}>{s}</li>
        ))}
      </ul>
    </div>
  ) : null;
}

const GlobalMissionRow = memo(function GlobalMissionRow({
  mission,
  isChecked,
  acqMask,
  setCheck,
}: {
  mission: QuestRef;
  isChecked: boolean;
  acqMask: string;
  setCheck: (key: string, next?: boolean) => void;
}) {
  const inputId = useId();
  const storeKey = questKeyByNumber.get(mission.number) ?? keyify(`quest-global:${mission.number}`);
  const cardBorder = TRACKER_PALETTE[TRACKER_COLOR.missions].cardBorder;
  const itemDossierNames = missionItemDossierNamesByNumber.get(mission.number);

  const detailsBody = (
    <>
      <div className="mt-1 flex flex-wrap gap-1.5 text-xs text-stone-600 dark:text-slate-400">
        <span>{mission.type}</span>
        {mission.location && <span>· {mission.location}</span>}
        {mission.difficulty && <span>· {mission.difficulty}</span>}
        {mission.cost && <span>· Fee: {mission.cost}</span>}
        {mission.dispatch_time && <span>· Dispatch: {mission.dispatch_time}</span>}
      </div>
      {mission.description && (
        <div className="mt-1 text-sm text-stone-800 dark:text-slate-200">{mission.description}</div>
      )}
      <div className="mt-1.5 space-y-1 text-xs text-stone-800 dark:text-slate-200">
        <KV l="Required Job" v={mission.req_job} />
        <KV l="Forbidden Job" v={mission.forbidden_job} />
        <KV l="Required Skill" v={mission.req_skill} />
        <BulletList l="Prerequisites" a={mission.prerequisites} />
        <BulletList l="Required Items" a={mission.req_items} />
        <BulletList l="Rewards" a={mission.reward} />
        <BulletList l="Enemies" a={mission.enemies} />
      </div>
      <Suspense fallback={null}>
        <LazyMissionEnemyDossiers enemies={mission.enemies} missionNumber={mission.number} />
        <LazyMissionEquipmentDossiers items={itemDossierNames} title="Items & Rewards" />
        <LazyMissionJobDossiers reqJob={mission.req_job} forbiddenJob={mission.forbidden_job} />
      </Suspense>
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
      className={`rounded-xl border bg-white p-2.5 whitespace-pre-line dark:bg-slate-800/90 ${cardBorder}`}
    >
      <div className="flex items-start gap-2.5">
        <input
          id={inputId}
          type="checkbox"
          className={`mt-1 h-4 w-4 shrink-0 accent-amber-600 dark:accent-amber-400 ${CHECKBOX_FOCUS_RING}`}
          checked={isChecked}
          onChange={() => setCheck(storeKey)}
          aria-label={`Mark mission #${String(mission.number).padStart(3, "0")} ${mission.name} complete`}
        />
        <div className="min-w-0 flex-1">
          <label
            htmlFor={inputId}
            className="block w-fit cursor-pointer font-semibold text-amber-900 dark:text-amber-300"
          >
            #{String(mission.number).padStart(3, "0")} — {mission.name}
          </label>
          {isChecked ? (
            <details className="mt-1">
              <summary className="inline-flex min-h-9 cursor-pointer items-center text-xs font-medium text-indigo-800 underline underline-offset-2 dark:text-amber-300">
                Show completed mission details &amp; dossiers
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
}: {
  num: number;
  mission: QuestRef | undefined;
  isChecked: boolean;
  acqMask: string;
  setCheck: (key: string, next?: boolean) => void;
  chronologicallyAvailable: boolean;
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
      <div className="mt-2 space-y-1.5 text-xs text-stone-700 dark:text-slate-300">
        {mission.description && (
          <p className="text-sm leading-relaxed text-stone-800 dark:text-slate-200">
            {mission.description}
          </p>
        )}
        <BulletList l="Prerequisites" a={mission.prerequisites} />
        <KV l="Required Job" v={mission.req_job} />
        <KV l="Forbidden Job" v={mission.forbidden_job} />
        <KV l="Required Skill" v={mission.req_skill} />
        <BulletList l="Required Items" a={mission.req_items} />
        <BulletList l="Rewards" a={mission.reward} />
        <BulletList l="Enemies" a={mission.enemies} />
        <Suspense fallback={null}>
          <LazyMissionEnemyDossiers enemies={mission.enemies} missionNumber={num} />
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
      className="space-y-2 rounded-xl bg-white p-3 ring-1 ring-stone-950/10 dark:bg-slate-800/90 dark:ring-white/10"
    >
      <div className="flex w-full items-start gap-2.5">
        <input
          id={inputId}
          type="checkbox"
          className={`mt-1 h-4 w-4 shrink-0 accent-amber-600 dark:accent-amber-400 ${CHECKBOX_FOCUS_RING}`}
          checked={isChecked}
          onChange={() => setCheck(storeKey)}
          aria-label={labelText}
        />
        <div className="min-w-0 flex-1 text-stone-800 dark:text-slate-200">
          {mission ? (
            <>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <label
                  htmlFor={inputId}
                  className="block w-fit cursor-pointer font-semibold text-stone-950 dark:text-slate-100"
                >
                  #{String(mission.number).padStart(3, "0")} — {mission.name}
                </label>
                <span className="rounded bg-stone-100 px-1.5 py-0.5 text-[11px] font-medium text-stone-700 dark:bg-slate-700 dark:text-slate-200">
                  {mission.type}
                </span>
                {mission.location && (
                  <span className="text-xs text-stone-600 dark:text-slate-400">
                    {mission.location}
                  </span>
                )}
                {mission.difficulty && (
                  <span className="text-xs text-stone-600 dark:text-slate-400">
                    · {mission.difficulty}
                  </span>
                )}
                {mission.cost && (
                  <span className="text-xs text-stone-600 dark:text-slate-400">
                    · {mission.cost}
                  </span>
                )}
                {mission.dispatch_time && (
                  <span className="text-xs font-medium text-indigo-800 dark:text-amber-300">
                    · {mission.dispatch_time}
                  </span>
                )}
              </div>
              {isChecked ? (
                <details className="mt-1">
                  <summary className="inline-flex min-h-9 cursor-pointer items-center text-xs font-medium text-indigo-800 underline underline-offset-2 dark:text-amber-300">
                    Show completed mission details &amp; dossiers
                  </summary>
                  <div className="mt-1">{missionBody}</div>
                </details>
              ) : (
                missionBody
              )}
            </>
          ) : (
            <div className="font-semibold">#{String(num).padStart(3, "0")} — Unknown mission</div>
          )}
        </div>
      </div>
    </li>
  );
});

const titleCase = (value: string) =>
  value
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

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

  const [category = "Progress", ...rest] = key.split("-");
  return { category: titleCase(category), item: titleCase(rest.join(" ") || key) };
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
        if (!paletteOpen && document.querySelector("dialog[open]")) return;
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
      setExpanded((prev) => setSafeKeyTrue(prev, blockKey));
      scrollToElement(`block-${keyify(blockKey)}`);
    },
    [scrollToElement],
  );

  const navigateToMapPlacement = useCallback(
    (blockKey: string, slotNumber: number) => {
      setActiveSurface("walkthrough");
      setSelectedChapter(blockKey);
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
        setExpanded((prev) => setSafeKeyTrue(prev, block.key));
        if (block.kind === "between") {
          setPanelView((prev) => setSafeKeyTrue(prev, `panel:${block.key}:sideNow`));
        }
        scrollToElement(`chapter-mission-${missionNumber}`);
        return;
      }
      setShowAllGlobalMissions(true);
      setPanelView((prev) => setSafeKeyTrue(prev, "panel:global:missions"));
      scrollToElement(`global-mission-${missionNumber}`);
    },
    [scrollToElement],
  );

  const navigateToGoal = useCallback(
    (goal: AcquisitionGoal) => {
      setActiveSurface("walkthrough");
      setPanelView((prev) => setSafeKeyTrue(prev, `panel:global:acquisitions:${goal.group}`));
      scrollToElement(`global-goal-${goal.id}`);
    },
    [scrollToElement],
  );

  const navigateToBlueMagic = useCallback(
    (spellName: string) => {
      setActiveSurface("walkthrough");
      setPanelView((prev) => setSafeKeyTrue(prev, "panel:global:blueMagic"));
      scrollToElement(`global-blue-${keyify(spellName)}`);
    },
    [scrollToElement],
  );

  const navigateToCapture = useCallback(
    (monsterName: string) => {
      setActiveSurface("walkthrough");
      setPanelView((prev) => setSafeKeyTrue(prev, "panel:global:captures"));
      scrollToElement(`global-cap-${keyify(monsterName)}`);
    },
    [scrollToElement],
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
        text: "Exported progress backup to ffta_progress_backup.json.",
      });
    } catch (error) {
      setBackupFeedback({
        tone: "error",
        text: error instanceof Error ? error.message : "Could not export save file.",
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
        throw new Error("Save file exceeds the 1 MB backup size limit.");
      }
      const text = await file.text();
      if (activeUidRef.current !== startUid) {
        setBackupFeedback({
          tone: "error",
          text: "Account changed while reading the backup file. Please retry loading the file.",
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
      setBackupFeedback({
        tone: "error",
        text:
          error instanceof Error
            ? `Failed to load save file: ${error.message}`
            : "Failed to load save file.",
      });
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
      return (
        numStr.includes(q) ||
        String(m.number) === q ||
        m.name.toLowerCase().includes(q) ||
        (m.location?.toLowerCase().includes(q) ?? false) ||
        (m.reward?.some((r) => r.toLowerCase().includes(q)) ?? false) ||
        (m.enemies?.some((e) => e.toLowerCase().includes(q)) ?? false)
      );
    });
  }, [globalMissionQuery]);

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
    <div className="mx-auto w-full transition-colors">
      {/* Ivalice Grimoire Header */}
      <header
        role="banner"
        className="rounded-2xl bg-gradient-to-br from-[#232952] via-[#2f2b5e] to-[#4c2b56] p-5 text-white shadow-md ring-1 ring-amber-200/20 sm:p-6"
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-widest text-amber-200/90">
              Ivalice Clan Ledger · GBA 100% Route
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
              Final Fantasy Tactics Advance
            </h1>
            <p className="mt-1 text-sm text-indigo-100/90">
              300 Missions · Missables &amp; Steals · Blue Magic · Captures · Perfect Ivalice Map · Full Encyclopedia
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={openPalette}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-3 py-1.5 text-sm font-medium text-white backdrop-blur-sm transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
              aria-label="Search guide (Ctrl+K)"
            >
              <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Search</span>
              <kbd className="hidden rounded bg-black/30 px-1.5 py-0.5 text-[11px] font-semibold text-amber-100 sm:inline">
                Ctrl+K
              </kbd>
            </button>
            <ThemeToggle />
            <AuthSyncControl formatProgressKey={formatProgressKey} />
          </div>
        </div>

        {/* Mode Navigation Tabs */}
        <nav
          aria-label="Guide sections"
          className="mt-5 flex flex-wrap items-center gap-2 border-t border-white/15 pt-4"
        >
          <button
            type="button"
            onClick={() => setActiveSurface("walkthrough")}
            aria-current={activeSurface === "walkthrough" ? "page" : undefined}
            className={[
              "inline-flex min-h-10 items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300",
              activeSurface === "walkthrough"
                ? "bg-amber-300 text-stone-950 shadow-sm"
                : "bg-white/10 text-white hover:bg-white/20",
            ].join(" ")}
          >
            <Compass className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Walkthrough &amp; Checklists</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveSurface("encyclopedia")}
            aria-current={activeSurface === "encyclopedia" ? "page" : undefined}
            className={[
              "inline-flex min-h-10 items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300",
              activeSurface === "encyclopedia"
                ? "bg-amber-300 text-stone-950 shadow-sm"
                : "bg-white/10 text-white hover:bg-white/20",
            ].join(" ")}
          >
            <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Encyclopedia{" "}
              <span className="hidden sm:inline">(Bestiary · Items · Jobs · Shops)</span>
            </span>
          </button>
          {nextUncheckedStory && activeSurface === "walkthrough" && (
            <button
              type="button"
              onClick={() => navigateToMission(nextUncheckedStory.num)}
              className="ml-auto inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-amber-300/40 bg-amber-400/15 px-3 py-1.5 text-xs font-semibold text-amber-100 transition-colors hover:bg-amber-400/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
            >
              <span>Resume: {nextUncheckedStory.block.title}</span>
            </button>
          )}
        </nav>
      </header>

      {/* Clan Ledger Backup Toolbar */}
      <div className="mt-4 flex flex-col gap-2 rounded-xl border border-stone-300/80 bg-[#f6f1e6] px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between dark:border-slate-700/80 dark:bg-slate-800/60">
        <div className="text-xs font-medium text-stone-700 dark:text-slate-300">
          Clan Ledger Backup · {questDone}/{questTotal} missions ·{" "}
          {acquisitionProgress.completed.permanent}/{PERMANENT_GOALS.length} missables
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={saveProgressToFile}
            className={`inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 ${CHECKBOX_FOCUS_RING}`}
          >
            <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Save Progress</span>
          </button>
          <button
            type="button"
            onClick={() => loadInputRef.current?.click()}
            className={`inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-indigo-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-800 ${CHECKBOX_FOCUS_RING}`}
          >
            <Upload className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Load Progress</span>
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
            className={`inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-rose-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-800 ${CHECKBOX_FOCUS_RING}`}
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
          className={[
            "mt-2.5 flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium",
            backupFeedback.tone === "error"
              ? "border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200"
              : "border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200",
          ].join(" ")}
        >
          <span>{backupFeedback.text}</span>
          <button
            type="button"
            onClick={() => setBackupFeedback(null)}
            className={`min-h-10 rounded px-2.5 py-1 text-xs underline hover:no-underline ${CHECKBOX_FOCUS_RING}`}
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main Content Surface */}
      {activeSurface === "encyclopedia" ? (
        <div className="mt-4">
          <Suspense
            fallback={
              <div
                role="status"
                className="rounded-2xl border border-stone-300 bg-[#fcfaf5] p-6 text-center text-sm text-stone-700 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300"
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
        <>
          <div className="mt-4 rounded-xl border border-amber-900/15 bg-amber-50/90 px-4 py-3 text-center text-sm text-amber-950 dark:border-slate-700/80 dark:bg-slate-800/80 dark:text-slate-200">
            Check off tasks as you play. Enemy stats, item abilities, and job unlocks open right
            inside each mission card so you never lose your place in the route.
          </div>

          {/* Global Trackers */}
          <div className="mt-4 grid grid-cols-1 gap-3">
            <Panel
              id="global-blue-panel"
              title="Blue Magic Reference"
              subtitle="Equip the Blue Mage support ability Learning (Blue Saber, 400 AP) on any Human job to learn all 20 spells."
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
              subtitle="Only 16 missions appear at the pub at once. Complete or abandon one to make room if the mission you want is missing."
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
              <CollapsibleTwoTables
                title="Repeatable Quest Items (Safe to discard/use)"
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
                  className={`min-h-10 w-full rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-sm text-stone-900 placeholder:text-stone-500 sm:max-w-md dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-400 ${CHECKBOX_FOCUS_RING}`}
                />
                <span role="status" className="text-xs font-medium text-stone-700 dark:text-slate-300">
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
                  />
                ))}
              </ul>
              {!showAllGlobalMissions && filteredGlobalMissions.length > INITIAL_GLOBAL_MISSIONS_CAP && (
                <div className="mt-3 text-center">
                  <button
                    type="button"
                    onClick={() => setShowAllGlobalMissions(true)}
                    className={`inline-flex min-h-10 items-center justify-center rounded-xl border border-amber-700/40 bg-amber-100 px-4 py-2 text-xs font-semibold text-amber-950 hover:bg-amber-200 dark:border-amber-500/40 dark:bg-amber-950/60 dark:text-amber-100 dark:hover:bg-amber-900/60 ${CHECKBOX_FOCUS_RING}`}
                  >
                    Show all {filteredGlobalMissions.length} matching missions
                  </button>
                </div>
              )}
            </Panel>
          </div>

          {/* Global Acquisition Trackers */}
          <div className="mt-3 grid grid-cols-1 gap-3">
            <Panel
              id="global-acquisitions-permanent"
              title="Missables"
              subtitle="These characters, abilities, or items can become permanently unavailable. Complete them before passing their cutoff points."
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

          {/* Chapter Jump Selector (accessible controlled select + Jump button, zero 390px overflow) */}
          <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-lg font-bold text-stone-900 dark:text-slate-100">
              Story &amp; Between-Story Route
            </h2>
            <div className="flex w-full min-w-0 items-center gap-2 sm:w-auto">
              <label
                htmlFor="chapter-jump-select"
                className="shrink-0 text-xs font-medium text-stone-700 dark:text-slate-300"
              >
                Chapter:
              </label>
              <select
                id="chapter-jump-select"
                value={selectedChapter}
                onChange={(event) => setSelectedChapter(event.currentTarget.value)}
                className={`min-h-10 min-w-0 flex-1 max-w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs text-stone-900 sm:w-64 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 ${CHECKBOX_FOCUS_RING}`}
              >
                {ROUTE_STOPS.map((stop) => (
                  <option key={stop.key} value={stop.key}>
                    {stop.title}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => {
                  if (selectedChapter) navigateToBlock(selectedChapter);
                }}
                className={`min-h-10 shrink-0 rounded-lg bg-indigo-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-800 ${CHECKBOX_FOCUS_RING}`}
              >
                Jump
              </button>
            </div>
          </div>

          {/* Walkthrough Blocks */}
          <div className="mt-3 space-y-2.5">
            {ROUTE_STOPS.map((b) => {
              const isOpen = !!expanded[b.key];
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
                  className={`overflow-hidden rounded-2xl ring-1 ring-stone-950/10 transition-colors dark:ring-white/10 ${
                    b.kind === "story"
                      ? TRACKER_PALETTE[TRACKER_COLOR.missions].panel
                      : "bg-white dark:bg-slate-800/80"
                  }`}
                >
                  <h3>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`block-content-${keyify(b.key)}`}
                      className={`flex w-full cursor-pointer items-center justify-between p-4 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-indigo-600 dark:focus-visible:outline-amber-300 ${
                        b.kind === "story"
                          ? "hover:bg-amber-100/70 dark:hover:bg-amber-900/20"
                          : "hover:bg-stone-50 dark:hover:bg-slate-800"
                      }`}
                      onClick={() => toggleBlock(b.key)}
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-base font-bold text-stone-900 sm:text-lg dark:text-slate-100">
                            {b.title}
                          </span>
                          {b.subtitle && (
                            <span className="text-sm font-normal text-stone-600 dark:text-slate-400">
                              ({b.subtitle})
                            </span>
                          )}
                          {highlightSlots.length > 0 && (
                            <Tag color={TRACKER_COLOR.mapPlacements}>
                              <MapPin className="h-3 w-3" aria-hidden="true" />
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
                          {b.kind === "between" && quest.length > 0 && (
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
                          {localAcquisitionsByGroup.recommended.length > 0 && (
                            <Tag color={ACQUISITION_TRACKER_COLOR.recommended}>
                              Recommended {localAcquisitionProgress.completed.recommended}/
                              {localAcquisitionsByGroup.recommended.length}
                            </Tag>
                          )}
                          {localAcquisitionsByGroup.conditional.length > 0 && (
                            <Tag color={ACQUISITION_TRACKER_COLOR.conditional}>
                              Use Caution {localAcquisitionProgress.completed.conditional}/
                              {localAcquisitionsByGroup.conditional.length}
                            </Tag>
                          )}
                          {localAcquisitionsByGroup.optional.length > 0 && (
                            <Tag color={ACQUISITION_TRACKER_COLOR.optional}>
                              Optional {localAcquisitionProgress.completed.optional}/
                              {localAcquisitionsByGroup.optional.length}
                            </Tag>
                          )}
                        </div>
                      </div>
                      {isOpen ? (
                        <ChevronUp
                          className="h-5 w-5 shrink-0 text-stone-500 dark:text-slate-400"
                          aria-hidden="true"
                        />
                      ) : (
                        <ChevronDown
                          className="h-5 w-5 shrink-0 text-stone-500 dark:text-slate-400"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  </h3>

                  <div id={`block-content-${keyify(b.key)}`} hidden={!isOpen}>
                    {isOpen && (
                      <div className="space-y-4 border-t border-stone-200 p-3 sm:p-4 dark:border-slate-700">
                        {b.kind === "story" && (
                          <ul className="space-y-3">
                            {quest.map((num) => {
                              const id = questKeyByNumber.get(num) ?? keyify(`quest-global:${num}`);
                              const q = missionByNumber.get(num);
                              const isChecked = !!checked[id];
                              const tacticalPreview = LATE_STORY_TACTICAL_PREVIEW[num];
                              const gateLateStoryPlot =
                                num >= 17 && !storyCompleted && !isChecked && !!tacticalPreview;

                              return (
                                <li
                                  key={num}
                                  id={`chapter-mission-${num}`}
                                  tabIndex={-1}
                                  className="rounded-xl bg-white p-3.5 ring-1 ring-stone-950/10 dark:bg-slate-800/90 dark:ring-white/10"
                                >
                                  {/* Mission header & completion control ABOVE strategy on every viewport */}
                                  <div className="flex flex-col gap-2 border-b border-stone-200/80 pb-3 sm:flex-row sm:items-center sm:justify-between dark:border-slate-700/80">
                                    <div className="min-w-0">
                                      <h4 className="font-bold text-stone-950 dark:text-slate-100">
                                        {num >= 1
                                          ? `#${String(num).padStart(3, "0")} — ${q?.name ?? b.title}`
                                          : q?.name ?? b.title}
                                      </h4>
                                      {q && (
                                        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-stone-600 dark:text-slate-400">
                                          <span className="rounded bg-amber-100 px-2 py-0.5 font-semibold text-amber-950 dark:bg-amber-950/60 dark:text-amber-200">
                                            {q.type}
                                          </span>
                                          {q.location && <span>Location: {q.location}</span>}
                                          {q.difficulty && <span>· Difficulty: {q.difficulty}</span>}
                                          {q.cost && <span>· Fee: {q.cost}</span>}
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
                                          "inline-flex min-h-10 w-fit shrink-0 select-none items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-semibold ring-1 ring-inset transition-colors",
                                          CHECKBOX_FOCUS_RING,
                                          isChecked
                                            ? "bg-emerald-100 text-emerald-950 ring-emerald-600/40 hover:bg-emerald-200/80 dark:bg-emerald-600/25 dark:text-emerald-100 dark:ring-emerald-400/50 dark:hover:bg-emerald-600/35"
                                            : "bg-stone-200/90 text-stone-900 ring-stone-400/50 hover:bg-stone-300/80 dark:bg-slate-700 dark:text-slate-100 dark:ring-slate-500/50 dark:hover:bg-slate-600",
                                        ].join(" ")}
                                      >
                                        <span
                                          className={[
                                            "inline-flex h-4 w-4 items-center justify-center rounded-full border",
                                            isChecked
                                              ? "border-emerald-600 bg-emerald-600 text-white dark:border-emerald-400 dark:bg-emerald-500"
                                              : "border-stone-500 bg-transparent dark:border-slate-400",
                                          ].join(" ")}
                                        >
                                          {isChecked && <Check className="h-3 w-3" aria-hidden="true" />}
                                        </span>
                                        <span>{isChecked ? "Completed" : "Mark Complete"}</span>
                                      </button>
                                    )}
                                  </div>

                                  {q ? (
                                    <div className="mt-3 text-stone-800 dark:text-slate-200">
                                      {q.description && (
                                        <p className="mb-2 text-xs italic text-stone-600 dark:text-slate-400">
                                          {q.description}
                                        </p>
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
                                            <div className="rounded-xl border border-indigo-300/70 bg-indigo-50/70 p-3 text-sm text-indigo-950 dark:border-indigo-700/60 dark:bg-indigo-950/35 dark:text-indigo-100">
                                              <p className="text-xs font-bold uppercase tracking-wide text-indigo-800 dark:text-amber-300">
                                                Spoiler-Safe Tactical Briefing
                                              </p>
                                              <p className="mt-1 leading-relaxed">
                                                {tacticalPreview}
                                              </p>
                                            </div>
                                            <details className="rounded-xl border border-stone-300/80 bg-[#f7f2e7]/80 p-3 dark:border-slate-700 dark:bg-slate-900/60">
                                              <summary className="inline-flex min-h-10 cursor-pointer items-center text-xs font-semibold text-indigo-800 underline underline-offset-2 dark:text-amber-300">
                                                Reveal full story walkthrough &amp; boss identities
                                              </summary>
                                              <div className="mt-2.5 space-y-2">
                                                {renderStrategyBlocks(q.strategy, num)}
                                              </div>
                                            </details>
                                          </div>
                                        ) : (
                                          <div className="mt-3 space-y-2">
                                            {renderStrategyBlocks(q.strategy, num)}
                                          </div>
                                        ))}

                                      <div className="mt-3 space-y-1 text-xs text-stone-700 dark:text-slate-300">
                                        <BulletList l="Prerequisites" a={q.prerequisites} />
                                        {!(num === 24 && gateLateStoryPlot) && (
                                          <BulletList l="Rewards" a={q.reward} />
                                        )}
                                        {!(num === 24 && gateLateStoryPlot) && (
                                          <BulletList l="Enemies" a={q.enemies} />
                                        )}
                                      </div>

                                      {num === 24 && gateLateStoryPlot ? (
                                        <details className="mt-2.5 rounded-xl border border-stone-300/80 bg-[#f7f2e7]/80 p-2.5 dark:border-slate-700 dark:bg-slate-900/60">
                                          <summary className="inline-flex min-h-10 cursor-pointer items-center text-xs font-semibold text-indigo-800 underline underline-offset-2 dark:text-amber-300">
                                            Reveal #024 enemy &amp; final-boss dossiers
                                          </summary>
                                          <div className="mt-2">
                                            <Suspense fallback={null}>
                                              <LazyMissionEnemyDossiers
                                                enemies={q.enemies}
                                                missionNumber={num}
                                              />
                                            </Suspense>
                                          </div>
                                        </details>
                                      ) : (
                                        <Suspense fallback={null}>
                                          <LazyMissionEnemyDossiers
                                            enemies={q.enemies}
                                            missionNumber={num}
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

                        {b.placements && b.placements.length > 0 && (
                          <Panel
                            headingLevel="h4"
                            title="World Map Placements (AstroBlue's Perfect Ivalice)"
                            subtitle="Place new symbols on these numbered slots to unlock Galmia Shoes, Mindu Gem, Materia Blade, Gastra Bow, and Zeus Mace in one save."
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
                                      className="flex items-start gap-2 rounded-xl bg-violet-50 p-2.5 ring-1 ring-stone-950/10 dark:bg-violet-950/30 dark:ring-white/10"
                                    >
                                      <span className="min-w-[2.25rem] font-mono font-bold text-violet-800 dark:text-violet-300">
                                        #{m.number}
                                      </span>
                                      <div className="flex-1">
                                        <span className="font-semibold text-stone-900 dark:text-slate-100">
                                          {m.title}
                                        </span>
                                        {m.reward && m.reward.length > 0 && (
                                          <span className="ml-1.5 text-sm text-stone-700 dark:text-slate-300">
                                            ({m.reward.join(", ")})
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                              {hasNonSchematicSlot && (
                                <p className="rounded-xl border border-violet-300/70 bg-violet-50/70 px-3 py-2 text-xs text-violet-950 dark:border-violet-700/60 dark:bg-violet-950/30 dark:text-violet-200">
                                  This chapter places a slot outside the 15-node Treasure Hunt hubs
                                  below — the full 26-slot numbered map is expanded underneath for
                                  exact slot placement.
                                </p>
                              )}
                              <PerfectIvaliceSvg highlightSlots={highlightSlots} />
                              <details
                                open={hasNonSchematicSlot}
                                className="rounded-xl border border-stone-300/80 bg-white/80 text-xs dark:border-slate-700 dark:bg-slate-900/50"
                              >
                                <summary className="flex min-h-10 cursor-pointer items-center px-3 py-2 font-semibold text-stone-800 dark:text-slate-200">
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
                                    className="mx-auto max-w-full rounded-xl ring-1 ring-stone-950/10 dark:ring-white/10"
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

                        {b.kind === "between" && quest.length > 0 && (
                          <Panel
                            headingLevel="h4"
                            title="Side Missions Now Available"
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
                                />
                              ))}
                            </ul>
                          </Panel>
                        )}

                        {(["permanent", "recommended", "conditional", "optional"] as const).map(
                          (group) => {
                            const groupGoals = localAcquisitionsByGroup[group];
                            if (groupGoals.length === 0) return null;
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
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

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
            <p className="text-sm text-stone-700 dark:text-slate-300">
              {user
                ? "Because you are signed in to cloud sync, confirming this import will replace your synced cloud progress as well."
                : "This replaces your current browser progress with the imported backup file."}
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                data-autofocus=""
                onClick={() => setPendingImport(null)}
                className={`min-h-10 rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-800 hover:bg-stone-100 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 ${CHECKBOX_FOCUS_RING}`}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmImportSave}
                className={`min-h-10 rounded-lg bg-indigo-700 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-800 ${CHECKBOX_FOCUS_RING}`}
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
        description="This removes all checked missions, Blue Magic, captures, acquisition goals, and expanded panel states saved in this browser."
        maxWidthClass="max-w-md"
      >
        <div className="space-y-4">
          <p className="text-sm text-stone-700 dark:text-slate-300">
            Consider exporting a backup first. If you are signed in to cloud sync, clearing local
            progress will also sync the empty checklist unless you sign out first.
          </p>
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              data-autofocus=""
              onClick={() => setClearDialogOpen(false)}
              className={`min-h-10 rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-800 hover:bg-stone-100 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 ${CHECKBOX_FOCUS_RING}`}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={confirmClearProgress}
              className={`min-h-10 rounded-lg bg-rose-700 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-800 ${CHECKBOX_FOCUS_RING}`}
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
    </div>
  );
};

export default FFTAProgressionGuide;

import { memo, useMemo, useState } from "react";
import {
  ArrowRight,
  Briefcase,
  ChevronDown,
  Compass,
  KeyRound,
  Shield,
  Skull,
  Sparkles,
  Sword,
  TriangleAlert,
} from "lucide-react";
import type { AcquisitionGoal, AcquisitionPlayerCopy } from "../acquisitions";
import { lookupBestiaryByEnemyString, type BestiaryEntry } from "../data/bestiary";
import { lookupEquipmentByName, type EquipmentEntry } from "../data/equipment";
import { lookupJobsByName, type JobAbility, type JobEntry } from "../data/jobs";

export type MissionEnemyDossiersProps = {
  enemies?: readonly string[];
  enemy?: string;
  missionNumber?: number;
  className?: string;
};

type MatchedEnemy = {
  entry: BestiaryEntry;
  countTag?: string;
};

const CATEGORY_LABEL: Record<BestiaryEntry["category"], string> = {
  monster: "Monster",
  totema: "Totema",
  boss: "Boss",
};

const EnemyDossierDisclosure = memo(function EnemyDossierDisclosure({
  entry,
  countTag,
}: MatchedEnemy) {
  const [isOpen, setIsOpen] = useState(false);
  const blowup = entry.blueMagic ? /\bblowup\b/i.test(entry.blueMagic.spell) : false;

  return (
    <details
      onToggle={(event) => setIsOpen(event.currentTarget.open)}
      className="group rounded-lg border border-stone-300/80 bg-[#fcfaf5] text-xs shadow-xs dark:border-slate-700/80 dark:bg-[#1b2033]"
    >
      <summary className="flex min-h-10 cursor-pointer list-none items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 font-medium text-stone-900 hover:bg-amber-50/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 dark:text-slate-100 dark:hover:bg-slate-800/80 dark:focus-visible:outline-amber-300 [&::-webkit-details-marker]:hidden">
        <div className="flex min-w-0 flex-wrap items-center gap-1.5">
          <span className="font-bold text-stone-950 dark:text-slate-50">{entry.name}</span>
          {countTag && (
            <span className="rounded bg-stone-200 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-stone-800 dark:bg-slate-700 dark:text-slate-200">
              {countTag}
            </span>
          )}
          <span className="text-stone-600 dark:text-slate-300">· {entry.family}</span>
          {entry.category !== "monster" && (
            <span className="rounded-full border border-amber-400/80 bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-950 dark:border-amber-500/60 dark:bg-amber-950/70 dark:text-amber-200">
              {CATEGORY_LABEL[entry.category]}
            </span>
          )}
          {entry.capturable && (
            <span className="rounded-full border border-emerald-400/70 bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-900 dark:border-emerald-600/60 dark:bg-emerald-950/70 dark:text-emerald-200">
              Capturable
            </span>
          )}
          {entry.blueMagic && (
            <span className="rounded-full border border-sky-400/70 bg-sky-100 px-2 py-0.5 text-[11px] font-semibold text-sky-900 dark:border-sky-600/60 dark:bg-sky-950/70 dark:text-sky-200">
              Blue: {entry.blueMagic.spell}
            </span>
          )}
          {entry.missableWarning && (
            <span className="rounded-full border border-rose-400/70 bg-rose-100 px-2 py-0.5 text-[11px] font-semibold text-rose-900 dark:border-rose-600/60 dark:bg-rose-950/70 dark:text-rose-200">
              Missable
            </span>
          )}
        </div>
        <ChevronDown
          className="h-4 w-4 shrink-0 text-stone-600 transition-transform duration-150 group-open:rotate-180 dark:text-slate-300"
          aria-hidden="true"
        />
      </summary>

      {isOpen && (
        <div className="space-y-2 border-t border-stone-200 px-3 py-2.5 text-stone-800 dark:border-slate-700/80 dark:text-slate-200">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-stone-700 dark:text-slate-300">
            <span>
              <strong className="text-stone-900 dark:text-slate-100">Move:</strong> {entry.move}
            </span>
            <span>
              <strong className="text-stone-900 dark:text-slate-100">Jump:</strong> {entry.jump}
            </span>
            {entry.evade !== undefined && (
              <span>
                <strong className="text-stone-900 dark:text-slate-100">Evade:</strong> {entry.evade}
              </span>
            )}
            <span>
              <strong className="text-stone-900 dark:text-slate-100">Capture:</strong>{" "}
              {entry.capturable ? "Yes (Hunter)" : "No"}
            </span>
          </div>

          {(entry.weaknesses.length > 0 ||
            entry.absorbs.length > 0 ||
            entry.nulls.length > 0 ||
            entry.halves.length > 0) && (
            <div className="flex flex-wrap gap-1.5">
              {entry.weaknesses.length > 0 && (
                <span className="rounded-md border border-rose-300 bg-rose-50 px-2 py-0.5 font-medium text-rose-900 dark:border-rose-700/70 dark:bg-rose-950/60 dark:text-rose-200">
                  Weak: {entry.weaknesses.join(", ")}
                </span>
              )}
              {entry.absorbs.length > 0 && (
                <span className="rounded-md border border-emerald-300 bg-emerald-50 px-2 py-0.5 font-medium text-emerald-900 dark:border-emerald-700/70 dark:bg-emerald-950/60 dark:text-emerald-200">
                  Absorbs: {entry.absorbs.join(", ")}
                </span>
              )}
              {entry.nulls.length > 0 && (
                <span className="rounded-md border border-indigo-300 bg-indigo-50 px-2 py-0.5 font-medium text-indigo-900 dark:border-indigo-700/70 dark:bg-indigo-950/60 dark:text-indigo-200">
                  Nulls: {entry.nulls.join(", ")}
                </span>
              )}
              {entry.halves.length > 0 && (
                <span className="rounded-md border border-stone-300 bg-stone-100 px-2 py-0.5 font-medium text-stone-800 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200">
                  Halves: {entry.halves.join(", ")}
                </span>
              )}
            </div>
          )}

          {entry.blueMagic && (
            <div className="rounded-lg border border-sky-300/90 bg-sky-50/90 p-2 dark:border-sky-700/70 dark:bg-sky-950/40">
              <div className="flex flex-wrap items-center gap-1.5">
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
                    Beastmaster Control
                  </span>
                ) : (
                  <span className="rounded-full border border-emerald-400 bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-900 dark:border-emerald-600 dark:bg-emerald-950/80 dark:text-emerald-200">
                    Casts Naturally (Control Optional)
                  </span>
                )}
              </div>
              {entry.blueMagic.note ? (
                <p className="mt-1 leading-relaxed text-sky-950 dark:text-sky-200">
                  {entry.blueMagic.note}
                </p>
              ) : blowup ? (
                <p className="mt-1 leading-relaxed text-sky-950 dark:text-sky-200">
                  Beastmaster Control cannot trigger Blowup. Reduce the enemy&apos;s HP so it casts Blowup on a Blue Mage with Learning equipped.
                </p>
              ) : null}
            </div>
          )}

          {entry.notableSteals && entry.notableSteals.length > 0 && (
            <div>
              <span className="font-semibold text-stone-900 dark:text-slate-100">
                Notable Steals:{" "}
              </span>
              <span>{entry.notableSteals.join(", ")}</span>
            </div>
          )}

          {entry.abilities.length > 0 && (
            <div>
              <span className="font-semibold text-stone-900 dark:text-slate-100">
                Abilities:{" "}
              </span>
              <span>{entry.abilities.join(", ")}</span>
            </div>
          )}

          {entry.missableWarning && (
            <div className="flex items-start gap-1.5 rounded-lg border border-rose-300 bg-rose-50 px-2 py-1.5 text-rose-900 dark:border-rose-700/70 dark:bg-rose-950/50 dark:text-rose-200">
              <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{entry.missableWarning}</span>
            </div>
          )}

          {entry.tacticalTip && (
            <p className="rounded-md border-l-2 border-amber-600 bg-amber-50/70 px-2.5 py-1.5 leading-relaxed text-stone-800 dark:border-amber-400 dark:bg-amber-950/25 dark:text-slate-200">
              <strong className="text-amber-950 dark:text-amber-200">Tactical Tip:</strong>{" "}
              {entry.tacticalTip}
            </p>
          )}
        </div>
      )}
    </details>
  );
});

export const MissionEnemyDossiers = memo(function MissionEnemyDossiers({
  enemies,
  enemy,
  missionNumber,
  className = "",
}: MissionEnemyDossiersProps) {
  const matched = useMemo<MatchedEnemy[]>(() => {
    const seen = new Map<string, MatchedEnemy>();
    const collect = (raw: string) => {
      const entry = lookupBestiaryByEnemyString(raw);
      if (!entry) return;
      const countMatch = raw.match(/\bx\s*(\d+)\b/i);
      const countTag = countMatch ? `x${countMatch[1]}` : undefined;
      const existing = seen.get(entry.id);
      if (!existing) {
        seen.set(entry.id, { entry, countTag });
      } else if (!existing.countTag && countTag) {
        existing.countTag = countTag;
      }
    };
    if (enemy) collect(enemy);
    if (enemies) {
      for (const raw of enemies) collect(raw);
    }
    return [...seen.values()];
  }, [enemy, enemies]);

  if (matched.length === 0) return null;

  const groupLabel =
    missionNumber !== undefined
      ? `Enemy dossiers for mission #${String(missionNumber).padStart(3, "0")}`
      : "Enemy dossiers";

  return (
    <div
      role="group"
      aria-label={groupLabel}
      className={[
        "mt-2.5 rounded-xl border border-stone-300/90 bg-[#f7f2e7]/80 p-2.5",
        "dark:border-slate-700/80 dark:bg-[#141827]/90",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-stone-700 dark:text-amber-200/90">
        <Skull className="h-3.5 w-3.5 text-rose-700 dark:text-rose-400" aria-hidden="true" />
        <span>Enemy Dossiers ({matched.length})</span>
      </div>

      <div className="space-y-1.5">
        {matched.map(({ entry, countTag }) => (
          <EnemyDossierDisclosure key={entry.id} entry={entry} countTag={countTag} />
        ))}
      </div>
    </div>
  );
});

export type MissionEquipmentDossiersProps = {
  items?: readonly string[];
  item?: string;
  title?: string;
  compact?: boolean;
  className?: string;
};

function resolveEquipment(raw: string): EquipmentEntry | undefined {
  const direct = lookupEquipmentByName(raw);
  if (direct) return direct;

  const secretMatch = raw.match(/^Secret Item\s*\(([^)]+)\)/i);
  if (secretMatch) {
    const fromSecret = lookupEquipmentByName(secretMatch[1].trim());
    if (fromSecret) return fromSecret;
  }

  for (const match of raw.matchAll(/\(([^)]+)\)/g)) {
    const candidate = match[1].trim();
    if (!candidate) continue;
    const fromParen = lookupEquipmentByName(candidate);
    if (fromParen) return fromParen;
  }

  const cleaned = raw
    .replace(/\s*\[[^\]]*\]/g, "")
    .replace(/\s*\([^)]*\)/g, "")
    .replace(/\s*x\s*\d+$/i, "")
    .trim();
  if (cleaned && cleaned !== raw) {
    return lookupEquipmentByName(cleaned);
  }
  return undefined;
}

const MISSABLE_BADGE: Record<
  NonNullable<EquipmentEntry["missable"]>,
  { label: string; classes: string }
> = {
  permanent: {
    label: "Missable",
    classes:
      "border-rose-400/80 bg-rose-100 text-rose-900 dark:border-rose-600/70 dark:bg-rose-950/70 dark:text-rose-200",
  },
  conditional: {
    label: "Limited",
    classes:
      "border-amber-400/80 bg-amber-100 text-amber-950 dark:border-amber-500/70 dark:bg-amber-950/70 dark:text-amber-200",
  },
  recommended: {
    label: "Recommended",
    classes:
      "border-teal-400/80 bg-teal-100 text-teal-900 dark:border-teal-600/70 dark:bg-teal-950/70 dark:text-teal-200",
  },
};

const EquipmentDossierDisclosure = memo(function EquipmentDossierDisclosure({
  entry,
  compact,
}: {
  entry: EquipmentEntry;
  compact: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const missableMeta = entry.missable ? MISSABLE_BADGE[entry.missable] : null;

  return (
    <details
      onToggle={(event) => setIsOpen(event.currentTarget.open)}
      className={
        compact
          ? "group w-full text-xs"
          : "group w-full rounded-lg border border-stone-300/80 bg-[#fcfaf5] text-xs shadow-xs sm:w-auto sm:min-w-[230px] sm:flex-1 dark:border-slate-700/80 dark:bg-[#1b2033]"
      }
    >
      <summary
        className={
          compact
            ? "flex min-h-10 cursor-pointer list-none items-center justify-between gap-2 rounded-lg px-2 py-1.5 font-medium text-stone-900 hover:bg-amber-50/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 dark:text-slate-100 dark:hover:bg-slate-800/70 dark:focus-visible:outline-amber-300 [&::-webkit-details-marker]:hidden"
            : "flex min-h-10 cursor-pointer list-none items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 font-medium text-stone-900 hover:bg-amber-50/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 dark:text-slate-100 dark:hover:bg-slate-800/80 dark:focus-visible:outline-amber-300 [&::-webkit-details-marker]:hidden"
        }
      >
        <div className="flex min-w-0 flex-wrap items-center gap-1.5">
          {compact && (
            <Sword
              className="h-3.5 w-3.5 shrink-0 text-amber-800 dark:text-amber-300"
              aria-hidden="true"
            />
          )}
          <span className="font-bold text-stone-950 dark:text-slate-50">{entry.name}</span>
          <span className="rounded bg-stone-200/90 px-1.5 py-0.5 text-[11px] font-medium text-stone-700 dark:bg-slate-800 dark:text-slate-300">
            {entry.category}
          </span>
          {entry.teaches.length > 0 && (
            <span className="rounded-full border border-indigo-300 bg-indigo-100 px-2 py-0.5 text-[11px] font-semibold text-indigo-900 dark:border-indigo-700/70 dark:bg-indigo-950/70 dark:text-indigo-200">
              Teaches {entry.teaches.length}
            </span>
          )}
          {missableMeta && (
            <span
              className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${missableMeta.classes}`}
            >
              {missableMeta.label}
            </span>
          )}
        </div>
        <ChevronDown
          className="h-4 w-4 shrink-0 text-stone-600 transition-transform duration-150 group-open:rotate-180 dark:text-slate-300"
          aria-hidden="true"
        />
      </summary>

      {isOpen && (
        <div
          className={
            compact
              ? "mt-1 space-y-2 border-l-2 border-stone-300 py-1 pl-3 text-stone-800 dark:border-slate-600 dark:text-slate-200"
              : "space-y-2 border-t border-stone-200 px-3 py-2.5 text-stone-800 dark:border-slate-700/80 dark:text-slate-200"
          }
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-stone-900 dark:text-slate-100">Stats:</span>
            <span>{entry.stats}</span>
            {entry.element && (
              <span className="rounded-md border border-sky-300 bg-sky-50 px-1.5 py-0.5 font-semibold text-sky-900 dark:border-sky-700 dark:bg-sky-950/60 dark:text-sky-200">
                Element: {entry.element}
              </span>
            )}
          </div>

          {entry.effects && entry.effects.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-semibold text-stone-900 dark:text-slate-100">Effects:</span>
              {entry.effects.map((effect) => (
                <span
                  key={effect}
                  className="rounded-md border border-amber-300 bg-amber-50 px-1.5 py-0.5 text-amber-950 dark:border-amber-700/70 dark:bg-amber-950/50 dark:text-amber-200"
                >
                  {effect}
                </span>
              ))}
            </div>
          )}

          {entry.teaches.length > 0 && (
            <div>
              <div className="font-semibold text-stone-900 dark:text-slate-100">
                Taught Abilities:
              </div>
              <ul className="mt-1 space-y-1">
                {entry.teaches.map((taught) => (
                  <li
                    key={`${taught.job}-${taught.ability}`}
                    className="flex flex-wrap items-center justify-between gap-2 rounded bg-stone-100 px-2 py-1 dark:bg-slate-800/90"
                  >
                    <span>
                      <strong className="text-indigo-900 dark:text-indigo-200">
                        {taught.job}:
                      </strong>{" "}
                      {taught.ability}
                    </span>
                    <span className="font-mono text-[11px] font-semibold text-stone-700 dark:text-amber-200">
                      {taught.ap} AP
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="space-y-1 border-t border-stone-200/80 pt-1.5 dark:border-slate-700/70">
            {entry.shopTier && (
              <div>
                <strong className="text-stone-900 dark:text-slate-100">Shop:</strong>{" "}
                {entry.shopTier}
              </div>
            )}
            {entry.treasureHunt && (
              <div>
                <strong className="text-stone-900 dark:text-slate-100">Treasure Hunt:</strong>{" "}
                {entry.treasureHunt}
              </div>
            )}
            {entry.rewardPool && (
              <div>
                <strong className="text-stone-900 dark:text-slate-100">Mission Rewards:</strong>{" "}
                {entry.rewardPool}
              </div>
            )}
            {entry.sources.length > 0 && (
              <div>
                <strong className="text-stone-900 dark:text-slate-100">Other Sources:</strong>{" "}
                {entry.sources.join(" · ")}
              </div>
            )}
            {entry.note && (
              <p className="italic text-stone-700 dark:text-slate-300">{entry.note}</p>
            )}
          </div>
        </div>
      )}
    </details>
  );
});

export const MissionEquipmentDossiers = memo(function MissionEquipmentDossiers({
  items,
  item,
  title = "Item & Equipment Dossiers",
  compact = false,
  className = "",
}: MissionEquipmentDossiersProps) {
  const matched = useMemo<EquipmentEntry[]>(() => {
    const seen = new Map<string, EquipmentEntry>();
    const collect = (raw: string) => {
      const entry = resolveEquipment(raw);
      if (entry && !seen.has(entry.id)) {
        seen.set(entry.id, entry);
      }
    };
    if (item) collect(item);
    if (items) {
      for (const raw of items) collect(raw);
    }
    return [...seen.values()];
  }, [item, items]);

  if (matched.length === 0) return null;

  if (compact) {
    return (
      <div
        role="group"
        aria-label={title}
        className={["mt-1.5 space-y-1", className].filter(Boolean).join(" ")}
      >
        {matched.map((entry) => (
          <EquipmentDossierDisclosure key={entry.id} entry={entry} compact />
        ))}
      </div>
    );
  }

  return (
    <div
      role="group"
      aria-label={title}
      className={[
        "mt-2.5 rounded-xl border border-stone-300/90 bg-[#f7f2e7]/80 p-2.5",
        "dark:border-slate-700/80 dark:bg-[#141827]/90",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-stone-700 dark:text-amber-200/90">
        <Sword className="h-3.5 w-3.5 text-amber-800 dark:text-amber-300" aria-hidden="true" />
        <span>
          {title} ({matched.length})
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {matched.map((entry) => (
          <EquipmentDossierDisclosure key={entry.id} entry={entry} compact={false} />
        ))}
      </div>
    </div>
  );
});

export type MissionJobDossiersProps = {
  reqJob?: string;
  forbiddenJob?: string;
  className?: string;
};

type ResolvedJobItem = {
  role: "required" | "forbidden";
  job: JobEntry;
};

function resolveJobsFromRaw(raw?: string): JobEntry[] {
  if (!raw || !raw.trim()) return [];
  const trimmed = raw.trim();
  const direct = lookupJobsByName(trimmed);
  if (direct.length > 0) return direct;

  const stripped = trimmed.replace(/\s*\([^)]*\)/g, "").trim();
  if (stripped && stripped !== trimmed) {
    const byStripped = lookupJobsByName(stripped);
    if (byStripped.length > 0) return byStripped;
  }

  const parts = stripped.split(/[,/]|\bor\b|\band\b/i);
  const collected = new Map<string, JobEntry>();
  for (const part of parts) {
    const token = part.trim();
    if (!token) continue;
    for (const job of lookupJobsByName(token)) {
      if (!collected.has(job.id)) {
        collected.set(job.id, job);
      }
    }
  }
  return [...collected.values()];
}

const ABILITY_TYPE_LABELS: Record<JobAbility["type"], { short: string; classes: string }> = {
  A: {
    short: "Action",
    classes:
      "bg-indigo-100 text-indigo-900 border-indigo-300 dark:bg-indigo-950/70 dark:text-indigo-200 dark:border-indigo-700",
  },
  R: {
    short: "Reaction",
    classes:
      "bg-amber-100 text-amber-950 border-amber-300 dark:bg-amber-950/70 dark:text-amber-200 dark:border-amber-700",
  },
  S: {
    short: "Support",
    classes:
      "bg-emerald-100 text-emerald-900 border-emerald-300 dark:bg-emerald-950/70 dark:text-emerald-200 dark:border-emerald-700",
  },
  C: {
    short: "Combo",
    classes:
      "bg-rose-100 text-rose-900 border-rose-300 dark:bg-rose-950/70 dark:text-rose-200 dark:border-rose-700",
  },
};

const JobDossierDisclosure = memo(function JobDossierDisclosure({ role, job }: ResolvedJobItem) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <details
      onToggle={(event) => setIsOpen(event.currentTarget.open)}
      className="group rounded-lg border border-stone-300/80 bg-[#fcfaf5] text-xs shadow-xs dark:border-slate-700/80 dark:bg-[#1b2033]"
    >
      <summary className="flex min-h-10 cursor-pointer list-none items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 font-medium text-stone-900 hover:bg-amber-50/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 dark:text-slate-100 dark:hover:bg-slate-800/80 dark:focus-visible:outline-amber-300 [&::-webkit-details-marker]:hidden">
        <div className="flex min-w-0 flex-wrap items-center gap-1.5">
          <span
            className={
              role === "required"
                ? "rounded-full border border-indigo-400 bg-indigo-100 px-2 py-0.5 text-[11px] font-bold text-indigo-900 dark:border-indigo-500 dark:bg-indigo-950/80 dark:text-indigo-200"
                : "rounded-full border border-rose-400 bg-rose-100 px-2 py-0.5 text-[11px] font-bold text-rose-900 dark:border-rose-600 dark:bg-rose-950/80 dark:text-rose-200"
            }
          >
            {role === "required" ? "Required Job" : "Forbidden Job"}
          </span>
          <span className="font-bold text-stone-950 dark:text-slate-50">{job.name}</span>
          <span className="rounded bg-stone-200 px-1.5 py-0.5 text-[11px] font-semibold text-stone-800 dark:bg-slate-700 dark:text-slate-200">
            {job.race}
          </span>
          <span className="text-stone-600 dark:text-slate-300">
            · Move {job.move} / Jump {job.jump}
          </span>
        </div>
        <ChevronDown
          className="h-4 w-4 shrink-0 text-stone-600 transition-transform duration-150 group-open:rotate-180 dark:text-slate-300"
          aria-hidden="true"
        />
      </summary>

      {isOpen && (
        <div className="space-y-2 border-t border-stone-200 px-3 py-2.5 text-stone-800 dark:border-slate-700/80 dark:text-slate-200">
          <div className="flex items-start gap-1.5 rounded-lg border border-amber-300/90 bg-amber-50/90 px-2.5 py-1.5 dark:border-amber-700/60 dark:bg-amber-950/35">
            <KeyRound
              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-900 dark:text-amber-300"
              aria-hidden="true"
            />
            <div>
              <strong className="text-amber-950 dark:text-amber-200">Unlock:</strong>{" "}
              <span>{job.unlockRequirements}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-stone-700 dark:text-slate-300">
            <span>
              <strong className="text-stone-900 dark:text-slate-100">Command:</strong> {job.command}
            </span>
            <span>
              <strong className="text-stone-900 dark:text-slate-100">Move:</strong> {job.move}
            </span>
            <span>
              <strong className="text-stone-900 dark:text-slate-100">Jump:</strong> {job.jump}
            </span>
            <span>
              <strong className="text-stone-900 dark:text-slate-100">Evade:</strong> {job.evade}
            </span>
          </div>

          {job.standoutAbilities.length > 0 && (
            <div>
              <div className="font-semibold text-stone-900 dark:text-slate-100">
                Standout Abilities:
              </div>
              <ul className="mt-1 space-y-1">
                {job.standoutAbilities.map((ability) => {
                  const badge = ABILITY_TYPE_LABELS[ability.type];
                  return (
                    <li
                      key={`${job.id}-${ability.name}`}
                      className="flex flex-wrap items-center justify-between gap-2 rounded bg-stone-100 px-2 py-1 dark:bg-slate-800/90"
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`rounded border px-1.5 py-0.5 text-[10px] font-bold uppercase ${badge.classes}`}
                        >
                          {badge.short}
                        </span>
                        <span className="font-semibold text-stone-900 dark:text-slate-100">
                          {ability.name}
                        </span>
                        <span className="text-stone-600 dark:text-slate-300">
                          via {ability.equipment}
                        </span>
                      </div>
                      <span className="font-mono text-[11px] font-semibold text-stone-700 dark:text-amber-200">
                        {ability.ap} AP
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {job.roleTip && (
            <p className="text-stone-700 dark:text-slate-300">
              <strong className="text-stone-900 dark:text-slate-100">Role Tip:</strong>{" "}
              {job.roleTip}
            </p>
          )}
        </div>
      )}
    </details>
  );
});

export const MissionJobDossiers = memo(function MissionJobDossiers({
  reqJob,
  forbiddenJob,
  className = "",
}: MissionJobDossiersProps) {
  const resolved = useMemo<ResolvedJobItem[]>(() => {
    const items: ResolvedJobItem[] = [];
    const seen = new Set<string>();

    for (const job of resolveJobsFromRaw(reqJob)) {
      const key = `required:${job.id}`;
      if (!seen.has(key)) {
        seen.add(key);
        items.push({ role: "required", job });
      }
    }

    for (const job of resolveJobsFromRaw(forbiddenJob)) {
      const key = `forbidden:${job.id}`;
      if (!seen.has(key)) {
        seen.add(key);
        items.push({ role: "forbidden", job });
      }
    }

    return items;
  }, [reqJob, forbiddenJob]);

  if (resolved.length === 0) return null;

  return (
    <div
      role="group"
      aria-label="Job unlock dossiers"
      className={[
        "mt-2.5 rounded-xl border border-stone-300/90 bg-[#f7f2e7]/80 p-2.5",
        "dark:border-slate-700/80 dark:bg-[#141827]/90",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-stone-700 dark:text-amber-200/90">
        <Briefcase className="h-3.5 w-3.5 text-indigo-800 dark:text-indigo-300" aria-hidden="true" />
        <span>Job Unlock &amp; Role Dossiers ({resolved.length})</span>
      </div>

      <div className="space-y-1.5">
        {resolved.map(({ role, job }) => (
          <JobDossierDisclosure key={`${role}-${job.id}`} role={role} job={job} />
        ))}
      </div>
    </div>
  );
});

export type InlineAcquisitionMissionSummary = {
  number: number;
  name: string;
  location?: string;
  type?: string;
  enemies?: string[];
};

export type InlineAcquisitionDetailsProps = {
  goal: AcquisitionGoal;
  copy: AcquisitionPlayerCopy;
  missionSummary?: InlineAcquisitionMissionSummary;
  onJumpToMission?: (missionNumber: number) => void;
  className?: string;
};

export const InlineAcquisitionDetails = memo(function InlineAcquisitionDetails({
  goal,
  copy,
  missionSummary,
  onJumpToMission,
  className = "",
}: InlineAcquisitionDetailsProps) {
  const [isOpen, setIsOpen] = useState(false);

  const matchedSource = useMemo(
    () =>
      (missionSummary
        ? goal.sources.find((source) => source.missions.includes(missionSummary.number))
        : undefined) ?? goal.sources[0],
    [goal.sources, missionSummary],
  );

  const equipmentPreview = useMemo(
    () => (isOpen ? resolveEquipment(goal.item) : undefined),
    [isOpen, goal.item],
  );

  return (
    <details
      onToggle={(event) => setIsOpen(event.currentTarget.open)}
      className={[
        "group mt-1.5 rounded-lg border border-stone-300/80 bg-[#f8f4ea] text-xs",
        "dark:border-slate-700/80 dark:bg-[#141827]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <summary className="flex min-h-10 cursor-pointer list-none items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 font-semibold text-indigo-900 hover:bg-amber-50/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 dark:text-amber-200 dark:hover:bg-slate-800/80 dark:focus-visible:outline-amber-300 [&::-webkit-details-marker]:hidden">
        <div className="flex min-w-0 flex-wrap items-center gap-1.5">
          <span>
            {missionSummary
              ? `Pickup & Strategy · #${String(missionSummary.number).padStart(3, "0")} ${missionSummary.name}`
              : "Pickup & Strategy"}
          </span>
          {matchedSource?.target && (
            <span className="rounded bg-stone-200/90 px-1.5 py-0.5 text-[11px] font-medium text-stone-800 dark:bg-slate-800 dark:text-slate-200">
              Target: {matchedSource.target}
            </span>
          )}
          {matchedSource?.hidden && (
            <span className="rounded-full border border-indigo-400 bg-indigo-100 px-2 py-0.5 text-[11px] font-bold text-indigo-900 dark:border-indigo-500 dark:bg-indigo-950/80 dark:text-indigo-200">
              Hidden
            </span>
          )}
          {matchedSource?.rarity && (
            <span className="rounded-full border border-amber-400 bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-950 dark:border-amber-500/80 dark:bg-amber-950/80 dark:text-amber-200">
              {matchedSource.rarity}
            </span>
          )}
        </div>
        <ChevronDown
          className="h-4 w-4 shrink-0 text-stone-600 transition-transform duration-150 group-open:rotate-180 dark:text-slate-300"
          aria-hidden="true"
        />
      </summary>

      {isOpen && (
        <div className="space-y-2.5 border-t border-stone-200 px-3 py-2.5 text-stone-800 dark:border-slate-700/80 dark:text-slate-200">
          <div className="space-y-1">
            <p className="leading-relaxed text-stone-900 dark:text-slate-100">
              {copy.instruction}
            </p>
            {copy.note && (
              <p className="leading-relaxed text-stone-700 dark:text-slate-300">{copy.note}</p>
            )}
          </div>

          {(matchedSource?.target || matchedSource?.hidden || matchedSource?.rarity) && (
            <div className="flex flex-wrap items-center gap-1.5">
              {matchedSource.target && (
                <span className="inline-flex items-center gap-1 rounded-md border border-stone-300 bg-[#fcfaf5] px-2 py-0.5 font-medium text-stone-800 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200">
                  <Shield
                    className="h-3 w-3 text-indigo-700 dark:text-indigo-300"
                    aria-hidden="true"
                  />
                  Target: {matchedSource.target}
                </span>
              )}
              {matchedSource.hidden && (
                <span className="rounded-md border border-indigo-300 bg-indigo-50 px-2 py-0.5 font-medium text-indigo-900 dark:border-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-200">
                  Hidden slot — stealable blind, or inspect with Sensor / Mog Peek
                </span>
              )}
              {matchedSource.rarity && (
                <span className="rounded-md border border-amber-300 bg-amber-50 px-2 py-0.5 font-medium text-amber-950 dark:border-amber-700/70 dark:bg-amber-950/60 dark:text-amber-200">
                  {matchedSource.rarity} steal
                </span>
              )}
            </div>
          )}

          {equipmentPreview && (
            <div className="rounded-lg border border-stone-300/80 bg-[#fcfaf5] px-2.5 py-2 dark:border-slate-700 dark:bg-[#1b2033]">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span className="font-bold text-stone-900 dark:text-slate-100">
                  {equipmentPreview.name}
                </span>
                <span className="text-stone-600 dark:text-slate-300">
                  ({equipmentPreview.category})
                </span>
                <span className="text-stone-700 dark:text-slate-200">{equipmentPreview.stats}</span>
              </div>
              {equipmentPreview.teaches.length > 0 && (
                <div className="mt-1 text-stone-700 dark:text-slate-300">
                  <strong className="text-stone-900 dark:text-slate-100">Teaches:</strong>{" "}
                  {equipmentPreview.teaches
                    .map((t) => `${t.job} — ${t.ability} (${t.ap} AP)`)
                    .join(" · ")}
                </div>
              )}
            </div>
          )}

          {copy.details.length > 0 && (
            <div>
              <p className="font-semibold text-stone-900 dark:text-slate-100">Important</p>
              <ul className="mt-1 list-disc space-y-0.5 pl-4 text-stone-800 dark:text-slate-200">
                {copy.details.map((detail) => (
                  <li key={detail}>{detail}</li>
                ))}
              </ul>
            </div>
          )}

          {copy.otherOpportunities.length > 0 && (
            <div>
              <p className="font-semibold text-stone-900 dark:text-slate-100">
                {goal.kind === "capture" || goal.kind === "blue-magic"
                  ? "Available Encounters"
                  : "Other Opportunities"}
              </p>
              <ul className="mt-1 list-disc space-y-0.5 pl-4 text-stone-800 dark:text-slate-200">
                {copy.otherOpportunities.map((opportunity) => (
                  <li key={opportunity}>{opportunity}</li>
                ))}
              </ul>
            </div>
          )}

          {missionSummary && (
            <div className="rounded-lg border border-stone-300/80 bg-[#fcfaf5] p-2.5 dark:border-slate-700 dark:bg-[#1b2033]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Compass
                    className="h-3.5 w-3.5 text-indigo-800 dark:text-indigo-300"
                    aria-hidden="true"
                  />
                  <span className="font-bold text-stone-950 dark:text-slate-50">
                    #{String(missionSummary.number).padStart(3, "0")} — {missionSummary.name}
                  </span>
                  {missionSummary.type && (
                    <span className="rounded bg-stone-200 px-1.5 py-0.5 text-[11px] font-medium text-stone-800 dark:bg-slate-700 dark:text-slate-200">
                      {missionSummary.type}
                    </span>
                  )}
                </div>

                {onJumpToMission && (
                  <button
                    type="button"
                    onClick={() => onJumpToMission(missionSummary.number)}
                    className="inline-flex min-h-10 cursor-pointer items-center gap-1 rounded-md border border-indigo-300 bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-900 transition hover:bg-indigo-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 dark:border-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-200 dark:hover:bg-indigo-900/80 dark:focus-visible:outline-amber-300"
                  >
                    <span>Jump to mission</span>
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </button>
                )}
              </div>

              {missionSummary.location && (
                <div className="mt-1 text-stone-700 dark:text-slate-300">
                  <strong className="text-stone-900 dark:text-slate-100">Location:</strong>{" "}
                  {missionSummary.location}
                </div>
              )}
              {missionSummary.enemies && missionSummary.enemies.length > 0 && (
                <div className="mt-1 text-stone-700 dark:text-slate-300">
                  <strong className="text-stone-900 dark:text-slate-100">Enemies:</strong>{" "}
                  {missionSummary.enemies.join(", ")}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </details>
  );
});

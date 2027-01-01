import { memo, useMemo, useState } from "react";
import {
  ArrowRight,
  ChevronDown,
} from "lucide-react";
import {
  BlueMagicIcon,
  ClanCrestIcon,
  EquipmentBladeIcon,
  IvaliceCompassIcon,
  JudgeScalesIcon,
  LawCardsIcon,
  TotemaCrystalIcon,
} from "./ui/GameIcons";
import type { AcquisitionGoal, AcquisitionPlayerCopy } from "../acquisitions";
import { lookupBestiaryByEnemyString, type BestiaryEntry } from "../data/bestiary";
import { lookupEquipmentByName, type EquipmentEntry } from "../data/equipment";
import { lookupJobsByName, type JobAbility, type JobEntry } from "../data/jobs";
import { getMissionBattleBrief } from "../data/missionBattleBriefs";

export type MissionEnemyDossiersProps = {
  enemies?: readonly string[];
  enemy?: string;
  missionNumber?: number;
  showMonsterSystems?: boolean;
  revealLateBosses?: boolean;
  className?: string;
};

type MatchedEnemy = {
  entry: BestiaryEntry;
  countTag?: string;
  capturable: boolean;
  blueMagic?: BestiaryEntry["blueMagic"];
  hidePreUnlockSystems?: boolean;
};

const missionEnemyExceptions: Readonly<Record<number, { id: string; noCapture?: true; noBlueMagic?: true }>> = {
  11: { id: "thundrake", noBlueMagic: true },
  22: { id: "thundrake", noBlueMagic: true },
  31: { id: "thundrake", noBlueMagic: true },
  34: { id: "thundrake", noCapture: true },
  55: { id: "goblin", noBlueMagic: true },
  76: { id: "lamia", noCapture: true },
  78: { id: "ice-flan", noCapture: true },
  79: { id: "thundrake", noCapture: true },
  88: { id: "thundrake", noCapture: true },
  95: { id: "malboro", noCapture: true },
};

const CATEGORY_LABEL: Record<BestiaryEntry["category"], string> = {
  monster: "Monster",
  totema: "Totema",
  boss: "Boss",
  job: "Enemy Job",
};

const EnemyDossierDisclosure = memo(function EnemyDossierDisclosure({
  entry,
  countTag,
  capturable,
  blueMagic,
  hidePreUnlockSystems = false,
}: MatchedEnemy) {
  const [isOpen, setIsOpen] = useState(false);
  const showBlueMagic = !hidePreUnlockSystems ? blueMagic : undefined;
  const showCapturable = !hidePreUnlockSystems && capturable;
  const showMissable = !hidePreUnlockSystems ? entry.missableWarning : undefined;
  const blowup = showBlueMagic ? /\bblowup\b/i.test(showBlueMagic.spell) : false;

  return (
    <details
      onToggle={(event) => setIsOpen(event.currentTarget.open)}
      className="group rounded-[4px] border border-brass-rule bg-folio text-sm shadow-2xs"
    >
      <summary className="flex min-h-10 cursor-pointer list-none items-center justify-between gap-2 rounded-[4px] px-2.5 py-1.5 font-medium text-ink hover:bg-folio-alt focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt dark:focus-visible:outline-gold [&::-webkit-details-marker]:hidden">
        <div className="flex min-w-0 flex-wrap items-center gap-1.5">
          <span className="font-bold text-ink">{entry.name}</span>
          {countTag && (
            <span className="rounded-[3px] border border-brass-rule bg-folio-alt px-1.5 py-0.5 font-mono text-[11px] font-medium text-ink">
              {countTag}
            </span>
          )}
          {entry.family.toLowerCase() !== CATEGORY_LABEL[entry.category].toLowerCase() && (
            <span className="text-ink-soft">· {entry.family}</span>
          )}
          {entry.category !== "monster" && (
            <span data-tone={entry.category === "job" ? "slate" : "gold"} className="law-badge">
              {CATEGORY_LABEL[entry.category]}
            </span>
          )}
          {showCapturable && (
            <span data-tone="emerald" className="law-badge">
              Capturable
            </span>
          )}
          {showBlueMagic && (
            <span data-tone="blue" className="law-badge">
              Blue: {showBlueMagic.spell}
            </span>
          )}
          {showMissable && (
            <span data-tone="red" className="law-badge">
              Missable
            </span>
          )}
        </div>
        <ChevronDown
          className="h-4 w-4 shrink-0 text-ink-soft transition-transform duration-150 group-open:rotate-180"
          aria-hidden="true"
        />
      </summary>

      {isOpen && (
        <div className="space-y-2 border-t border-brass-rule px-3 py-2.5 text-sm text-ink">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-ink-soft">
            <span>
              <strong className="font-serif text-ink">Move:</strong> {entry.move}
            </span>
            <span>
              <strong className="font-serif text-ink">Jump:</strong> {entry.jump}
            </span>
            {entry.evade !== undefined && (
              <span>
                <strong className="font-serif text-ink">Evade:</strong> {entry.evade}
              </span>
            )}
            {!hidePreUnlockSystems && entry.category !== "job" && (
              <span>
                <strong className="font-serif text-ink">Capture:</strong>{" "}
                {showCapturable ? "Yes (Hunter)" : "No"}
              </span>
            )}
          </div>

          {(entry.weaknesses.length > 0 ||
            entry.absorbs.length > 0 ||
            entry.nulls.length > 0 ||
            entry.halves.length > 0) && (
            <div className="flex flex-wrap gap-1.5">
              {entry.weaknesses.length > 0 && (
                <span data-tone="red" className="law-badge">
                  Weak: {entry.weaknesses.join(", ")}
                </span>
              )}
              {entry.absorbs.length > 0 && (
                <span data-tone="emerald" className="law-badge">
                  Absorbs: {entry.absorbs.join(", ")}
                </span>
              )}
              {entry.nulls.length > 0 && (
                <span data-tone="blue" className="law-badge">
                  Nulls: {entry.nulls.join(", ")}
                </span>
              )}
              {entry.halves.length > 0 && (
                <span data-tone="slate" className="law-badge">
                  Halves: {entry.halves.join(", ")}
                </span>
              )}
            </div>
          )}

          {showBlueMagic && (
            <div data-tone="blue" className="rounded-[4px] border border-[#9db7ed] bg-[#f6f9ff] p-2.5 dark:border-[#2a487f] dark:bg-[#111e38]">
              <div className="flex flex-wrap items-center gap-1.5">
                <BlueMagicIcon className="h-4 w-4 shrink-0 text-cobalt" />
                <span className="font-bold text-[#153482] dark:text-[#dbeafe]">
                  Blue Magic: {showBlueMagic.spell}
                </span>
                {blowup ? (
                  <span data-tone="red" className="law-badge">
                    Natural Cast Only
                  </span>
                ) : showBlueMagic.requiresControl ? (
                  <span data-tone="blue" className="law-badge">
                    Beastmaster Control
                  </span>
                ) : (
                  <span data-tone="emerald" className="law-badge">
                    Casts Naturally (Control Optional)
                  </span>
                )}
              </div>
              {showBlueMagic.note ? (
                <p className="mt-1 leading-relaxed text-[#153482] dark:text-[#dbeafe]">
                  {showBlueMagic.note}
                </p>
              ) : blowup ? (
                <p className="mt-1 leading-relaxed text-[#153482] dark:text-[#dbeafe]">
                  Beastmaster Control cannot trigger Blowup. Reduce the enemy&apos;s HP so it casts Blowup on a Blue Mage with Learning equipped.
                </p>
              ) : null}
            </div>
          )}

          {entry.notableSteals && entry.notableSteals.length > 0 && (
            <div>
              <span className="font-semibold text-ink">
                Notable Steals:{" "}
              </span>
              <span>{entry.notableSteals.join(", ")}</span>
            </div>
          )}

          {entry.abilities.length > 0 && (!hidePreUnlockSystems || entry.category === "job") && (
            <div>
              <span className="font-semibold text-ink">
                {entry.category === "job" ? "Possible Moves: " : "Abilities: "}
              </span>
              <span>{(showBlueMagic || !entry.blueMagic
                ? entry.abilities
                : entry.abilities.filter((ability) => ability !== entry.blueMagic?.spell)
              ).join(", ")}</span>
            </div>
          )}

          {showMissable && (
            <div data-tone="red" className="law-badge w-full items-start py-1.5 font-serif text-sm">
              <LawCardsIcon className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{showMissable}</span>
            </div>
          )}

          {entry.tacticalTip && !(hidePreUnlockSystems && entry.id === "sprite") && (
            <p className="rounded-[3px] border-l-3 border-gold bg-folio-alt px-2.5 py-1.5 leading-relaxed text-ink">
              <strong className="text-gold">Tactical Tip:</strong>{" "}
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
  showMonsterSystems,
  revealLateBosses = false,
  className = "",
}: MissionEnemyDossiersProps) {
  const matched = useMemo<MatchedEnemy[]>(() => {
    const seen = new Map<string, MatchedEnemy>();
    const exception = missionNumber === undefined ? undefined : missionEnemyExceptions[missionNumber];
    const hidePreUnlockSystems =
      showMonsterSystems !== undefined
        ? !showMonsterSystems
        : missionNumber !== undefined && missionNumber <= 1;
    const collect = (raw: string) => {
      const entry = lookupBestiaryByEnemyString(raw);
      if (!entry) return;
      if (entry.spoiler && !revealLateBosses) return;
      const countMatch = raw.match(/\bx\s*(\d+)\b/i);
      const countTag = countMatch ? `x${countMatch[1]}` : undefined;
      const existing = seen.get(entry.id);
      if (!existing) {
        const rule = exception?.id === entry.id ? exception : undefined;
        seen.set(entry.id, {
          entry,
          countTag,
          capturable: entry.capturable && !rule?.noCapture,
          blueMagic: rule?.noBlueMagic ? undefined : entry.blueMagic,
          hidePreUnlockSystems,
        });
      } else if (!existing.countTag && countTag) {
        existing.countTag = countTag;
      }
    };
    if (enemy) collect(enemy);
    if (enemies) {
      for (const raw of enemies) collect(raw);
    }
    return [...seen.values()];
  }, [enemy, enemies, missionNumber, showMonsterSystems, revealLateBosses]);

  if (matched.length === 0) return null;

  const groupLabel =
    missionNumber !== undefined && missionNumber >= 1
      ? `Enemy info for mission #${String(missionNumber).padStart(3, "0")}`
      : "Enemy info";

  return (
    <div
      role="group"
      aria-label={groupLabel}
      className={["folio-recess mt-2.5 p-2.5", className].filter(Boolean).join(" ")}
    >
      <div className="mb-1.5 flex items-center gap-1.5 font-display text-xs font-bold uppercase tracking-wider text-ink">
        <TotemaCrystalIcon className="h-4 w-4 shrink-0 text-[#b91c2e] dark:text-[#f87171]" />
        <span>Enemy Info ({matched.length})</span>
      </div>

      <div className="space-y-1.5">
        {matched.map((match) => (
          <EnemyDossierDisclosure key={match.entry.id} {...match} />
        ))}
      </div>
    </div>
  );
});

export type MissionBattleBriefDossierProps = {
  missionKey: number | string;
  className?: string;
};

export const MissionBattleBriefDossier = memo(function MissionBattleBriefDossier({
  missionKey,
  className = "",
}: MissionBattleBriefDossierProps) {
  const [stealsOpen, setStealsOpen] = useState(false);
  const brief = getMissionBattleBrief(missionKey);
  if (!brief) return null;

  const hasLaw = Boolean(brief.law);
  const hasWarnings = Boolean(brief.warnings && brief.warnings.length > 0);
  const hasSteals = Boolean(brief.steals && brief.steals.length > 0);
  if (!hasLaw && !hasWarnings && !hasSteals) return null;

  const missionLabel =
    typeof missionKey === "number"
      ? missionKey >= 1
        ? ` for mission #${String(missionKey).padStart(3, "0")}`
        : ""
      : /^J\d+$/i.test(missionKey)
        ? ` for mission #${missionKey}`
        : "";
  const hiddenCount = brief.steals?.filter((entry) => Boolean(entry.reserve)).length ?? 0;

  return (
    <div
      role="group"
      aria-label={`Battle rules and steals${missionLabel}`}
      className={["folio-recess mt-2.5 space-y-2 p-2.5", className].filter(Boolean).join(" ")}
    >
      <div className="flex flex-wrap items-center gap-1.5 font-display text-xs font-bold uppercase tracking-wider text-ink">
        <JudgeScalesIcon className="h-4 w-4 shrink-0 text-cobalt dark:text-gold" />
        <span>Battle Rules &amp; Steals</span>
        {brief.law && (
          <span data-tone="gold" className="law-badge font-serif normal-case tracking-normal">
            {brief.law}
          </span>
        )}
        {hiddenCount > 0 && (
          <span data-tone="red" className="law-badge font-serif normal-case tracking-normal">
            {hiddenCount === 1 ? "1 Hidden Weapon" : `${hiddenCount} Hidden Weapons`}
          </span>
        )}
      </div>

      {hasWarnings && brief.warnings && (
        <ul className="space-y-1 text-sm text-ink">
          {brief.warnings.map((warning) => (
            <li
              key={warning}
              data-tone="red"
              className="law-badge w-full items-start py-1.5 font-serif text-sm"
            >
              <LawCardsIcon className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{warning}</span>
            </li>
          ))}
        </ul>
      )}

      {hasSteals && brief.steals && (
        <details
          onToggle={(event) => setStealsOpen(event.currentTarget.open)}
          className="group rounded-[4px] border border-brass-rule bg-folio text-sm shadow-2xs"
        >
          <summary className="flex min-h-10 cursor-pointer list-none items-center justify-between gap-2 rounded-[4px] px-2.5 py-1.5 font-medium text-ink hover:bg-folio-alt focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt dark:focus-visible:outline-gold [&::-webkit-details-marker]:hidden">
            <span className="flex flex-wrap items-center gap-1.5">
              <EquipmentBladeIcon className="h-4 w-4 shrink-0 text-gold" />
              <span className="font-bold text-ink">
                Stealable Gear &amp; Skills ({brief.steals.length})
              </span>
            </span>
            <ChevronDown
              className="h-4 w-4 shrink-0 text-ink-soft transition-transform duration-150 group-open:rotate-180"
              aria-hidden="true"
            />
          </summary>

          {stealsOpen && (
            <ul className="divide-y divide-brass-rule border-t border-brass-rule px-3 py-1.5 text-sm text-ink">
              {brief.steals.map((steal, idx) => (
                <li key={`${steal.target ?? "unit"}-${idx}`} className="space-y-1 py-2 first:pt-1 last:pb-1">
                  {steal.target && (
                    <div className="font-bold text-ink">{steal.target}</div>
                  )}
                  {steal.gear && steal.gear.length > 0 && (
                    <div>
                      <span className="font-semibold text-ink">Steal: </span>
                      <span>{steal.gear.join(", ")}</span>
                    </div>
                  )}
                  {steal.reserve && (
                    <div className="rounded-[3px] border-l-3 border-gold bg-folio-alt px-2.5 py-1.5 text-sm text-ink">
                      <strong className="text-gold">Hidden weapon: </strong>
                      Steal <strong>{steal.reserve.equipped}</strong> first — on its next turn this enemy pulls out{" "}
                      <strong>{steal.reserve.item}</strong> so you can steal it too (let it take a turn instead of keeping it Stopped or Asleep).
                    </div>
                  )}
                  {steal.skills && steal.skills.length > 0 && (
                    <div className="text-ink-soft">
                      <strong className="text-ink">Watch for: </strong>
                      <span>{steal.skills.join(", ")}</span>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </details>
      )}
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
  { label: string; tone: "red" | "copper" | "teal" }
> = {
  permanent: { label: "Missable", tone: "red" },
  conditional: { label: "Limited", tone: "copper" },
  recommended: { label: "Recommended", tone: "teal" },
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
          ? "group w-full text-sm"
          : "group w-full rounded-[4px] border border-brass-rule bg-folio text-sm shadow-2xs sm:w-auto sm:min-w-[230px] sm:flex-1"
      }
    >
      <summary
        className={
          compact
            ? "flex min-h-10 cursor-pointer list-none items-center justify-between gap-2 rounded-[4px] px-2 py-1.5 font-medium text-ink hover:bg-folio-alt focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt dark:focus-visible:outline-gold [&::-webkit-details-marker]:hidden"
            : "flex min-h-10 cursor-pointer list-none items-center justify-between gap-2 rounded-[4px] px-2.5 py-1.5 font-medium text-ink hover:bg-folio-alt focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt dark:focus-visible:outline-gold [&::-webkit-details-marker]:hidden"
        }
      >
        <div className="flex min-w-0 flex-wrap items-center gap-1.5">
          {compact && (
            <EquipmentBladeIcon className="h-3.5 w-3.5 shrink-0 text-gold" />
          )}
          <span className="font-bold text-ink">{entry.name}</span>
          <span className="rounded-[3px] border border-brass-rule bg-folio-alt px-1.5 py-0.5 font-mono text-[11px] font-medium text-ink-soft">
            {entry.category}
          </span>
          {entry.teaches.length > 0 && (
            <span data-tone="blue" className="law-badge">
              Teaches {entry.teaches.length}
            </span>
          )}
          {missableMeta && (
            <span data-tone={missableMeta.tone} className="law-badge">
              {missableMeta.label}
            </span>
          )}
        </div>
        <ChevronDown
          className="h-4 w-4 shrink-0 text-ink-soft transition-transform duration-150 group-open:rotate-180"
          aria-hidden="true"
        />
      </summary>

      {isOpen && (
        <div
          className={
            compact
              ? "mt-1 space-y-2 border-l-2 border-brass py-1 pl-3 text-sm text-ink"
              : "space-y-2 border-t border-brass-rule px-3 py-2.5 text-sm text-ink"
          }
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-ink">Stats:</span>
            <span className="font-mono text-xs">{entry.stats}</span>
            {entry.element && (
              <span data-tone="blue" className="law-badge">
                Element: {entry.element}
              </span>
            )}
          </div>

          {entry.effects && entry.effects.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-semibold text-ink">Effects:</span>
              {entry.effects.map((effect) => (
                <span key={effect} data-tone="gold" className="law-badge">
                  {effect}
                </span>
              ))}
            </div>
          )}

          {entry.teaches.length > 0 && (
            <div>
              <div className="font-semibold text-ink">
                Taught Abilities:
              </div>
              <ul className="mt-1 space-y-1">
                {entry.teaches.map((taught) => (
                  <li
                    key={`${taught.job}-${taught.ability}`}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-[3px] border border-brass-rule bg-folio-alt px-2 py-1"
                  >
                    <span>
                      <strong className="text-cobalt dark:text-gold">
                        {taught.job}:
                      </strong>{" "}
                      {taught.ability}
                    </span>
                    <span className="font-mono text-xs font-medium text-gold">
                      {taught.ap} AP
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="space-y-1 border-t border-brass-rule pt-1.5">
            {entry.shopTier && (
              <div>
                <strong className="text-ink">Shop:</strong>{" "}
                {entry.shopTier}
              </div>
            )}
            {entry.treasureHunt && (
              <div>
                <strong className="text-ink">Treasure Hunt:</strong>{" "}
                {entry.treasureHunt}
              </div>
            )}
            {entry.rewardPool && (
              <div>
                <strong className="text-ink">Mission Rewards:</strong>{" "}
                {entry.rewardPool}
              </div>
            )}
            {entry.sources.length > 0 && (
              <div>
                <strong className="text-ink">Other Sources:</strong>{" "}
                {entry.sources.join(" · ")}
              </div>
            )}
            {entry.note && (
              <p className="italic text-ink-soft">{entry.note}</p>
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
  title = "Item & Equipment Info",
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
      className={["folio-recess mt-2.5 p-2.5", className].filter(Boolean).join(" ")}
    >
      <div className="mb-1.5 flex items-center gap-1.5 font-display text-xs font-bold uppercase tracking-wider text-ink">
        <EquipmentBladeIcon className="h-4 w-4 shrink-0 text-gold" />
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

const ABILITY_TYPE_LABELS: Record<
  JobAbility["type"],
  { short: string; tone: "blue" | "gold" | "emerald" | "red" }
> = {
  A: { short: "Action", tone: "blue" },
  R: { short: "Reaction", tone: "gold" },
  S: { short: "Support", tone: "emerald" },
  C: { short: "Combo", tone: "red" },
};

const JobDossierDisclosure = memo(function JobDossierDisclosure({ role, job }: ResolvedJobItem) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <details
      onToggle={(event) => setIsOpen(event.currentTarget.open)}
      className="group rounded-[4px] border border-brass-rule bg-folio text-sm shadow-2xs"
    >
      <summary className="flex min-h-10 cursor-pointer list-none items-center justify-between gap-2 rounded-[4px] px-2.5 py-1.5 font-medium text-ink hover:bg-folio-alt focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt dark:focus-visible:outline-gold [&::-webkit-details-marker]:hidden">
        <div className="flex min-w-0 flex-wrap items-center gap-1.5">
          <span data-tone={role === "required" ? "blue" : "red"} className="law-badge">
            {role === "required" ? "Required Job" : "Forbidden Job"}
          </span>
          <span className="font-bold text-ink">{job.name}</span>
          <span className="rounded-[3px] border border-brass-rule bg-folio-alt px-1.5 py-0.5 font-mono text-[11px] font-medium text-ink-soft">
            {job.race}
          </span>
          <span className="font-mono text-xs text-ink-soft">
            · Move {job.move} / Jump {job.jump}
          </span>
        </div>
        <ChevronDown
          className="h-4 w-4 shrink-0 text-ink-soft transition-transform duration-150 group-open:rotate-180"
          aria-hidden="true"
        />
      </summary>

      {isOpen && (
        <div className="space-y-2 border-t border-brass-rule px-3 py-2.5 text-sm text-ink">
          <div data-tone="gold" className="law-badge w-full items-start py-1.5 font-serif text-sm">
            <JudgeScalesIcon className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <strong>Unlock:</strong> <span>{job.unlockRequirements}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-ink-soft">
            <span>
              <strong className="font-serif text-ink">Command:</strong> {job.command}
            </span>
            <span>
              <strong className="font-serif text-ink">Move:</strong> {job.move}
            </span>
            <span>
              <strong className="font-serif text-ink">Jump:</strong> {job.jump}
            </span>
            <span>
              <strong className="font-serif text-ink">Evade:</strong> {job.evade}
            </span>
          </div>

          {job.standoutAbilities.length > 0 && (
            <div>
              <div className="font-semibold text-ink">
                Standout Abilities:
              </div>
              <ul className="mt-1 space-y-1">
                {job.standoutAbilities.map((ability) => {
                  const badge = ABILITY_TYPE_LABELS[ability.type];
                  return (
                    <li
                      key={`${job.id}-${ability.name}`}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-[3px] border border-brass-rule bg-folio-alt px-2 py-1"
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span data-tone={badge.tone} className="law-badge uppercase">
                          {badge.short}
                        </span>
                        <span className="font-semibold text-ink">
                          {ability.name}
                        </span>
                        <span className="text-ink-soft">
                          via {ability.equipment}
                        </span>
                      </div>
                      <span className="font-mono text-xs font-medium text-gold">
                        {ability.ap} AP
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {job.roleTip && (
            <p className="text-ink-soft">
              <strong className="text-ink">Role Tip:</strong>{" "}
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
      aria-label="Job unlock guides"
      className={["folio-recess mt-2.5 p-2.5", className].filter(Boolean).join(" ")}
    >
      <div className="mb-1.5 flex items-center gap-1.5 font-display text-xs font-bold uppercase tracking-wider text-ink">
        <ClanCrestIcon className="h-4 w-4 shrink-0 text-cobalt" />
        <span>Job Unlocks &amp; Roles ({resolved.length})</span>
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
      className={["folio-recess group mt-1.5 text-sm", className].filter(Boolean).join(" ")}
    >
      <summary className="flex min-h-10 cursor-pointer list-none items-center justify-between gap-2 rounded-[4px] px-2.5 py-1.5 font-semibold text-cobalt hover:bg-folio focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt dark:text-gold dark:focus-visible:outline-gold [&::-webkit-details-marker]:hidden">
        <div className="flex min-w-0 flex-wrap items-center gap-1.5">
          <span>
            {missionSummary ? (
              <>
                Pickup &amp; Strategy ·{" "}
                <span className="ledger-number">
                  #{String(missionSummary.number).padStart(3, "0")}
                </span>{" "}
                {missionSummary.name}
              </>
            ) : (
              "Pickup & Strategy"
            )}
          </span>
          {matchedSource?.target && (
            <span className="rounded-[3px] border border-brass-rule bg-folio px-1.5 py-0.5 font-mono text-[11px] font-medium text-ink">
              Target: {matchedSource.target}
            </span>
          )}
          {matchedSource?.hidden && (
            <span data-tone="blue" className="law-badge">
              Hidden
            </span>
          )}
          {matchedSource?.rarity && (
            <span data-tone="gold" className="law-badge">
              {matchedSource.rarity}
            </span>
          )}
        </div>
        <ChevronDown
          className="h-4 w-4 shrink-0 text-ink-soft transition-transform duration-150 group-open:rotate-180"
          aria-hidden="true"
        />
      </summary>

      {isOpen && (
        <div className="space-y-2.5 border-t border-brass-rule px-3 py-2.5 text-sm text-ink">
          <div className="space-y-1">
            <p className="leading-relaxed text-ink">
              {copy.instruction}
            </p>
            {copy.note && (
              <p className="leading-relaxed text-ink-soft">{copy.note}</p>
            )}
          </div>

          {(matchedSource?.target || matchedSource?.hidden || matchedSource?.rarity) && (
            <div className="flex flex-wrap items-center gap-1.5">
              {matchedSource.target && (
                <span data-tone="slate" className="law-badge">
                  <ClanCrestIcon className="h-3.5 w-3.5 shrink-0" />
                  Target: {matchedSource.target}
                </span>
              )}
              {matchedSource.hidden && (
                <span data-tone="blue" className="law-badge">
                  Hidden slot — stealable blind, or inspect with Sensor / Mog Peek
                </span>
              )}
              {matchedSource.rarity && (
                <span data-tone="gold" className="law-badge">
                  {matchedSource.rarity} steal
                </span>
              )}
            </div>
          )}

          {equipmentPreview && (
            <div className="rounded-[4px] border border-brass-rule bg-folio px-2.5 py-2">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span className="font-bold text-ink">
                  {equipmentPreview.name}
                </span>
                <span className="text-ink-soft">
                  ({equipmentPreview.category})
                </span>
                <span className="font-mono text-xs text-ink">{equipmentPreview.stats}</span>
              </div>
              {equipmentPreview.teaches.length > 0 && (
                <div className="mt-1 text-ink-soft">
                  <strong className="text-ink">Teaches:</strong>{" "}
                  {equipmentPreview.teaches
                    .map((t) => `${t.job} — ${t.ability} (${t.ap} AP)`)
                    .join(" · ")}
                </div>
              )}
            </div>
          )}

          {copy.details.length > 0 && (
            <div>
              <p className="font-semibold text-ink">Important</p>
              <ul className="mt-1 list-disc space-y-0.5 pl-4 text-ink">
                {copy.details.map((detail) => (
                  <li key={detail}>{detail}</li>
                ))}
              </ul>
            </div>
          )}

          {copy.otherOpportunities.length > 0 && (
            <div>
              <p className="font-semibold text-ink">
                {goal.kind === "capture" || goal.kind === "blue-magic"
                  ? "Available Encounters"
                  : "Other Opportunities"}
              </p>
              <ul className="mt-1 list-disc space-y-0.5 pl-4 text-ink">
                {copy.otherOpportunities.map((opportunity) => (
                  <li key={opportunity}>{opportunity}</li>
                ))}
              </ul>
            </div>
          )}

          {missionSummary && (
            <div className="rounded-[4px] border border-brass-rule bg-folio p-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <IvaliceCompassIcon className="h-4 w-4 shrink-0 text-cobalt" />
                  <span className="font-bold text-ink">
                    <span className="ledger-number">
                      #{String(missionSummary.number).padStart(3, "0")}
                    </span>{" "}
                    — {missionSummary.name}
                  </span>
                  {missionSummary.type && (
                    <span className="rounded-[3px] border border-brass-rule bg-folio-alt px-1.5 py-0.5 font-mono text-[11px] font-medium text-ink">
                      {missionSummary.type}
                    </span>
                  )}
                </div>

                {onJumpToMission && (
                  <button
                    type="button"
                    data-tone="blue"
                    onClick={() => onJumpToMission(missionSummary.number)}
                    className="clan-btn"
                  >
                    <span>Jump to mission</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>

              {missionSummary.location && (
                <div className="mt-1 text-ink-soft">
                  <strong className="text-ink">Location:</strong>{" "}
                  {missionSummary.location}
                </div>
              )}
              {missionSummary.enemies && missionSummary.enemies.length > 0 && (
                <div className="mt-1 text-ink-soft">
                  <strong className="text-ink">Enemies:</strong>{" "}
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

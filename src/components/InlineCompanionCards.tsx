import { memo, useId, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ShieldAlert,
  Store,
} from "lucide-react";
import { BESTIARY, type BestiaryEntry } from "../data/bestiary.ts";
import { lookupEquipmentByName } from "../data/equipment.ts";
import { SHOP_UPGRADE_TIERS, TOWN_SHOPS } from "../data/shops.ts";
import {
  shopSpecialKey,
  type BossQuickCardEntry,
  type InlineShopWindow,
  type RouteAlertCategory,
  type RouteTacticalAlert,
} from "../data/companionData.ts";
import type { CutoffGateEvaluation, CutoffGateItem } from "../lib/companionLogic.ts";
import { LedgerText } from "./LedgerText.tsx";
import { RecoveryBadge } from "./RecoveryBadge.tsx";
import {
  BlueMagicIcon,
  CaptureNetIcon,
  EquipmentBladeIcon,
  JudgeScalesIcon,
  LawCardsIcon,
  TotemaCrystalIcon,
} from "./ui/GameIcons.tsx";

const CHECKBOX_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt dark:focus-visible:outline-gold";

const bestiaryById = new Map<string, BestiaryEntry>(BESTIARY.map((entry) => [entry.id, entry]));
const shopTierByNumber = new Map(SHOP_UPGRADE_TIERS.map((tier) => [tier.tier, tier] as const));
const townById = new Map(TOWN_SHOPS.map((town) => [town.id, town] as const));

const ALERT_META: Record<
  RouteAlertCategory,
  { label: string; defaultTone: "red" | "copper" | "blue" | "emerald" | "teal" | "gold" }
> = {
  guide: { label: "New Mechanic", defaultTone: "blue" },
  steal: { label: "Steal Alert", defaultTone: "teal" },
  law: { label: "Law Alert", defaultTone: "gold" },
  "blue-magic": { label: "Blue Magic Setup", defaultTone: "blue" },
  capture: { label: "Monster Bank Capture", defaultTone: "emerald" },
  recruit: { label: "Recruit Alert", defaultTone: "red" },
  warning: { label: "Route Warning", defaultTone: "red" },
};

const GATE_CATEGORY_LABEL: Record<CutoffGateItem["category"], { label: string; tone: "red" | "gold" | "blue" | "emerald" | "teal" | "copper" }> = {
  missable: { label: "Missable", tone: "red" },
  mission: { label: "Mission", tone: "gold" },
  "blue-magic": { label: "Blue Magic", tone: "blue" },
  capture: { label: "Capture", tone: "emerald" },
  steal: { label: "Steal", tone: "teal" },
  shop: { label: "Shop Special", tone: "copper" },
};

export const InlineRouteAlerts = memo(function InlineRouteAlerts({
  alerts,
}: {
  alerts: readonly RouteTacticalAlert[];
}) {
  if (alerts.length === 0) return null;

  return (
    <div role="region" aria-label="Inline tactical and missable alerts" className="space-y-2">
      {alerts.map((alert) => {
        const meta = ALERT_META[alert.category];
        const tone =
          alert.recovery === "permanent" || alert.recovery === "not-saved"
            ? "red"
            : alert.recovery === "conditional"
              ? "copper"
              : meta.defaultTone;
        return (
          <div key={alert.id} data-tone={tone} className="catalog-panel py-2.5 text-sm">
            <div className="flex flex-wrap items-center gap-1.5">
              <span data-tone={tone} className="law-badge uppercase">
                {alert.category === "blue-magic" ? (
                  <BlueMagicIcon className="h-3.5 w-3.5 shrink-0" />
                ) : alert.category === "capture" ? (
                  <CaptureNetIcon className="h-3.5 w-3.5 shrink-0" />
                ) : alert.category === "steal" ? (
                  <EquipmentBladeIcon className="h-3.5 w-3.5 shrink-0" />
                ) : (
                  <LawCardsIcon className="h-3.5 w-3.5 shrink-0" />
                )}
                <span>{meta.label}</span>
              </span>
              {alert.recovery && <RecoveryBadge status={alert.recovery} compact />}
              <span className="font-display text-sm font-bold text-ink">
                <LedgerText>{alert.title}</LedgerText>
              </span>
            </div>
            <p className="mt-1.5 leading-relaxed text-ink">
              <LedgerText>{alert.detail}</LedgerText>
            </p>
          </div>
        );
      })}
    </div>
  );
});

const TurfSpecialCheckRow = memo(function TurfSpecialCheckRow({
  tierNumber,
  isChecked,
  setCheck,
}: {
  tierNumber: number;
  isChecked: boolean;
  setCheck: (key: string, next?: boolean) => void;
}) {
  const inputId = useId();
  const tier = shopTierByNumber.get(tierNumber);
  const special = tier?.townSpecial;
  const equipment = special ? lookupEquipmentByName(special.item) : undefined;
  if (!tier || !special) return null;

  const key = shopSpecialKey(tierNumber);
  const isEstreledge = tierNumber === 7;

  return (
    <li
      data-tone={isEstreledge ? "gold" : "copper"}
      className="folio-item flex items-start gap-2.5 text-sm"
    >
      <input
        id={inputId}
        type="checkbox"
        checked={isChecked}
        onChange={(event) => setCheck(key, event.currentTarget.checked)}
        aria-label={`Mark Tier ${tierNumber} turf special ${special.item} (${special.town}) acquired`}
        className={`mt-1 h-4 w-4 shrink-0 cursor-pointer accent-[#b45309] dark:accent-[#fbbf24] ${CHECKBOX_RING}`}
      />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <label htmlFor={inputId} className="cursor-pointer font-bold text-ink">
            {special.item}
          </label>
          <span data-tone={isEstreledge ? "gold" : "copper"} className="law-badge">
            Tier {tierNumber} · {tier.requirement}
          </span>
          <span className="rounded-[3px] border border-brass-rule bg-folio-alt px-1.5 py-0.5 font-mono text-[11px] font-medium text-ink">
            {special.town}
          </span>
          {isEstreledge && (
            <span data-tone="gold" className="law-badge">
              Flagship Broadsword
            </span>
          )}
          <RecoveryBadge status="recoverable" compact />
        </div>
        {equipment && (
          <div className="mt-1 space-y-0.5 text-xs text-ink-soft">
            <div className="font-mono text-ink">
              {equipment.category} · {equipment.stats}
            </div>
            {equipment.teaches.length > 0 && (
              <div>
                <strong className="text-ink">Teaches:</strong>{" "}
                {equipment.teaches.map((t) => `${t.job} — ${t.ability} (${t.ap} AP)`).join(" · ")}
              </div>
            )}
            {equipment.effects && equipment.effects.length > 0 && (
              <div>
                <strong className="text-ink">Effects:</strong> {equipment.effects.join(" · ")}
              </div>
            )}
            {equipment.sources[0] && <div>{equipment.sources[0]}</div>}
          </div>
        )}
      </div>
    </li>
  );
});

const SingleShopDisclosure = memo(function SingleShopDisclosure({
  shopWindow,
  checked,
  setCheck,
}: {
  shopWindow: InlineShopWindow;
  checked: Record<string, boolean>;
  setCheck: (key: string, next?: boolean) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const town = shopWindow.townId ? townById.get(shopWindow.townId) : undefined;
  const tone =
    shopWindow.thresholdKind === "delayed"
      ? "copper"
      : shopWindow.thresholdKind === "turfs"
        ? "gold"
        : shopWindow.thresholdKind === "battles"
          ? "teal"
          : "blue";

  const enrichedBuys = useMemo(() => {
    if (!isOpen) return [];
    return shopWindow.recommendedBuys.map((buy) => ({
      ...buy,
      equipment: lookupEquipmentByName(buy.item),
    }));
  }, [isOpen, shopWindow.recommendedBuys]);

  const fullStockTiers = useMemo(() => {
    if (!isOpen) return [];
    return shopWindow.tiers
      .filter((t) => t <= 2)
      .map((t) => shopTierByNumber.get(t))
      .filter((tier): tier is NonNullable<typeof tier> => tier !== undefined);
  }, [isOpen, shopWindow.tiers]);

  const turfTiers = shopWindow.turfSpecialTiers ?? [];
  const turfDone = turfTiers.reduce(
    (sum, tierNum) => sum + (checked[shopSpecialKey(tierNum)] ? 1 : 0),
    0,
  );

  return (
    <details
      data-tone={tone}
      onToggle={(event) => setIsOpen(event.currentTarget.open)}
      className="group rounded-[4px] border border-brass bg-folio text-sm shadow-2xs"
    >
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 rounded-[4px] px-3 py-2 font-medium text-ink hover:bg-folio-alt focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt dark:focus-visible:outline-gold [&::-webkit-details-marker]:hidden">
        <div className="flex min-w-0 flex-wrap items-center gap-1.5">
          <Store className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
          <span className="font-display text-sm font-bold text-ink">
            <LedgerText>{shopWindow.title}</LedgerText>
          </span>
          <span data-tone={tone} className="law-badge">
            {shopWindow.thresholdBadge}
          </span>
          {turfTiers.length > 0 && (
            <span data-tone="gold" className="law-badge">
              Turf Specials {turfDone}/{turfTiers.length}
            </span>
          )}
        </div>
        <ChevronDown
          className="h-4 w-4 shrink-0 text-ink-soft transition-transform duration-150 group-open:rotate-180"
          aria-hidden="true"
        />
      </summary>

      {isOpen && (
        <div className="space-y-3 border-t border-brass-rule bg-folio-alt/45 px-3 py-3 text-sm text-ink">
          <p className="leading-relaxed text-ink">
            <LedgerText>{shopWindow.summary}</LedgerText>
          </p>

          {(shopWindow.discountNote || town) && (
            <div className="folio-recess px-2.5 py-2 text-xs text-ink-soft">
              <strong className="font-display uppercase tracking-wider text-ink">
                Town Shop Discount:
              </strong>{" "}
              {shopWindow.discountNote ?? `${town?.name} (${town?.cheapRace} 10% weapon discount) — ${town?.exclusiveNotes}`}
            </div>
          )}

          {turfTiers.length > 0 && (
            <div className="space-y-1.5">
              <p className="font-display text-xs font-bold uppercase tracking-wider text-gold">
                Checkable Turf-Threshold Specials (Tiers {turfTiers.join(", ")})
              </p>
              <ul className="space-y-1.5">
                {turfTiers.map((tierNum) => (
                  <TurfSpecialCheckRow
                    key={tierNum}
                    tierNumber={tierNum}
                    isChecked={!!checked[shopSpecialKey(tierNum)]}
                    setCheck={setCheck}
                  />
                ))}
              </ul>
            </div>
          )}

          {enrichedBuys.length > 0 && (
            <div className="space-y-1.5">
              <p className="font-display text-xs font-bold uppercase tracking-wider text-cobalt dark:text-gold">
                Recommended Buys &amp; Key AP Weapons ({enrichedBuys.length})
              </p>
              <ul className="grid grid-cols-1 gap-1.5 md:grid-cols-2">
                {enrichedBuys.map(({ item, reason, highlight, equipment }) => (
                  <li
                    key={item}
                    data-tone={highlight ? "gold" : "slate"}
                    className="folio-item space-y-1 text-sm"
                  >
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-bold text-ink">{item}</span>
                      {equipment && (
                        <span className="rounded-[3px] border border-brass-rule bg-folio-alt px-1.5 py-0.5 font-mono text-[11px] text-ink-soft">
                          {equipment.category}
                        </span>
                      )}
                      {highlight && (
                        <span data-tone="gold" className="law-badge">
                          Priority AP Buy
                        </span>
                      )}
                    </div>
                    <p className="text-xs leading-relaxed text-ink">
                      <LedgerText>{reason}</LedgerText>
                    </p>
                    {equipment && (
                      <div className="space-y-0.5 font-mono text-[11px] text-ink-soft">
                        <div>{equipment.stats}</div>
                        {equipment.teaches.length > 0 && (
                          <div className="font-serif text-xs text-ink">
                            <strong>Teaches:</strong>{" "}
                            {equipment.teaches
                              .map((t) => `${t.job} — ${t.ability} (${t.ap} AP)`)
                              .join(" · ")}
                          </div>
                        )}
                        {equipment.sources[0] && (
                          <div className="font-serif text-xs">{equipment.sources[0]}</div>
                        )}
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {shopWindow.extraNotes && shopWindow.extraNotes.length > 0 && (
            <ul className="list-disc space-y-1 pl-5 text-xs text-ink-soft">
              {shopWindow.extraNotes.map((note) => (
                <li key={note}>
                  <LedgerText>{note}</LedgerText>
                </li>
              ))}
            </ul>
          )}

          {fullStockTiers.map((tier) => (
            <details key={tier.tier} className="folio-recess p-2.5 text-xs">
              <summary className="inline-flex min-h-9 cursor-pointer items-center font-display text-xs font-bold uppercase tracking-wider text-cobalt underline underline-offset-3 dark:text-gold">
                View full Tier {tier.tier} stock list ({tier.unlockedItems.length} items · {tier.requirement})
              </summary>
              <p className="mt-2 leading-relaxed text-ink">{tier.unlockedItems.join(", ")}</p>
            </details>
          ))}
        </div>
      )}
    </details>
  );
});

export const InlineRouteShopDisclosures = memo(function InlineRouteShopDisclosures({
  windows,
  checked,
  setCheck,
}: {
  windows: readonly InlineShopWindow[];
  checked: Record<string, boolean>;
  setCheck: (key: string, next?: boolean) => void;
}) {
  if (windows.length === 0) return null;
  return (
    <div role="region" aria-label="Inline town shop stock and recommended buys" className="space-y-2">
      {windows.map((shopWindow) => (
        <SingleShopDisclosure
          key={shopWindow.id}
          shopWindow={shopWindow}
          checked={checked}
          setCheck={setCheck}
        />
      ))}
    </div>
  );
});

const SingleBossQuickCard = memo(function SingleBossQuickCard({
  card,
}: {
  card: BossQuickCardEntry;
}) {
  const bestiary = bestiaryById.get(card.bestiaryId);
  const title = bestiary?.name ?? card.bestiaryId;

  return (
    <div
      data-tone={card.recovery === "permanent" || card.recovery === "not-saved" ? "red" : "gold"}
      className="catalog-panel space-y-2.5 text-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-brass-rule pb-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <TotemaCrystalIcon className="h-4 w-4 shrink-0 text-[#b91c2e] dark:text-[#f87171]" />
          <span className="font-display text-xs font-bold uppercase tracking-wider text-gold">
            Boss Quick-Card
          </span>
          <span className="font-display text-base font-bold text-ink">{title}</span>
          {card.phaseLabel && (
            <span className="font-mono text-xs text-ink-soft">· {card.phaseLabel}</span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {bestiary && (
            <span className="rounded-[3px] border border-brass-rule bg-folio-alt px-1.5 py-0.5 font-mono text-[11px] text-ink-soft">
              Move {bestiary.move} · Jump {bestiary.jump}
              {bestiary.evade !== undefined ? ` · Evade ${bestiary.evade}` : ""}
            </span>
          )}
          <RecoveryBadge status={card.recovery} compact />
        </div>
      </div>

      <dl className="boss-quick-grid">
        <div className="boss-quick-cell">
          <dt className="font-display text-[11px] font-bold uppercase tracking-wider text-cobalt dark:text-gold">
            Weakness
          </dt>
          <dd className="mt-0.5 text-sm leading-snug text-ink">
            <LedgerText>{card.weakness}</LedgerText>
          </dd>
        </div>

        <div className="boss-quick-cell">
          <dt className="font-display text-[11px] font-bold uppercase tracking-wider text-cobalt dark:text-gold">
            Immune / Absorb
          </dt>
          <dd className="mt-0.5 text-sm leading-snug text-ink">
            <LedgerText>{card.immuneOrAbsorb}</LedgerText>
          </dd>
        </div>

        <div className="boss-quick-cell md:col-span-2">
          <dt className="font-display text-[11px] font-bold uppercase tracking-wider text-[#0f4c52] dark:text-[#5eead4]">
            Must-Steal / Blue Magic / Capture
          </dt>
          <dd className="mt-0.5 text-sm font-medium leading-snug text-ink">
            <LedgerText>{card.mustStealOrBlueMagic}</LedgerText>
          </dd>
        </div>

        <div className="boss-quick-cell">
          <dt className="font-display text-[11px] font-bold uppercase tracking-wider text-[#0e4f34] dark:text-[#6ee7b7]">
            Tactics &amp; Law Counter
          </dt>
          <dd className="mt-0.5 text-sm leading-snug text-ink">
            <LedgerText>{card.strategy}</LedgerText>
          </dd>
        </div>

        <div className="boss-quick-cell boss-quick-danger">
          <dt className="inline-flex items-center gap-1 font-display text-[11px] font-bold uppercase tracking-wider text-[#7f1422] dark:text-[#fca5a5]">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Kill-Move Warning</span>
          </dt>
          <dd className="mt-0.5 text-sm leading-snug text-ink">
            <LedgerText>{card.killMoveWarning}</LedgerText>
          </dd>
        </div>
      </dl>
    </div>
  );
});

export const MissionBossQuickCards = memo(function MissionBossQuickCards({
  cards,
  gateLateStoryPlot = false,
}: {
  cards: readonly BossQuickCardEntry[];
  gateLateStoryPlot?: boolean;
}) {
  if (cards.length === 0) return null;
  const shouldGate = gateLateStoryPlot && cards.some((card) => card.spoilerGated);

  if (shouldGate) {
    return (
      <details className="folio-recess mt-2.5 p-2.5">
        <summary className="inline-flex min-h-10 cursor-pointer items-center gap-2 font-display text-xs font-bold uppercase tracking-wider text-cobalt underline underline-offset-3 dark:text-gold">
          <TotemaCrystalIcon className="h-4 w-4 shrink-0 text-[#b91c2e] dark:text-[#f87171]" />
          <span>Boss Quick-Card ({cards.length}) · Reveal weaknesses, steals &amp; kill-move warnings</span>
        </summary>
        <div className="mt-2.5 space-y-2.5">
          {cards.map((card) => (
            <SingleBossQuickCard key={card.id} card={card} />
          ))}
        </div>
      </details>
    );
  }

  return (
    <div role="region" aria-label="Mid-combat boss quick-cards" className="mt-2.5 space-y-2.5">
      {cards.map((card) => (
        <SingleBossQuickCard key={card.id} card={card} />
      ))}
    </div>
  );
});

const INITIAL_GATE_ITEMS_CAP = 14;

export const PreCutoffGateCard = memo(function PreCutoffGateCard({
  evaluation,
  setCheck,
  onJumpToMission,
}: {
  evaluation: CutoffGateEvaluation;
  setCheck: (key: string, next?: boolean) => void;
  onJumpToMission: (missionNumber: number) => void;
}) {
  const [showAllRemaining, setShowAllRemaining] = useState(false);
  const { gate, remainingItems, checkedItems, isSafeToAdvance, permanentRemainingCount, totalCount } =
    evaluation;

  const tone = isSafeToAdvance
    ? "emerald"
    : gate.isHardPointOfNoReturn || permanentRemainingCount > 0
      ? "red"
      : "copper";

  const visibleCap = Math.max(INITIAL_GATE_ITEMS_CAP, permanentRemainingCount);
  const visibleRemaining = showAllRemaining
    ? remainingItems
    : remainingItems.slice(0, visibleCap);

  return (
    <section
      aria-label={`Pre-cutoff gate: ${gate.title}`}
      data-tone={tone}
      className="catalog-panel space-y-3 text-sm"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {isSafeToAdvance ? (
              <CheckCircle2
                className="h-4 w-4 shrink-0 text-[#15734b] dark:text-[#34d399]"
                aria-hidden="true"
              />
            ) : (
              <ShieldAlert
                className="h-4 w-4 shrink-0 text-[#b91c2e] dark:text-[#f87171]"
                aria-hidden="true"
              />
            )}
            <span data-tone={tone} className="law-badge uppercase">
              {isSafeToAdvance
                ? "Safe to Advance"
                : gate.isHardPointOfNoReturn
                  ? "Point of No Return"
                  : "Cutoff Check"}
            </span>
            <span className="font-mono text-xs font-medium text-ink-soft">
              {checkedItems.length}/{totalCount} cleared
            </span>
          </div>
          <h4 className="font-display text-base font-bold text-ink">
            <LedgerText>{gate.title}</LedgerText>
          </h4>
        </div>

        <span data-tone={tone} className="law-card-mini shrink-0">
          <JudgeScalesIcon className="h-3.5 w-3.5 shrink-0" />
          <span>
            {isSafeToAdvance
              ? "Safe to Advance · 0 Remaining"
              : `${remainingItems.length} Unchecked Remaining`}
          </span>
        </span>
      </div>

      <p className="leading-relaxed text-ink">
        <LedgerText>{gate.summary}</LedgerText>
      </p>

      {isSafeToAdvance ? (
        <div data-tone="emerald" className="gate-safe-banner">
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            All {totalCount} tracked items before this cutoff are checked off — Safe to Advance!
          </span>
        </div>
      ) : (
        <div className="space-y-2">
          <p className="font-display text-xs font-bold uppercase tracking-wider text-ink">
            Unchecked Items Blocking Safe to Advance ({remainingItems.length})
          </p>
          <ul className="space-y-1.5">
            {visibleRemaining.map((item) => {
              const catMeta = GATE_CATEGORY_LABEL[item.category];
              return (
                <li
                  key={item.key}
                  data-tone={item.recovery === "permanent" ? "red" : catMeta.tone}
                  className="folio-item flex items-start justify-between gap-2"
                >
                  <label className="flex min-w-0 flex-1 cursor-pointer items-start gap-2.5">
                    <input
                      type="checkbox"
                      checked={false}
                      onChange={() => setCheck(item.key, true)}
                      aria-label={`Check off ${item.label}`}
                      className={`mt-1 h-4 w-4 shrink-0 cursor-pointer accent-[#b91c2e] dark:accent-[#f87171] ${CHECKBOX_RING}`}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-1.5">
                        <span className="font-bold text-ink">
                          <LedgerText>{item.label}</LedgerText>
                        </span>
                        <span data-tone={catMeta.tone} className="law-badge">
                          {catMeta.label}
                        </span>
                        <RecoveryBadge status={item.recovery} compact />
                      </span>
                      <span className="mt-0.5 block text-xs leading-snug text-ink-soft">
                        <LedgerText>{item.detail}</LedgerText>
                      </span>
                    </span>
                  </label>
                  {item.missionNumber !== undefined && (
                    <button
                      type="button"
                      onClick={() => onJumpToMission(item.missionNumber!)}
                      className={`inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1 rounded-[3px] border border-brass-rule bg-folio-alt px-2 py-1 font-mono text-xs font-medium text-cobalt hover:bg-folio-hover dark:text-gold ${CHECKBOX_RING}`}
                    >
                      <span>#{String(item.missionNumber).padStart(3, "0")}</span>
                      <ArrowRight className="h-3 w-3" aria-hidden="true" />
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
          {!showAllRemaining && remainingItems.length > visibleCap && (
            <button
              type="button"
              data-tone={tone}
              onClick={() => setShowAllRemaining(true)}
              className="clan-btn-secondary w-full justify-center text-sm"
            >
              Show all {remainingItems.length} unchecked items in this gate
            </button>
          )}
        </div>
      )}

      {checkedItems.length > 0 && (
        <details className="folio-recess p-2.5 text-xs">
          <summary className="inline-flex min-h-9 cursor-pointer items-center font-display text-xs font-bold uppercase tracking-wider text-cobalt underline underline-offset-3 dark:text-gold">
            Checked items in this gate ({checkedItems.length}) — expand to undo
          </summary>
          <ul className="mt-2 space-y-1">
            {checkedItems.map((item) => (
              <li
                key={item.key}
                className="flex items-center justify-between gap-2 rounded-[3px] border border-brass-rule bg-folio px-2.5 py-1.5"
              >
                <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-ink">
                  <input
                    type="checkbox"
                    checked={true}
                    onChange={() => setCheck(item.key, false)}
                    aria-label={`Undo check for ${item.label}`}
                    className={`h-4 w-4 shrink-0 cursor-pointer accent-[#15734b] dark:accent-[#34d399] ${CHECKBOX_RING}`}
                  />
                  <span className="truncate font-medium line-through opacity-80">
                    <LedgerText>{item.label}</LedgerText>
                  </span>
                </label>
                <span className="shrink-0 font-mono text-[11px] text-ink-soft">Uncheck to undo</span>
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
});

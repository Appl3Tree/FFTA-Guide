import { memo, useId, useMemo } from "react";

export type PerfectIvaliceSvgProps = {
  highlightSlots?: readonly number[];
  className?: string;
};

type TerrainTone = "desert" | "town" | "woods" | "field" | "mountain" | "hub";

const TERRAIN_BOX_CLASSES: Record<
  TerrainTone,
  {
    fill: string;
    stroke: string;
    title: string;
    subtitle: string;
  }
> = {
  desert: {
    fill: "fill-amber-100 dark:fill-amber-950",
    stroke: "stroke-amber-700 dark:stroke-amber-400",
    title: "fill-amber-950 dark:fill-amber-100",
    subtitle: "fill-amber-900 dark:fill-amber-200",
  },
  town: {
    fill: "fill-indigo-100 dark:fill-indigo-950",
    stroke: "stroke-indigo-700 dark:stroke-indigo-400",
    title: "fill-indigo-950 dark:fill-indigo-100",
    subtitle: "fill-indigo-900 dark:fill-indigo-200",
  },
  woods: {
    fill: "fill-emerald-100 dark:fill-emerald-950",
    stroke: "stroke-emerald-700 dark:stroke-emerald-400",
    title: "fill-emerald-950 dark:fill-emerald-100",
    subtitle: "fill-emerald-900 dark:fill-emerald-200",
  },
  field: {
    fill: "fill-sky-100 dark:fill-sky-950",
    stroke: "stroke-sky-700 dark:stroke-sky-400",
    title: "fill-sky-950 dark:fill-sky-100",
    subtitle: "fill-sky-900 dark:fill-sky-200",
  },
  mountain: {
    fill: "fill-rose-100 dark:fill-rose-950",
    stroke: "stroke-rose-700 dark:stroke-rose-400",
    title: "fill-rose-950 dark:fill-rose-100",
    subtitle: "fill-rose-900 dark:fill-rose-200",
  },
  hub: {
    fill: "fill-stone-200 dark:fill-slate-800",
    stroke: "stroke-stone-700 dark:stroke-amber-300",
    title: "fill-stone-950 dark:fill-slate-100",
    subtitle: "fill-stone-800 dark:fill-slate-200",
  },
};

type MapNode = {
  x: number;
  y: number;
  w: number;
  h: number;
  slot?: number;
  label: string;
  sublabel: string;
  tone: TerrainTone;
  isKeyTrigger?: boolean;
};

const DESERT_NODES: readonly MapNode[] = [
  {
    x: 32,
    y: 102,
    w: 150,
    h: 42,
    slot: 4,
    label: "#4 Eluut Sands",
    sublabel: "Desert · 1st Sand",
    tone: "desert",
  },
  {
    x: 196,
    y: 102,
    w: 160,
    h: 42,
    slot: 2,
    label: "#2 Gotor Sands",
    sublabel: "3S → Galmia Shoes*",
    tone: "desert",
    isKeyTrigger: true,
  },
  {
    x: 128,
    y: 178,
    w: 132,
    h: 42,
    slot: 5,
    label: "#5 Ulei River",
    sublabel: "Sands Hub · Marsh",
    tone: "hub",
  },
  {
    x: 32,
    y: 254,
    w: 150,
    h: 42,
    slot: 8,
    label: "#8 Jeraw Sands",
    sublabel: "2S → Ruby Earring",
    tone: "desert",
  },
  {
    x: 196,
    y: 254,
    w: 160,
    h: 42,
    slot: 6,
    label: "#6 Delia Dunes",
    sublabel: "4S → Mindu Gem",
    tone: "desert",
    isKeyTrigger: true,
  },
];

const SOUTH_WEB_NODES: readonly MapNode[] = [
  // Row 1 (y=94..134)
  {
    x: 392,
    y: 94,
    w: 124,
    h: 40,
    slot: 12,
    label: "#12 Nubswood",
    sublabel: "Woods",
    tone: "woods",
  },
  {
    x: 590,
    y: 94,
    w: 124,
    h: 40,
    slot: 14,
    label: "#14 Sprohm",
    sublabel: "Town (1st)",
    tone: "town",
  },
  {
    x: 792,
    y: 94,
    w: 156,
    h: 40,
    slot: 25,
    label: "#25 Baguba Port",
    sublabel: "4T → Ribbon",
    tone: "town",
    isKeyTrigger: true,
  },
  // Row 2 (y=160..200)
  {
    x: 392,
    y: 160,
    w: 142,
    h: 40,
    slot: 13,
    label: "#13 Roda Volcano",
    sublabel: "Hub · Mountain",
    tone: "mountain",
  },
  {
    x: 582,
    y: 160,
    w: 142,
    h: 40,
    label: "Cyril (Fixed)",
    sublabel: "Town Hub · 2F+2M",
    tone: "town",
  },
  {
    x: 792,
    y: 160,
    w: 156,
    h: 40,
    slot: 19,
    label: "#19 Lutia Pass",
    sublabel: "2T → Red Boots",
    tone: "mountain",
    isKeyTrigger: true,
  },
  // Row 3 (y=226..266, 14px horizontal gaps throughout — zero overlapping highlight halos)
  {
    x: 392,
    y: 226,
    w: 134,
    h: 40,
    slot: 17,
    label: "#17 Koringwood",
    sublabel: "→ Materia Blade",
    tone: "woods",
    isKeyTrigger: true,
  },
  {
    x: 540,
    y: 226,
    w: 118,
    h: 40,
    slot: 18,
    label: "#18 Aisenfield",
    sublabel: "Field",
    tone: "field",
  },
  {
    x: 672,
    y: 226,
    w: 126,
    h: 40,
    slot: 23,
    label: "#23 Ozmonfield",
    sublabel: "Gastra / Zeus*",
    tone: "field",
    isKeyTrigger: true,
  },
  {
    x: 812,
    y: 226,
    w: 136,
    h: 40,
    slot: 24,
    label: "#24 Cadoan",
    sublabel: "3T → Rubber Suit",
    tone: "town",
    isKeyTrigger: true,
  },
  // Row 4 (y=294..334, h=40)
  {
    x: 532,
    y: 294,
    w: 138,
    h: 40,
    slot: 22,
    label: "#22 Nargai Cave",
    sublabel: "3-Field Hub",
    tone: "hub",
  },
  {
    x: 702,
    y: 294,
    w: 130,
    h: 40,
    label: "Giza Plains",
    sublabel: "Fixed Field",
    tone: "field",
  },
];

const REWARD_CARDS = [
  {
    x: 20,
    w: 226,
    title: "Sands Ring (#2 · #6)",
    detailLines: ["3S → Galmia Shoes*", "4S → Mindu Gem"],
    fill: "fill-amber-50 dark:fill-amber-950/70",
    stroke: "stroke-amber-600 dark:stroke-amber-500",
    titleFill: "fill-amber-950 dark:fill-amber-200",
    detailFill: "fill-stone-800 dark:fill-slate-200",
  },
  {
    x: 258,
    w: 226,
    title: "Towns + Woods (#17)",
    detailLines: ["2 Towns + 2 Woods", "→ Materia Blade"],
    fill: "fill-emerald-50 dark:fill-emerald-950/70",
    stroke: "stroke-emerald-600 dark:stroke-emerald-500",
    titleFill: "fill-emerald-950 dark:fill-emerald-200",
    detailFill: "fill-stone-800 dark:fill-slate-200",
  },
  {
    x: 496,
    w: 226,
    title: "Fields + Mtns (#23)",
    detailLines: ["3F → Gastra Bow*", "2F + 2M → Zeus Mace"],
    fill: "fill-sky-50 dark:fill-sky-950/70",
    stroke: "stroke-sky-600 dark:stroke-sky-500",
    titleFill: "fill-sky-950 dark:fill-sky-200",
    detailFill: "fill-stone-800 dark:fill-slate-200",
  },
  {
    x: 734,
    w: 226,
    title: "Town Ring (#19 · #24 · #25)",
    detailLines: ["2T Red Boots · 3T Rubber Suit", "4T → Ribbon"],
    fill: "fill-indigo-50 dark:fill-indigo-950/70",
    stroke: "stroke-indigo-600 dark:stroke-indigo-500",
    titleFill: "fill-indigo-950 dark:fill-indigo-200",
    detailFill: "fill-stone-800 dark:fill-slate-200",
  },
] as const;

function renderNode(node: MapNode, highlighted: Set<number>) {
  const palette = TERRAIN_BOX_CLASSES[node.tone];
  const isHighlighted = node.slot !== undefined && highlighted.has(node.slot);
  const cx = node.x + node.w / 2;
  const line1Y = node.y + Math.round(node.h * 0.43);
  const line2Y = node.y + Math.round(node.h * 0.8);

  return (
    <g key={node.label}>
      {isHighlighted && (
        <rect
          x={node.x - 3}
          y={node.y - 3}
          width={node.w + 6}
          height={node.h + 6}
          rx={10}
          className="fill-none stroke-rose-700 dark:stroke-amber-300"
          strokeWidth={2.5}
        />
      )}
      <rect
        x={node.x}
        y={node.y}
        width={node.w}
        height={node.h}
        rx={8}
        className={`${palette.fill} ${palette.stroke}`}
        strokeWidth={node.isKeyTrigger ? 2 : 1.5}
      />
      <text
        x={cx}
        y={line1Y}
        textAnchor="middle"
        fontSize={12}
        fontWeight={700}
        className={palette.title}
      >
        {node.label}
      </text>
      <text
        x={cx}
        y={line2Y}
        textAnchor="middle"
        fontSize={12}
        fontWeight={node.isKeyTrigger ? 600 : 500}
        className={palette.subtitle}
      >
        {node.sublabel}
      </text>
    </g>
  );
}

export const PerfectIvaliceSvg = memo(function PerfectIvaliceSvg({
  highlightSlots = [],
  className = "",
}: PerfectIvaliceSvgProps) {
  const titleId = useId();
  const descId = useId();
  const highlighted = useMemo(() => new Set(highlightSlots), [highlightSlots]);

  return (
    <figure
      className={[
        "w-full overflow-hidden rounded-2xl border border-stone-300 bg-[#fcfaf5] p-3 shadow-sm",
        "dark:border-slate-700/80 dark:bg-[#191d2e]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div
        role="region"
        tabIndex={0}
        aria-label="Perfect Ivalice adjacency map"
        className="overflow-x-auto rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 dark:focus-visible:outline-amber-300"
      >
        <svg
          viewBox="0 0 980 462"
          role="img"
          aria-labelledby={`${titleId} ${descId}`}
          className="block h-auto w-full min-w-[680px] select-none sm:min-w-0 sm:max-w-full"
        >
          <title id={titleId}>
            AstroBlue&apos;s Perfect Ivalice Treasure Hunt Adjacency Map
          </title>
          <desc id={descId}>
            Slot-adjacency map of key Ivalice locations showing Treasure Hunt combos:
            #4 Eluut Sands (1st Sand), #8 Jeraw Sands (2 Sands → Ruby Earring), #2 Gotor Sands
            (3 Sands → Galmia Shoes), and #6 Delia Dunes (4 Sands → Mindu Gem) around #5 Ulei
            River; 2 Towns plus 2 Woods around #13 Roda Volcano unlocks Materia Blade at #17
            Koringwood; 3 Fields around #22 Nargai Cave unlocks Gastra Bow and 2 Fields plus
            2 Mountains around Cyril unlocks Zeus Mace at #23 Ozmonfield; and 2, 3, and 4 Towns
            around #19 Lutia Pass unlock Red Boots, Rubber Suit at #24 Cadoan, and Ribbon at
            #25 Baguba Port.
          </desc>

          {/* Outer grimoire frame */}
          <rect
            x={4}
            y={4}
            width={972}
            height={454}
            rx={14}
            className="fill-[#f8f3e8] stroke-stone-400 dark:fill-[#131726] dark:stroke-slate-600"
            strokeWidth={1.5}
          />
          <rect
            x={10}
            y={10}
            width={960}
            height={442}
            rx={10}
            className="fill-none stroke-amber-700/40 dark:stroke-amber-400/30"
            strokeWidth={1}
          />

          {/* Header */}
          <text
            x={24}
            y={31}
            fontSize={15}
            fontWeight={700}
            className="fill-stone-900 dark:fill-slate-100"
          >
            AstroBlue&apos;s &ldquo;Perfect Ivalice&rdquo; — Treasure Hunt Adjacency Map
          </text>
          <text
            x={24}
            y={49}
            fontSize={12}
            fontWeight={500}
            className="fill-stone-700 dark:fill-slate-300"
          >
            Slot-adjacency map (not geographic terrain) · Follow placement order for rare Treasure Hunts
          </text>

          <rect
            x={820}
            y={17}
            width={140}
            height={26}
            rx={13}
            className="fill-indigo-900 stroke-indigo-700 dark:fill-indigo-500/25 dark:stroke-indigo-400"
            strokeWidth={1}
          />
          <text
            x={890}
            y={34}
            textAnchor="middle"
            fontSize={12}
            fontWeight={700}
            className="fill-amber-100 dark:fill-indigo-200"
          >
            Adjacency Map
          </text>

          {/* Left Panel: Northern Sands Ring */}
          <rect
            x={20}
            y={62}
            width={348}
            height={290}
            rx={10}
            className="fill-[#fcfaf5] stroke-stone-300 dark:fill-[#191f33] dark:stroke-slate-700"
            strokeWidth={1.25}
          />
          <text
            x={32}
            y={82}
            fontSize={13}
            fontWeight={700}
            className="fill-amber-950 dark:fill-amber-200"
          >
            1. Northern Sands Ring (Hub: #5 Ulei River)
          </text>

          {/* Desert cluster edges */}
          <g
            className="stroke-amber-700 dark:stroke-amber-400"
            strokeWidth={2.5}
            strokeLinecap="round"
          >
            <line x1={107} y1={144} x2={166} y2={178} />
            <line x1={276} y1={144} x2={222} y2={178} />
            <line x1={107} y1={254} x2={166} y2={220} />
            <line x1={276} y1={254} x2={222} y2={220} />
          </g>

          {DESERT_NODES.map((node) => renderNode(node, highlighted))}

          <text
            x={194}
            y={332}
            textAnchor="middle"
            fontSize={12}
            fontWeight={600}
            className="fill-rose-800 dark:fill-rose-300"
          >
            *Galmia Shoes (#2): Single-player Treasure Hunt ONLY
          </text>

          {/* Right Panel: South-Central Interlocking Web */}
          <rect
            x={380}
            y={62}
            width={580}
            height={290}
            rx={10}
            className="fill-[#fcfaf5] stroke-stone-300 dark:fill-[#191f33] dark:stroke-slate-700"
            strokeWidth={1.25}
          />
          <text
            x={392}
            y={82}
            fontSize={13}
            fontWeight={700}
            className="fill-indigo-950 dark:fill-indigo-200"
          >
            2. South-Central Towns, Woods &amp; Fields Web (Slots #12–#25)
          </text>

          {/* South-central real map edges — grouped by combo color */}
          {/* 2 Towns + 2 Woods around #13 Roda Volcano */}
          <g
            className="stroke-emerald-700 dark:stroke-emerald-400"
            strokeWidth={2.5}
            strokeLinecap="round"
          >
            <line x1={454} y1={134} x2={458} y2={160} />
            <line x1={459} y1={200} x2={459} y2={226} />
            <line x1={610} y1={134} x2={514} y2={160} />
            <line x1={534} y1={180} x2={582} y2={180} />
          </g>

          {/* 4 Towns around #19 Lutia Pass */}
          <g
            className="stroke-indigo-700 dark:stroke-indigo-400"
            strokeWidth={2.5}
            strokeLinecap="round"
          >
            <line x1={694} y1={134} x2={812} y2={160} />
            <line x1={724} y1={180} x2={792} y2={180} />
            <line x1={870} y1={134} x2={870} y2={160} />
            <line x1={880} y1={200} x2={880} y2={226} />
          </g>

          {/* 3 Fields around #22 Nargai Cave & 2F+2M around Cyril */}
          <g
            className="stroke-sky-700 dark:stroke-sky-400"
            strokeWidth={2.5}
            strokeLinecap="round"
          >
            <line x1={622} y1={200} x2={599} y2={226} />
            <line x1={688} y1={200} x2={735} y2={226} />
            <line x1={599} y1={266} x2={590} y2={294} />
            <line x1={720} y1={266} x2={646} y2={294} />
            <line x1={670} y1={314} x2={702} y2={314} />
          </g>

          {SOUTH_WEB_NODES.map((node) => renderNode(node, highlighted))}

          {/* Bottom Combo Reward Strip */}
          {REWARD_CARDS.map((card) => {
            const cx = card.x + card.w / 2;
            return (
              <g key={card.title}>
                <rect
                  x={card.x}
                  y={366}
                  width={card.w}
                  height={72}
                  rx={9}
                  className={`${card.fill} ${card.stroke}`}
                  strokeWidth={1.5}
                />
                <text
                  x={cx}
                  y={386}
                  textAnchor="middle"
                  fontSize={12}
                  fontWeight={700}
                  className={card.titleFill}
                >
                  {card.title}
                </text>
                <text
                  x={cx}
                  y={406}
                  textAnchor="middle"
                  fontSize={12}
                  fontWeight={600}
                  className={card.detailFill}
                >
                  <tspan x={cx} dy={0}>
                    {card.detailLines[0]}
                  </tspan>
                  <tspan x={cx} dy={16}>
                    {card.detailLines[1]}
                  </tspan>
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <figcaption className="mt-2.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 border-t border-stone-200 pt-2 text-xs text-stone-700 dark:border-slate-700/80 dark:text-slate-300">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <span className="h-2.5 w-2.5 rounded-sm border border-amber-700 bg-amber-100 dark:border-amber-400 dark:bg-amber-950" />
            Desert (S)
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium">
            <span className="h-2.5 w-2.5 rounded-sm border border-indigo-700 bg-indigo-100 dark:border-indigo-400 dark:bg-indigo-950" />
            Town (T)
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium">
            <span className="h-2.5 w-2.5 rounded-sm border border-emerald-700 bg-emerald-100 dark:border-emerald-400 dark:bg-emerald-950" />
            Woods (W)
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium">
            <span className="h-2.5 w-2.5 rounded-sm border border-sky-700 bg-sky-100 dark:border-sky-400 dark:bg-sky-950" />
            Field (F)
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium">
            <span className="h-2.5 w-2.5 rounded-sm border border-rose-700 bg-rose-100 dark:border-rose-400 dark:bg-rose-950" />
            Mountain (M)
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium">
            <span className="h-2.5 w-2.5 rounded-sm border-2 border-rose-700 bg-transparent dark:border-amber-300" />
            Highlighted Slot (crimson / gold halo)
          </span>
        </div>
        <span className="font-medium text-stone-700 dark:text-slate-300">
          * Galmia Shoes (#2) is Treasure Hunt-only; Gastra Bow (#23) is its only Treasure Hunt source.
        </span>
      </figcaption>
    </figure>
  );
});

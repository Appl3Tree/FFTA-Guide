import { useId } from "react";

export type GameEmblemProps = {
  className?: string;
};

/**
 * St. Ivalice Gran Grimoire & Judge Master's Twin-Winged Sword-and-Scales Title Emblem.
 *
 * Designed as an authentic Final Fantasy Tactics Advance title-screen lockup:
 * - An open illustrated Ivalice parchment stage (St. Ivalice snows on the left folio,
 *   sun-lit Ivalice ramparts & isometric tactical tiles on the right folio).
 * - Asymmetric sweeping Judge Master's Twin-Winged Sword-and-Scales Crest & open Gran Grimoire
 *   with crimson Judge wax seal positioned off-center right.
 * - Physically overlapped & intersected by sculpted `FINAL FANTASY TACTICS`
 *   (sword-hilt T, descending F spur) and wide-tracked `ADVANCE` (uncial final E).
 * - 100% original inline SVG using theme-aware CSS custom properties for Light & Dark modes.
 */
export function GameEmblem({ className = "" }: GameEmblemProps) {
  const uid = useId().replace(/:/g, "");
  const gradParchmentL = `ffta-parch-l-${uid}`;
  const gradParchmentR = `ffta-parch-r-${uid}`;
  const gradGold = `ffta-gold-${uid}`;
  const gradFlame = `ffta-flame-${uid}`;
  const gradNavy = `ffta-navy-${uid}`;
  const gradBlade = `ffta-blade-${uid}`;
  const gradCrimson = `ffta-crimson-${uid}`;

  return (
    <svg
      viewBox="0 0 760 258"
      className={["ffta-title-emblem", className].filter(Boolean).join(" ")}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={gradParchmentL} x1="0" y1="0" x2="1" y2="0.2">
          <stop offset="0%" stopColor="var(--emblem-page-edge)" />
          <stop offset="78%" stopColor="var(--emblem-page-main)" />
          <stop offset="100%" stopColor="var(--emblem-page-gutter)" />
        </linearGradient>
        <linearGradient id={gradParchmentR} x1="0" y1="0.2" x2="1" y2="0">
          <stop offset="0%" stopColor="var(--emblem-page-gutter)" />
          <stop offset="22%" stopColor="var(--emblem-page-main)" />
          <stop offset="100%" stopColor="var(--emblem-page-edge)" />
        </linearGradient>
        <linearGradient id={gradGold} x1="0" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor="var(--emblem-gold-hi)" />
          <stop offset="52%" stopColor="var(--emblem-gold-mid)" />
          <stop offset="100%" stopColor="var(--emblem-gold-lo)" />
        </linearGradient>
        <linearGradient id={gradFlame} x1="0.1" y1="0.85" x2="0.95" y2="0.1">
          <stop offset="0%" stopColor="var(--emblem-navy-deep)" />
          <stop offset="32%" stopColor="var(--emblem-crimson)" />
          <stop offset="68%" stopColor="var(--emblem-flame)" />
          <stop offset="100%" stopColor="var(--emblem-gold-hi)" />
        </linearGradient>
        <linearGradient id={gradNavy} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--emblem-navy-hi)" />
          <stop offset="55%" stopColor="var(--emblem-navy-mid)" />
          <stop offset="100%" stopColor="var(--emblem-navy-deep)" />
        </linearGradient>
        <linearGradient id={gradBlade} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="var(--emblem-gold-mid)" />
          <stop offset="45%" stopColor="var(--emblem-blade-hi)" />
          <stop offset="100%" stopColor="var(--emblem-gold-hi)" />
        </linearGradient>
        <linearGradient id={gradCrimson} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--emblem-crimson-hi)" />
          <stop offset="100%" stopColor="var(--emblem-crimson)" />
        </linearGradient>
      </defs>

      {/* === 1. OPEN ILLUSTRATED IVALICE PARCHMENT STAGE === */}
      {/* Leather book binding silhouette */}
      <path
        d="M12 22c122-12 246-10 368 8 122-18 246-20 368-8v218c-122-10-246-8-368 8-122-16-246-18-368-8Z"
        fill="var(--emblem-binding)"
        stroke={`url(#${gradGold})`}
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {/* Left Folio Page (St. Ivalice winter parchment) */}
      <path
        d="M22 29c118-11 238-8 358 10v198c-120-14-240-15-358-6Z"
        fill={`url(#${gradParchmentL})`}
        stroke="var(--emblem-brass-line)"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Right Folio Page (Sun-lit Ivalice parchment) */}
      <path
        d="M738 29c-118-11-238-8-358 10v198c120-14 240-15 358-6Z"
        fill={`url(#${gradParchmentR})`}
        stroke="var(--emblem-brass-line)"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Stacked page leaf edges */}
      <path
        d="M17 234c119-9 240-8 363 8 123-16 244-17 363-8"
        fill="none"
        stroke="var(--emblem-brass-line)"
        strokeWidth="1.2"
        strokeOpacity="0.65"
      />
      {/* Center Tome Gutter Shadow */}
      <path d="M380 39v198" stroke="var(--emblem-gutter-ink)" strokeWidth="2.2" strokeOpacity="0.34" />

      {/* Inner decorative brass manuscript border & gilded corner clasps */}
      <path
        d="M34 39c110-9 224-6 336 9M390 48c112-15 226-18 336-9M34 218c110-8 224-7 336 7M390 225c112-14 226-15 336-7"
        fill="none"
        stroke="var(--emblem-brass-line)"
        strokeWidth="1"
        strokeOpacity="0.58"
      />
      <g fill="none" stroke={`url(#${gradGold})`} strokeWidth="2" strokeLinecap="square">
        <path d="M27 52V33l19-2M733 52V33l-19-2M27 207v19l19-1M733 207v19l-19-1" />
      </g>

      {/* Subtle cartographic Ivalice compass arcs & isometric tactical grid watermark */}
      <g
        fill="none"
        stroke="var(--emblem-map-line)"
        strokeWidth="1"
        strokeOpacity="0.45"
      >
        <path d="M62 194c52-88 152-136 276-126" strokeDasharray="2 5" />
        <path d="M412 66c122-10 224 38 286 124" strokeDasharray="2 5" />
        <circle cx="122" cy="88" r="34" strokeDasharray="1.5 4" />
        <path d="M122 46v84M80 88h84" strokeOpacity="0.28" />
        {/* Isometric tactical battle grid diamonds along bottom corners */}
        <path
          d="m48 194 26-11 26 11-26 11Zm52 0 26-11 26 11-26 11Zm-26 11 26-11 26 11-26 11Zm532-11 26-11 26 11-26 11Zm52 0 26-11 26 11-26 11Zm-26 11 26-11 26 11-26 11Z"
          fill="var(--emblem-tile-fill)"
          strokeOpacity="0.32"
        />
      </g>

      {/* St. Ivalice winter snowflakes (left folio) & distant Ivalice spires (right folio) */}
      <g
        fill="none"
        stroke="var(--emblem-winter-mark)"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeOpacity="0.72"
      >
        <path d="M74 68v12m-5-9 10 6m0-6-10 6M158 55v10m-4.5-7.5 9 5m0-5-9 5M98 112v8m-3.5-6 7 4m0-4-7 4" />
      </g>
      <g fill="var(--emblem-castle)" fillOpacity="0.22" stroke="var(--emblem-map-line)" strokeWidth="0.9" strokeOpacity="0.45">
        <path d="M622 104v-28h7v5h7v-17h-3v-7h6v5h5v-5h6v8h-3v21h7v-7h6v5h5v-5h7v25Z" />
      </g>

      {/* === 2. ASYMMETRIC GRAN GRIMOIRE & JUDGE MASTER TWIN-WINGED SWORD-AND-SCALES CREST === */}
      {/* Positioned off-center right (cx ~ 495) so the title wordmark physically intersects it */}
      <g>
        {/* Warm mist halo radiating behind Judge crest */}
        <ellipse
          cx="504"
          cy="118"
          rx="148"
          ry="82"
          fill={`url(#${gradFlame})`}
          fillOpacity="0.16"
        />

        {/* Sweeping Left Royal-Navy Armored Wing & Cloak Plume (trails down-right under TACTICS) */}
        <path
          d="M466 106c-34-18-76-26-114-14 26 9 48 20 66 36-20-3-42 0-60 9 32 7 62 18 86 35 19-16 32-40 22-66Z"
          fill={`url(#${gradNavy})`}
          stroke="var(--emblem-gold-mid)"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path
          d="M376 96c28 5 54 14 78 27M394 118c22 5 44 13 64 24"
          fill="none"
          stroke="var(--emblem-gold-hi)"
          strokeWidth="1"
          strokeOpacity="0.65"
          strokeLinecap="round"
        />

        {/* Blazing Sunset-Gold & Crimson Right Judge Wing sweeping diagonally up-right (echoes real FFTA logo!) */}
        <path
          d="M492 108c46-48 118-74 196-84-32 23-62 42-92 58 28-4 58-4 82 2-44 18-88 33-136 52 20 6 42 10 62 18-44 8-88 6-126-4Z"
          fill={`url(#${gradFlame})`}
          stroke="var(--emblem-gold-lo)"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path
          d="M524 94c42-22 86-38 134-50M530 112c38-12 78-22 118-26"
          fill="none"
          stroke="var(--emblem-gold-hi)"
          strokeWidth="1.2"
          strokeOpacity="0.82"
          strokeLinecap="round"
        />

        {/* Lower trailing royal-navy Judge greave / cloak tail piercing below TACTICS */}
        <path
          d="M542 152c24 24 50 48 76 70-20-6-37-15-52-29-2 11-2 20 1 29-23-16-40-37-49-60Z"
          fill={`url(#${gradNavy})`}
          stroke="var(--emblem-gold-mid)"
          strokeWidth="1.15"
          strokeLinejoin="round"
        />

        {/* Judge Master's Diagonal Broadsword sweeping from lower-left through crest to upper-right */}
        <g>
          {/* Broad beveled Judge blade */}
          <path
            d="M412 192 560 72l52-24-30 48-148 112Z"
            fill={`url(#${gradBlade})`}
            stroke="var(--emblem-navy-deep)"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M424 186 592 58"
            stroke="var(--emblem-blade-hi)"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          {/* Ornate winged crossguard & golden Judge pommel ring */}
          <path
            d="M542 64c18 12 34 26 46 44l-14 8c-12-16-26-29-43-40Z"
            fill={`url(#${gradGold})`}
            stroke="var(--emblem-navy-deep)"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <path
            d="M582 68 622 40l8 11-40 28Z"
            fill={`url(#${gradNavy})`}
            stroke="var(--emblem-gold-hi)"
            strokeWidth="1.2"
          />
          <circle
            cx="632"
            cy="42"
            r="11.5"
            fill="none"
            stroke={`url(#${gradGold})`}
            strokeWidth="4.2"
          />
          <circle
            cx="632"
            cy="42"
            r="5.5"
            fill="var(--emblem-crimson-hi)"
            stroke="var(--emblem-gold-hi)"
            strokeWidth="1.2"
          />
        </g>

        {/* Judge Master's Visored Helm & Crowned Escutcheon at Crest Heart */}
        <path
          d="M486 48 504 60l18-12 6 28-14 14v16l-10 10-10-10V90l-14-14Z"
          fill={`url(#${gradNavy})`}
          stroke={`url(#${gradGold})`}
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M504 58 514 70l-5 8h-10l-5-8Zm-10 21h20l-4 8h-12Z"
          fill={`url(#${gradGold})`}
        />

        {/* Judge Balance Scales suspended symmetrically from the winged crossbar */}
        <g stroke={`url(#${gradGold})`} strokeLinecap="round" strokeLinejoin="round">
          <path d="M430 92h148" strokeWidth="2.2" />
          <path d="M442 93 431 121h22Zm124 0-11 28h22Z" fill="none" strokeWidth="1.25" />
          <path d="M428 121h28a14 11 0 0 1-28 0Zm124 0h28a14 11 0 0 1-28 0Z" fill={`url(#${gradGold})`} stroke="var(--emblem-navy-deep)" strokeWidth="1.1" />
        </g>

        {/* Open Gran Grimoire Mini-Tome & Crimson Wax Seal beneath the Sword Heart */}
        <g transform="translate(446 116)">
          <path
            d="M4 22c18-9 36-9 54 1 18-10 36-10 54-1v26c-18-9-36-9-54 1-18-10-36-10-54-1Z"
            fill="var(--emblem-page-main)"
            stroke={`url(#${gradGold})`}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M58 23v26" stroke="var(--emblem-gold-lo)" strokeWidth="1.4" />
          {/* Crimson Seal Ribbon */}
          <path
            d="M50 48v25l8-6.5 8 6.5V48Z"
            fill={`url(#${gradCrimson})`}
            stroke="var(--emblem-navy-deep)"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
          <circle
            cx="58"
            cy="49"
            r="9.2"
            fill={`url(#${gradCrimson})`}
            stroke={`url(#${gradGold})`}
            strokeWidth="1.8"
          />
          <path d="M58 44.5 61.5 49 58 53.5 54.5 49Z" fill="var(--emblem-gold-hi)" />
        </g>
      </g>

      {/* === 3. PHYSICALLY OVERLAPPING SCULPTED FFTA WORDMARK === */}
      <g className="ffta-wordmark-group">
        {/* Protective halo behind sculpted F blade-spur & FANTASY's T Judge-Sword hilt crown */}
        <path
          d="M52 162h8.5l-2 9-12 12 5.5-15Z"
          className="ffta-wordmark-accent-halo"
        />
        <path
          d="M350.5 127v-12h-7v-3.2h7L353 103l2.5 8.8h7v3.2h-7v12Z"
          className="ffta-wordmark-accent-halo"
        />

        <text
          x="380"
          y="164"
          textAnchor="middle"
          textLength="664"
          lengthAdjust="spacingAndGlyphs"
          className="ffta-wordmark-main"
        >
          FINAL FANTASY TACTICS
        </text>

        {/* Seamless ink join for F blade-spur & FANTASY's T Judge-Sword crown */}
        <path
          d="M52.5 160.5h7.5l-2 10-11 11.5 5.5-14.5Z"
          className="ffta-wordmark-accent-fill"
        />
        <path
          d="M350.8 127.5v-12.5h-6.8v-3h6.8L353 103.5l2.2 8.5h6.8v3h-6.8v12.5Z"
          className="ffta-wordmark-accent-fill"
        />

        {/* Wide-tracked outlined ADVANCE physically overlapping lower half of FANTASY TACTICS */}
        <g transform="translate(0, 6)">
          <text
            x="364"
            y="188"
            textAnchor="middle"
            className="ffta-wordmark-advance"
          >
            ADVANC
          </text>
          {/* Authentic curved uncial 'Є' from the official FFTA logo, matching ADVANCE tracking & stroke weight */}
          <g transform="translate(483, 161)">
            <path
              d="M23 3.4C17.8 0.7 8.8 1.2 4.6 7.3 1.6 11.7 1.6 17.7 4.6 22.1c4.2 6.1 13.2 6.6 18.4 3.9M3.4 14.7h17.4"
              fill="none"
              stroke="var(--emblem-advance-outline)"
              strokeWidth="8.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M23 3.4C17.8 0.7 8.8 1.2 4.6 7.3 1.6 11.7 1.6 17.7 4.6 22.1c4.2 6.1 13.2 6.6 18.4 3.9M3.4 14.7h17.4"
              fill="none"
              stroke="var(--emblem-advance-fill)"
              strokeWidth="4.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        </g>

        {/* Twin gilded flanking rules & St. Ivalice subtitle bar underneath */}
        <path
          d="M54 216h156M550 216h156"
          stroke={`url(#${gradGold})`}
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M218 216l5-4 5 4-5 4Zm314 0l5-4 5 4-5 4Z"
          fill={`url(#${gradGold})`}
        />
        <text
          x="380"
          y="220"
          textAnchor="middle"
          className="ffta-wordmark-sub"
        >
          ST. IVALICE GRAN GRIMOIRE
        </text>
      </g>
    </svg>
  );
}

import type { SVGProps } from "react";

export type GameIconProps = SVGProps<SVGSVGElement> & {
  className?: string;
};

const baseProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  "aria-hidden": true as const,
};

/** Open St. Ivalice Gran Grimoire tome with brass corner clasps and crimson bookmark ribbon. */
export function GranGrimoireIcon({ className = "h-4 w-4 shrink-0", ...props }: GameIconProps) {
  return (
    <svg {...baseProps} className={className} {...props}>
      <path
        d="M3 6.5c3-1.6 6-1.6 9 .4 3-2 6-2 9-.4v11.3c-3-1.6-6-1.6-9 .4-3-2-6-2-9-.4V6.5Z"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinejoin="round"
      />
      <path d="M12 6.9v11.3" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M5.5 9.6c1.5-.5 3-.4 4.2.2M5.5 12.6c1.5-.5 3-.4 4.2.2M18.5 9.6c-1.5-.5-3-.4-4.2.2M18.5 12.6c-1.5-.5-3-.4-4.2.2"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <path
        d="M10.4 17.5v4.3l1.6-1.2 1.6 1.2v-4.3"
        fill="var(--icon-crimson)"
        stroke="var(--icon-crimson)"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      <path
        d="M12 3.2 13.7 5 12 6.8 10.3 5Z"
        fill="var(--icon-gold)"
        stroke="currentColor"
        strokeWidth="0.9"
      />
    </svg>
  );
}

/** Antique brass Ivalice world-map cartographer's compass rose & route needle. */
export function IvaliceCompassIcon({ className = "h-4 w-4 shrink-0", ...props }: GameIconProps) {
  return (
    <svg {...baseProps} className={className} {...props}>
      <circle
        cx="12"
        cy="12"
        r="8.8"
        fill="currentColor"
        fillOpacity="0.12"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <circle
        cx="12"
        cy="12"
        r="6.2"
        stroke="currentColor"
        strokeOpacity="0.42"
        strokeWidth="1"
        strokeDasharray="2 2"
      />
      <path
        d="M12 2.2v2.4M12 19.4v2.4M2.2 12h2.4M19.4 12h2.4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M15.8 8.2 13.4 13.4 8.2 15.8 10.6 10.6Z"
        fill="var(--icon-gold)"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      <path d="M15.8 8.2 13.4 13.4 10.6 10.6Z" fill="var(--icon-crimson)" fillOpacity="0.78" />
      <circle cx="12" cy="12" r="1.25" fill="currentColor" />
    </svg>
  );
}

/** Cyril Pub Mission parchment scroll bound with a crimson wax Judge seal. */
export function PubMissionScrollIcon({ className = "h-4 w-4 shrink-0", ...props }: GameIconProps) {
  return (
    <svg {...baseProps} className={className} {...props}>
      <path
        d="M5.5 4.5h11a2 2 0 0 1 2 2v10.2a2.3 2.3 0 0 1-2.3 2.3H6.5a2 2 0 0 1-2-2V6.5a2 2 0 0 1 2-2Z"
        fill="currentColor"
        fillOpacity="0.14"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M3.2 5.2h2.3M18.5 5.2h2.3M8 8.6h7.5M8 11.6h6M8 14.6h3.5"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
      />
      <path
        d="M14.3 17.5v4l1.7-1.1 1.7 1.1v-4"
        fill="var(--icon-crimson)"
        stroke="var(--icon-crimson)"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />
      <circle
        cx="16"
        cy="16.2"
        r="2.8"
        fill="var(--icon-crimson)"
        stroke="var(--icon-gold)"
        strokeWidth="1.1"
      />
    </svg>
  );
}

/** Twin fanned GBA Judge Law Cards — Red Card (forbidden) over Yellow Card (caution). */
export function LawCardsIcon({ className = "h-4 w-4 shrink-0", ...props }: GameIconProps) {
  return (
    <svg {...baseProps} className={className} {...props}>
      {/* Yellow Law Card (back right) */}
      <g transform="rotate(11 15 12)">
        <rect
          x="10.8"
          y="4"
          width="8.8"
          height="14.2"
          rx="1.5"
          fill="var(--icon-gold)"
          fillOpacity="0.88"
          stroke="currentColor"
          strokeWidth="1.45"
        />
        <path
          d="M15.2 7.4v4.4M15.2 14.2v.6"
          stroke="#2d1a06"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </g>
      {/* Red Law Card (front left) */}
      <g transform="rotate(-10 9 13)">
        <rect
          x="4.4"
          y="5"
          width="8.8"
          height="14.2"
          rx="1.5"
          fill="var(--icon-crimson)"
          stroke="currentColor"
          strokeWidth="1.45"
        />
        <path
          d="M6.8 9.6 10.8 14M10.8 9.6 6.8 14"
          stroke="#fff7ea"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

/** Ornate Ivalice Mythril Blade & Gilded Crossguard (Equipment & Arms). */
export function EquipmentBladeIcon({ className = "h-4 w-4 shrink-0", ...props }: GameIconProps) {
  return (
    <svg {...baseProps} className={className} {...props}>
      <path
        d="M19.8 4.2 14.5 5.4 7.6 12.3l4.1 4.1 6.9-6.9 1.2-5.3Z"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M18.2 5.8 10 14" stroke="currentColor" strokeOpacity="0.6" strokeWidth="1.15" strokeLinecap="round" />
      <path
        d="M6.4 10.6 13.4 17.6"
        stroke="var(--icon-gold)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M8.6 15.4 5 19"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="4.5" cy="19.5" r="1.4" fill="var(--icon-gold)" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

/** Heraldic Ivalice Clan Shield & Job Crest with crossed swords behind. */
export function ClanCrestIcon({ className = "h-4 w-4 shrink-0", ...props }: GameIconProps) {
  return (
    <svg {...baseProps} className={className} {...props}>
      <path
        d="M4.2 4.2 19.8 19.8M19.8 4.2 4.2 19.8"
        stroke="currentColor"
        strokeOpacity="0.55"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M12 3.2 18.2 5.7v6.1c0 4.2-2.8 7.3-6.2 9-3.4-1.7-6.2-4.8-6.2-9V5.7L12 3.2Z"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinejoin="round"
      />
      <path
        d="M12 7.2 14.6 11.4 12 15.6 9.4 11.4Z"
        fill="var(--icon-gold)"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Floating faceted Ivalice Totema Crystal with ritual crescent halo (Bestiary). */
export function TotemaCrystalIcon({ className = "h-4 w-4 shrink-0", ...props }: GameIconProps) {
  return (
    <svg {...baseProps} className={className} {...props}>
      <path
        d="M5.5 7.5a8.5 8.5 0 0 0 0 9M18.5 7.5a8.5 8.5 0 0 1 0 9"
        stroke="var(--icon-gold)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M12 2.8 16.8 9.8 12 21.2 7.2 9.8Z"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M12 2.8v18.4M7.2 9.8h9.6"
        stroke="currentColor"
        strokeOpacity="0.58"
        strokeWidth="1.15"
      />
      <path d="M12 7.4 14 10.6 12 14.2 10 10.6Z" fill="var(--icon-gold)" />
    </svg>
  );
}

/** Azure Blue Magic spirit orb & rune aura (Blue Mage Learning). */
export function BlueMagicIcon({ className = "h-4 w-4 shrink-0", ...props }: GameIconProps) {
  return (
    <svg {...baseProps} className={className} {...props}>
      <path
        d="M12 3.2c2.8 3.6 5.6 6.7 5.6 10.1a5.6 5.6 0 1 1-11.2 0c0-3.4 2.8-6.5 5.6-10.1Z"
        fill="var(--icon-cobalt)"
        fillOpacity="0.28"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M12 8.2 14.4 13 12 16.6 9.6 13Z"
        fill="var(--icon-cobalt)"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      <path
        d="M4.2 6.8 5.2 5.8M19.8 6.8 18.8 5.8M3.4 12h1.6M19 12h1.6"
        stroke="var(--icon-gold)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Hunter's Monster Bank Capture Net & gilded clasp ring. */
export function CaptureNetIcon({ className = "h-4 w-4 shrink-0", ...props }: GameIconProps) {
  return (
    <svg {...baseProps} className={className} {...props}>
      <path
        d="M4 20 9.6 14.4"
        stroke="var(--icon-gold)"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <ellipse
        cx="14"
        cy="9.8"
        rx="6.2"
        ry="5.6"
        transform="rotate(-38 14 9.8)"
        fill="currentColor"
        fillOpacity="0.14"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M10.4 7.2 17.6 12.4M12.4 5.2 18.6 9.8M9.4 10.2 15.6 14.8M11.6 13.8 16.8 6.2M9.8 11.4 14.2 5.2"
        stroke="currentColor"
        strokeOpacity="0.62"
        strokeWidth="1.05"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Ivalice Town Shop merchant satchel & guild coin crest. */
export function TownShopSignIcon({ className = "h-4 w-4 shrink-0", ...props }: GameIconProps) {
  return (
    <svg {...baseProps} className={className} {...props}>
      <path
        d="M8.5 7.4 7.2 4.2h9.6l-1.3 3.2"
        fill="var(--icon-gold)"
        fillOpacity="0.55"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M8.2 7.4h7.6c2.6 1.8 4 4.8 3.6 8.3-.3 2.5-2.1 4.1-4.8 4.1H9.4c-2.7 0-4.5-1.6-4.8-4.1-.4-3.5 1-6.5 3.6-8.3Z"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M7.8 7.8h8.4" stroke="var(--icon-gold)" strokeWidth="1.6" strokeLinecap="round" />
      <circle
        cx="12"
        cy="13.8"
        r="2.4"
        fill="var(--icon-gold)"
        stroke="currentColor"
        strokeWidth="1.15"
      />
    </svg>
  );
}

/** Judge Master's Twin-Winged Balance Scales & Sword emblem. */
export function JudgeScalesIcon({ className = "h-4 w-4 shrink-0", ...props }: GameIconProps) {
  return (
    <svg {...baseProps} className={className} {...props}>
      <path
        d="M12 3.2v16.4M8.5 20h7M4.5 7.5h15"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M6.2 7.6 3.8 13.5h4.8L6.2 7.6Zm11.6 0-2.4 5.9h4.8l-2.4-5.9Z"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      <path
        d="M3.6 13.5a2.6 2.6 0 0 0 5.2 0H3.6Zm11.6 0a2.6 2.6 0 0 0 5.2 0h-5.2Z"
        fill="var(--icon-gold)"
        stroke="currentColor"
        strokeWidth="1.1"
      />
      <circle cx="12" cy="7.5" r="1.6" fill="var(--icon-gold)" stroke="currentColor" strokeWidth="1.1" />
    </svg>
  );
}

/**
 * Classic GBA Final Fantasy Tactics Advance active menu pointer:
 * Crisp ivory-white gloved pointing finger with gilded brass cuff & dark-ink GBA pixel-bevel silhouette.
 */
export function GbaCursorIcon({ className = "h-4 w-5 shrink-0", ...props }: GameIconProps) {
  return (
    <svg viewBox="0 0 26 20" fill="none" aria-hidden="true" className={className} {...props}>
      {/* Brass sleeve cuff */}
      <path
        d="M2 6.5h4.2v7H2a1 1 0 0 1-1-1v-5a1 1 0 0 1 1-1Z"
        fill="var(--cursor-cuff)"
        stroke="var(--cursor-ink)"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {/* Ivory tactics gauntlet pointing right */}
      <path
        d="M6.2 6.4 10.6 4.2c1.1-.5 2.4.2 2.4 1.4v.9h9.2c1.2 0 2.1.8 2.1 1.9 0 1.1-.9 1.9-2.1 1.9h-6.4v1.1h2.2c.9 0 1.6.7 1.6 1.5s-.7 1.5-1.6 1.5h-2.5v1c0 1-.8 1.8-1.9 1.8H9.8c-1.4 0-2.6-.7-3.6-1.8V6.4Z"
        fill="var(--cursor-fill)"
        stroke="var(--cursor-ink)"
        strokeWidth="1.45"
        strokeLinejoin="round"
      />
      {/* Subtle shading crease */}
      <path
        d="M12.6 10.3h4.2M12.6 12.9h2.8"
        stroke="var(--cursor-shade)"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
    </svg>
  );
}

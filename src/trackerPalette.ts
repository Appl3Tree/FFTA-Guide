export type TrackerColor =
  | "blue"
  | "emerald"
  | "gold"
  | "red"
  | "teal"
  | "copper"
  | "slate"
  | "violet"
  | "amber";

export const TRACKER_COLOR = {
  blueMagic: "blue",
  captures: "emerald",
  missions: "gold",
  missables: "red",
  recommended: "teal",
  conditional: "copper",
  optional: "slate",
  mapPlacements: "violet",
  sidequests: "amber",
} as const satisfies Record<string, TrackerColor>;

export const ACQUISITION_TRACKER_COLOR = {
  permanent: TRACKER_COLOR.missables,
  recommended: TRACKER_COLOR.recommended,
  conditional: TRACKER_COLOR.conditional,
  optional: TRACKER_COLOR.optional,
} as const;

export const TRACKER_PALETTE: Record<
  TrackerColor,
  {
    badge: string;
    text: string;
    border: string;
    cardBorder: string;
    button: string;
    progress: string;
    panel: string;
    accent: string;
  }
> = {
  blue: {
    badge: "law-badge",
    text: "text-[#153482] dark:text-[#93c5fd]",
    border: "border-[#1d4ed8] dark:border-[#60a5fa]",
    cardBorder: "border-[#9db7ed] dark:border-[#2a487f]",
    button: "clan-btn",
    progress: "text-[#1d4ed8] dark:text-[#60a5fa]",
    panel: "bg-[#f6f9ff] dark:bg-[#111e38]",
    accent: "accent-[#1d4ed8] dark:accent-[#60a5fa]",
  },
  emerald: {
    badge: "law-badge",
    text: "text-[#0e4f34] dark:text-[#6ee7b7]",
    border: "border-[#15734b] dark:border-[#34d399]",
    cardBorder: "border-[#93ccb0] dark:border-[#225c48]",
    button: "clan-btn",
    progress: "text-[#15734b] dark:text-[#34d399]",
    panel: "bg-[#f4fbf7] dark:bg-[#0f221d]",
    accent: "accent-[#15734b] dark:accent-[#34d399]",
  },
  gold: {
    badge: "law-badge",
    text: "text-[#8a3d05] dark:text-[#fbbf24]",
    border: "border-[#b45309] dark:border-[#fbbf24]",
    cardBorder: "border-[#d8ad66] dark:border-[#78551f]",
    button: "clan-btn",
    progress: "text-[#b45309] dark:text-[#fbbf24]",
    panel: "bg-[#fffaf0] dark:bg-[#1e1911]",
    accent: "accent-[#b45309] dark:accent-[#fbbf24]",
  },
  red: {
    badge: "law-badge",
    text: "text-[#7f1422] dark:text-[#fca5a5]",
    border: "border-[#b91c2e] dark:border-[#f87171]",
    cardBorder: "border-[#dfa0a6] dark:border-[#7f2937]",
    button: "clan-btn",
    progress: "text-[#b91c2e] dark:text-[#f87171]",
    panel: "bg-[#fff7f7] dark:bg-[#22121a]",
    accent: "accent-[#b91c2e] dark:accent-[#f87171]",
  },
  teal: {
    badge: "law-badge",
    text: "text-[#0f4c52] dark:text-[#5eead4]",
    border: "border-[#0f766e] dark:border-[#2dd4bf]",
    cardBorder: "border-[#8ec9c4] dark:border-[#1f5c63]",
    button: "clan-btn",
    progress: "text-[#0f766e] dark:text-[#2dd4bf]",
    panel: "bg-[#f3fbfa] dark:bg-[#0f2027]",
    accent: "accent-[#0f766e] dark:accent-[#2dd4bf]",
  },
  copper: {
    badge: "law-badge",
    text: "text-[#7c2d09] dark:text-[#fdba74]",
    border: "border-[#b84a14] dark:border-[#fb923c]",
    cardBorder: "border-[#dda982] dark:border-[#7a4224]",
    button: "clan-btn",
    progress: "text-[#b84a14] dark:text-[#fb923c]",
    panel: "bg-[#fff8f2] dark:bg-[#211713]",
    accent: "accent-[#b84a14] dark:accent-[#fb923c]",
  },
  slate: {
    badge: "law-badge",
    text: "text-[#2e3744] dark:text-[#cbd5e1]",
    border: "border-[#526072] dark:border-[#94a3b8]",
    cardBorder: "border-[#b6b1a3] dark:border-[#46546b]",
    button: "clan-btn",
    progress: "text-[#526072] dark:text-[#94a3b8]",
    panel: "bg-[#f8f6f0] dark:bg-[#141d2d]",
    accent: "accent-[#526072] dark:accent-[#94a3b8]",
  },
  violet: {
    badge: "law-badge",
    text: "text-[#43207d] dark:text-[#c4b5fd]",
    border: "border-[#6d28d9] dark:border-[#a78bfa]",
    cardBorder: "border-[#bba5eb] dark:border-[#523b87]",
    button: "clan-btn",
    progress: "text-[#6d28d9] dark:text-[#a78bfa]",
    panel: "bg-[#f9f6ff] dark:bg-[#18142b]",
    accent: "accent-[#6d28d9] dark:accent-[#a78bfa]",
  },
  amber: {
    badge: "law-badge",
    text: "text-[#8a3d05] dark:text-[#fbbf24]",
    border: "border-[#b45309] dark:border-[#fbbf24]",
    cardBorder: "border-[#d8ad66] dark:border-[#78551f]",
    button: "clan-btn",
    progress: "text-[#b45309] dark:text-[#fbbf24]",
    panel: "bg-[#fffaf0] dark:bg-[#1e1911]",
    accent: "accent-[#b45309] dark:accent-[#fbbf24]",
  },
};

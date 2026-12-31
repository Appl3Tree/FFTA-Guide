import { memo } from "react";
import type { RecoveryStatus } from "../data/companionData.ts";

const RECOVERY_META: Record<
  RecoveryStatus,
  { label: string; shortLabel: string; tone: "red" | "copper" | "emerald" }
> = {
  permanent: {
    label: "Permanent — Gone Forever",
    shortLabel: "Permanent — Gone Forever",
    tone: "red",
  },
  conditional: {
    label: "Limited Chances",
    shortLabel: "Limited Chances",
    tone: "copper",
  },
  recoverable: {
    label: "Available Again Later",
    shortLabel: "Available Again Later",
    tone: "emerald",
  },
  "not-saved": {
    label: "Not Kept After the Story",
    shortLabel: "Not Kept After the Story",
    tone: "red",
  },
};

export const RecoveryBadge = memo(function RecoveryBadge({
  status,
  compact = false,
}: {
  status: RecoveryStatus;
  compact?: boolean;
}) {
  const meta = RECOVERY_META[status];
  return (
    <span data-tone={meta.tone} className="law-badge">
      {compact ? meta.shortLabel : meta.label}
    </span>
  );
});

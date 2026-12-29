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
    label: "Finite / Layout — Limited Backup",
    shortLabel: "Finite / Layout Backup",
    tone: "copper",
  },
  recoverable: {
    label: "Repeatable / Recoverable",
    shortLabel: "Repeatable / Recoverable",
    tone: "emerald",
  },
  "not-saved": {
    label: "Not Retained on Postgame Save",
    shortLabel: "Not Saved Postgame",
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

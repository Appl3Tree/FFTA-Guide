const ledgerStat = /(#\d{3}(?!\d)|\b\d+\s+(?:AP|JP|MP)\b|\b\d+\+? turfs?\b|\bTier \d+\b)/i;

export function LedgerText({ children }: { children: string }) {
  const parts = children.split(ledgerStat);
  if (parts.length === 1) return children;
  return parts.map((part, index) =>
    index % 2 ? <span key={index} className="ledger-number">{part}</span> : part,
  );
}

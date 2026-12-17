import { formatPct } from "@/lib/format";

export function ChangeBadge({ value, label = "12-month change" }: { value: number; label?: string }) {
  const tone = value > 0 ? "text-positive bg-positive/10" : value < 0 ? "text-negative bg-negative/10" : "text-muted bg-line/60";
  const arrow = value > 0 ? "▲" : value < 0 ? "▼" : "■";
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium tabular-nums ${tone}`}>
      <span aria-hidden>{arrow}</span>
      <span className="sr-only">{label}:</span>
      {formatPct(value)}
    </span>
  );
}

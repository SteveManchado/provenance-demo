import type { ValuationPoint } from "@/lib/data/types";
import { formatMonth, formatUSD, formatUSDCompact } from "@/lib/format";

/**
 * Dependency-free SVG line chart, rendered on the server. Screen readers get a
 * summary and a data table instead of the drawing.
 */
export function ValuationChart({ history, low, high }: { history: ValuationPoint[]; low: number; high: number }) {
  const W = 640;
  const H = 240;
  const pad = { top: 16, right: 16, bottom: 28, left: 56 };

  const values = history.map((p) => p.value);
  const min = Math.min(...values, low) * 0.95;
  const max = Math.max(...values, high) * 1.05;
  const x = (i: number) => pad.left + (i / (history.length - 1)) * (W - pad.left - pad.right);
  const y = (v: number) => pad.top + (1 - (v - min) / (max - min)) * (H - pad.top - pad.bottom);

  const line = history.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(" ");
  const area = `${line} L${x(history.length - 1)},${H - pad.bottom} L${x(0)},${H - pad.bottom} Z`;
  const ticks = Array.from({ length: 4 }, (_, i) => min + ((max - min) * i) / 3);
  const first = history[0];
  const last = history[history.length - 1];

  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" aria-hidden>
        <defs>
          <linearGradient id="area" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--color-accent)" stopOpacity="0.25" />
            <stop offset="100%" stopColor="var(--color-accent)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* Current estimate range */}
        <rect x={pad.left} width={W - pad.left - pad.right} y={y(high)} height={y(low) - y(high)} fill="var(--color-accent-soft)" opacity="0.6" />
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.left} x2={W - pad.right} y1={y(t)} y2={y(t)} stroke="var(--color-line)" />
            <text x={pad.left - 8} y={y(t)} textAnchor="end" dominantBaseline="middle" className="fill-muted text-[11px]">
              {formatUSDCompact(t)}
            </text>
          </g>
        ))}
        <path d={area} fill="url(#area)" />
        <path d={line} fill="none" stroke="var(--color-accent)" strokeWidth="2.5" strokeLinejoin="round" />
        <circle cx={x(history.length - 1)} cy={y(last.value)} r="4.5" fill="var(--color-accent)" />
        {[0, Math.floor(history.length / 2), history.length - 1].map((i) => (
          <text key={i} x={x(i)} y={H - 8} textAnchor={i === 0 ? "start" : i === history.length - 1 ? "end" : "middle"} className="fill-muted text-[11px]">
            {formatMonth(history[i].month)}
          </text>
        ))}
      </svg>
      <figcaption className="sr-only">
        Model valuation went from {formatUSD(first.value)} in {formatMonth(first.month)} to {formatUSD(last.value)} in{" "}
        {formatMonth(last.month)}. Shaded band: current estimate range.
      </figcaption>
      <table className="sr-only">
        <caption>Monthly model valuation</caption>
        <thead>
          <tr>
            <th scope="col">Month</th>
            <th scope="col">Value</th>
          </tr>
        </thead>
        <tbody>
          {history.map((p) => (
            <tr key={p.month}>
              <td>{formatMonth(p.month)}</td>
              <td>{formatUSD(p.value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}

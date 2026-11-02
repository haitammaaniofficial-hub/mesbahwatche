"use client";

import { useEffect, useId, useRef, useState, type PointerEvent } from "react";
import { cn } from "@/lib/cn";

export interface Point {
  label: string;
  value: number;
}

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(600);
  useEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver(([e]) => setWidth(Math.max(240, e.contentRect.width)));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  return { ref, width };
}

function niceMax(max: number): number {
  if (max <= 0) return 1;
  const pow = 10 ** Math.floor(Math.log10(max));
  const n = max / pow;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * pow;
}

const H = 220;
const PAD = { top: 12, right: 8, bottom: 26, left: 48 };

interface ChartProps {
  data: Point[];
  format: (v: number) => string;
  formatLabel?: (l: string) => string;
  /** Accessible name; the title of the card names the single series. */
  label: string;
  type?: "bar" | "line";
}

/**
 * Single-series time chart (bars or line+area). Recessive grid, thin marks,
 * a crosshair/hover tooltip, and a data table for screen readers.
 */
export function TimeChart({ data, format, formatLabel = (l) => l, label, type = "bar" }: ChartProps) {
  const { ref, width } = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const innerW = width - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;
  const max = niceMax(Math.max(...data.map((d) => d.value), 0));
  const step = innerW / Math.max(data.length, 1);
  const x = (i: number) => PAD.left + step * i + step / 2;
  const y = (v: number) => PAD.top + innerH - (v / max) * innerH;
  const ticks = [0, max / 2, max];
  const labelEvery = Math.ceil(data.length / Math.max(2, Math.floor(innerW / 70)));
  const barW = Math.max(2, Math.min(28, step - 2));

  function onMove(e: PointerEvent<SVGRectElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const i = Math.floor(((e.clientX - rect.left) / rect.width) * data.length);
    setHover(Math.min(data.length - 1, Math.max(0, i)));
  }

  const linePath = data.map((d, i) => `${i ? "L" : "M"}${x(i)},${y(d.value)}`).join("");
  const areaPath = data.length ? `${linePath}L${x(data.length - 1)},${y(0)}L${x(0)},${y(0)}Z` : "";
  const h = hover !== null ? data[hover] : null;

  return (
    <div ref={ref} className="relative">
      <svg width={width} height={H} role="img" aria-label={label} className="block overflow-visible">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={PAD.left} x2={width - PAD.right} y1={y(t)} y2={y(t)} className="stroke-border" strokeWidth={1} strokeDasharray={t === 0 ? undefined : "2 4"} />
            <text x={PAD.left - 8} y={y(t)} dy="0.32em" textAnchor="end" className="fill-subtle text-[10px] tabular-nums">
              {format(t)}
            </text>
          </g>
        ))}
        {data.map((d, i) =>
          i % labelEvery === 0 ? (
            <text key={d.label} x={x(i)} y={H - 6} textAnchor="middle" className="fill-subtle text-[10px]">
              {formatLabel(d.label)}
            </text>
          ) : null,
        )}

        {type === "bar" ? (
          data.map((d, i) => {
            const top = y(d.value);
            const hgt = Math.max(0, y(0) - top);
            const r = Math.min(4, barW / 2, hgt);
            return (
              <path
                key={d.label}
                d={hgt <= 0 ? "" : `M${x(i) - barW / 2},${y(0)}V${top + r}Q${x(i) - barW / 2},${top} ${x(i) - barW / 2 + r},${top}H${x(i) + barW / 2 - r}Q${x(i) + barW / 2},${top} ${x(i) + barW / 2},${top + r}V${y(0)}Z`}
                className={cn("fill-chart-1 transition-opacity", hover !== null && hover !== i && "opacity-45")}
              />
            );
          })
        ) : (
          <>
            <path d={areaPath} className="fill-chart-1 opacity-[0.12]" />
            <path d={linePath} fill="none" className="stroke-chart-1" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
          </>
        )}

        {h && hover !== null && (
          <g pointerEvents="none">
            <line x1={x(hover)} x2={x(hover)} y1={PAD.top} y2={y(0)} className="stroke-fg/30" strokeWidth={1} />
            {type === "line" && <circle cx={x(hover)} cy={y(h.value)} r={4.5} className="fill-chart-1 stroke-surface" strokeWidth={2} />}
          </g>
        )}
        <rect x={PAD.left} y={PAD.top} width={innerW} height={innerH} fill="transparent" onPointerMove={onMove} onPointerLeave={() => setHover(null)} />
      </svg>

      {h && hover !== null && (
        <div
          className="pointer-events-none absolute top-0 z-10 border border-border bg-surface px-3 py-2 text-xs shadow-lg"
          style={{ left: Math.min(Math.max(x(hover) - 60, 0), width - 130) }}
          role="status"
        >
          <p className="font-medium tabular-nums text-fg">{format(h.value)}</p>
          <p className="text-muted">{formatLabel(h.label)}</p>
        </div>
      )}

      <details className="mt-2 text-xs text-muted">
        <summary className="cursor-pointer select-none">Voir les données</summary>
        <div className="mt-2 max-h-48 overflow-y-auto">
          <table className="w-full">
            <tbody>
              {data.map((d) => (
                <tr key={d.label} className="border-b border-border/60">
                  <td className="py-1">{formatLabel(d.label)}</td>
                  <td className="py-1 text-right tabular-nums text-fg">{format(d.value)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}

/** Ranked horizontal bars with labels and values (single hue). */
export function BarList({ items, format = (v) => String(v), empty = "Aucune donnée" }: { items: Point[]; format?: (v: number) => string; empty?: string }) {
  if (!items.length) return <p className="py-6 text-center text-sm text-subtle">{empty}</p>;
  const max = Math.max(...items.map((i) => i.value), 1);
  return (
    <ul className="space-y-3">
      {items.map((item, i) => (
        <li key={`${item.label}-${i}`} className="group">
          <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
            <span className="truncate text-muted">{item.label || "—"}</span>
            <span className="tabular-nums text-fg">{format(item.value)}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-surface-2">
            <div className="h-full rounded-full bg-chart-1 transition-opacity group-hover:opacity-80" style={{ width: `${(item.value / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Monotone cubic (Fritsch–Carlson) path: smooth, and never overshoots the data. */
function smoothPath(pts: [number, number][]) {
  const n = pts.length;
  if (n < 3) return pts.map(([px, py], i) => `${i ? "L" : "M"}${px},${py}`).join("");
  const dx = pts.slice(1).map(([px], i) => px - pts[i][0]);
  const slope = pts.slice(1).map(([, py], i) => (py - pts[i][1]) / dx[i]);
  const m = pts.map((_, i) => (i === 0 ? slope[0] : i === n - 1 ? slope[n - 2] : slope[i - 1] * slope[i] <= 0 ? 0 : (slope[i - 1] + slope[i]) / 2));
  for (let i = 0; i < n - 1; i++) {
    if (slope[i] === 0) {
      m[i] = m[i + 1] = 0;
      continue;
    }
    const a = m[i] / slope[i];
    const b = m[i + 1] / slope[i];
    const h = Math.hypot(a, b);
    if (h > 3) {
      m[i] = (3 * a * slope[i]) / h;
      m[i + 1] = (3 * b * slope[i]) / h;
    }
  }
  return pts
    .map(([px, py], i) => {
      if (i === 0) return `M${px},${py}`;
      const [qx, qy] = pts[i - 1];
      const t = dx[i - 1] / 3;
      return `C${qx + t},${qy + m[i - 1] * t} ${px - t},${py - m[i] * t} ${px},${py}`;
    })
    .join("");
}

const CPAD = { top: 10, right: 6, bottom: 24, left: 40 };

/**
 * This period (solid line + soft area) against the previous one (dashed),
 * aligned day by day, with a crosshair tooltip that reads both values.
 */
export function ComparisonChart({
  current,
  previous,
  format,
  formatLabel = (l) => l,
  label,
  height = 210,
}: {
  current: Point[];
  previous: number[];
  format: (v: number) => string;
  formatLabel?: (l: string) => string;
  label: string;
  height?: number;
}) {
  const { ref, width } = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const gid = `cmp-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const innerW = width - CPAD.left - CPAD.right;
  const innerH = height - CPAD.top - CPAD.bottom;
  const max = niceMax(Math.max(...current.map((d) => d.value), ...previous, 0));
  const n = Math.max(current.length, 2);
  const x = (i: number) => CPAD.left + (innerW * i) / (n - 1);
  const y = (v: number) => CPAD.top + innerH - (v / max) * innerH;
  const ticks = [0, 1, 2, 3, 4].map((t) => (max * t) / 4);
  const labelEvery = Math.ceil(current.length / Math.max(2, Math.floor(innerW / 64)));

  const cur = smoothPath(current.map((d, i) => [x(i), y(d.value)]));
  const prev = smoothPath(previous.slice(0, current.length).map((v, i) => [x(i), y(v)]));
  const area = current.length ? `${cur}L${x(current.length - 1)},${y(0)}L${x(0)},${y(0)}Z` : "";

  function onMove(e: PointerEvent<SVGRectElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const i = Math.round(((e.clientX - rect.left) / rect.width) * (n - 1));
    setHover(Math.min(current.length - 1, Math.max(0, i)));
  }

  const h = hover !== null ? current[hover] : null;

  return (
    <div ref={ref} className="relative">
      <svg width={width} height={height} role="img" aria-label={label} className="block overflow-visible">
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" style={{ stopColor: "var(--chart-1)", stopOpacity: 0.22 }} />
            <stop offset="100%" style={{ stopColor: "var(--chart-1)", stopOpacity: 0 }} />
          </linearGradient>
        </defs>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={CPAD.left} x2={width - CPAD.right} y1={y(t)} y2={y(t)} className="stroke-border" strokeWidth={1} />
            <text x={CPAD.left - 10} y={y(t)} dy="0.32em" textAnchor="end" className="fill-subtle text-[10px] tabular-nums">
              {format(t)}
            </text>
          </g>
        ))}
        {current.map((d, i) =>
          i % labelEvery === 0 ? (
            <text key={d.label} x={x(i)} y={height - 4} textAnchor={i === 0 ? "start" : "middle"} className="fill-subtle text-[10px]">
              {formatLabel(d.label)}
            </text>
          ) : null,
        )}
        <path d={prev} fill="none" className="stroke-subtle/60" strokeWidth={1.5} strokeDasharray="4 4" />
        <path d={area} fill={`url(#${gid})`} />
        <path d={cur} fill="none" className="stroke-chart-1" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        {h && hover !== null && (
          <g pointerEvents="none">
            <line x1={x(hover)} x2={x(hover)} y1={CPAD.top} y2={y(0)} className="stroke-subtle" strokeWidth={1} strokeDasharray="3 3" />
            <circle cx={x(hover)} cy={y(h.value)} r={4.5} className="fill-chart-1 stroke-surface" strokeWidth={2} />
          </g>
        )}
        <rect x={CPAD.left} y={CPAD.top} width={innerW} height={innerH} fill="transparent" onPointerMove={onMove} onPointerLeave={() => setHover(null)} />
      </svg>

      {h && hover !== null && (
        <div
          className="pointer-events-none absolute z-10 min-w-40 rounded-xl border border-border bg-surface px-3 py-2.5 text-xs shadow-lg"
          style={{ left: x(hover) + 172 > width ? x(hover) - 172 : x(hover) + 12, top: 8 }}
          role="status"
        >
          <p className="mb-1.5 font-semibold text-fg">{formatLabel(h.label)}</p>
          <p className="flex items-center gap-2 text-muted">
            <span className="h-0.5 w-3 rounded bg-chart-1" />
            <span className="font-semibold tabular-nums text-fg">{format(h.value)}</span> cette période
          </p>
          <p className="mt-1 flex items-center gap-2 text-muted">
            <span className="w-3 border-t border-dashed border-subtle" />
            <span className="font-semibold tabular-nums text-fg">{format(previous[hover] ?? 0)}</span> période préc.
          </p>
        </div>
      )}
    </div>
  );
}

/** Column bars with the busiest column highlighted and labelled. */
export function PeakBars({ items, format = (v) => String(v) }: { items: Point[]; format?: (v: number) => string }) {
  const max = Math.max(...items.map((i) => i.value), 0);
  const peak = max > 0 ? items.findIndex((i) => i.value === max) : -1;
  return (
    <div className="flex h-44 items-end justify-between gap-2.5" role="list">
      {items.map((item, i) => {
        const pct = max > 0 ? Math.max(14, (item.value / max) * 100) : 14;
        const isPeak = i === peak;
        return (
          <div key={item.label} role="listitem" aria-label={`${item.label} : ${format(item.value)}`} className="group flex h-full flex-1 flex-col items-center justify-end gap-2">
            <span className={cn("text-xs font-semibold tabular-nums", isPeak ? "text-fg" : "text-transparent group-hover:text-muted")}>{format(item.value)}</span>
            <div
              className={cn("w-full max-w-11 rounded-xl transition-colors", isPeak ? "bg-gradient-to-b from-[#6f9bff] to-accent shadow-md shadow-accent/30" : "bg-surface-2 group-hover:bg-surface-3")}
              style={{ height: `${pct}%` }}
            />
            <span className={cn("text-xs", isPeak ? "font-semibold text-accent" : "text-subtle")}>{item.label}</span>
          </div>
        );
      })}
    </div>
  );
}

/** Half-ring of ticks filled up to `value` percent. */
export function TickGauge({ value, label }: { value: number; label: string }) {
  const N = 44;
  const cx = 140;
  const cy = 138;
  const filled = Math.round((Math.min(100, Math.max(0, value)) / 100) * (N - 1));
  return (
    <svg viewBox="0 0 280 150" className="mx-auto block w-full max-w-[280px]" role="img" aria-label={label}>
      <path d={`M${cx - 92},${cy} A92,92 0 0 1 ${cx + 92},${cy}`} fill="none" className="stroke-surface-2" strokeWidth={10} strokeLinecap="round" />
      {Array.from({ length: N }, (_, i) => {
        const a = Math.PI - (i / (N - 1)) * Math.PI;
        const on = i <= filled && value > 0;
        return (
          <line
            key={i}
            x1={cx + Math.cos(a) * 106}
            y1={cy - Math.sin(a) * 106}
            x2={cx + Math.cos(a) * 130}
            y2={cy - Math.sin(a) * 130}
            strokeWidth={4}
            strokeLinecap="round"
            className={on ? "stroke-success" : "stroke-surface-3"}
            style={on ? { opacity: 0.35 + 0.65 * (i / Math.max(filled, 1)) } : undefined}
          />
        );
      })}
    </svg>
  );
}

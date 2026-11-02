"use client";

import { useState, type CSSProperties, type KeyboardEvent } from "react";
import { cn } from "@/lib/cn";

const STEP = 10;
const whole = new Intl.NumberFormat("fr-MA", { maximumFractionDigits: 0 });
/** 1250 → "1 250 MAD": slider values are whole dirhams. */
const mad = (v: number) => `${whole.format(v).replace(/\u202f|\u00a0/g, " ")} MAD`;
const THUMB = 22; // px, keep in sync with the thumb size classes below

const thumb =
  "[&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:size-[22px] [&::-webkit-slider-thumb]:cursor-grab [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-0 [&::-webkit-slider-thumb]:bg-[radial-gradient(circle,var(--accent)_0_3px,#ffffff_3.5px)] [&::-webkit-slider-thumb]:shadow-[0_0_0_4px_rgba(181,148,96,0.18),0_4px_12px_rgba(0,0,0,0.5)] [&::-webkit-slider-thumb]:transition-shadow active:[&::-webkit-slider-thumb]:cursor-grabbing active:[&::-webkit-slider-thumb]:shadow-[0_0_0_7px_rgba(181,148,96,0.28),0_4px_12px_rgba(0,0,0,0.5)] focus-visible:[&::-webkit-slider-thumb]:shadow-[0_0_0_7px_rgba(181,148,96,0.35)] " +
  "[&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:size-[22px] [&::-moz-range-thumb]:cursor-grab [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-[radial-gradient(circle,var(--accent)_0_3px,#ffffff_3.5px)] [&::-moz-range-thumb]:shadow-[0_0_0_4px_rgba(181,148,96,0.18),0_4px_12px_rgba(0,0,0,0.5)]";

/** Position of a value along the track, compensating for the thumb inset at both ends. */
function at(pct: number): string {
  return `calc(${pct}% + ${(0.5 - pct / 100) * THUMB}px)`;
}

/**
 * Two-handle price slider on a black plate with a gold active range, plus
 * "de … à …" boxes for exact amounts. Bounds come from the catalogue; a
 * handle left at its bound clears that side of the filter. Commits when a
 * handle is released, a box loses focus, or Enter is pressed.
 */
export function PriceRange({
  bounds,
  min,
  max,
  onCommit,
}: {
  bounds: { min: number; max: number };
  min: string;
  max: string;
  onCommit: (min: string | null, max: string | null) => void;
}) {
  const hi0 = Math.ceil(bounds.max / STEP) * STEP;
  // A near-flat catalogue would leave no room to slide, so start from 0 then.
  const lo0 = hi0 - bounds.min < STEP * 10 ? 0 : Math.floor(bounds.min / STEP) * STEP;
  const clamp = (v: number) => Math.min(hi0, Math.max(lo0, v));
  const [lo, setLo] = useState(() => clamp(Number(min) || lo0));
  const [hi, setHi] = useState(() => clamp(Number(max) || hi0));
  const [loText, setLoText] = useState(String(lo));
  const [hiText, setHiText] = useState(String(hi));
  const [dragging, setDragging] = useState<"lo" | "hi" | null>(null);

  const span = hi0 - lo0 || 1;
  const pLo = ((lo - lo0) / span) * 100;
  const pHi = ((hi - lo0) / span) * 100;

  function commit(nextLo = lo, nextHi = hi) {
    const a = nextLo > lo0 ? String(nextLo) : null;
    const b = nextHi < hi0 ? String(nextHi) : null;
    if (a === (min || null) && b === (max || null)) return;
    onCommit(a, b);
  }

  function setLower(v: number) {
    const next = Math.min(clamp(v), hi);
    setLo(next);
    setLoText(String(next));
    return next;
  }

  function setUpper(v: number) {
    const next = Math.max(clamp(v), lo);
    setHi(next);
    setHiText(String(next));
    return next;
  }

  const release = () => {
    setDragging(null);
    commit();
  };
  const onKey = (e: KeyboardEvent) => e.key === "Enter" && commit();

  const bubble = (side: "lo" | "hi", pct: number, value: number) => (
    <span
      aria-hidden="true"
      style={{ left: at(pct) } as CSSProperties}
      className={cn(
        "bg-accent pointer-events-none absolute -top-8 -translate-x-1/2 rounded-md px-2 py-0.5 text-[0.6875rem] font-medium whitespace-nowrap text-black tabular-nums transition-all duration-200",
        dragging === side ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0",
      )}
    >
      {mad(value)}
    </span>
  );

  const box =
    "h-10 w-full min-w-0 rounded-lg border border-white/10 bg-inverse text-center text-sm text-inverse-fg tabular-nums outline-none transition-colors focus:border-accent";

  return (
    <div>
      <div className="dark bg-bg rounded-xl px-4 pt-10 pb-5">
        <div className="relative h-[22px]">
          {bubble("lo", pLo, lo)}
          {bubble("hi", pHi, hi)}
          <div className="absolute inset-x-[11px] top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-white/15" />
          <div
            className="from-gold-dark via-accent to-gold-light absolute top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-gradient-to-r shadow-[0_0_10px_rgba(200,170,116,0.45)]"
            style={{ left: at(pLo), right: `calc(100% - ${at(pHi)})` }}
          />
          <input
            type="range"
            aria-label="Prix minimum"
            min={lo0}
            max={hi0}
            step={STEP}
            value={lo}
            onChange={(e) => setLower(Number(e.target.value))}
            onPointerDown={() => setDragging("lo")}
            onPointerUp={release}
            onKeyUp={onKey}
            onBlur={() => commit()}
            className={cn(
              "pointer-events-none absolute inset-0 h-full w-full appearance-none bg-transparent focus:outline-none",
              thumb,
              lo >= hi0 - STEP ? "z-20" : "z-10",
            )}
          />
          <input
            type="range"
            aria-label="Prix maximum"
            min={lo0}
            max={hi0}
            step={STEP}
            value={hi}
            onChange={(e) => setUpper(Number(e.target.value))}
            onPointerDown={() => setDragging("hi")}
            onPointerUp={release}
            onKeyUp={onKey}
            onBlur={() => commit()}
            className={cn(
              "pointer-events-none absolute inset-0 z-10 h-full w-full appearance-none bg-transparent focus:outline-none",
              thumb,
            )}
          />
        </div>
        <div className="text-subtle mt-3 flex justify-between text-[0.6875rem] tabular-nums">
          <span>{mad(lo0)}</span>
          <span>{mad(hi0)}</span>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2 text-sm">
        <span className="text-muted">de</span>
        <input
          aria-label="Prix minimum (MAD)"
          inputMode="numeric"
          value={loText}
          onChange={(e) => setLoText(e.target.value.replace(/\D/g, ""))}
          onBlur={() => commit(setLower(Number(loText) || lo0), hi)}
          onKeyDown={(e) => e.key === "Enter" && commit(setLower(Number(loText) || lo0), hi)}
          className={box}
        />
        <span className="text-muted">à</span>
        <input
          aria-label="Prix maximum (MAD)"
          inputMode="numeric"
          value={hiText}
          onChange={(e) => setHiText(e.target.value.replace(/\D/g, ""))}
          onBlur={() => commit(lo, setUpper(Number(hiText) || hi0))}
          onKeyDown={(e) => e.key === "Enter" && commit(lo, setUpper(Number(hiText) || hi0))}
          className={box}
        />
      </div>
    </div>
  );
}

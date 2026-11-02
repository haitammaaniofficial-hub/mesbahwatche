"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";

/** The 1+1=3 offer runs month by month: it ends on the last day of the current month. */
export function endOfMonth(now: Date): Date {
  return new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
}

/** Every offer timer counts down from 1 j 01 h 08 min 30 s, then starts over. */
export const COUNTDOWN_CYCLE_MS = (((1 * 24 + 1) * 60 + 8) * 60 + 30) * 1000;

/**
 * Ticking countdown through the repeating cycle. Cycles are anchored to the clock rather
 * than the page load, so every page, tab and reload shows the same time. The clock is only
 * read after mount, so server and client markup agree.
 */
export function useCycleCountdown() {
  const [now, setNow] = useState(0);
  const hydrated = now > 0;

  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  const left = COUNTDOWN_CYCLE_MS - (now % COUNTDOWN_CYCLE_MS);
  return {
    now,
    hydrated,
    parts: [
      { v: Math.floor(left / 86_400_000), l: "j" },
      { v: Math.floor(left / 3_600_000) % 24, l: "h" },
      { v: Math.floor(left / 60_000) % 60, l: "min" },
      { v: Math.floor(left / 1000) % 60, l: "s" },
    ],
  };
}

/** Offer countdown plus the month-end date the 1+1=3 offer is valid until. */
export function useOfferCountdown() {
  const { now, hydrated, parts } = useCycleCountdown();
  return {
    hydrated,
    parts,
    endLabel: new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long" }).format(endOfMonth(new Date(now))),
  };
}

/** Full countdown with the "Offre limitée" pill, for dark (inverse) sections. */
export function Countdown({ align = "responsive" }: { align?: "responsive" | "center" }) {
  const { hydrated, parts, endLabel } = useOfferCountdown();
  const center = align === "center";

  return (
    <div className={cn("flex flex-col items-center gap-2.5", !center && "lg:items-start")}>
      <span className="inline-flex items-center gap-2 rounded-full border border-accent/40 bg-accent/10 py-1.5 pr-4 pl-3 text-[0.6875rem] font-medium uppercase tracking-[0.18em] text-accent">
        <span className="relative flex size-2">
          <span className="absolute inline-flex size-full rounded-full bg-accent opacity-75 motion-safe:animate-ping" />
          <span className="relative inline-flex size-2 rounded-full bg-accent" />
        </span>
        Offre limitée
      </span>
      <div className="flex items-center gap-1 sm:gap-1.5" role="timer" aria-label={hydrated ? `L’offre se termine le ${endLabel}` : "Compte à rebours de l’offre"}>
        {parts.map((p, i) => (
          <span key={p.l} className="flex items-center gap-1 sm:gap-1.5">
            <span className="flex min-w-11 flex-col items-center rounded-md bg-white/[0.07] px-1.5 py-1.5 ring-1 ring-white/10 sm:min-w-12 sm:px-2">
              <span className="text-xl font-semibold leading-none tabular-nums">{hydrated ? String(p.v).padStart(2, "0") : "--"}</span>
              <span className="mt-0.5 text-[0.625rem] uppercase tracking-[0.16em] text-inverse-muted">{p.l}</span>
            </span>
            {i < parts.length - 1 && <span className="text-inverse-muted/60" aria-hidden="true">:</span>}
          </span>
        ))}
      </div>
      <p className="text-xs text-inverse-muted">{hydrated ? `Valable jusqu’au ${endLabel} inclus` : " "}</p>
    </div>
  );
}

/** One-line "02j 14h 22m 05s" for bars and buttons. */
export function CompactCountdown({ className }: { className?: string }) {
  const { hydrated, parts, endLabel } = useOfferCountdown();
  return (
    <span className={cn("tabular-nums", className)} role="timer" aria-label={hydrated ? `L’offre se termine le ${endLabel}` : undefined}>
      {hydrated ? parts.map((p) => `${String(p.v).padStart(2, "0")}${p.l === "min" ? "m" : p.l}`).join(" ") : "-- -- -- --"}
    </span>
  );
}

"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface TabItem {
  id: string;
  label: ReactNode;
  content: ReactNode;
  /** Shown beside the tabs while this tab is active (e.g. a "Tout afficher" link). */
  aside?: ReactNode;
}

/** WAI-ARIA tabs with arrow-key navigation. `pills` centres the tabs as a rounded switch, its aside beside it. */
export function Tabs({ items, variant = "underline", className }: { items: TabItem[]; variant?: "underline" | "pills"; className?: string }) {
  const [active, setActive] = useState(items[0]?.id);
  const base = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const pills = variant === "pills";
  const aside = items.find((item) => item.id === active)?.aside;

  function onKey(e: KeyboardEvent, index: number) {
    const delta = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!delta) return;
    e.preventDefault();
    const next = (index + delta + items.length) % items.length;
    setActive(items[next].id);
    refs.current[next]?.focus();
  }

  return (
    <div className={className}>
      <div className={cn(pills ? "flex flex-wrap items-center justify-center gap-x-6 gap-y-4" : "flex items-center justify-between gap-4 border-b border-border")}>
        <div
          role="tablist"
          className={cn(
            "scrollbar-none flex min-w-0 overflow-x-auto",
            pills ? "gap-1 rounded-full border border-accent/25 bg-accent-soft/60 p-1" : "gap-8",
          )}
        >
          {items.map((item, i) => (
            <button
              key={item.id}
              ref={(el) => {
                refs.current[i] = el;
              }}
              role="tab"
              id={`${base}-tab-${item.id}`}
              aria-controls={`${base}-panel-${item.id}`}
              aria-selected={active === item.id}
              tabIndex={active === item.id ? 0 : -1}
              onClick={() => setActive(item.id)}
              onKeyDown={(e) => onKey(e, i)}
              className={cn(
                "whitespace-nowrap transition-colors",
                pills
                  ? cn(
                      "rounded-full px-4 py-2.5 text-xs font-semibold tracking-[0.12em] uppercase sm:px-6 sm:tracking-[0.14em]",
                      active === item.id ? "bg-accent-strong text-bg shadow-sm" : "text-accent-strong hover:bg-accent/10",
                    )
                  : cn("-mb-px border-b-2 pb-3 text-sm tracking-wide", active === item.id ? "border-fg text-fg" : "border-transparent text-muted hover:text-fg"),
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
        {aside && <div className="shrink-0">{aside}</div>}
      </div>
      {items.map((item) => (
        <div
          key={item.id}
          role="tabpanel"
          id={`${base}-panel-${item.id}`}
          aria-labelledby={`${base}-tab-${item.id}`}
          hidden={active !== item.id}
          className={pills ? "pt-8 md:pt-10" : "pt-6"}
        >
          {item.content}
        </div>
      ))}
    </div>
  );
}

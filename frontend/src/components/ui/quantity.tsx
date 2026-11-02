"use client";

import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/cn";

export function QuantitySelector({
  value,
  onChange,
  min = 1,
  max = 10,
  disabled,
  size = "md",
  label = "Quantité",
}: {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  disabled?: boolean;
  size?: "sm" | "md";
  label?: string;
}) {
  const btn = cn("flex items-center justify-center text-fg transition-colors hover:bg-surface-2 disabled:opacity-30", size === "sm" ? "size-8" : "size-12");
  return (
    <div className={cn("inline-flex items-center overflow-hidden rounded-lg border border-border", disabled && "opacity-60")} role="group" aria-label={label}>
      <button type="button" className={btn} onClick={() => onChange(value - 1)} disabled={disabled || value <= min} aria-label="Diminuer la quantité">
        <Minus className="size-3.5" />
      </button>
      <output aria-live="polite" className={cn("min-w-8 text-center text-sm tabular-nums", size === "sm" && "min-w-6 text-xs")}>
        {value}
      </output>
      <button type="button" className={btn} onClick={() => onChange(value + 1)} disabled={disabled || value >= max} aria-label="Augmenter la quantité">
        <Plus className="size-3.5" />
      </button>
    </div>
  );
}

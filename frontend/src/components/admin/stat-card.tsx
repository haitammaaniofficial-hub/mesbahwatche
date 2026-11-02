import { ArrowDown, ArrowUp, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** "▲ 12,4 %" pill; green when the change is good (or bad, with invert). */
export function DeltaPill({ delta, invert, className }: { delta: number | null | undefined; invert?: boolean; className?: string }) {
  if (delta === null || delta === undefined || !Number.isFinite(delta)) return null;
  const good = invert ? delta < 0 : delta > 0;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[11px] font-semibold tabular-nums",
        delta === 0 ? "bg-surface-2 text-muted" : good ? "bg-success/12 text-success" : "bg-danger/12 text-danger",
        className,
      )}
    >
      {delta > 0 ? <ArrowUp className="size-3" strokeWidth={2.5} /> : delta < 0 ? <ArrowDown className="size-3" strokeWidth={2.5} /> : null}
      {Math.abs(delta).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} %
      <span className="sr-only"> par rapport à la période précédente</span>
    </span>
  );
}

export function StatCard({ label, value, hint, delta, invertDelta, icon: Icon }: { label: string; value: ReactNode; hint?: ReactNode; delta?: number | null; invertDelta?: boolean; icon?: LucideIcon }) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-fg">{label}</p>
        {Icon && <Icon className="size-[18px] shrink-0 text-accent" strokeWidth={2} />}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <p className="text-[26px] font-semibold leading-none tracking-tight tabular-nums">{value}</p>
        <DeltaPill delta={delta} invert={invertDelta} />
      </div>
      {hint && <p className="mt-2 text-xs text-subtle">{hint}</p>}
    </div>
  );
}

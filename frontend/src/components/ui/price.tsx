import { cn } from "@/lib/cn";
import { discountPercent, formatMoney } from "@/lib/format";

export function Price({
  price,
  compareAt,
  from,
  className,
  size = "md",
}: {
  price: number | null;
  compareAt?: number | null;
  from?: boolean;
  className?: string;
  size?: "sm" | "md" | "lg";
}) {
  const pct = price !== null ? discountPercent(price, compareAt ?? null) : null;
  return (
    <div className={cn("flex flex-wrap items-baseline gap-x-2 gap-y-1", className)}>
      <span className={cn("font-medium tabular-nums", size === "lg" ? "text-2xl" : size === "sm" ? "text-sm" : "text-[0.9375rem]", pct && "text-accent-strong")}>
        {from && <span className="mr-1 text-xs font-normal text-muted">À partir de</span>}
        {formatMoney(price)}
      </span>
      {pct && compareAt && (
        <>
          <span className={cn("text-subtle line-through tabular-nums", size === "lg" ? "text-base" : "text-xs")}>
            <span className="sr-only">Prix initial : </span>
            {formatMoney(compareAt)}
          </span>
          <span className="text-xs font-medium text-accent-strong">−{pct} %</span>
        </>
      )}
    </div>
  );
}

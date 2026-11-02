import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/cn";

function pages(current: number, last: number): (number | "…")[] {
  if (last <= 7) return Array.from({ length: last }, (_, i) => i + 1);
  const set = new Set([1, last, current, current - 1, current + 1]);
  const sorted = [...set].filter((p) => p >= 1 && p <= last).sort((a, b) => a - b);
  const out: (number | "…")[] = [];
  sorted.forEach((p, i) => {
    if (i && p - sorted[i - 1] > 1) out.push("…");
    out.push(p);
  });
  return out;
}

/** Link-based pagination: works without JavaScript and is crawlable. */
export function Pagination({
  current,
  last,
  hrefFor,
}: {
  current: number;
  last: number;
  hrefFor: (page: number) => string;
}) {
  if (last <= 1) return null;
  const item =
    "flex size-10 items-center justify-center rounded-full border text-sm font-medium tabular-nums transition-colors duration-300 ease-luxe";
  const idle = "border-border bg-surface hover:border-accent/50 hover:text-accent";
  return (
    <nav aria-label="Pagination" className="flex flex-col items-center gap-3">
      <div className="flex items-center justify-center gap-1.5">
        {current > 1 ? (
          <Link
            href={hrefFor(current - 1)}
            className={cn(item, idle)}
            aria-label="Page précédente"
            rel="prev"
          >
            <ChevronLeft className="size-4" />
          </Link>
        ) : (
          <span className={cn(item, "border-border opacity-30")} aria-hidden="true">
            <ChevronLeft className="size-4" />
          </span>
        )}
        {pages(current, last).map((p, i) =>
          p === "…" ? (
            <span key={`e${i}`} className="text-subtle px-1">
              …
            </span>
          ) : (
            <Link
              key={p}
              href={hrefFor(p)}
              aria-current={p === current ? "page" : undefined}
              className={cn(item, p === current ? "border-fg bg-fg text-bg" : idle)}
            >
              {p}
            </Link>
          ),
        )}
        {current < last ? (
          <Link
            href={hrefFor(current + 1)}
            className={cn(item, idle)}
            aria-label="Page suivante"
            rel="next"
          >
            <ChevronRight className="size-4" />
          </Link>
        ) : (
          <span className={cn(item, "border-border opacity-30")} aria-hidden="true">
            <ChevronRight className="size-4" />
          </span>
        )}
      </div>
      <p className="text-subtle text-xs">
        Page {current} sur {last}
      </p>
    </nav>
  );
}

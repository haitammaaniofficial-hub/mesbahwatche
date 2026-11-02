"use client";

import { ArrowUpDown, ChevronDown, Loader2 } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { SORT_OPTIONS } from "./query";

export function SortSelect({ value }: { value: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();

  return (
    <label className="flex items-center gap-3 text-sm">
      <span className="eyebrow hidden text-subtle sm:inline">Trier par</span>
      <span className="group relative inline-flex">
        <ArrowUpDown
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-3.5 size-3.5 -translate-y-1/2 text-accent"
        />
        <select
          value={value}
          disabled={pending}
          onChange={(e) => {
            const params = new URLSearchParams(searchParams);
            params.set("sort", e.target.value);
            params.delete("page");
            startTransition(() => router.push(`${pathname}?${params}`, { scroll: false }));
          }}
          className="h-10 cursor-pointer appearance-none rounded-full border border-border bg-surface pr-10 pl-9 text-sm font-medium text-fg shadow-[0_1px_2px_rgb(0_0_0/0.04)] outline-none transition-[border-color,box-shadow,background-color] duration-300 ease-luxe hover:border-accent/50 hover:bg-bg focus-visible:border-accent focus-visible:ring-4 focus-visible:ring-accent/15 disabled:cursor-wait disabled:opacity-70"
        >
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        {pending ? (
          <Loader2
            aria-hidden
            className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 animate-spin text-accent"
          />
        ) : (
          <ChevronDown
            aria-hidden
            className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-muted transition-transform duration-300 ease-luxe group-hover:translate-y-[-35%] group-hover:text-accent"
          />
        )}
      </span>
    </label>
  );
}

"use client";

import { SlidersHorizontal, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { cn } from "@/lib/cn";
import type { Category } from "@/lib/types";
import { PriceRange } from "./price-range";
import { hrefWith, type SearchParams } from "./query";

interface FiltersProps {
  categories: Category[];
  params: SearchParams;
  pathname: string;
  showGender?: boolean;
  priceBounds?: { min: number; max: number } | null;
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="border-border border-b pb-6">
      <legend className="eyebrow text-subtle mb-4">{title}</legend>
      {children}
    </fieldset>
  );
}

function Panel({
  categories,
  params,
  pathname,
  showGender,
  priceBounds,
  onNavigate,
}: FiltersProps & { onNavigate: (href: string) => void }) {
  const get = (k: string) =>
    (Array.isArray(params[k]) ? params[k]?.[0] : (params[k] as string | undefined)) ?? "";
  const [min, setMin] = useState(get("min_price"));
  const [max, setMax] = useState(get("max_price"));
  const go = (changes: Record<string, string | null>) =>
    onNavigate(hrefWith(pathname, params, { ...changes, page: null }));
  const radio = (active: boolean) =>
    cn(
      "block w-full px-2 py-1.5 text-left text-sm transition-colors",
      active ? "bg-surface-2 font-medium text-fg" : "text-muted hover:text-fg",
    );

  return (
    <div className="space-y-6">
      {categories.length > 0 && (
        <Group title="Catégorie">
          <ul className="space-y-0.5">
            <li>
              <button
                type="button"
                className={radio(!get("category"))}
                onClick={() => go({ category: null })}
              >
                Toutes
              </button>
            </li>
            {categories.map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  className={radio(get("category") === c.slug)}
                  aria-pressed={get("category") === c.slug}
                  onClick={() => go({ category: c.slug })}
                >
                  {c.name}
                </button>
                {c.children && c.children.length > 0 && (
                  <ul className="border-border ml-3 border-l pl-2">
                    {c.children.map((child) => (
                      <li key={child.id}>
                        <button
                          type="button"
                          className={radio(get("category") === child.slug)}
                          aria-pressed={get("category") === child.slug}
                          onClick={() => go({ category: child.slug })}
                        >
                          {child.name}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </Group>
      )}

      {showGender && (
        <Group title="Pour">
          <div className="flex flex-wrap gap-2">
            {[
              ["", "Tous"],
              ["men", "Homme"],
              ["women", "Femme"],
            ].map(([value, label]) => (
              <button
                key={value}
                type="button"
                aria-pressed={get("gender") === value}
                onClick={() => go({ gender: value || null })}
                className={cn(
                  "rounded-full border px-4 py-1.5 text-sm",
                  get("gender") === value
                    ? "border-fg bg-fg text-bg"
                    : "border-border hover:border-fg",
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </Group>
      )}

      <Group title="Prix (MAD)">
        {priceBounds && priceBounds.max > 0 ? (
          <PriceRange
            bounds={priceBounds}
            min={min}
            max={max}
            onCommit={(a, b) => go({ min_price: a, max_price: b })}
          />
        ) : (
          <form
            className="flex items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              go({ min_price: min || null, max_price: max || null });
            }}
          >
            <input
              aria-label="Prix minimum"
              inputMode="numeric"
              value={min}
              onChange={(e) => setMin(e.target.value.replace(/\D/g, ""))}
              placeholder="Min"
              className="border-border bg-surface h-10 w-full min-w-0 rounded-lg border px-3 text-sm"
            />
            <span className="text-subtle">–</span>
            <input
              aria-label="Prix maximum"
              inputMode="numeric"
              value={max}
              onChange={(e) => setMax(e.target.value.replace(/\D/g, ""))}
              placeholder="Max"
              className="border-border bg-surface h-10 w-full min-w-0 rounded-lg border px-3 text-sm"
            />
            <Button type="submit" size="sm" variant="outline" className="h-10 px-3">
              OK
            </Button>
          </form>
        )}
      </Group>

      <Group title="Disponibilité">
        <div className="space-y-3">
          <label className="flex cursor-pointer items-center gap-3 text-sm">
            <input
              type="checkbox"
              className="size-4 accent-[var(--accent)]"
              checked={get("in_stock") === "1"}
              onChange={(e) => go({ in_stock: e.target.checked ? "1" : null })}
            />
            En stock uniquement
          </label>
          <label className="flex cursor-pointer items-center gap-3 text-sm">
            <input
              type="checkbox"
              className="size-4 accent-[var(--accent)]"
              checked={get("on_sale") === "1"}
              onChange={(e) => go({ on_sale: e.target.checked ? "1" : null })}
            />
            En promotion
          </label>
        </div>
      </Group>
    </div>
  );
}

export function Filters(props: FiltersProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const navigate = (href: string) => {
    setOpen(false);
    startTransition(() => router.push(href, { scroll: false }));
  };

  const active = ["category", "min_price", "max_price", "in_stock", "on_sale", "gender"].filter(
    (k) => props.params[k],
  );

  return (
    <>
      <aside aria-label="Filtres" className={cn("hidden lg:block", pending && "opacity-60")}>
        <div className="sticky top-28">
          <Panel key={JSON.stringify(props.params)} {...props} onNavigate={navigate} />
        </div>
      </aside>
      <div className="flex items-center gap-2 lg:hidden">
        <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
          <SlidersHorizontal className="size-4" /> Filtrer
          {active.length ? ` (${active.length})` : ""}
        </Button>
        {active.length > 0 && (
          <Button variant="ghost" size="sm" onClick={() => navigate(props.pathname)}>
            <X className="size-3.5" /> Effacer
          </Button>
        )}
      </div>
      <Dialog open={open} onClose={() => setOpen(false)} title="Filtrer" side="bottom">
        <div className="p-6">
          <Panel key={JSON.stringify(props.params)} {...props} onNavigate={navigate} />
        </div>
      </Dialog>
    </>
  );
}

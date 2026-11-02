import type { ProductQuery } from "@/lib/api/catalog";

export type SearchParams = Record<string, string | string[] | undefined>;

export const FILTER_KEYS = ["q", "sort", "category", "min_price", "max_price", "in_stock", "on_sale", "gender", "page"] as const;

export const SORT_OPTIONS = [
  { value: "featured", label: "Notre sélection" },
  { value: "best_selling", label: "Meilleures ventes" },
  { value: "newest", label: "Nouveautés" },
  { value: "price_asc", label: "Prix croissant" },
  { value: "price_desc", label: "Prix décroissant" },
  { value: "rating", label: "Mieux notés" },
] as const;

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/** Merges fixed page filters with user-chosen ones from the URL. */
export function toProductQuery(base: ProductQuery, params: SearchParams): ProductQuery {
  const query: ProductQuery = { per_page: "12", ...base };
  for (const key of FILTER_KEYS) {
    const value = first(params[key])?.slice(0, 100);
    if (value && !(key in base)) query[key] = value;
  }
  return query;
}

export function hrefWith(pathname: string, params: SearchParams, changes: Record<string, string | null>): string {
  const next = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    const val = first(v);
    if (val) next.set(k, val);
  }
  for (const [k, v] of Object.entries(changes)) {
    if (v === null || v === "") next.delete(k);
    else next.set(k, v);
  }
  const qs = next.toString();
  return qs ? `${pathname}?${qs}` : pathname;
}

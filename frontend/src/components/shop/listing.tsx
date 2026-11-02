import { SearchX } from "lucide-react";
import { ProductGrid } from "@/components/product/product-card";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { getCategories, getProducts, type ProductQuery } from "@/lib/api/catalog";
import { pluralize } from "@/lib/format";
import { Filters } from "./filters";
import { hrefWith, toProductQuery, type SearchParams } from "./query";
import { SortSelect } from "./sort-select";

interface ListingProps {
  pathname: string;
  base: ProductQuery;
  searchParams: Promise<SearchParams>;
  showGender?: boolean;
  showCategories?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
}

/** Async listing body: resolves URL filters, fetches (cached) and renders. */
export async function Listing({
  pathname,
  base,
  searchParams,
  showGender,
  showCategories = true,
  emptyTitle = "Aucun produit ne correspond",
  emptyDescription = "Essayez d’élargir vos filtres ou explorez toute la boutique.",
}: ListingProps) {
  const params = await searchParams;
  const query = toProductQuery(base, params);
  // Cheapest and dearest piece in scope (price filter excluded) bound the price slider.
  const scope: ProductQuery = { ...query, min_price: undefined, max_price: undefined, page: undefined, per_page: "1" };
  const [result, categories, cheapest, dearest] = await Promise.all([
    getProducts(query),
    showCategories ? getCategories() : Promise.resolve([]),
    getProducts({ ...scope, sort: "price_asc" }).catch(() => null),
    getProducts({ ...scope, sort: "price_desc" }).catch(() => null),
  ]);
  const low = cheapest?.data[0]?.price;
  const high = dearest?.data[0]?.price;
  const priceBounds = low != null && high != null ? { min: low, max: high } : null;
  const hasFilters = Object.keys(params).some((k) => !["sort", "page"].includes(k) && params[k]);

  return (
    <div className="grid gap-10 lg:grid-cols-[15rem_1fr] lg:gap-14">
      <Filters categories={categories} showGender={showGender} params={params} pathname={pathname} priceBounds={priceBounds} />
      <div>
        <div className="mb-8 flex items-center justify-between gap-4 border-b border-border pb-4">
          <p className="text-sm text-muted" aria-live="polite">
            {pluralize(result.meta.total, "produit")}
          </p>
          <SortSelect value={query.sort ?? "featured"} />
        </div>

        {result.data.length ? (
          <>
            <ProductGrid products={result.data} priorityCount={4} />
            <div className="mt-16">
              <Pagination
                current={result.meta.current_page}
                last={result.meta.last_page}
                hrefFor={(page) => hrefWith(pathname, params, { page: page > 1 ? String(page) : null })}
              />
            </div>
          </>
        ) : (
          <EmptyState
            icon={SearchX}
            title={emptyTitle}
            description={emptyDescription}
            action={
              hasFilters ? (
                <ButtonLink href={pathname} variant="outline">
                  Effacer les filtres
                </ButtonLink>
              ) : (
                <ButtonLink href="/boutique">Voir la boutique</ButtonLink>
              )
            }
          />
        )}
      </div>
    </div>
  );
}

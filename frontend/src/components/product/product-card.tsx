import { Flame, Sparkles } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Rating } from "@/components/ui/rating";
import { cn } from "@/lib/cn";
import { discountPercent, formatMoney } from "@/lib/format";
import type { ProductCard as ProductCardType } from "@/lib/types";
import { CardActions } from "./card-actions";
import { StockStatus } from "./stock-status";

const SIZES = "(min-width: 1024px) 33vw, 50vw";

/** Who the piece is for, said as a gift: the reason most shoppers here are buying. */
function promise({ type, gender }: Pick<ProductCardType, "type" | "gender">) {
  if (type === "pack") {
    return { unisex: "Un cadeau à partager à deux.", women: "Un coffret prêt à offrir, pour elle.", men: "Un coffret prêt à offrir, pour lui." }[gender];
  }
  return { unisex: "Le cadeau idéal, pour elle comme pour lui.", women: "Le cadeau idéal pour elle.", men: "Le cadeau idéal pour lui." }[gender];
}

export function ProductCard({
  product,
  priority = false,
  highlight,
  onSelect,
  removable = false,
}: {
  product: ProductCardType;
  priority?: boolean;
  /** Swaps the heart for a cross that removes the product from the favourites. */
  removable?: boolean;
  /** Promotion label (e.g. "1+1=3") shown in red in place of the usual discount badge. */
  highlight?: string;
  /** Called when the shopper opens or buys the product, for promotion tracking. */
  onSelect?: () => void;
}) {
  const pct = product.price !== null ? discountPercent(product.price, product.compare_at_price) : null;

  return (
    <article className="@container group relative flex h-full flex-col rounded-xl bg-surface p-1.5 text-fg shadow-[0_6px_24px_-10px_rgb(0_0_0/0.18)] ring-1 ring-border/60 transition-[translate,box-shadow] duration-300 ease-luxe hover:shadow-[0_14px_32px_-12px_rgb(0_0_0/0.3)] motion-safe:hover:-translate-y-1 sm:p-2.5">
      <div className="relative aspect-square overflow-hidden rounded-lg bg-surface-2">
        <Link
          href={`/produit/${product.slug}`}
          className={cn("absolute inset-0", !product.in_stock && "opacity-60 grayscale")}
          tabIndex={-1}
          aria-hidden="true"
          onClick={onSelect}
        >
          {product.image ? (
            <>
              <Image
                src={product.image.url}
                alt=""
                fill
                sizes={SIZES}
                className="object-cover transition-transform duration-700 ease-luxe group-hover:scale-[1.03]"
                preload={priority}
                quality={70}
              />
              {product.hover_image && (
                <Image
                  src={product.hover_image.url}
                  alt=""
                  fill
                  sizes={SIZES}
                  className="object-cover opacity-0 transition-opacity duration-700 ease-luxe group-hover:opacity-100"
                  quality={70}
                />
              )}
            </>
          ) : (
            <span className="flex h-full items-center justify-center font-display text-3xl text-subtle">MW</span>
          )}
        </Link>

        <div className="pointer-events-none absolute left-2 top-2 flex flex-col items-start gap-1.5 @min-[14rem]:left-3 @min-[14rem]:top-3">
          {product.type === "pack" && (
            <Badge className="bg-surface-2/95 px-2 py-1.5 text-[0.625rem] font-semibold uppercase tracking-[0.12em] text-fg/80 @min-[14rem]:px-3 @min-[14rem]:text-[0.6875rem] @min-[14rem]:tracking-[0.2em]">
              {product.gender === "unisex" ? "Coffret duo" : "Coffret"}
            </Badge>
          )}
          {!product.in_stock && <Badge tone="danger" className="bg-danger font-semibold text-white">Rupture</Badge>}
          {highlight && (
            <Badge tone="danger" className="bg-danger font-semibold text-white tabular-nums">
              {highlight}
            </Badge>
          )}
          {product.is_best_seller && (
            <Badge className="bg-accent text-white dark:text-inverse">
              <Flame className="size-3" strokeWidth={2.25} aria-hidden="true" /> Meilleure vente
            </Badge>
          )}
          {product.is_new && product.in_stock && (
            <Badge className="bg-accent-strong text-white dark:text-inverse">
              <Sparkles className="size-3" strokeWidth={2.25} aria-hidden="true" /> Nouveau
            </Badge>
          )}
        </div>
      </div>

      {/* Brand, name, promise, then price and actions: the price gets its own line above the buttons so it
          can be read at a glance, and only sits beside them on the widest cards. Every line keeps its
          height even when empty, so all cards line up whatever their content. */}
      <div className="mt-3 px-1.5 text-left @min-[14rem]:px-2">
        <div className="flex min-h-4 items-center justify-between gap-2">
          <p className="truncate text-[0.625rem] font-medium uppercase tracking-[0.25em] text-muted @min-[14rem]:text-[0.6875rem]">
            {product.brand_name}
          </p>
          {product.rating_avg !== null && product.reviews_count > 0 && (
            <Rating value={product.rating_avg} count={product.reviews_count} className="shrink-0 [&>span+span]:hidden @min-[14rem]:[&>span+span]:inline" />
          )}
        </div>
        <h3 className="mt-0.5 line-clamp-1 min-h-[1lh] font-display text-base font-semibold leading-snug @min-[14rem]:text-xl @min-[18rem]:text-[1.375rem]">
          <Link href={`/produit/${product.slug}`} title={product.name} onClick={onSelect} className="hover:underline hover:underline-offset-4">
            {product.name}
          </Link>
        </h3>
        <p className="line-clamp-1 min-h-[1lh] text-xs text-fg/80 @min-[14rem]:text-[0.8125rem]">{product.short_description}</p>
        <p className="line-clamp-1 min-h-[1lh] text-xs text-muted">{promise(product)}</p>
      </div>

      <div className="mt-auto flex flex-col gap-2.5 px-1.5 pt-3 pb-0.5 @min-[14rem]:px-2 @min-[20rem]:flex-row @min-[20rem]:items-center @min-[20rem]:justify-between @min-[20rem]:gap-3 @min-[20rem]:pr-0.5">
        <div className="min-w-0">
          <p className={cn("text-xl font-bold tracking-tight tabular-nums @min-[14rem]:text-[1.375rem]", pct && "text-accent-strong")}>
            {product.has_price_range && <span className="block text-xs font-normal tracking-normal text-muted">À partir de</span>}
            {formatMoney(product.price)}
          </p>
          {/* On sale: the old price struck through and the saving, on their own line under the price. */}
          {pct && (
            <p className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-1 whitespace-nowrap">
              <span className="text-[0.8125rem] text-subtle line-through tabular-nums">
                <span className="sr-only">Prix initial : </span>
                {formatMoney(product.compare_at_price)}
              </span>
              <span className="rounded bg-danger px-1.5 py-0.5 text-[0.6875rem] font-bold text-white tabular-nums">−{pct} %</span>
            </p>
          )}
          {/* Only scarcity earns a line here: "Plus que 2 en stock", or sold out. */}
          {(!product.in_stock || product.low_stock) && <StockStatus product={product} />}
        </div>
        <CardActions product={product} onSelect={onSelect} removable={removable} className="w-full shrink-0 @min-[20rem]:w-[7.25rem]" />
      </div>
    </article>
  );
}

export function ProductGrid({ products, priorityCount = 0 }: { products: ProductCardType[]; priorityCount?: number }) {
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-6 md:gap-x-6 md:gap-y-10 lg:grid-cols-3">
      {products.map((p, i) => (
        <ProductCard key={p.id} product={p} priority={i < priorityCount} />
      ))}
    </div>
  );
}

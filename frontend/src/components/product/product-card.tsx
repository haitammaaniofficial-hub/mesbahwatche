import { Flame, Sparkles } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Price } from "@/components/ui/price";
import { Rating } from "@/components/ui/rating";
import { cn } from "@/lib/cn";
import { discountPercent } from "@/lib/format";
import type { ProductCard as ProductCardType } from "@/lib/types";
import { CardActions } from "./card-actions";
import { StockStatus } from "./stock-status";

const SIZES = "(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw";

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
      <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-surface-2">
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

        <div className="pointer-events-none absolute left-2 top-2 flex flex-col items-start gap-1.5">
          {!product.in_stock && <Badge tone="danger" className="bg-danger font-semibold text-white">Rupture</Badge>}
          {highlight ? (
            <Badge tone="danger" className="bg-danger font-semibold text-white tabular-nums">
              {highlight}
            </Badge>
          ) : (
            pct && <Badge tone="accent">−{pct} %</Badge>
          )}
          {product.is_best_seller && (
            <Badge className="bg-accent text-white dark:text-inverse">
              <Flame className="size-3" strokeWidth={2.25} aria-hidden="true" /> Meilleure vente
            </Badge>
          )}
          {product.type === "pack" && <Badge>Pack</Badge>}
          {product.is_new && product.in_stock && (
            <Badge className="bg-accent-strong text-white dark:text-inverse">
              <Sparkles className="size-3" strokeWidth={2.25} aria-hidden="true" /> Nouveau
            </Badge>
          )}
        </div>
      </div>

      {/* Every line keeps its height even when empty, so all cards line up whatever their content;
          narrow cards give the name two lines, wide ones one. */}
      <div className="mt-3 space-y-1 px-1 text-center">
        <h3 className="line-clamp-2 min-h-[2lh] font-display text-lg font-medium leading-tight @min-[14rem]:line-clamp-1 @min-[14rem]:min-h-[1lh] @min-[14rem]:text-xl">
          <Link href={`/produit/${product.slug}`} title={product.name} onClick={onSelect} className="hover:underline hover:underline-offset-4">
            {product.name}
          </Link>
        </h3>
        <p className="line-clamp-1 min-h-[1lh] text-xs text-muted">{product.short_description}</p>
        <div className="flex h-4 justify-center">
          {product.rating_avg !== null && product.reviews_count > 0 && (
            <Rating value={product.rating_avg} count={product.reviews_count} />
          )}
        </div>
        <Price price={product.price} compareAt={product.compare_at_price} from={product.has_price_range} className="justify-center" />
        <StockStatus product={product} className="justify-center" />
      </div>

      <div className="mt-auto pt-3">
        <CardActions product={product} onSelect={onSelect} removable={removable} />
      </div>
    </article>
  );
}

export function ProductGrid({ products, priorityCount = 0 }: { products: ProductCardType[]; priorityCount?: number }) {
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-6 md:grid-cols-3 md:gap-x-6 md:gap-y-8 lg:grid-cols-4">
      {products.map((p, i) => (
        <ProductCard key={p.id} product={p} priority={i < priorityCount} />
      ))}
    </div>
  );
}

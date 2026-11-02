"use client";

import { Check, ShoppingCartPlus } from "lucide-react";
import { useEffect, useState } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import type { ProductCard } from "@/lib/types";
import { useCart } from "@/stores/cart";
import { WishlistButton } from "./wishlist-button";

// The cart takes the rest of the row: the bigger target is the one we want tapped. A light glint crosses
// it when the card is hovered, drawing the eye to it without moving anything.
const CART = cn(
  "relative h-11 min-w-0 flex-1 overflow-hidden px-0 bg-accent-strong text-white hover:bg-accent dark:text-inverse",
  "before:absolute before:inset-0 before:-translate-x-full before:bg-gradient-to-r before:from-transparent before:via-white/30 before:to-transparent",
  "motion-safe:group-hover:before:animate-[reel-shine_0.9s_ease-out]",
);
const HEART =
  "size-11 shrink-0 rounded-lg border border-border bg-surface text-fg backdrop-blur-none hover:border-accent-strong hover:bg-accent-soft [&_svg]:size-5";
const ICON = "size-5";

/** Favourite and add-to-cart icons; products with a choice to make send the shopper to their page to pick it. */
export function CardActions({
  product,
  onSelect,
  removable = false,
  className,
}: {
  product: ProductCard;
  onSelect?: () => void;
  removable?: boolean;
  /** Sizes the row; the cart stretches to fill whatever width it is given. */
  className?: string;
}) {
  const add = useCart((s) => s.add);
  const [busy, setBusy] = useState(false);
  const [added, setAdded] = useState(false);

  // The tick stays long enough to be seen, then the cart is ready for another tap.
  useEffect(() => {
    if (!added) return;
    const t = setTimeout(() => setAdded(false), 1600);
    return () => clearTimeout(t);
  }, [added]);

  async function addToCart() {
    onSelect?.();
    setBusy(true);
    const ok = await add(product.default_variant_id!, 1, { name: product.name, price: product.price });
    setBusy(false);
    setAdded(ok);
  }

  const heart = <WishlistButton productId={product.id} name={product.name} variant={removable ? "remove" : "toggle"} className={HEART} />;

  if (product.default_variant_id === null && product.in_stock) {
    return (
      <div className={cn("flex gap-2", className)}>
        {heart}
        <ButtonLink
          href={`/produit/${product.slug}`}
          onClick={onSelect}
          variant="ghost"
          size="sm"
          className={CART}
          aria-label={`Choisir les options de ${product.name}`}
          title="Choisir les options"
        >
          <ShoppingCartPlus className={ICON} strokeWidth={1.75} aria-hidden="true" />
        </ButtonLink>
      </div>
    );
  }

  return (
    <div className={cn("flex gap-2", className)}>
      {heart}
      <Button
        variant="ghost"
        size="sm"
        className={cn(CART, added && "bg-success hover:bg-success")}
        disabled={!product.in_stock || busy}
        loading={busy}
        aria-label={product.in_stock ? `Ajouter ${product.name} au panier` : `${product.name} : rupture de stock`}
        title={product.in_stock ? "Ajouter au panier" : "Rupture de stock"}
        onClick={addToCart}
      >
        {busy ? null : added ? (
          <Check className={cn(ICON, "motion-safe:animate-[pop_0.45s_ease-out]")} strokeWidth={2.25} aria-hidden="true" />
        ) : (
          <ShoppingCartPlus className={ICON} strokeWidth={1.75} aria-hidden="true" />
        )}
      </Button>
      <span className="sr-only" role="status">
        {added ? `${product.name} ajouté au panier` : ""}
      </span>
    </div>
  );
}

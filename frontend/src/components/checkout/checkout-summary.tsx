"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { AlertCircle, Flame, Gift, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { FreeShippingProgress } from "@/components/cart/free-shipping-progress";
import { TotalsList } from "@/components/cart/order-summary";
import { QuantitySelector } from "@/components/ui/quantity";
import { api } from "@/lib/api/client";
import { cn } from "@/lib/cn";
import { formatMoney } from "@/lib/format";
import { findVariant } from "@/lib/variants";
import type { Cart, CartLine, Product } from "@/lib/types";
import { useCart } from "@/stores/cart";

/*
 * The checkout's "Votre commande": the cart stays editable here (quantity,
 * colour or packaging, remove) so the visitor never has to go back to change
 * a detail. Totals always come from the API.
 */

/** Product details (options, variants, real stock) for the lines in the cart, by slug. */
export function useCartProducts(cart: Cart | null): Record<string, Product> {
  const [products, setProducts] = useState<Record<string, Product>>({});
  const slugs = [...new Set(cart?.items.map((i) => i.slug))].sort().join(",");

  useEffect(() => {
    if (!slugs) return;
    let cancelled = false;
    Promise.all(slugs.split(",").map((slug) => api.get<Product>(`/products/${encodeURIComponent(slug)}`).catch(() => null))).then((list) => {
      if (!cancelled) setProducts(Object.fromEntries(list.filter((p): p is Product => p !== null).map((p) => [p.slug, p])));
    });
    return () => {
      cancelled = true;
    };
  }, [slugs]);

  return products;
}

/** One select per product option (Couleur, Emballage…); a change swaps the line to the matching variant. */
function VariantOptions({ item, product }: { item: CartLine; product: Product }) {
  const add = useCart((s) => s.add);
  const remove = useCart((s) => s.remove);
  const pending = useCart((s) => s.pending);
  const current = product.variants.find((v) => v.id === item.variant_id);
  if (!current || product.variants.length < 2 || product.options.length === 0) return null;

  async function choose(name: string, value: string) {
    const next = findVariant(product.variants, { ...current!.options, [name]: value }) ?? product.variants.find((v) => v.options?.[name] === value && v.in_stock);
    if (!next || next.id === item.variant_id) return;
    // Add first, then remove, so the cart is never empty in between.
    if (await add(next.id, item.quantity, { name: product.name, price: next.price, openDrawer: false })) await remove(item.id);
  }

  return (
    <div className="mt-2 flex flex-wrap gap-2">
      {product.options.map((option) => (
        <label key={option.name} className="relative">
          <span className="sr-only">{option.name}</span>
          <select
            value={current.options?.[option.name] ?? ""}
            onChange={(e) => choose(option.name, e.target.value)}
            disabled={pending}
            className="h-8 max-w-[13rem] appearance-none truncate rounded-full border border-border bg-surface py-0 pr-8 pl-3 text-xs transition-colors hover:border-fg/40 focus:border-accent focus:outline-none disabled:opacity-60"
            style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%239a8e83' stroke-width='1.5' fill='none'/%3E%3C/svg%3E\")", backgroundRepeat: "no-repeat", backgroundPosition: "right 0.75rem center", backgroundSize: "10px" }}
          >
            {option.values.map((value) => {
              const variant = findVariant(product.variants, { ...current.options, [option.name]: value }) ?? product.variants.find((v) => v.options?.[option.name] === value);
              const delta = variant ? variant.price - current.price : 0;
              return (
                <option key={value} value={value} disabled={!variant?.in_stock}>
                  {option.name} : {value}
                  {delta > 0 ? ` (+${formatMoney(delta)})` : delta < 0 ? ` (−${formatMoney(-delta)})` : ""}
                  {variant && !variant.in_stock ? " — épuisé" : ""}
                </option>
              );
            })}
          </select>
        </label>
      ))}
    </div>
  );
}

function SummaryLine({ item, product }: { item: CartLine; product?: Product }) {
  const update = useCart((s) => s.update);
  const remove = useCart((s) => s.remove);
  const pending = useCart((s) => s.pending);
  const low = product?.variants.find((v) => v.id === item.variant_id)?.low_stock ?? product?.low_stock;
  const crossed = item.free_quantity > 0 ? item.unit_price * item.quantity : item.compare_at_price ? item.compare_at_price * item.quantity : null;

  return (
    <div className="flex gap-3 py-4">
      <Link href={`/produit/${item.slug}`} className="relative h-24 w-20 shrink-0 overflow-hidden rounded-lg bg-surface">
        {item.image && <Image src={item.image} alt={item.name} fill sizes="80px" className="object-cover" />}
      </Link>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-2">
          <Link href={`/produit/${item.slug}`} className="line-clamp-2 text-sm font-medium hover:underline">
            {item.name}
          </Link>
          <button type="button" onClick={() => remove(item.id)} disabled={pending} className="-mt-0.5 -mr-1 p-1 text-subtle hover:text-fg" aria-label={`Retirer ${item.name}`}>
            <X className="size-4" />
          </button>
        </div>

        {product ? <VariantOptions item={item} product={product} /> : item.variant_name && <p className="mt-1 text-xs text-muted">{item.variant_name}</p>}

        {item.free_quantity > 0 && (
          <p className="mt-2 inline-flex w-fit items-center gap-1 rounded-md bg-accent-soft px-2 py-0.5 text-[0.6875rem] font-semibold tracking-[0.08em] text-accent-strong uppercase">
            <Gift className="size-3" strokeWidth={2} aria-hidden="true" />
            {item.free_quantity < item.quantity ? `${item.free_quantity} offert · 1+1=3` : "Cadeau offert · 1+1=3"}
          </p>
        )}
        {low !== null && low !== undefined && low > 0 && (
          <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-warning">
            <Flame className="size-3.5" aria-hidden="true" /> Plus que {low} en stock
          </p>
        )}
        {item.issue && (
          <p className="mt-1.5 flex items-center gap-1.5 text-xs text-danger" role="alert">
            <AlertCircle className="size-3.5" /> {item.issue}
          </p>
        )}

        <div className="mt-auto flex items-end justify-between gap-3 pt-3">
          <QuantitySelector size="sm" value={item.quantity} min={1} max={Math.max(item.max_quantity, 1)} disabled={pending} onChange={(q) => update(item.id, q)} label={`Quantité pour ${item.name}`} />
          <div className="text-right">
            {crossed !== null && crossed > item.line_total && <p className="text-xs text-subtle line-through tabular-nums">{formatMoney(crossed)}</p>}
            <p className={cn("text-sm font-medium tabular-nums", item.free_quantity > 0 && "font-semibold text-accent-strong")}>{formatMoney(item.line_total)}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Editable lines, free-shipping progress, totals and what the visitor saves. */
export function CheckoutSummary({ cart, products }: { cart: Cart; products: Record<string, Product> }) {
  const reduce = useReducedMotion();
  const saved = cart.totals.offer_discount + cart.totals.discount;

  return (
    <div className="space-y-5">
      <FreeShippingProgress cart={cart} />
      <ul className="divide-y divide-border border-y border-border">
        {cart.items.map((item) => (
          <li key={item.id}>
            <SummaryLine item={item} product={products[item.slug]} />
          </li>
        ))}
      </ul>
      <TotalsList totals={cart.totals} couponCode={cart.coupon?.code} />
      <AnimatePresence initial={false}>
        {saved > 0 && (
          <motion.p
            key="saved"
            initial={reduce ? false : { opacity: 0, y: 6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? undefined : { opacity: 0 }}
            className="flex items-center justify-center gap-2 rounded-lg bg-accent-soft px-4 py-3 text-sm text-accent-strong"
          >
            <Gift className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>
              Bravo ! Vous économisez <strong className="font-semibold tabular-nums">{formatMoney(saved)}</strong>
            </span>
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

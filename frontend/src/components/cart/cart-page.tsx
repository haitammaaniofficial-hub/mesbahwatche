"use client";

import { Lock, ShoppingBag } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useCart } from "@/stores/cart";
import { CartLineItem } from "./cart-line";
import { CouponForm } from "./coupon-form";
import { FreeShippingProgress } from "./free-shipping-progress";
import { TotalsList } from "./order-summary";
import { TrioProgress } from "./trio-upsell";

/** `trio`: the 1+1=3 offer is switched on in the settings. */
export function CartPage({ trio }: { trio: boolean }) {
  const { cart, loaded } = useCart();

  if (!loaded) {
    return (
      <div className="grid gap-10 lg:grid-cols-[1fr_24rem]">
        <div className="space-y-6">
          {[0, 1].map((i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
        <Skeleton className="h-72 w-full" />
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <EmptyState
        icon={ShoppingBag}
        title="Votre panier est vide"
        description="Nos montres, sacs et coffrets n’attendent que vous."
        action={<ButtonLink href="/boutique">Continuer mes achats</ButtonLink>}
      />
    );
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_24rem] lg:gap-16">
      <div>
        {trio && <TrioProgress cart={cart} className="mb-4" />}
        <FreeShippingProgress cart={cart} className="mb-4" />
        <ul className="divide-y divide-border border-y border-border">
          {cart.items.map((item) => (
            <li key={item.id}>
              <CartLineItem item={item} />
            </li>
          ))}
        </ul>
        <ButtonLink href="/boutique" variant="link" className="mt-6">
          ← Continuer mes achats
        </ButtonLink>
      </div>
      <aside className="h-fit space-y-6 rounded-2xl bg-surface-2/70 p-6 lg:sticky lg:top-28">
        <h2 className="font-display text-2xl">Récapitulatif</h2>
        <CouponForm />
        <TotalsList totals={cart.totals} couponCode={cart.coupon?.code} shippingKnown={Boolean(cart.shipping_method)} />
        {cart.shipping_method?.estimated_delivery && (
          <p className="text-xs text-muted">
            Estimation : livraison en {cart.shipping_method.estimated_delivery} ({cart.shipping_method.name.toLowerCase()}).
          </p>
        )}
        <ButtonLink href="/commande" size="lg" className="w-full" aria-disabled={cart.has_issues}>
          <Lock className="size-4" /> Passer la commande
        </ButtonLink>
        {cart.has_issues && <p className="text-xs text-danger">Certains articles doivent être ajustés avant de commander.</p>}
      </aside>
    </div>
  );
}

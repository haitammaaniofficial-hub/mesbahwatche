"use client";

import { ShoppingBag } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { ButtonLink } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { useCart } from "@/stores/cart";
import { CartCheckoutBar, type CartReassurance } from "./cart-checkout-bar";
import { CartLineItem } from "./cart-line";
import { FreeShippingProgress } from "./free-shipping-progress";
import { TrioProgress } from "./trio-upsell";

/** `trio`: the 1+1=3 offer is switched on in the settings. */
export function CartDrawer({ trio, reassurance }: { trio: boolean; reassurance: CartReassurance }) {
  const { cart, drawerOpen, closeDrawer } = useCart();
  const pathname = usePathname();
  const offerRef = useRef<HTMLDivElement>(null);
  const showOffer = () => offerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  useEffect(() => {
    closeDrawer();
  }, [pathname, closeDrawer]);

  const items = cart?.items ?? [];

  return (
    <Dialog open={drawerOpen} onClose={closeDrawer} title={`Votre panier${cart?.item_count ? ` (${cart.item_count})` : ""}`} side="right">
      {items.length === 0 ? (
        <div className="p-6">
          <EmptyState
            icon={ShoppingBag}
            title="Votre panier est vide"
            description="Laissez-vous inspirer par nos montres et nos coffrets prêts à offrir."
            action={<ButtonLink href="/boutique">Découvrir la boutique</ButtonLink>}
          />
        </div>
      ) : (
        <div className="flex h-full flex-col">
          <div className="flex-1 px-6">
            <div ref={offerRef} className="scroll-mt-5">
              {cart && trio && <TrioProgress cart={cart} className="mt-5" />}
            </div>
            {cart && <FreeShippingProgress cart={cart} className="mt-3" />}
            <ul className="divide-y divide-border">
              {items.map((item) => (
                <li key={item.id}>
                  <CartLineItem item={item} compact />
                </li>
              ))}
            </ul>
          </div>
          {cart && <CartCheckoutBar cart={cart} trio={trio} reassurance={reassurance} onShowOffer={showOffer} />}
        </div>
      )}
    </Dialog>
  );
}

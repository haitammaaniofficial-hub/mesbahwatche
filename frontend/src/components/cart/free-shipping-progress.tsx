import { Truck } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatMoney } from "@/lib/format";
import type { Cart } from "@/lib/types";

/** Only shown when a free-shipping threshold is actually configured. */
export function FreeShippingProgress({ cart, className }: { cart: Cart; className?: string }) {
  const threshold = cart.shipping_method?.free_shipping_threshold;
  if (!threshold) return null;
  const base = cart.totals.subtotal - cart.totals.offer_discount - cart.totals.discount;
  const remaining = Math.max(0, threshold - base);
  const pct = Math.min(100, (base / threshold) * 100);

  return (
    <div className={cn("rounded-xl bg-surface-2 p-4", className)}>
      <p className="flex items-center gap-2 text-xs">
        <Truck className="size-4 text-accent" strokeWidth={1.5} />
        {remaining > 0 ? (
          <span>
            Plus que <strong className="font-medium">{formatMoney(remaining)}</strong> pour la livraison offerte
          </span>
        ) : (
          <span>La livraison vous est offerte</span>
        )}
      </p>
      <div className="mt-3 h-1 overflow-hidden rounded-full bg-border" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct)}>
        <div className="h-full bg-accent transition-all duration-500" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

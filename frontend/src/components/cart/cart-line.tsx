"use client";

import { AlertCircle, Gift, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { QuantitySelector } from "@/components/ui/quantity";
import { cn } from "@/lib/cn";
import { formatMoney } from "@/lib/format";
import type { CartLine } from "@/lib/types";
import { useCart } from "@/stores/cart";

export function CartLineItem({ item, compact }: { item: CartLine; compact?: boolean }) {
  const update = useCart((s) => s.update);
  const remove = useCart((s) => s.remove);
  const pending = useCart((s) => s.pending);

  return (
    <div className={cn("flex gap-4", compact ? "py-5" : "py-6")}>
      <Link href={`/produit/${item.slug}`} className={cn("relative shrink-0 overflow-hidden rounded-lg bg-surface-2", compact ? "h-24 w-20" : "h-32 w-26")}>
        {item.image && <Image src={item.image} alt={item.name} fill sizes="104px" className="object-cover" />}
      </Link>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link href={`/produit/${item.slug}`} className="line-clamp-2 text-sm hover:underline">
              {item.name}
            </Link>
            {item.variant_name && <p className="mt-1 text-xs text-muted">{item.variant_name}</p>}
            {item.free_quantity > 0 && (
              <p className="mt-1.5 inline-flex items-center gap-1 rounded-md bg-accent-soft px-2 py-0.5 text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-accent-strong">
                <Gift className="size-3" strokeWidth={2} aria-hidden="true" />
                {item.free_quantity < item.quantity ? `${item.free_quantity} offert · 1+1=3` : "Cadeau offert · 1+1=3"}
              </p>
            )}
          </div>
          <button type="button" onClick={() => remove(item.id)} disabled={pending} className="-mr-1 p-1 text-subtle hover:text-fg" aria-label={`Retirer ${item.name} du panier`}>
            <X className="size-4" />
          </button>
        </div>
        {item.issue && (
          <p className="mt-2 flex items-center gap-1.5 text-xs text-danger" role="alert">
            <AlertCircle className="size-3.5" /> {item.issue}
          </p>
        )}
        <div className="mt-auto flex items-end justify-between pt-3">
          <QuantitySelector
            size="sm"
            value={item.quantity}
            max={Math.max(item.max_quantity, 1)}
            min={1}
            disabled={pending}
            onChange={(q) => update(item.id, q)}
            label={`Quantité pour ${item.name}`}
          />
          <div className="text-right">
            {item.free_quantity > 0 ? (
              <p className="text-xs text-subtle line-through tabular-nums">{formatMoney(item.unit_price * item.quantity)}</p>
            ) : (
              item.compare_at_price && <p className="text-xs text-subtle line-through tabular-nums">{formatMoney(item.compare_at_price * item.quantity)}</p>
            )}
            <p className={cn("text-sm font-medium tabular-nums", item.free_quantity > 0 && "font-semibold text-accent-strong")}>{formatMoney(item.line_total)}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

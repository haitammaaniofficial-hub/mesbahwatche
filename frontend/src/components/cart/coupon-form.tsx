"use client";

import { Tag, X } from "lucide-react";
import { useState } from "react";
import { useCart } from "@/stores/cart";

/** `defaultOpen` shows the field straight away (the checkout asks for it); elsewhere it hides behind a link. */
export function CouponForm({ defaultOpen = false }: { defaultOpen?: boolean }) {
  const { cart, applyCoupon, removeCoupon, pending } = useCart();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(defaultOpen);

  if (cart?.coupon) {
    return (
      <div className="flex items-center justify-between rounded-lg bg-accent-soft px-4 py-3 text-sm">
        <span className="flex items-center gap-2 text-accent-strong">
          <Tag className="size-4" /> {cart.coupon.code}
        </span>
        <button type="button" onClick={() => removeCoupon()} disabled={pending} className="p-1 hover:bg-white/50" aria-label="Retirer le code promo">
          <X className="size-4" />
        </button>
      </div>
    );
  }

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="text-sm underline underline-offset-4">
        Vous avez un code promo ?
      </button>
    );
  }

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (!code.trim()) return;
        const err = await applyCoupon(code.trim());
        setError(err);
        if (!err) setCode("");
      }}
    >
      <div className="flex gap-2">
        <label htmlFor="coupon" className="sr-only">Code promo</label>
        <input
          id="coupon"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder="Code promo"
          autoComplete="off"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "coupon-error" : undefined}
          className="h-11 min-w-0 flex-1 rounded-lg border border-border bg-surface px-4 text-sm uppercase tracking-wider outline-none focus:border-fg/40"
        />
        <button type="submit" disabled={pending} className="h-11 rounded-lg border border-fg px-5 text-sm hover:bg-fg hover:text-bg disabled:opacity-50">
          Appliquer
        </button>
      </div>
      {error && <p id="coupon-error" role="alert" className="mt-2 text-xs text-danger">{error}</p>}
    </form>
  );
}

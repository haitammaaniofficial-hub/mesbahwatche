"use client";

import { Gift, Plus, X } from "lucide-react";
import Image from "next/image";
import { OfferPicker, type TrioPick } from "@/components/home/offer-picker";
import { QuantitySelector } from "@/components/ui/quantity";
import { cn } from "@/lib/cn";
import { formatMoney } from "@/lib/format";
import { trioSavings } from "@/lib/offer";

/**
 * Quantity + the 1+1=3 offer on the product page. The visitor sets how many of
 * this piece they want, and fills the rest of the trio with any other product
 * of the store from the picker drawer. The cheapest of the three is free; the
 * API applies it in the cart, this is only the preview.
 */
export function TrioBuilder({
  own,
  quantity,
  maxQuantity,
  disabled,
  extras,
  onQuantityChange,
  onExtrasChange,
  pickerSlot,
  onPickerSlotChange: setPickerSlot,
}: {
  /** The selected variant of this product, or null when it can't be bought. */
  own: TrioPick | null;
  quantity: number;
  maxQuantity: number;
  disabled: boolean;
  extras: TrioPick[];
  onQuantityChange: (quantity: number) => void;
  onExtrasChange: (extras: TrioPick[]) => void;
  /** Slot the picker drawer is open on, or null; lifted so the sticky bar can open it too. */
  pickerSlot: number | null;
  onPickerSlotChange: (slot: number | null) => void;
}) {

  const ownUnits = own ? Array.from({ length: Math.min(quantity, 3) }, () => own) : [];
  const units = [...ownUnits, ...extras].slice(0, 3);
  const slots: (TrioPick | null)[] = [0, 1, 2].map((i) => units[i] ?? null);
  const total = (own ? quantity : 0) + extras.length;
  const savings = trioSavings([...Array.from({ length: own ? quantity : 0 }, () => own!.price), ...extras.map((e) => e.price)]);
  // The free slot is the cheapest of the three (the last one on a tie).
  const prices = units.map((u) => u.price);
  const freeIndex = units.length === 3 ? prices.lastIndexOf(Math.min(...prices)) : -1;
  const nextSlot = units.length < 3 ? units.length : null;

  function changeQuantity(next: number) {
    onQuantityChange(next);
    // A bigger quantity takes the slots of the extra picks.
    if (next + extras.length > 3) onExtrasChange(extras.slice(0, Math.max(0, 3 - next)));
  }

  function pick(value: TrioPick) {
    if (pickerSlot === null) return;
    const index = pickerSlot - ownUnits.length;
    const next = [...extras];
    next[index] = value;
    const compact = next.filter(Boolean);
    onExtrasChange(compact);
    const filled = ownUnits.length + compact.length;
    setPickerSlot(filled < 3 ? filled : null);
  }

  const message =
    total >= 3 ? (
      <>
        Bravo ! L’article le moins cher est offert : <strong className="font-semibold">vous économisez {formatMoney(savings)}</strong>.
      </>
    ) : total === 2 ? (
      <>
        Plus qu’une étape : <strong className="font-semibold">choisissez votre 3ème article, il vous est offert</strong>.
      </>
    ) : (
      <>
        Ajoutez un 2ème article de votre choix et <strong className="font-semibold">le 3ème vous est offert</strong> !
      </>
    );

  return (
    <div id="trio-offer" className="scroll-mt-32 rounded-xl border border-accent/30 bg-surface p-4">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-medium">Quantité</span>
        <QuantitySelector size="sm" value={quantity} onChange={changeQuantity} max={maxQuantity} disabled={disabled} />
      </div>

      <p aria-live="polite" className="mt-3 flex items-start gap-2.5 rounded-lg bg-accent-soft/70 px-3 py-2.5 text-sm leading-snug">
        <Gift className="mt-0.5 size-4 shrink-0 text-accent" strokeWidth={1.75} aria-hidden="true" />
        <span>{message}</span>
      </p>

      <ol className="mt-3 grid grid-cols-3 gap-2" aria-label="Votre offre 1+1=3">
        {slots.map((slot, i) => {
          const extraIndex = i - ownUnits.length;
          const isExtra = slot !== null && extraIndex >= 0;
          const free = i === freeIndex;
          return (
            <li key={i} className="relative">
              {slot ? (
                <div className={cn("overflow-hidden rounded-lg border bg-bg", free ? "border-accent" : "border-border")}>
                  <span className="relative block aspect-square bg-surface-2">
                    {slot.product.image && <Image src={slot.product.image.url} alt="" fill sizes="120px" className="object-cover" />}
                    {free && (
                      <span className="absolute top-1.5 left-1.5 flex items-center gap-1 rounded-md bg-accent px-1.5 py-0.5 text-[0.625rem] font-semibold text-white uppercase dark:text-inverse">
                        <Gift className="size-3" aria-hidden="true" /> Offert
                      </span>
                    )}
                  </span>
                  <span className="block px-2 py-1.5">
                    <span className="block truncate text-[0.6875rem] text-muted" title={slot.product.name}>
                      {isExtra ? slot.product.name : "Cet article"}
                    </span>
                    <span className="flex flex-wrap items-baseline gap-x-1 text-xs font-semibold tabular-nums">
                      {free ? (
                        <>
                          <span className="text-accent-strong">{formatMoney(0)}</span>
                          <span className="font-normal text-subtle line-through">{formatMoney(slot.price)}</span>
                        </>
                      ) : (
                        formatMoney(slot.price)
                      )}
                    </span>
                  </span>
                  {isExtra && (
                    <button
                      type="button"
                      onClick={() => onExtrasChange(extras.filter((_, n) => n !== extraIndex))}
                      aria-label={`Retirer ${slot.product.name}`}
                      className="absolute top-1.5 right-1.5 flex size-6 items-center justify-center rounded-full bg-surface/90 text-fg shadow-sm hover:bg-surface"
                    >
                      <X className="size-3.5" />
                    </button>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => setPickerSlot(nextSlot)}
                  className={cn(
                    "flex aspect-square w-full flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed px-1 text-center transition-colors disabled:opacity-50",
                    i === 2 ? "border-accent bg-accent-soft/40 text-accent-strong hover:bg-accent-soft/70" : "border-fg/25 text-muted hover:border-fg hover:text-fg",
                  )}
                >
                  {i === 2 ? <Gift className="size-5" strokeWidth={1.5} /> : <Plus className="size-5" strokeWidth={1.5} />}
                  <span className="text-[0.6875rem] leading-tight font-medium">{i === 2 ? "3ème offert" : "2ème article"}</span>
                  <span className="text-[0.625rem] leading-tight underline underline-offset-2">Choisir</span>
                </button>
              )}
            </li>
          );
        })}
      </ol>

      {nextSlot !== null && !disabled && (
        <button type="button" onClick={() => setPickerSlot(nextSlot)} className="mt-3 w-full text-center text-xs font-medium text-accent-strong underline underline-offset-4 hover:text-fg">
          {nextSlot === 2 ? "Choisir mon article offert dans la boutique" : "Choisir mon 2ème article dans la boutique"}
        </button>
      )}

      <OfferPicker
        open={pickerSlot !== null}
        slot={pickerSlot ?? 0}
        picks={slots}
        onClose={() => setPickerSlot(null)}
        onPick={pick}
        // The slots held by this product aren't replaceable from the drawer.
        onSlotChange={(slot) => setPickerSlot(Math.max(slot, ownUnits.length))}
      />
    </div>
  );
}

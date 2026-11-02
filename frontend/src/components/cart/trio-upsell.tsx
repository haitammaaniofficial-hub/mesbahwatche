"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Check, Gift, Lock, Plus } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { OfferPicker, ORDINALS, type PickedSlot, type TrioPick } from "@/components/home/offer-picker";
import { CompactCountdown } from "@/components/offer/countdown";
import { Button, ButtonLink } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { formatMoney } from "@/lib/format";
import type { Cart } from "@/lib/types";
import { useCart } from "@/stores/cart";

/*
 * The 1+1=3 offer inside the cart: a progress card that leads the visitor
 * slot by slot to the free item. Figures are a preview; the API
 * (PricingService) applies the offer.
 */

type Unit = { productId: number; price: number; image: string | null; name: string };

/** Eligible units ranked dearest first, as PricingService ranks them. */
function offerUnits(cart: Cart): Unit[] {
  return cart.items
    .filter((item) => item.offer_eligible)
    .flatMap((item) => Array.from({ length: item.quantity }, () => ({ productId: item.product_id, price: item.unit_price, image: item.image, name: item.name })))
    .sort((a, b) => b.price - a.price);
}

function useOfferState(cart: Cart) {
  const units = offerUnits(cart);
  const inGroup = units.length % 3;
  const complete = units.length > 0 && inGroup === 0;
  // The trio shown: the one being filled, or the last completed one.
  const start = complete ? units.length - 3 : units.length - inGroup;
  return { units, inGroup, complete, trio: units.slice(start, start + 3) };
}

const SLOT_LABELS = ["1er article", "2ème article", "Mon cadeau"] as const;

/**
 * The trio, one step at a time: the next slot is the only one that can be
 * chosen (it opens the picker drawer), the ones after it stay locked until
 * then, so the visitor is led from the 2nd article to the free 3rd one.
 */
/** `onCheckout`: on the checkout page a finished trio leads to the form instead of linking to /commande. */
export function TrioProgress({ cart, className, onCheckout }: { cart: Cart; className?: string; onCheckout?: () => void }) {
  const reduce = useReducedMotion();
  const add = useCart((s) => s.add);
  const pending = useCart((s) => s.pending);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [added, setAdded] = useState<string | null>(null);
  const { inGroup, complete, trio } = useOfferState(cart);
  const step = complete ? "done" : inGroup === 2 ? "last" : inGroup === 1 ? "second" : "start";
  const next = complete ? null : inGroup;

  const title = {
    start: "Offre 1+1=3 : le 3ème article offert",
    second: "Choisissez votre 2ème article…",
    last: "Plus qu’un article : il vous est offert !",
    done: "Bravo, votre cadeau est offert !",
  }[step];
  const text = {
    start: "Choisissez 3 articles de la boutique : le moins cher des trois vous est offert.",
    second: "…et le 3ème vous sera offert. Une pièce pour vous, une pour qui vous aimez, et une en cadeau.",
    last: "Choisissez votre 3ème pièce : le moins cher des trois passe à 0 MAD.",
    done: `Vous économisez ${formatMoney(cart.totals.offer_discount)}. Il ne reste plus qu’à commander pour recevoir votre cadeau.`,
  }[step];
  const cta = { start: "Choisir mon 1er article", second: "Choisir mon 2ème article", last: "Choisir mon article offert", done: "Commander" }[step];

  // The picker only opens on a trio being filled; a finished one leads to checkout.
  const pickerSlot = next ?? 0;
  const pickerPicks: (PickedSlot | null)[] = [0, 1, 2].map((i) => {
    const unit = trio[i];
    return unit ? { product: { id: unit.productId, name: unit.name, image: unit.image ? { url: unit.image } : null }, price: unit.price } : null;
  });

  function openPicker() {
    setAdded(null);
    setPickerOpen(true);
  }

  function closePicker() {
    setPickerOpen(false);
    setAdded(null);
  }

  async function pick(value: TrioPick) {
    const ok = await add(value.variantId, 1, { name: value.product.name, price: value.price, openDrawer: false });
    if (ok) setAdded(value.product.name);
    const updated = useCart.getState().cart;
    // The picker stays open on the next slot and closes once the trio is complete.
    if (ok && updated && offerUnits(updated).length % 3 === 0) closePicker();
  }

  return (
    <section
      aria-labelledby="trio-progress-title"
      className={cn("relative isolate overflow-hidden rounded-xl border p-4", complete ? "border-accent bg-accent-soft/70" : "border-accent/30 bg-surface", className)}
    >
      {!reduce && step === "last" && (
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 -left-1/3 -z-10 w-1/3 -skew-x-12 bg-linear-to-r from-transparent via-accent-soft to-transparent"
          animate={{ x: ["0%", "450%"] }}
          transition={{ duration: 1.6, ease: "easeInOut", repeat: Infinity, repeatDelay: 2.4 }}
        />
      )}

      <div aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={step}
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.3 }}
          >
            <p id="trio-progress-title" className="flex items-center gap-2 text-sm font-semibold">
              <Gift className="size-4 shrink-0 text-accent" strokeWidth={1.75} aria-hidden="true" />
              {title}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted">{text}</p>
          </motion.div>
        </AnimatePresence>
      </div>

      <ol className="mt-3 grid grid-cols-3 gap-2" aria-label="Votre trio 1+1=3">
        {[0, 1, 2].map((i) => {
          const unit = trio[i];
          const free = complete && i === 2;
          return (
            <li key={i} className="relative">
              {unit ? (
                <motion.div
                  initial={reduce ? false : { scale: 0.85, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 400, damping: 22 }}
                  className={cn("relative aspect-square overflow-hidden rounded-lg border bg-surface-2", free ? "border-accent ring-2 ring-accent/25" : "border-border")}
                >
                  {unit.image && <Image src={unit.image} alt={unit.name} fill sizes="96px" className="object-cover" />}
                  <span
                    className={cn(
                      "absolute inset-x-1 bottom-1 flex items-center justify-center gap-1 rounded-md px-1 py-0.5 text-[0.625rem] font-semibold",
                      free ? "bg-accent text-white uppercase dark:text-inverse" : "bg-surface/90 text-fg",
                    )}
                  >
                    {free ? (
                      <>
                        <Gift className="size-3" aria-hidden="true" /> Offert
                      </>
                    ) : (
                      <>
                        <Check className="size-3" aria-hidden="true" /> {ORDINALS[i]}
                      </>
                    )}
                  </span>
                </motion.div>
              ) : i === next ? (
                <motion.button
                  type="button"
                  onClick={openPicker}
                  disabled={pending}
                  initial={reduce ? false : { scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 400, damping: 24 }}
                  aria-label={i === 2 ? "Choisir mon 3ème article, offert" : `Choisir mon ${ORDINALS[i]} article`}
                  className="group relative flex aspect-square w-full flex-col items-center justify-center gap-1.5 rounded-lg border-2 border-accent bg-accent-soft/60 text-center text-accent-strong transition-colors hover:bg-accent-soft disabled:opacity-60"
                >
                  <span className="relative flex size-9 items-center justify-center">
                    {!reduce && (
                      <motion.span
                        aria-hidden="true"
                        className="absolute inset-0 rounded-full bg-accent"
                        animate={{ scale: [1, 1.5], opacity: [0.4, 0] }}
                        transition={{ duration: 1.5, ease: "easeOut", repeat: Infinity, repeatDelay: 0.5 }}
                      />
                    )}
                    <span className="relative flex size-9 items-center justify-center rounded-full bg-accent text-white transition-transform group-hover:scale-110 dark:text-inverse">
                      {i === 2 ? <Gift className="size-4.5" strokeWidth={1.75} aria-hidden="true" /> : <Plus className="size-4.5" strokeWidth={2} aria-hidden="true" />}
                    </span>
                  </span>
                  <span className="text-[0.6875rem] leading-tight font-semibold">{SLOT_LABELS[i]}</span>
                  <span className="text-[0.625rem] leading-tight underline underline-offset-2">{i === 2 ? "Offert · choisir" : "Choisir"}</span>
                </motion.button>
              ) : (
                <div className="relative flex aspect-square flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-fg/20 bg-surface-2/50 text-center text-subtle">
                  <span className="relative">
                    {i === 2 ? <Gift className="size-5" strokeWidth={1.5} aria-hidden="true" /> : <Plus className="size-5" strokeWidth={1.5} aria-hidden="true" />}
                    <Lock className="absolute -right-2 -bottom-1 size-3 rounded-full bg-surface p-px" strokeWidth={2.25} aria-hidden="true" />
                  </span>
                  <span className="text-[0.6875rem] leading-tight font-medium">{i === 2 ? "3ème offert" : SLOT_LABELS[i]}</span>
                  <span className="text-[0.625rem] leading-tight">Après le {ORDINALS[i - 1]}</span>
                </div>
              )}
            </li>
          );
        })}
      </ol>

      {complete && onCheckout ? (
        <Button onClick={onCheckout} className="group mt-3 h-11 w-full text-sm tracking-[0.14em] uppercase">
          <Lock className="size-4 text-gold-light" strokeWidth={1.75} aria-hidden="true" />
          Finaliser ma commande
          <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
        </Button>
      ) : complete ? (
        <ButtonLink href="/commande" className="group mt-3 h-11 w-full text-sm tracking-[0.14em] uppercase">
          <Lock className="size-4 text-gold-light" strokeWidth={1.75} aria-hidden="true" />
          {cta}
          <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
        </ButtonLink>
      ) : (
        <Button variant="accent" size="sm" onClick={openPicker} disabled={pending} className="mt-3 h-11 w-full text-sm">
          {step === "last" ? <Gift className="size-4" strokeWidth={1.75} aria-hidden="true" /> : <Plus className="size-4" aria-hidden="true" />}
          {cta}
        </Button>
      )}

      <p className="mt-3 flex items-center justify-center gap-2 text-[0.6875rem] text-muted">
        <span className="relative flex size-2">
          <span className="absolute inline-flex size-full rounded-full bg-accent opacity-75 motion-safe:animate-ping" />
          <span className="relative inline-flex size-2 rounded-full bg-accent" />
        </span>
        Offre limitée · fin dans <CompactCountdown className="font-semibold text-fg" />
      </p>

      <OfferPicker
        open={pickerOpen}
        slot={pickerSlot}
        picks={pickerPicks}
        busy={pending}
        added={added}
        onClose={closePicker}
        onPick={pick}
        // Slots fill in order from the cart; the stepper only shows progress here.
        onSlotChange={() => undefined}
      />
    </section>
  );
}

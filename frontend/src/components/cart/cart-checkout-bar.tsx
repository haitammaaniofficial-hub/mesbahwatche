"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Banknote, ChevronUp, Gift, Lock, RefreshCw, Truck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { formatMoney } from "@/lib/format";
import { STORY_REVIEWS } from "@/lib/story-reviews";
import type { Cart } from "@/lib/types";

/** Published store facts shown under the button; each one only when it is configured. */
export type CartReassurance = { deliveryDelay: string | null; exchangeHours: number | null; cod: boolean };

const QUOTES = STORY_REVIEWS.slice(0, 6);
// Photos of customers and of what they received (a watch worn, a couple, a 1+1=3 trio), not chat screenshots.
const FACES = [STORY_REVIEWS[0], STORY_REVIEWS[6], STORY_REVIEWS[8]].filter(Boolean);

/**
 * The drawer's sticky checkout footer: what the visitor saves (or how close the
 * free item is), the amount to pay, one strong call to action, then real
 * reassurances and real customer words to remove the last doubts.
 */
export function CartCheckoutBar({
  cart,
  trio,
  reassurance,
  onShowOffer,
}: {
  cart: Cart;
  trio: boolean;
  reassurance: CartReassurance;
  /** Brings the 1+1=3 card back into view. */
  onShowOffer: () => void;
}) {
  const reduce = useReducedMotion();
  const { subtotal, offer_discount: offer, discount } = cart.totals;
  const toPay = subtotal - offer - discount;
  const saved = offer + discount;
  const units = cart.items.reduce((n, i) => (i.offer_eligible ? n + i.quantity : n), 0);
  const missing = trio && units % 3 !== 0 ? 3 - (units % 3) : 0;

  const trust = [
    reassurance.deliveryDelay && { icon: Truck, label: `Livraison ${reassurance.deliveryDelay}` },
    reassurance.cod && { icon: Banknote, label: "Paiement à la livraison" },
    reassurance.exchangeHours && { icon: RefreshCw, label: `Échange sous ${reassurance.exchangeHours} h` },
  ].filter(Boolean) as { icon: typeof Truck; label: string }[];

  return (
    <div className="sticky bottom-0 border-t border-border bg-surface px-6 pt-4 pb-5 shadow-[0_-12px_32px_-16px_rgb(0_0_0/0.18)]">
      {/* Savings won, or the free item still within reach */}
      <AnimatePresence mode="wait" initial={false}>
        {saved > 0 ? (
          <motion.p
            key="saved"
            initial={reduce ? false : { opacity: 0, y: 6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? undefined : { opacity: 0, y: -6 }}
            className="mb-3 flex items-center justify-center gap-2 rounded-lg bg-accent-soft px-3 py-2 text-xs text-accent-strong"
          >
            <Gift className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>
              Bravo ! Vous économisez <strong className="font-semibold tabular-nums">{formatMoney(saved)}</strong>
            </span>
          </motion.p>
        ) : missing > 0 ? (
          <motion.button
            key="missing"
            type="button"
            onClick={onShowOffer}
            initial={reduce ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -6 }}
            className="mb-3 flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-accent/50 px-3 py-2 text-xs text-accent-strong transition-colors hover:bg-accent-soft/60"
          >
            <Gift className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>
              {missing === 1 ? "Plus qu’un article : il vous est offert" : "Ajoutez un 2ème article : le 3ème est offert"}
            </span>
            <ChevronUp className="size-3.5 shrink-0" aria-hidden="true" />
          </motion.button>
        ) : null}
      </AnimatePresence>

      {/* Amount */}
      <div className="flex items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-medium">Total</p>
          <p className="text-[0.6875rem] text-subtle">Livraison et code promo à l’étape suivante</p>
        </div>
        <div className="shrink-0 text-right whitespace-nowrap">
          {saved > 0 && <p className="text-xs text-subtle line-through tabular-nums">{formatMoney(subtotal)}</p>}
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.p
              key={toPay}
              initial={reduce ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="text-2xl leading-tight font-semibold tabular-nums"
            >
              {formatMoney(toPay)}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>

      {/* Call to action */}
      <Link
        href="/commande"
        aria-disabled={cart.has_issues || undefined}
        className={cn(
          "group relative isolate mt-4 flex h-14 w-full items-center justify-center gap-3 overflow-hidden rounded-lg bg-fg text-sm font-medium tracking-[0.14em] text-bg uppercase transition-all duration-300 ease-luxe hover:bg-fg/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
          cart.has_issues && "pointer-events-none opacity-50",
        )}
      >
        {!reduce && (
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 -left-1/3 -z-10 w-1/3 -skew-x-12 bg-linear-to-r from-transparent via-gold-light/35 to-transparent"
            animate={{ x: ["0%", "450%"] }}
            transition={{ duration: 1.4, ease: "easeInOut", repeat: Infinity, repeatDelay: 3 }}
          />
        )}
        <Lock className="size-4 shrink-0 text-gold-light" strokeWidth={1.75} aria-hidden="true" />
        Commander
        <ArrowRight className="size-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
      </Link>
      {cart.has_issues && <p className="mt-2 text-center text-xs text-danger">Certains articles doivent être ajustés avant de commander.</p>}

      {trust.length > 0 && (
        <ul className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[0.6875rem] text-muted">
          {trust.map(({ icon: Icon, label }) => (
            <li key={label} className="flex items-center gap-1.5">
              <Icon className="size-3.5 text-accent" strokeWidth={1.75} aria-hidden="true" />
              {label}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4 flex items-center justify-between gap-3 border-t border-border pt-3">
        <CustomerVoice />
        <Link href="/panier" className="shrink-0 text-xs text-muted underline underline-offset-4 hover:text-fg">
          Voir le panier
        </Link>
      </div>
    </div>
  );
}

/** Real words from the "LES AVIS" Instagram highlight, one at a time. */
function CustomerVoice() {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (reduce) return;
    const id = window.setInterval(() => setIndex((n) => (n + 1) % QUOTES.length), 4000);
    return () => window.clearInterval(id);
  }, [reduce]);

  if (QUOTES.length === 0) return null;
  const quote = QUOTES[index];

  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <span className="flex shrink-0 -space-x-2" aria-hidden="true">
        {FACES.map((q) => (
          <span key={q.src} className="relative size-7 overflow-hidden rounded-full bg-surface-2 ring-2 ring-surface">
            <Image src={q.src} alt="" fill sizes="28px" className="object-cover" />
          </span>
        ))}
      </span>
      <p className="relative min-w-0 text-[0.6875rem] leading-snug">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={index}
            initial={reduce ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.3 }}
            className="block truncate italic"
          >
            « {quote.fr ?? quote.quote} »
          </motion.span>
        </AnimatePresence>
        <span className="block text-subtle">{STORY_REVIEWS.length} clients nous l’ont dit en story</span>
      </p>
    </div>
  );
}

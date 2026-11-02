"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, Gift } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { CompactCountdown } from "@/components/offer/countdown";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/cn";
import { formatMoney } from "@/lib/format";

/**
 * Bottom bar that keeps "Commander" and the 1+1=3 offer one tap away once the
 * buy buttons have scrolled out of view, on every screen size. It steps aside
 * while the footer is on screen.
 */
export function StickyBuyBar({
  name,
  image,
  total,
  available,
  pending,
  offer,
  onOffer,
  onCheckout,
}: {
  name: string;
  image: string | null;
  total: number;
  available: boolean;
  pending: boolean;
  /** Null when the 1+1=3 offer doesn't apply to this product. */
  offer: { filled: number; savings: number } | null;
  onOffer: () => void;
  onCheckout: () => void;
}) {
  const [past, setPast] = useState(false);
  const [footer, setFooter] = useState(false);

  useEffect(() => {
    const cta = document.getElementById("purchase-cta");
    const foot = document.querySelector("footer");
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === cta) setPast(!entry.isIntersecting && entry.boundingClientRect.top < 0);
        else setFooter(entry.isIntersecting);
      }
    });
    if (cta) observer.observe(cta);
    if (foot) observer.observe(foot);
    return () => observer.disconnect();
  }, []);

  const complete = offer !== null && offer.filled >= 3;
  const offerLabel = complete ? `Offre activée · −${formatMoney(offer.savings)}` : offer?.filled === 2 ? "Choisir mon 3ème offert" : "1+1=3 · 3ème offert";

  return (
    <AnimatePresence>
      {past && !footer && (
        <motion.div
          role="region"
          aria-label="Commander rapidement"
          className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-bg/95 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-8px_30px_rgb(0_0_0/0.08)] backdrop-blur-md"
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "100%" }}
          transition={{ type: "spring", stiffness: 320, damping: 32 }}
        >
          <div className="container-luxe flex flex-col gap-2.5 md:flex-row md:items-center md:gap-6">
            {/* Product */}
            <div className="flex min-w-0 items-center gap-3 md:flex-1">
              {image && (
                <span className="relative hidden size-12 shrink-0 overflow-hidden rounded-lg bg-surface-2 md:block">
                  <Image src={image} alt="" fill sizes="48px" className="object-cover" />
                </span>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs text-muted md:text-sm md:text-fg">{name}</p>
                <p className="flex flex-wrap items-baseline gap-x-2 text-sm font-semibold tabular-nums">
                  {formatMoney(total)}
                  {offer && (
                    <span className="text-[0.6875rem] font-normal text-muted">
                      Offre fin dans <CompactCountdown className="font-medium text-accent-strong" />
                    </span>
                  )}
                </p>
              </div>
            </div>

            {/* Offer + checkout */}
            <div className="grid grid-cols-2 gap-2 md:flex md:shrink-0 md:gap-3">
              {offer && (
                <button
                  type="button"
                  onClick={onOffer}
                  disabled={!available}
                  className={cn(
                    "relative inline-flex h-12 items-center justify-center gap-2 overflow-hidden rounded-full border px-4 text-xs font-semibold transition-colors disabled:opacity-50 md:px-6 md:text-sm",
                    complete ? "border-success/40 bg-success/10 text-success" : "border-accent bg-accent-soft text-accent-strong hover:bg-accent hover:text-white",
                  )}
                >
                  {complete ? (
                    <Check className="size-4 shrink-0" />
                  ) : (
                    <motion.span
                      className="shrink-0"
                      animate={{ rotate: [0, -14, 12, -8, 0] }}
                      transition={{ duration: 0.8, repeat: Infinity, repeatDelay: 2.2 }}
                    >
                      <Gift className="size-4" />
                    </motion.span>
                  )}
                  <span className="truncate">{offerLabel}</span>
                </button>
              )}
              <button
                type="button"
                onClick={onCheckout}
                disabled={!available || pending}
                className={cn(
                  "inline-flex h-12 items-center justify-center gap-2 rounded-full bg-fg px-4 text-xs font-semibold tracking-wide text-bg uppercase transition-colors hover:bg-fg/85 disabled:opacity-50 md:px-8 md:text-sm",
                  !offer && "col-span-2",
                )}
              >
                {pending ? <Spinner className="size-4" /> : null}
                {available ? "Commander" : "Rupture de stock"}
                {available && !pending && <ArrowRight className="size-4" />}
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

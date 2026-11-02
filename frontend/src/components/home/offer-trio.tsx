"use client";

import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { ArrowRight, Check, Gift, Plus, ShoppingBag, Star, Truck, Wallet, Watch, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/cn";
import { formatMoney } from "@/lib/format";
import { useCart } from "@/stores/cart";
import { Countdown } from "@/components/offer/countdown";
import { cheapestAsGift, GIFT } from "@/lib/offer";
import { OfferPicker, ORDINALS, type TrioPick } from "./offer-picker";

const EASE = [0.22, 1, 0.36, 1] as const;

const STEPS = [
  { icon: Watch, label: "Choisissez", sub: "un 1er article" },
  { icon: ShoppingBag, label: "Ajoutez", sub: "un 2ème article" },
  { icon: Gift, label: "Recevez", sub: "le 3ème offert", gift: true },
];

/**
 * Home "1+1=3" offer: animated equation, a countdown to the end of the month,
 * three slots the visitor fills from a picker (the 3rd is the free gift) and a
 * single primary CTA. On the offer landing page
 * (`landing`) the page carries its own countdown and keeps visitors on the offer.
 */
export function OfferTrio({
  reviewStats,
  deliveryDelay,
  landing = false,
}: {
  reviewStats: { count: number; average: number };
  deliveryDelay?: string;
  landing?: boolean;
}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-120px" });
  const add = useCart((s) => s.add);
  const router = useRouter();
  const [picks, setPicks] = useState<(TrioPick | null)[]>([null, null, null]);
  const [pickerSlot, setPickerSlot] = useState<number | null>(null);
  const [adding, setAdding] = useState(false);

  const filled = picks.filter(Boolean).length;
  const nextSlot = Math.max(0, picks.findIndex((p) => p === null));
  const total = picks.reduce((sum, p) => sum + (p?.price ?? 0), 0);
  const free = filled === 3 ? (picks[GIFT]?.price ?? 0) : 0;

  function openPicker(slot = nextSlot) {
    if (pickerSlot === null && filled === 0) track("select_promotion", { promotion_id: "1plus1", promotion_name: "1+1=3", creative_slot: landing ? "offer_page" : "home_offer" });
    setPickerSlot(slot);
  }

  function handlePick(pick: TrioPick) {
    if (pickerSlot === null) return;
    const next = cheapestAsGift(picks.map((p, i) => (i === pickerSlot ? pick : p)));
    setPicks(next);
    const empty = next.findIndex((p) => p === null);
    setPickerSlot(empty === -1 ? null : empty);
  }

  /** Adds the trio to the cart and goes straight to checkout. */
  async function orderTrio() {
    setAdding(true);
    for (const pick of picks) {
      if (!pick || !(await add(pick.variantId, 1, { name: pick.product.name, price: pick.price, openDrawer: false }))) {
        setAdding(false);
        return;
      }
    }
    router.push("/commande");
  }

  return (
    <section className="py-6 md:py-10" aria-labelledby="offer-trio-title">
      <div ref={ref} className="relative isolate overflow-hidden bg-inverse text-inverse-fg">
        <Glow reduce={!!reduce} />

        <div className="container-luxe py-12 md:py-16">
          <div className="mx-auto flex max-w-3xl min-w-0 flex-col items-center text-center">
            {landing ? (
              // The landing hero already shows the equation, so this block opens on the action.
              <h2 id="offer-trio-title" className="eyebrow flex items-center gap-3 text-accent">
                <span aria-hidden="true" className="h-px w-8 bg-accent/60" />
                À vous de composer
              </h2>
            ) : (
              <>
                <Countdown />
                <h2 id="offer-trio-title" className="mt-7">
                  <span className="sr-only">Offre 1+1=3 : achetez 2 articles, le 3ème vous est offert</span>
                  <Equation play={inView || !!reduce} reduce={!!reduce} />
                </h2>
              </>
            )}

            <motion.span
              aria-hidden="true"
              className="mt-5 block h-px w-full max-w-sm origin-center bg-gradient-to-r from-transparent via-accent/70 to-transparent"
              initial={reduce ? false : { scaleX: 0 }}
              animate={inView ? { scaleX: 1 } : undefined}
              transition={{ duration: 1, delay: 0.9, ease: EASE }}
            />

            <FadeUp play={inView} delay={0.95} className="mt-6">
              <p className="font-display text-3xl leading-tight md:text-[2.5rem]">
                Choisissez 2 articles,
                <br />
                <span className="text-accent italic">le 3ème vous est offert.</span>
              </p>
              <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-inverse-muted md:text-base">
                Montres, sacs, lunettes, ceintures… composez librement votre trio. Le moins cher des trois est <strong className="font-semibold text-inverse-fg">gratuit</strong>.
              </p>
            </FadeUp>

            <FadeUp play={inView} delay={1.05} className="mt-8 w-full">
              <p className="mb-3 text-sm text-inverse-muted" aria-live="polite">
                {filled === 3 ? (
                  <span className="font-semibold text-accent">Votre trio est complet : votre cadeau est offert</span>
                ) : nextSlot === GIFT ? (
                  <>
                    Choisissez votre <span className="font-semibold text-accent">cadeau offert</span>
                  </>
                ) : (
                  <>
                    Choisissez votre <span className="font-semibold text-accent">{ORDINALS[nextSlot]} article</span>
                  </>
                )}
              </p>
              <ol className="grid grid-cols-3 gap-2 text-left sm:gap-3">
                {STEPS.map((step, i) => {
                  const pick = picks[i];
                  const isFree = i === GIFT && pick !== null;
                  const isNext = filled < 3 && i === nextSlot;
                  return (
                    <li key={step.label} className="relative">
                      <button
                        type="button"
                        onClick={() => openPicker(i)}
                        aria-label={pick ? `Remplacer ${pick.product.name}` : i === GIFT ? "Choisir votre cadeau offert" : `Choisir le ${ORDINALS[i]} article`}
                        className={cn(
                          "group relative flex h-full min-h-[8.5rem] w-full flex-col border px-3 py-3.5 text-left transition-all duration-300 ease-luxe hover:-translate-y-0.5 sm:px-4",
                          isFree || (!pick && step.gift) ? "border-accent/60 bg-accent/10" : pick ? "border-white/15 bg-white/[0.07]" : "border-dashed border-white/20 bg-white/[0.04] hover:border-accent/60",
                          isNext && "ring-2 ring-accent/60 ring-offset-2 ring-offset-inverse",
                        )}
                      >
                        <span className="flex items-center justify-between gap-2">
                          <span
                            className={cn(
                              "flex size-6 shrink-0 items-center justify-center text-[0.6875rem] font-semibold",
                              isFree || (!pick && step.gift) ? "bg-accent text-inverse" : pick ? "bg-inverse-fg text-inverse" : "bg-white/10 text-inverse-fg",
                            )}
                          >
                            {isFree ? <Gift className="size-3.5" strokeWidth={2} aria-hidden="true" /> : pick ? <Check className="size-3.5" strokeWidth={2.5} aria-hidden="true" /> : i + 1}
                          </span>
                          {!pick && <Plus className={cn("size-4 transition-transform group-hover:rotate-90", isNext ? "text-accent" : "text-inverse-muted")} aria-hidden="true" />}
                        </span>
                        <AnimatePresence mode="wait" initial={false}>
                          {pick ? (
                            <motion.span
                              key={pick.variantId}
                              className="mt-2.5 flex flex-col"
                              initial={reduce ? false : { opacity: 0, scale: 0.85 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={reduce ? undefined : { opacity: 0, scale: 0.9 }}
                              transition={{ type: "spring", stiffness: 320, damping: 22 }}
                            >
                              <span className="relative block aspect-square w-full max-w-16 overflow-hidden rounded-lg bg-surface-2">
                                {pick.product.image && <Image src={pick.product.image.url} alt="" fill sizes="64px" className="object-cover" />}
                              </span>
                              <span className="mt-2 line-clamp-1 text-[0.75rem] font-medium sm:text-[0.8125rem]">{pick.product.name}</span>
                              {isFree ? (
                                <span className="text-[0.6875rem] sm:text-xs">
                                  <span className="text-inverse-muted line-through">{formatMoney(pick.price)}</span>
                                  <span className="block text-[0.8125rem] font-bold text-accent sm:text-sm">{formatMoney(0)}</span>
                                  <span className="mt-0.5 flex items-center gap-1 font-semibold uppercase tracking-[0.1em] text-accent">
                                    <Gift className="size-3 shrink-0" strokeWidth={2} aria-hidden="true" />
                                    Cadeau offert
                                  </span>
                                </span>
                              ) : (
                                <span className="text-[0.6875rem] text-inverse-muted sm:text-xs">{formatMoney(pick.price)}</span>
                              )}
                            </motion.span>
                          ) : (
                            <motion.span key="empty" className="mt-auto flex flex-col pt-4" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={reduce ? undefined : { opacity: 0 }}>
                              <step.icon className={cn("mb-2 size-5", step.gift ? "text-accent" : "text-inverse-muted")} strokeWidth={1.5} aria-hidden="true" />
                              <span className="block text-[0.8125rem] font-medium sm:text-sm">{step.label}</span>
                              <span className={cn("block text-[0.6875rem] leading-snug sm:text-xs", step.gift ? "text-accent" : "text-inverse-muted")}>{step.sub}</span>
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </button>
                      {pick && (
                        <button
                          type="button"
                          onClick={() => setPicks((p) => p.map((x, j) => (j === i ? null : x)))}
                          aria-label={`Retirer ${pick.product.name}`}
                          className="absolute -top-2 -right-2 z-10 flex size-6 items-center justify-center rounded-full bg-inverse-fg text-inverse shadow-md transition-transform hover:scale-110"
                        >
                          <X className="size-3.5" strokeWidth={2.5} />
                        </button>
                      )}
                    </li>
                  );
                })}
              </ol>
            </FadeUp>

            <FadeUp play={inView} delay={1.15} className="mt-8 flex w-full flex-col items-center justify-center gap-1 sm:flex-row sm:gap-3">
              <button
                type="button"
                disabled={adding}
                onClick={() => (filled < 3 ? openPicker() : orderTrio())}
                className="group relative inline-flex min-h-14 w-full items-center justify-center gap-2.5 overflow-hidden rounded-lg bg-accent px-6 py-2 text-sm font-semibold tracking-wide whitespace-nowrap text-inverse shadow-[0_10px_40px_-10px] shadow-accent/60 transition-transform duration-300 ease-luxe hover:-translate-y-0.5 disabled:opacity-70 sm:w-auto sm:px-8"
              >
                <span aria-hidden="true" className="absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/50 to-transparent motion-safe:animate-[offer-shine_3.2s_ease-in-out_infinite]" />
                {filled < 3 ? (
                  <>
                    <Plus className="relative size-4" aria-hidden="true" />
                    <span className="relative">{filled === 0 ? "Composer mon trio" : `Choisir mon ${ORDINALS[nextSlot]} article`}</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="relative size-4" aria-hidden="true" />
                    <span className="relative flex flex-col items-start leading-tight">
                      <span>{adding ? "Un instant…" : "Commander maintenant"}</span>
                      <span className="flex items-center gap-1 text-xs font-medium opacity-80">
                        {formatMoney(total - free)} + <Gift className="size-3" strokeWidth={2} aria-hidden="true" /> cadeau offert
                      </span>
                    </span>
                  </>
                )}
                <ArrowRight className="relative size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </button>
              {!landing && (
              <Link href="/packs" className="inline-flex h-12 items-center px-2 text-sm tracking-wide text-inverse-fg/85 underline decoration-white/25 underline-offset-4 hover:text-inverse-fg hover:decoration-white">
                Ou voir nos packs prêts à offrir
              </Link>
              )}
            </FadeUp>

            <FadeUp play={inView} delay={1.25} className="mt-7 w-full">
              <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2.5 text-xs text-inverse-muted">
                {reviewStats.count > 0 && (
                  <li className="flex items-center gap-1.5">
                    <span className="flex" aria-hidden="true">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <Star key={i} className={cn("size-3.5", i <= Math.round(reviewStats.average) ? "fill-accent text-accent" : "text-white/20")} strokeWidth={1.5} />
                      ))}
                    </span>
                    <span>
                      <strong className="font-semibold text-inverse-fg">{reviewStats.average.toFixed(1).replace(".", ",")}/5</strong> · {reviewStats.count} avis clients
                    </span>
                  </li>
                )}
                <li className="flex items-center gap-1.5">
                  <Wallet className="size-3.5 text-accent" strokeWidth={1.5} aria-hidden="true" />
                  Paiement à la livraison
                </li>
                <li className="flex items-center gap-1.5">
                  <Truck className="size-3.5 text-accent" strokeWidth={1.5} aria-hidden="true" />
                  Livraison {deliveryDelay ?? "24 à 48 heures"}
                </li>
              </ul>
            </FadeUp>
          </div>

        </div>
      </div>
      <OfferPicker
        open={pickerSlot !== null}
        slot={pickerSlot ?? 0}
        picks={picks}
        onClose={() => setPickerSlot(null)}
        onPick={handlePick}
        onSlotChange={setPickerSlot}
      />
      <style>{`@keyframes offer-shine{0%,55%{transform:translateX(0) skewX(-12deg)}100%{transform:translateX(400%) skewX(-12deg)}}`}</style>
    </section>
  );
}

/* ---------------------------------------------------------------- equation */

export function Equation({ play, reduce }: { play: boolean; reduce: boolean }) {
  const tokens = ["1", "+", "1", "="];
  return (
    <span aria-hidden="true" className="relative flex items-center justify-center gap-[0.14em] font-sans text-[3.5rem] font-extrabold min-[400px]:text-[4.25rem] leading-none tracking-tighter tabular-nums sm:text-[5.5rem] md:text-[6.5rem]">
      {tokens.map((t, i) => (
        <motion.span
          key={i}
          className={cn("inline-block", (t === "+" || t === "=") && "text-[0.72em] font-bold text-inverse-muted")}
          initial={reduce ? false : { opacity: 0, y: 40, filter: "blur(8px)" }}
          animate={play ? { opacity: 1, y: 0, filter: "blur(0px)" } : undefined}
          transition={{ duration: 0.7, delay: 0.1 + i * 0.14, ease: EASE }}
        >
          {t}
        </motion.span>
      ))}
      <span className="relative mx-[0.32em] inline-block">
        <Rays play={play} reduce={reduce} />
        <motion.span
          className="absolute inset-0 -z-10 bg-accent/40 blur-2xl"
          initial={reduce ? false : { opacity: 0, scale: 0.4 }}
          animate={play ? (reduce ? { opacity: 0.5 } : { opacity: [0, 0.75, 0.4, 0.75], scale: [0.4, 1.15, 1, 1.15] }) : undefined}
          transition={reduce ? undefined : { duration: 3.2, delay: 0.75, times: [0, 0.25, 0.6, 1], repeat: Infinity, repeatType: "mirror" }}
        />
        <motion.span
          className="relative inline-block bg-gradient-to-b from-gold-light via-accent to-gold-dark bg-clip-text text-transparent"
          initial={reduce ? false : { opacity: 0, scale: 0.3, rotate: -12 }}
          animate={play ? { opacity: 1, scale: 1, rotate: 0 } : undefined}
          transition={{ type: "spring", stiffness: 260, damping: 14, delay: 0.75 }}
        >
          3
        </motion.span>
      </span>
    </span>
  );
}

/** Short burst strokes either side of the "3", as on the campaign visual. */
function Rays({ play, reduce }: { play: boolean; reduce: boolean }) {
  const rays = [
    { side: "left", rot: 28, top: "18%" },
    { side: "left", rot: 0, top: "46%" },
    { side: "left", rot: -28, top: "74%" },
    { side: "right", rot: -28, top: "18%" },
    { side: "right", rot: 0, top: "46%" },
    { side: "right", rot: 28, top: "74%" },
  ] as const;
  return (
    <>
      {rays.map((r, i) => (
        <motion.span
          key={i}
          className={cn("absolute h-[3px] w-[0.22em] bg-accent", r.side === "left" ? "-left-[0.34em] origin-right" : "-right-[0.34em] origin-left")}
          style={{ top: r.top, rotate: r.rot }}
          initial={reduce ? false : { scaleX: 0, opacity: 0 }}
          animate={play ? (reduce ? { scaleX: 1, opacity: 1 } : { scaleX: [0, 1, 0.6, 1], opacity: [0, 1, 0.6, 1] }) : undefined}
          transition={reduce ? undefined : { duration: 2.4, delay: 1 + (i % 3) * 0.08, repeat: Infinity, repeatDelay: 1.2 }}
        />
      ))}
    </>
  );
}

/* ----------------------------------------------------------------- helpers */

function FadeUp({ play, delay, className, children }: { play: boolean; delay: number; className?: string; children: React.ReactNode }) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div className={className} initial={{ opacity: 0, y: 20 }} animate={play ? { opacity: 1, y: 0 } : undefined} transition={{ duration: 0.8, delay, ease: EASE }}>
      {children}
    </motion.div>
  );
}

function Glow({ reduce }: { reduce: boolean }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
      <motion.div
        className="absolute -top-32 -left-24 size-[28rem] bg-accent/10 blur-3xl"
        animate={reduce ? undefined : { x: [0, 40, 0], y: [0, 30, 0] }}
        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute -right-32 -bottom-40 size-[32rem] bg-gold-dark/10 blur-3xl"
        animate={reduce ? undefined : { x: [0, -30, 0], y: [0, -40, 0] }}
        transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
      />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.05)_1px,transparent_0)] [background-size:22px_22px]" />
    </div>
  );
}

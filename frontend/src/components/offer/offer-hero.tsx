"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowRight, Gift, Star, Truck, Wallet } from "lucide-react";
import Image from "next/image";
import { useEffect } from "react";
import { Equation } from "@/components/home/offer-trio";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/cn";
import { formatMoney } from "@/lib/format";
import { GIFT, type Trio } from "@/lib/offer";
import { Countdown } from "./countdown";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Above the fold of the offer page: the campaign equation, the emotional
 * promise, one primary action, and a fan of three real products where the
 * cheapest is stamped as the gift.
 */
export function OfferHero({
  trio,
  reviewStats,
  deliveryDelay,
}: {
  trio: Trio | null;
  reviewStats: { count: number; average: number };
  deliveryDelay?: string;
}) {
  const reduce = !!useReducedMotion();

  useEffect(() => {
    track("view_promotion", {
      promotion_id: "1plus1",
      promotion_name: "1+1=3",
      creative_slot: "offer_page_hero",
    });
  }, []);

  return (
    <section
      className="bg-inverse text-inverse-fg relative isolate overflow-hidden"
      aria-labelledby="offer-hero-title"
    >
      <Ambient reduce={reduce} />

      <div className="container-luxe grid gap-12 pt-10 pb-14 md:pt-14 md:pb-20 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-10">
        <div className="flex min-w-0 flex-col items-center text-center lg:items-start lg:text-left">
          <Countdown />

          <h1 id="offer-hero-title" className="mt-8">
            <span className="sr-only">
              Offre 1+1=3 : achetez 2 articles, le 3ème vous est offert
            </span>
            <Equation play reduce={reduce} />
          </h1>

          <FadeUp delay={0.9} reduce={reduce} className="mt-6">
            <p className="font-display text-[2.125rem] leading-[1.08] md:text-5xl">
              Achetez-en 2,
              <br />
              <span className="text-accent italic">la troisième est offerte.</span>
            </p>
            <p className="text-inverse-muted mx-auto mt-5 max-w-lg text-[0.9375rem] leading-relaxed md:text-base lg:mx-0">
              Une montre pour vous, un sac pour elle, des lunettes pour lui… Composez votre trio
              dans toute la boutique : le moins cher des trois vous est{" "}
              <strong className="text-inverse-fg font-semibold">offert, automatiquement</strong>.
            </p>
          </FadeUp>

          <FadeUp
            delay={1.05}
            reduce={reduce}
            className="mt-8 flex w-full flex-col items-center gap-2 sm:w-auto sm:flex-row sm:gap-4"
          >
            <a
              href="#composer"
              className="group bg-accent text-inverse shadow-accent/60 ease-luxe relative inline-flex min-h-14 w-full items-center justify-center gap-2.5 overflow-hidden rounded-lg px-8 text-sm font-semibold tracking-wide shadow-[0_10px_40px_-10px] transition-transform duration-300 hover:-translate-y-0.5 sm:w-auto"
            >
              <span
                aria-hidden="true"
                className="absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/50 to-transparent motion-safe:animate-[offer-shine_3.2s_ease-in-out_infinite]"
              />
              <Gift className="relative size-4" aria-hidden="true" />
              <span className="relative">Profitez de l’offre</span>
              <ArrowRight
                className="relative size-4 transition-transform group-hover:translate-x-1"
                aria-hidden="true"
              />
            </a>
            <a
              href="#etapes"
              className="text-inverse-fg/85 hover:text-inverse-fg inline-flex h-12 items-center gap-1.5 px-2 text-sm underline decoration-white/25 underline-offset-4 hover:decoration-white"
            >
              Comment ça marche
              <ArrowDown className="size-3.5" aria-hidden="true" />
            </a>
          </FadeUp>

          <FadeUp delay={1.15} reduce={reduce} className="mt-8 w-full">
            <ul className="text-inverse-muted flex flex-wrap items-center justify-center gap-x-5 gap-y-2.5 text-xs lg:justify-start">
              {reviewStats.count > 0 && (
                <li className="flex items-center gap-1.5">
                  <span className="flex" aria-hidden="true">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Star
                        key={i}
                        className={cn(
                          "size-3.5",
                          i <= Math.round(reviewStats.average)
                            ? "fill-accent text-accent"
                            : "text-white/20",
                        )}
                        strokeWidth={1.5}
                      />
                    ))}
                  </span>
                  <span>
                    <strong className="text-inverse-fg font-semibold">
                      {reviewStats.average.toFixed(1).replace(".", ",")}/5
                    </strong>{" "}
                    · {reviewStats.count} avis clients
                  </span>
                </li>
              )}
              <li className="flex items-center gap-1.5">
                <Wallet className="text-accent size-3.5" strokeWidth={1.5} aria-hidden="true" />
                Paiement à la livraison
              </li>
              <li className="flex items-center gap-1.5">
                <Truck className="text-accent size-3.5" strokeWidth={1.5} aria-hidden="true" />
                Livraison {deliveryDelay ?? "24 à 48 heures"}
              </li>
            </ul>
          </FadeUp>
        </div>

        <FadeUp delay={0.4} reduce={reduce} className="min-w-0">
          {trio ? <TrioFan trio={trio} reduce={reduce} /> : <CoffretVisual />}
        </FadeUp>
      </div>
      <style>{`@keyframes offer-shine{0%,55%{transform:translateX(0) skewX(-12deg)}100%{transform:translateX(400%) skewX(-12deg)}}`}</style>
    </section>
  );
}

/** Three real products fanned like cards; the cheapest (third) carries the "Offert" stamp. */
function TrioFan({ trio, reduce }: { trio: Trio; reduce: boolean }) {
  const tilt = [-9, 0, 9];
  const shift = [
    "translate-x-[18%] translate-y-[6%]",
    "z-10 -translate-y-[4%]",
    "z-20 -translate-x-[18%] translate-y-[6%]",
  ];
  const percent = Math.round((trio.free / trio.total) * 100);

  return (
    <div className="relative mx-auto max-w-lg lg:max-w-xl">
      <div className="grid grid-cols-3">
        {trio.items.map((product, i) => {
          const isFree = i === GIFT;
          return (
            <motion.div
              key={product.id}
              className={cn("relative", shift[i])}
              initial={reduce ? false : { opacity: 0, y: 60, rotate: 0 }}
              animate={{ opacity: 1, y: 0, rotate: tilt[i] }}
              transition={{
                type: "spring",
                stiffness: 120,
                damping: 16,
                delay: reduce ? 0 : 0.5 + i * 0.15,
              }}
            >
              <div
                className={cn(
                  "bg-surface-2 relative aspect-[3/4] overflow-hidden rounded-xl shadow-2xl shadow-black/60",
                  isFree ? "ring-accent ring-2" : "ring-1 ring-white/10",
                )}
              >
                {product.image && (
                  <Image
                    src={product.image.url}
                    alt={product.image.alt ?? product.name}
                    fill
                    sizes="(min-width: 1024px) 16vw, 32vw"
                    quality={80}
                    priority
                    className="object-cover"
                  />
                )}
                {/* Prices sit on top: the receipt below overlaps the bottom of the cards. */}
                {!isFree && (
                  <span className="bg-inverse/80 text-inverse-fg absolute top-2.5 left-1/2 -translate-x-1/2 rounded-full px-2.5 py-1 text-[0.6875rem] font-semibold whitespace-nowrap backdrop-blur-sm sm:text-xs">
                    {formatMoney(product.price)}
                  </span>
                )}
                {isFree && (
                  <motion.span
                    className="border-accent bg-inverse/85 text-accent absolute top-3 left-1/2 -translate-x-1/2 rounded-md border-2 px-2.5 py-1 text-[0.6875rem] font-bold tracking-[0.2em] uppercase sm:text-xs"
                    initial={reduce ? false : { scale: 2.4, rotate: -20, opacity: 0 }}
                    animate={{ scale: 1, rotate: -8, opacity: 1 }}
                    transition={{
                      type: "spring",
                      stiffness: 380,
                      damping: 15,
                      delay: reduce ? 0 : 1.3,
                    }}
                  >
                    Offert
                  </motion.span>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      <motion.div
        className="bg-inverse/85 relative z-30 mx-auto -mt-6 w-[88%] max-w-sm rounded-xl border border-white/10 p-4 shadow-2xl shadow-black/50 backdrop-blur-md sm:-mt-8"
        initial={reduce ? false : { opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: reduce ? 0 : 1.5, ease: EASE }}
      >
        <div className="text-inverse-muted flex items-center justify-between text-xs">
          <span>Valeur des 3 articles</span>
          <span className="decoration-danger/70 line-through">{formatMoney(trio.total)}</span>
        </div>
        <div className="mt-1.5 flex items-end justify-between gap-3">
          <span className="text-sm font-medium">Vous payez</span>
          <span className="text-2xl leading-none font-bold tracking-tight">
            {formatMoney(trio.total - trio.free)}
          </span>
        </div>
        <p className="bg-accent text-inverse mt-3 flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold sm:text-sm">
          <Gift className="size-4" strokeWidth={2} aria-hidden="true" />
          Vous économisez {formatMoney(trio.free)}
          <span className="bg-inverse text-accent rounded px-1.5 py-0.5 text-[0.6875rem]">
            −{percent} %
          </span>
        </p>
      </motion.div>
    </div>
  );
}

/** Fallback when the catalogue can't produce an example trio. */
function CoffretVisual() {
  return (
    <div className="relative mx-auto aspect-[4/5] max-w-md overflow-hidden rounded-2xl ring-1 ring-white/10">
      <Image
        src="/images/collections/packs-coffret.webp"
        alt="Coffret noir avec une montre dorée, un portefeuille et une ceinture en cuir marron"
        fill
        sizes="(min-width: 1024px) 40vw, 90vw"
        quality={80}
        priority
        className="object-cover"
      />
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent p-6 pt-20">
        <p className="font-display text-2xl">Montre, portefeuille, ceinture.</p>
        <p className="text-accent text-sm">Le moins cher des trois est offert.</p>
      </div>
    </div>
  );
}

function FadeUp({
  delay,
  reduce,
  className,
  children,
}: {
  delay: number;
  reduce: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

function Ambient({ reduce }: { reduce: boolean }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
      <motion.div
        className="bg-accent/12 absolute -top-40 left-1/4 size-[36rem] blur-3xl"
        animate={reduce ? undefined : { x: [0, 50, 0], y: [0, 30, 0] }}
        transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="bg-gold-dark/15 absolute -right-40 bottom-0 size-[30rem] blur-3xl"
        animate={reduce ? undefined : { x: [0, -40, 0], y: [0, -30, 0] }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
      />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.05)_1px,transparent_0)] [background-size:22px_22px]" />
    </div>
  );
}

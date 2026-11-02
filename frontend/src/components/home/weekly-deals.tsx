"use client";

import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { A11y, Keyboard } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperInstance } from "swiper/types";
import "swiper/css";
import { useCycleCountdown } from "@/components/offer/countdown";
import { CardActions } from "@/components/product/card-actions";
import { ProductCard as Card } from "@/components/product/product-card";
import { StockStatus } from "@/components/product/stock-status";
import { Reveal } from "@/components/ui/reveal";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/cn";
import { discountPercent, formatMoney } from "@/lib/format";
import { useHydrated } from "@/lib/use-hydrated";
import type { ProductCard } from "@/lib/types";
import { ShowcaseHeading } from "./showcase-heading";

/** Static stand-in sized like the slides, shown until Swiper mounts after hydration. */
const FALLBACK =
  "w-[calc((100%-1rem)/1.6)] shrink-0 sm:w-[calc((100%-2rem)/2.4)] md:w-[calc((100%-2.5rem)/3)]";

function pctOf(p: ProductCard): number {
  return (p.price !== null && discountPercent(p.price, p.compare_at_price)) || 0;
}

function selectPromotion(p: ProductCard) {
  track("select_promotion", {
    promotion_id: "weekly_deals",
    promotion_name: "Promo de la semaine",
    creative_slot: "home_weekly",
    item_id: String(p.id),
    item_name: p.name,
  });
}

/**
 * Home "Promo de la semaine": the deepest real markdown is staged as the star
 * deal, the others scroll beside it, with the shared offer countdown.
 * With no markdown running, the API sends pieces eligible for the 1+1=3 offer
 * instead, shown without any old price.
 */
export function WeeklyDeals({ products }: { products: ProductCard[] }) {
  const [swiper, setSwiper] = useState<SwiperInstance | null>(null);
  const [edges, setEdges] = useState({ start: true, end: false });
  const hydrated = useHydrated();

  const markdowns = products.filter((p) => pctOf(p) > 0 && p.in_stock);
  const trio = markdowns.length === 0;
  const deals = trio ? products.filter((p) => p.in_stock) : markdowns;
  if (!deals.length) return null;
  const [star, ...rest] = deals;
  const best = pctOf(star);

  function syncEdges(s: SwiperInstance) {
    setEdges({ start: s.isBeginning, end: s.isEnd });
  }

  return (
    <section
      className="bg-inverse relative isolate overflow-hidden py-14 md:py-20"
      aria-labelledby="weekly-deals-title"
    >
      <div className="container-luxe">
        {/* `dark` scopes the site's dark tokens to the heading only (light text, gold accents); the cards stay white. */}
        <div className="dark text-fg">
          <ShowcaseHeading
            id="weekly-deals-title"
            watermark="Promo"
            eyebrow={trio ? "Offre 1+1=3" : `Jusqu’à −${best} %`}
            title={
              <>
                Promo de la <em className="text-accent font-medium italic">semaine</em>
              </>
            }
            description={
              trio
                ? "Choisissez 3 pièces : la moins chère vous est offerte. Une nouvelle sélection chaque lundi."
                : "Prix barrés vérifiés, stock réel. Une nouvelle sélection chaque lundi."
            }
          />

          <div className="relative -mt-4 flex justify-center md:-mt-6">
            <WeekCountdown />
            {rest.length > 3 && (
              <div className="absolute right-0 bottom-0 hidden gap-2 md:flex">
                <ArrowButton
                  label="Offres précédentes"
                  disabled={edges.start}
                  onClick={() => swiper?.slidePrev()}
                >
                  <ChevronLeft className="size-4" strokeWidth={1.75} />
                </ArrowButton>
                <ArrowButton
                  label="Offres suivantes"
                  disabled={edges.end}
                  onClick={() => swiper?.slideNext()}
                >
                  <ChevronRight className="size-4" strokeWidth={1.75} />
                </ArrowButton>
              </div>
            )}
          </div>
        </div>

        <div
          className={cn(
            "mt-10 grid gap-4 md:mt-14 lg:gap-6",
            rest.length ? "lg:grid-cols-[minmax(0,5fr)_minmax(0,9fr)]" : "max-w-xl",
          )}
        >
          <Reveal className="lg:h-full">
            <StarDeal product={star} />
          </Reveal>

          {rest.length > 0 && (
            <Reveal delay={0.12} className="min-w-0 lg:h-full">
              {hydrated ? (
                <Swiper
                  modules={[A11y, Keyboard]}
                  onSwiper={(s) => {
                    setSwiper(s);
                    syncEdges(s);
                  }}
                  onSlideChange={syncEdges}
                  onResize={syncEdges}
                  slidesPerView={1.15}
                  spaceBetween={16}
                  speed={500}
                  breakpoints={{
                    640: { slidesPerView: 1.8, spaceBetween: 16 },
                    768: { slidesPerView: 2.2, spaceBetween: 20 },
                  }}
                  keyboard={{ enabled: true, onlyInViewport: true }}
                  a11y={{
                    prevSlideMessage: "Offres précédentes",
                    nextSlideMessage: "Offres suivantes",
                    slideLabelMessage: "{{index}} sur {{slidesLength}}",
                  }}
                  aria-label="Autres offres de la semaine"
                  className="!overflow-visible lg:!-my-2 lg:h-[calc(100%+1rem)] lg:!overflow-hidden lg:!py-2"
                >
                  {rest.map((p) => (
                    <SwiperSlide key={p.id} className="!h-auto">
                      <DealCard product={p} />
                    </SwiperSlide>
                  ))}
                </Swiper>
              ) : (
                <ul className="flex gap-4 overflow-hidden md:gap-5">
                  {rest.slice(0, 3).map((p) => (
                    <li key={p.id} className={FALLBACK}>
                      <DealCard product={p} />
                    </li>
                  ))}
                </ul>
              )}
            </Reveal>
          )}
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- cards */

function StarDeal({ product }: { product: ProductCard }) {
  const pct = pctOf(product);
  const saved =
    product.compare_at_price !== null && product.price !== null
      ? product.compare_at_price - product.price
      : 0;

  return (
    <article className="group bg-surface text-fg ring-border/60 @container flex h-full flex-col rounded-2xl p-2.5 shadow-[0_6px_24px_-10px_rgb(0_0_0/0.18)] ring-1">
      <Link
        href={`/produit/${product.slug}`}
        onClick={() => selectPromotion(product)}
        tabIndex={-1}
        aria-hidden="true"
        className="bg-surface-2 relative block aspect-[5/4] overflow-hidden rounded-xl lg:aspect-auto lg:min-h-72 lg:flex-1"
      >
        {product.image && (
          <Image
            src={product.image.url}
            alt=""
            fill
            sizes="(min-width: 1024px) 34vw, 100vw"
            className="ease-luxe object-cover transition-transform duration-700 group-hover:scale-[1.04]"
            quality={75}
          />
        )}
        <span className="bg-fg text-bg absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[0.6875rem] font-medium tracking-[0.16em] uppercase">
          <Star className="size-3 fill-current" aria-hidden="true" />
          Offre star
        </span>
        <span className="bg-danger ease-luxe absolute top-3 right-3 flex size-24 -rotate-12 flex-col items-center justify-center rounded-full text-white shadow-lg ring-4 ring-white/30 transition-transform duration-500 group-hover:rotate-0 md:size-28">
          <span className="text-2xl leading-none font-bold tabular-nums md:text-3xl">
            {pct ? `−${pct}%` : "1+1=3"}
          </span>
          <span className="mt-1 text-[0.5625rem] font-medium tracking-[0.14em] uppercase">
            {pct ? "la semaine" : "3ème offert"}
          </span>
        </span>
      </Link>

      <div className="flex flex-col items-center px-2 pt-5 text-center md:pt-6">
        <h3 className="font-display text-2xl leading-tight">
          <Link
            href={`/produit/${product.slug}`}
            onClick={() => selectPromotion(product)}
            className="hover:underline hover:underline-offset-4"
          >
            {product.name}
          </Link>
        </h3>
        {product.short_description && (
          <p className="text-muted mt-1 line-clamp-1 text-sm">{product.short_description}</p>
        )}
        <div className="mt-3 flex flex-wrap items-baseline justify-center gap-x-3 gap-y-1">
          <span className={cn("text-2xl font-semibold tabular-nums", pct > 0 && "text-danger")}>
            {formatMoney(product.price)}
          </span>
          {pct > 0 && (
            <span className="text-subtle text-sm tabular-nums line-through">
              <span className="sr-only">Prix initial : </span>
              {formatMoney(product.compare_at_price)}
            </span>
          )}
          {saved > 0 ? (
            <span className="bg-danger/10 text-danger px-2.5 py-1 text-xs font-medium">
              Vous économisez {formatMoney(saved)}
            </span>
          ) : (
            <span className="bg-danger/10 text-danger px-2.5 py-1 text-xs font-medium">
              1+1=3 : le 3ème offert
            </span>
          )}
        </div>
        <StockStatus product={product} className="mt-2 mb-4 justify-center" />
      </div>
      <CardActions product={product} onSelect={() => selectPromotion(product)} />
    </article>
  );
}

function DealCard({ product }: { product: ProductCard }) {
  const pct = pctOf(product);
  return (
    <Card
      product={product}
      highlight={pct ? `−${pct} %` : "1+1=3"}
      onSelect={() => selectPromotion(product)}
    />
  );
}

function ArrowButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="border-border bg-bg text-fg hover:border-fg hover:bg-fg hover:text-bg grid size-10 place-items-center rounded-full border transition-all disabled:pointer-events-none disabled:opacity-30"
    >
      {children}
    </button>
  );
}

/* ------------------------------------------------------------ countdown */

function WeekCountdown() {
  const { hydrated, parts } = useCycleCountdown();

  return (
    <div className="flex flex-col items-center gap-2">
      <span className="text-muted text-[0.6875rem] font-medium tracking-[0.18em] uppercase">
        Se termine dans
      </span>
      <div
        className="flex items-center gap-1"
        role="timer"
        aria-label={
          "Compte à rebours de l’offre"
        }
      >
        {parts.map((p, i) => (
          <span key={p.l} className="flex items-center gap-1">
            <span className="bg-surface ring-border flex min-w-10 items-baseline justify-center gap-0.5 rounded-md px-2 py-1.5 ring-1">
              <span className="text-base leading-none font-semibold tabular-nums">
                {hydrated ? String(p.v).padStart(2, "0") : "--"}
              </span>
              <span className="text-muted text-[0.625rem]">{p.l}</span>
            </span>
            {i < parts.length - 1 && (
              <span className="text-subtle" aria-hidden="true">
                :
              </span>
            )}
          </span>
        ))}
      </div>
    </div>
  );
}

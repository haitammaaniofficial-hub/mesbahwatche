"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { A11y, FreeMode, Keyboard, Mousewheel } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperInstance } from "swiper/types";
import "swiper/css";
import { ProductCard } from "@/components/product/product-card";
import { useHydrated } from "@/lib/use-hydrated";
import type { ProductCard as ProductCardType } from "@/lib/types";

/** Static stand-in sized like the slides, shown until Swiper mounts after hydration. */
const FALLBACK = "w-[calc((100%-0.375rem)/1.5)] shrink-0 md:w-[calc((100%-2.25rem)/2.5)] lg:w-[calc((100%-3.75rem)/3.5)]";

type Nav = { start: boolean; end: boolean; locked: boolean; visible: number };

/** Product slider showing whole cards plus half of the next, with a prev / progress / next bar centred below it. */
export function ProductCarousel({ products, label }: { products: ProductCardType[]; label: string }) {
  const [swiper, setSwiper] = useState<SwiperInstance | null>(null);
  const [nav, setNav] = useState<Nav>({ start: true, end: false, locked: false, visible: 1 });
  const thumb = useRef<HTMLSpanElement>(null);
  const hydrated = useHydrated();

  // Progress fires on every frame of a drag: the bar is moved directly so the cards never re-render mid-swipe,
  // and React only hears about the edges, which change a few times per swipe at most.
  function sync(s: SwiperInstance) {
    const perView = typeof s.params.slidesPerView === "number" ? s.params.slidesPerView : 1;
    const next = { start: s.isBeginning, end: s.isEnd, locked: s.isLocked, visible: Math.min(1, perView / Math.max(1, s.slides.length)) };
    setNav((prev) => (prev.start === next.start && prev.end === next.end && prev.locked === next.locked && prev.visible === next.visible ? prev : next));
    moveThumb(s, next.visible);
  }

  function moveThumb(s: SwiperInstance, visible: number) {
    const progress = Math.min(1, Math.max(0, s.progress));
    if (thumb.current) thumb.current.style.transform = `translateX(${(progress * (1 - visible) * 100) / visible}%)`;
  }

  return (
    <div>
      {/* Swiper reads the clock while rendering, so it mounts after hydration; a plain row stands in until then. */}
      {hydrated ? (
        <Swiper
          modules={[A11y, FreeMode, Keyboard, Mousewheel]}
          onSwiper={(s) => {
            setSwiper(s);
            sync(s);
          }}
          onProgress={sync}
          // The bar glides over the same time as the slides on arrow clicks, and follows the finger 1:1 while dragging.
          onSetTransition={(_, ms) => thumb.current?.style.setProperty("transition-duration", `${ms}ms`)}
          onResize={sync}
          onBreakpoint={sync}
          onLock={sync}
          onUnlock={sync}
          // One whole card and a sliver of the next, so the row reads as something to swipe.
          slidesPerView={1.15}
          spaceBetween={12}
          speed={650}
          // A flick carries on with momentum, then settles on the nearest card instead of stopping half-way.
          freeMode={{ enabled: true, sticky: true, momentumRatio: 0.7, momentumVelocityRatio: 0.9, momentumBounce: false }}
          // Sideways trackpad swipes move the row; vertical wheel scrolling still scrolls the page.
          mousewheel={{ forceToAxis: true, thresholdDelta: 4 }}
          // A few pixels of slack so a tap on a card is never read as a drag; softer pull at the ends.
          threshold={4}
          resistanceRatio={0.5}
          grabCursor
          breakpoints={{ 640: { slidesPerView: 1.8, spaceBetween: 20 }, 768: { slidesPerView: 2.2, spaceBetween: 24 }, 1024: { slidesPerView: 3.2, spaceBetween: 24 } }}
          // The row lives in a tab panel that starts hidden: re-measure when it is shown.
          observer
          observeParents
          keyboard={{ enabled: true, onlyInViewport: true }}
          a11y={{ prevSlideMessage: "Produits précédents", nextSlideMessage: "Produits suivants", slideLabelMessage: "{{index}} sur {{slidesLength}}" }}
          aria-label={label}
          // Room for the cards' hover lift and shadow, which the slider would otherwise clip.
          className="!-mt-2 !-mb-8 !pt-2 !pb-8 [&>.swiper-wrapper]:!ease-luxe"
        >
          {products.map((p) => (
            <SwiperSlide key={p.id} className="!h-auto">
              <ProductCard product={p} />
            </SwiperSlide>
          ))}
        </Swiper>
      ) : (
        <ul className="flex gap-3 overflow-hidden md:gap-6">
          {products.slice(0, 4).map((p) => (
            <li key={p.id} className={FALLBACK}>
              <ProductCard product={p} />
            </li>
          ))}
        </ul>
      )}

      {/* Centred so it stays clear of the WhatsApp float in the bottom-right corner on phones. */}
      {swiper && !nav.locked && (
        <div className="mt-6 flex items-center justify-center gap-4 md:mt-8">
          <ArrowButton label="Produits précédents" disabled={nav.start} onClick={() => swiper.slidePrev()}>
            <ChevronLeft className="size-5" strokeWidth={1.75} />
          </ArrowButton>
          <div aria-hidden="true" className="relative h-0.5 w-28 overflow-hidden rounded-full bg-border sm:w-40">
            <span
              ref={thumb}
              className="absolute inset-y-0 left-0 rounded-full bg-fg transition-transform ease-luxe will-change-transform"
              style={{ width: `${nav.visible * 100}%` }}
            />
          </div>
          <ArrowButton label="Produits suivants" disabled={nav.end} onClick={() => swiper.slideNext()}>
            <ChevronRight className="size-5" strokeWidth={1.75} />
          </ArrowButton>
        </div>
      )}
    </div>
  );
}

function ArrowButton({ label, disabled, onClick, children }: { label: string; disabled: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="grid size-11 place-items-center rounded-full border border-fg text-fg transition-colors hover:bg-fg hover:text-bg disabled:cursor-not-allowed disabled:border-border disabled:text-muted disabled:hover:bg-transparent"
    >
      {children}
    </button>
  );
}

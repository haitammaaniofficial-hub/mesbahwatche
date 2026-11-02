"use client";

import { Banknote, ChevronLeft, ChevronRight, RefreshCw, Truck } from "lucide-react";
import { useState } from "react";
import { Autoplay } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperInstance } from "swiper/types";
import "swiper/css";
import { useHydrated } from "@/lib/use-hydrated";
import type { PublicSettings } from "@/lib/types";

export function AnnouncementBar({ settings }: { settings: PublicSettings }) {
  const [swiper, setSwiper] = useState<SwiperInstance | null>(null);
  const hydrated = useHydrated();
  const exchangeHours = settings["policy.exchange_window_hours"];

  const messages: React.ReactNode[] = [
    <>
      <span aria-hidden="true">🔥</span>
      <span>
        Offre <strong className="font-semibold">1+1=3</strong> : le 3ème article offert
      </span>
    </>,
    <>
      <Truck className="size-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
      <span>
        Livraison partout au Maroc en {settings["shipping.delivery_delay"] ?? "24 à 48 heures"}
      </span>
    </>,
    <>
      <Banknote className="size-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
      <span>Paiement à la livraison</span>
    </>,
    exchangeHours ? (
      <>
        <RefreshCw className="size-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
        <span>Échange sous {exchangeHours}h après réception</span>
      </>
    ) : null,
  ].filter(Boolean);

  return (
    // Black bar with a soft gold glow toward the centre and warm gold lettering.
    <div className="bg-black bg-[radial-gradient(ellipse_45%_170%_at_50%_50%,#3d2f17_0%,#1c150b_40%,#000_100%)] text-[#e6c27a] [text-shadow:0_0_12px_rgba(230,194,122,0.35)]">
      <div className="container-luxe flex h-10 min-w-0 items-center justify-center gap-1 sm:h-11 sm:gap-3">
        <button
          type="button"
          onClick={() => swiper?.slidePrev()}
          aria-label="Message précédent"
          className="hidden p-1 text-[#e6c27a]/70 hover:text-[#e6c27a] sm:block"
        >
          <ChevronLeft className="size-4" strokeWidth={1.75} />
        </button>
        {/* Swiper reads the clock while rendering, so it mounts after hydration; the first message stands in until then. */}
        {hydrated ? (
          <Swiper
            modules={[Autoplay]}
            onSwiper={setSwiper}
            loop={messages.length > 1}
            speed={600}
            autoplay={{ delay: 3500, disableOnInteraction: false, pauseOnMouseEnter: true }}
            className="!mx-0 w-full max-w-md"
            aria-live="off"
          >
            {messages.map((message, i) => (
              <SwiperSlide
                key={i}
                className="!flex items-center justify-center gap-1.5 truncate text-center text-xs tracking-wide sm:text-[0.8125rem]"
              >
                {message}
              </SwiperSlide>
            ))}
          </Swiper>
        ) : (
          <div className="w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-center gap-1.5 truncate text-center text-xs tracking-wide sm:text-[0.8125rem]">
              {messages[0]}
            </div>
          </div>
        )}
        <button
          type="button"
          onClick={() => swiper?.slideNext()}
          aria-label="Message suivant"
          className="hidden p-1 text-[#e6c27a]/70 hover:text-[#e6c27a] sm:block"
        >
          <ChevronRight className="size-4" strokeWidth={1.75} />
        </button>
      </div>
    </div>
  );
}

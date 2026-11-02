"use client";

import { useReducedMotion } from "framer-motion";
import { ArrowRight, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { A11y, Autoplay, EffectCoverflow, Keyboard } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperInstance } from "swiper/types";
import "swiper/css";
import "swiper/css/effect-coverflow";
import { InstagramColorIcon, InstagramIcon } from "@/components/layout/social-icons";
import { Reveal } from "@/components/ui/reveal";
import { cn } from "@/lib/cn";
import { useHydrated } from "@/lib/use-hydrated";
import { ShowcaseHeading } from "./showcase-heading";

const REELS = Array.from({ length: 8 }, (_, i) => `/videos/instagram/reel-${i + 1}.mp4`);
const FALLBACK_URL = "https://www.instagram.com/mesbahwatches";

/** Slide box shared by the Swiper slides and the pre-hydration stand-in. */
const SLIDE = "aspect-[4/5] w-[62vw] max-w-[17.5rem] overflow-hidden rounded-2xl bg-surface-2 sm:w-[16rem]";

function handle(url: string): string {
  return "@" + url.replace(/\/$/, "").split("/").pop()!.replace(/^@/, "").split("?")[0];
}

/**
 * Home "Mesbah sur Instagram": the brand's reels in a coverflow carousel that drifts
 * right to left on its own. Only the centred reel plays (muted, looping), and only
 * while the section is on screen.
 */
export function InstagramReels({ instagram }: { instagram?: string | null }) {
  const url = instagram || FALLBACK_URL;
  const hydrated = useHydrated();
  const section = useRef<HTMLElement>(null);
  const videos = useRef<(HTMLVideoElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const [inView, setInView] = useState(false);
  // Respect reduced motion: nothing starts on its own until the visitor taps play.
  const reduced = useReducedMotion();
  const [userPaused, setPaused] = useState<boolean | null>(null);
  const paused = userPaused ?? !!reduced;
  const [muted, setMuted] = useState(true);
  const [playingIndex, setPlayingIndex] = useState<number | null>(null);
  const [swiper, setSwiper] = useState<SwiperInstance | null>(null);
  const drifting = inView && !paused && !reduced;

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    videos.current.forEach((v, i) => {
      if (!v) return;
      if (i === active && inView && !paused) {
        v.muted = muted;
        // Autoplay refused (e.g. low-power mode): fall back to tap-to-play. An AbortError
        // only means a quick swipe paused it first, so autoplay stays on.
        v.play().catch((e: DOMException) => e.name === "NotAllowedError" && setPaused(true));
      } else {
        v.pause();
      }
    });
  }, [active, inView, paused, muted]);

  // The carousel only drifts while it is seen and the visitor hasn't paused it.
  useEffect(() => {
    if (!swiper?.autoplay) return;
    if (drifting) swiper.autoplay.start();
    else swiper.autoplay.stop();
  }, [swiper, drifting]);

  return (
    <section ref={section} className="relative isolate overflow-hidden py-14 md:py-20" aria-labelledby="instagram-reels-title">
      <div className="container-luxe">
        <ShowcaseHeading
          id="instagram-reels-title"
          watermark="Instagram"
          eyebrow={handle(url)}
          title={
            <>
              Mesbah sur <em className="font-medium text-accent italic">Instagram</em>
            </>
          }
          description="Les produits prennent vie"
        />

        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_15rem] lg:gap-8">
          <Reveal className="relative min-w-0">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-1/2 -z-10 h-3/4 w-2/3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/25 blur-3xl"
            />
            {hydrated ? (
              <Swiper
                modules={[EffectCoverflow, Autoplay, A11y, Keyboard]}
                effect="coverflow"
                grabCursor
                centeredSlides
                loop
                slidesPerView="auto"
                slideToClickedSlide
                speed={900}
                autoplay={{ delay: 3500, disableOnInteraction: false, pauseOnMouseEnter: true }}
                coverflowEffect={{ rotate: 35, stretch: 0, depth: 200, scale: 0.9, modifier: 1, slideShadows: true }}
                keyboard={{ enabled: true, onlyInViewport: true }}
                a11y={{ prevSlideMessage: "Vidéo précédente", nextSlideMessage: "Vidéo suivante", slideLabelMessage: "{{index}} sur {{slidesLength}}" }}
                onSwiper={setSwiper}
                onSlideChange={(s) => setActive(s.realIndex)}
                onAutoplayTimeLeft={(s, _ms, left) => s.el.style.setProperty("--reel-progress", String(1 - left))}
                aria-label="Vidéos Instagram Mesbah"
                className="!overflow-visible !py-2 lg:!overflow-hidden lg:[mask-image:linear-gradient(to_right,transparent,#000_10%,#000_90%,transparent)]"
              >
                {REELS.map((src, i) => {
                  const isActive = i === active;
                  const playing = playingIndex === i;
                  const showPlay = !isActive || !playing;
                  return (
                    <SwiperSlide
                      key={src}
                      className={cn(SLIDE, "transition-shadow duration-700", isActive && "shadow-[0_28px_60px_-18px_rgb(0_0_0/0.55)] ring-2 ring-accent/80")}
                    >
                      <video
                        ref={(el) => {
                          videos.current[i] = el;
                        }}
                        src={`${src}#t=0.1`}
                        muted
                        loop
                        playsInline
                        preload="metadata"
                        onPlay={() => setPlayingIndex(i)}
                        onPause={() => setPlayingIndex((p) => (p === i ? null : p))}
                        className={cn("size-full object-cover transition-[filter] duration-700", !isActive && "brightness-[.65] saturate-[.6]")}
                      />
                      {isActive && (
                        <span
                          key={`shine-${active}`}
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 animate-[reel-shine_1.3s_ease-out_0.35s_both] bg-gradient-to-r from-transparent via-white/35 to-transparent"
                        />
                      )}
                      {isActive && drifting && (
                        <span aria-hidden="true" className="absolute inset-x-3 top-3 z-10 h-[3px] overflow-hidden rounded-full bg-white/30">
                          <span
                            className="block h-full origin-left rounded-full bg-gradient-to-r from-accent to-white"
                            style={{ transform: "scaleX(var(--reel-progress, 0))" }}
                          />
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => isActive && setPaused(playing)}
                        aria-label={isActive ? (playing ? "Mettre la vidéo en pause" : "Lire la vidéo") : `Afficher la vidéo ${i + 1}`}
                        className="group absolute inset-0 grid place-items-center focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white"
                      >
                        <span
                          aria-hidden="true"
                          className={`grid size-14 place-items-center rounded-full bg-white/90 text-black shadow-lg backdrop-blur-sm transition-all duration-300 ease-luxe md:size-16 ${
                            showPlay ? "scale-100 opacity-100" : "scale-90 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
                          }`}
                        >
                          {showPlay ? <Play className="ml-0.5 size-6 fill-current" strokeWidth={1.5} /> : <Pause className="size-6 fill-current" strokeWidth={1.5} />}
                        </span>
                      </button>
                      {isActive && (
                        <button
                          type="button"
                          onClick={() => setMuted((m) => !m)}
                          aria-label={muted ? "Activer le son" : "Couper le son"}
                          aria-pressed={!muted}
                          className="absolute right-3 bottom-3 z-10 grid size-9 place-items-center rounded-full bg-black/45 text-white backdrop-blur-sm transition-colors hover:bg-black/70"
                        >
                          {muted ? <VolumeX className="size-4" strokeWidth={1.75} /> : <Volume2 className="size-4" strokeWidth={1.75} />}
                        </button>
                      )}
                    </SwiperSlide>
                  );
                })}
              </Swiper>
            ) : (
              <div aria-hidden="true" className="flex justify-center gap-4 py-2">
                <div className={SLIDE} />
              </div>
            )}
          </Reveal>

          <Reveal delay={0.12} className="flex flex-col items-center gap-4 text-center">
            <InstagramIcon className="size-9" />
            <p className="text-sm font-medium tracking-wide">{handle(url)}</p>
            {/* Same dress as "Trouver son cadeau": black pill, gold lettering, a light sweep and a gold arrow badge. */}
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="group bg-fg text-gold-light ease-luxe relative inline-flex items-center gap-2.5 overflow-hidden rounded-full py-2 pr-2 pl-2 text-[0.6875rem] font-semibold tracking-[0.16em] whitespace-nowrap uppercase shadow-[0_12px_26px_-10px_rgb(138_107_58/0.75)] transition-all duration-300 before:absolute before:inset-0 before:-translate-x-full before:animate-[shimmer_2.8s_ease-in-out_infinite] before:bg-gradient-to-r before:from-transparent before:via-white/25 before:to-transparent hover:-translate-y-0.5 hover:shadow-[0_16px_30px_-8px_rgb(138_107_58/0.9)] active:translate-y-0 active:scale-95 md:h-13 md:gap-3 md:text-[0.8125rem]"
            >
              <span className="relative flex size-6 items-center justify-center rounded-full bg-white transition-transform duration-300 group-hover:rotate-[-8deg] md:size-9">
                <InstagramColorIcon className="size-3.5 md:size-5" aria-hidden="true" />
              </span>
              <span className="relative">Voir notre Instagram</span>
              <span className="bg-gold-light text-fg relative flex size-6 items-center justify-center rounded-full transition-colors duration-300 group-hover:bg-white md:size-9">
                <ArrowRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5 md:size-4" aria-hidden="true" />
              </span>
            </a>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

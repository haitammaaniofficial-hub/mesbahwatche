"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { A11y, Autoplay, EffectFade, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/effect-fade";
import { cn } from "@/lib/cn";

const slides: { src: string; alt: string; href?: string }[] = [
  { src: "/images/hero.webp", alt: "Montre dorée, sac à main, portefeuille et lunettes de soleil sur du marbre" },
  {
    src: "/images/hero-offre.webp",
    alt: "Offre 1+1=3 : choisissez 2 produits, le moins cher des trois est offert",
    href: "/offres",
  },
];

const fadeEffect = { crossFade: true };
const autoplay = { delay: 3000, disableOnInteraction: false, pauseOnMouseEnter: true };
const a11y = { paginationBulletMessage: "Afficher l’image {{index}}" };

function Slide({ src, alt, href, first }: (typeof slides)[number] & { first?: boolean }) {
  const image = (
    <Image
      src={src}
      alt={alt}
      fill
      preload={first}
      fetchPriority={first ? "high" : undefined}
      sizes="(min-width: 64rem) 30rem, (min-width: 48rem) 36rem, calc(100vw - 2.5rem)"
      quality={90}
      className="animate-[hero-zoom_16s_ease-in-out_infinite_alternate] object-cover"
    />
  );
  return href ? (
    <Link href={href} className="block size-full">
      {image}
    </Link>
  ) : (
    image
  );
}

/**
 * The hero photo card as a cross-fading slider. Each slide keeps the slow zoom; the dots sit under the card, and the
 * active one is a pill that fills with gold as the autoplay timer runs, so the next change is never a surprise.
 * Swiper mounts once the dots element exists (i.e. after hydration); until then the first photo stands in for it.
 */
export function HeroSlider({ className }: { className?: string }) {
  const [dots, setDots] = useState<HTMLDivElement | null>(null);
  const pagination = useMemo(() => ({ el: dots, clickable: true, bulletElement: "button" }), [dots]);

  return (
    <>
      <div className={cn("relative aspect-square overflow-hidden", className)}>
        {dots ? (
          <Swiper
            modules={[A11y, Autoplay, EffectFade, Pagination]}
            effect="fade"
            fadeEffect={fadeEffect}
            speed={300}
            rewind
            autoplay={autoplay}
            pagination={pagination}
            a11y={a11y}
            onAutoplayTimeLeft={(_s, _ms, left) => dots.style.setProperty("--hero-progress", String(1 - left))}
            className="size-full"
          >
            {slides.map((slide, i) => (
              <SwiperSlide key={slide.src}>
                <Slide {...slide} first={i === 0} />
              </SwiperSlide>
            ))}
          </Swiper>
        ) : (
          <Slide {...slides[0]} first />
        )}
      </div>
      <div ref={setDots} className="hero-dots absolute inset-x-0 top-full mt-5 flex justify-center gap-2" />
      <style>{`
        .hero-dots .swiper-pagination-bullet{position:relative;width:.5rem;height:.5rem;overflow:hidden;border-radius:9999px;background:var(--gold-dark);opacity:.3;cursor:pointer;transition:width .3s var(--ease-luxe),opacity .3s}
        .hero-dots .swiper-pagination-bullet-active{width:2.25rem;opacity:1;background:rgb(122 94 58/.22)}
        .hero-dots .swiper-pagination-bullet-active::after{content:"";position:absolute;inset:0;background:var(--accent);transform-origin:left;transform:scaleX(var(--hero-progress,0))}
      `}</style>
    </>
  );
}

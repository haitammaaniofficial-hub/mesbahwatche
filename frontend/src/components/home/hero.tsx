import { ArrowRight, Gift, Package, RefreshCcw, Sparkles, Truck } from "lucide-react";
import Link from "next/link";
import type { Banner } from "@/lib/types";
import { HeroSlider } from "./hero-slider";

/**
 * The banner eyebrow as a gold-edged offer tag with a slow light sweep. Any "1+1=3" in the (admin-editable) text is
 * picked out so the offer reads at a glance.
 */
function OfferTag({ text }: { text: string }) {
  const parts = text.split(/(1\s*\+\s*1\s*=\s*3)/);
  return (
    <p className="border-accent text-fg before:via-accent/25 relative inline-flex max-w-full items-center gap-2 overflow-hidden rounded-full border px-4 py-1.5 text-[0.8125rem] font-medium text-balance before:absolute before:inset-0 before:-translate-x-full before:animate-[shimmer_3.5s_ease-in-out_infinite] before:bg-gradient-to-r before:from-transparent before:to-transparent">
      <Gift className="text-accent size-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
      <span className="relative">
        {parts.map((part, i) =>
          i % 2 ? (
            <strong key={i} className="text-accent-strong font-semibold">
              {part.replace(/\s+/g, "")}
            </strong>
          ) : (
            part
          ),
        )}
      </span>
    </p>
  );
}

const policies = [
  { icon: Package, label: "Paiement à la livraison", href: "/livraison-paiement" },
  { icon: Truck, label: "Livraison au Maroc", href: "/livraison-paiement" },
  { icon: RefreshCcw, label: "Conditions d’échange", href: "/retours-echanges" },
];

/** From lg the policy cards float beside the 30rem photo card, zigzagging left, right, left, clear of its edges. */
const placements = [
  "lg:top-[14%] lg:right-[calc(50%+15.75rem)]",
  "lg:top-[44%] lg:left-[calc(50%+15.75rem)]",
  "lg:bottom-[12%] lg:right-[calc(50%+15.75rem)]",
];

export function Hero({ banner }: { banner?: Banner }) {
  const title = banner?.title ?? "L’élégance à offrir, ou à s’offrir.";
  return (
    <section>
      {/*
       * One centred column on every size: offer, title and subtitle, then the photo, then the buttons. The photo is a
       * framed card on a breathing gold glow, cross-fading between slides (HeroSlider), and the policies are small floating
       * cards. Below lg they sit in a row under the buttons; from lg they float around the photo: the list shares the
       * photo's grid cell, so each card is placed against the photo's edges.
       */}
      <div className="relative isolate overflow-hidden px-5 pt-6 pb-7 text-center md:pt-10 md:pb-12 lg:grid lg:grid-cols-1 lg:px-8 lg:pt-14 lg:pb-16">
        <div className="animate-[hero-in_1.1s_var(--ease-luxe)_both] lg:row-start-1">
          {banner?.eyebrow && <OfferTag text={banner.eyebrow} />}
          {/* Floats gently on the outer span; the link itself lifts and turns gold on hover. */}
          <p className="mt-4">
            <span className="inline-block animate-[offer-float_3.2s_ease-in-out_infinite]">
              <Link
                href="/offres"
                className="group bg-fg text-gold-light hover:bg-accent relative inline-flex items-center gap-2 overflow-hidden rounded-full py-2 pr-2 pl-4 text-[0.6875rem] font-semibold tracking-[0.16em] uppercase shadow-[0_10px_22px_-8px_rgb(138_107_58/0.75)] transition-all duration-300 ease-luxe before:absolute before:inset-0 before:-translate-x-full before:animate-[shimmer_2.8s_ease-in-out_infinite] before:bg-gradient-to-r before:from-transparent before:via-white/25 before:to-transparent hover:-translate-y-0.5 hover:text-white hover:shadow-[0_16px_30px_-8px_rgb(138_107_58/0.9)] active:translate-y-0 active:scale-95"
              >
                <Sparkles className="relative size-3.5 transition-transform duration-500 group-hover:rotate-12" strokeWidth={1.75} aria-hidden="true" />
                <span className="relative">Voir l’offre</span>
                <span className="bg-gold-light text-fg relative flex size-6 items-center justify-center rounded-full transition-colors duration-300 group-hover:bg-white">
                  <ArrowRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-rotate-45" aria-hidden="true" />
                </span>
              </Link>
            </span>
          </p>
          <h1 className="font-display mx-auto mt-5 max-w-2xl text-[2.6rem] leading-[1.02] font-medium tracking-[-0.01em] text-balance sm:text-5xl md:text-6xl lg:mt-7 lg:max-w-4xl xl:text-7xl">
            {title.split(/(s[’']offrir)/i).map((part, i) =>
              i % 2 ? (
                <span key={i} className="text-accent">
                  {part}
                </span>
              ) : (
                part
              ),
            )}
          </h1>
          {banner?.subtitle && (
            <p className="text-muted mx-auto mt-3 max-w-md text-sm leading-relaxed md:text-base lg:mt-5 lg:max-w-lg">
              {banner.subtitle.split(/(coffrets prêts à offrir)/i).map((part, i) =>
                i % 2 ? (
                  <span key={i} className="text-gold-dark font-medium">
                    {part}
                  </span>
                ) : (
                  part
                ),
              )}
            </p>
          )}
        </div>

        <div className="animate-[hero-in_1.3s_0.15s_var(--ease-luxe)_both] relative mt-7 md:mx-auto md:mt-12 md:max-w-xl lg:col-start-1 lg:row-start-2 lg:w-full lg:max-w-[30rem]">
          <div className="absolute -inset-8 -z-10 animate-[hero-glow_6s_ease-in-out_infinite] bg-[radial-gradient(closest-side,rgb(233_211_162/0.75),transparent)] blur-2xl md:-inset-10" aria-hidden="true" />
          <div className="border-gold-dark/35 absolute inset-0 -z-10 translate-x-3 translate-y-3 rounded-2xl border md:translate-x-4 md:translate-y-4" aria-hidden="true" />
          <HeroSlider className="ring-gold-light/70 rounded-2xl shadow-[0_30px_60px_-28px_rgb(122_94_58/0.65)] ring-1 md:shadow-[0_40px_80px_-32px_rgb(122_94_58/0.65)]" />
        </div>

        {/* A solid gold button on a soft shadow, with an outlined secondary beside it (beneath it below lg). */}
        <div className="animate-[hero-in_1.1s_0.3s_var(--ease-luxe)_both] mt-15 flex flex-col gap-3 md:mx-auto md:mt-18 md:w-full md:max-w-md lg:row-start-3 lg:max-w-none lg:flex-row lg:justify-center lg:gap-4">
          {/* Same dress as the "Voir l'offre" pill: black, gold lettering, a light sweep and a gold arrow badge. */}
          <Link
            href="/collections"
            className="bg-fg text-gold-light relative flex h-13 w-full items-center justify-center gap-2.5 overflow-hidden rounded-full pr-14 pl-5 text-xs font-semibold tracking-[0.1em] whitespace-nowrap uppercase shadow-[0_12px_26px_-10px_rgb(138_107_58/0.75)] min-[360px]:pl-6 min-[360px]:text-[0.8125rem] min-[360px]:tracking-[0.16em] transition-transform before:absolute before:inset-0 before:-translate-x-full before:animate-[shimmer_2.8s_ease-in-out_infinite] before:bg-gradient-to-r before:from-transparent before:via-white/25 before:to-transparent active:scale-[0.98] lg:w-auto"
          >
            <Sparkles className="relative size-4" strokeWidth={1.75} aria-hidden="true" />
            <span className="relative">Voir les collections</span>
            <span className="bg-gold-light text-fg absolute right-2 flex size-9 items-center justify-center rounded-full">
              <ArrowRight className="size-4" aria-hidden="true" />
            </span>
          </Link>
          <Link
            href="/boutique"
            className="border-gold-dark text-fg flex h-13 w-full items-center justify-center rounded-full border-[1.5px] bg-transparent px-8 text-[0.9375rem] font-semibold transition-transform active:scale-[0.98] lg:w-auto"
          >
            Boutique
          </Link>
        </div>

        <ul className="mt-7 grid grid-cols-3 gap-2.5 md:mx-auto md:w-full md:max-w-md lg:pointer-events-none lg:relative lg:col-start-1 lg:row-start-2 lg:m-0 lg:block lg:max-w-none">
          {policies.map(({ icon: Icon, label, href }, i) => (
            <li
              key={label}
              className={`animate-[offer-float_4.5s_ease-in-out_infinite] lg:pointer-events-auto lg:absolute ${placements[i]}`}
              style={{ animationDelay: `${i * -1.5}s` }}
            >
              <Link
                href={href}
                className="hover:text-accent-strong bg-surface/90 ring-gold-light/60 flex h-full flex-col items-center gap-2 rounded-xl px-1.5 py-3 text-[0.6875rem] leading-snug font-medium shadow-[0_18px_36px_-20px_rgb(122_94_58/0.6)] ring-1 backdrop-blur-md transition-colors sm:text-xs lg:flex-row lg:gap-3 lg:py-3 lg:pr-5 lg:pl-3 lg:text-left lg:text-[0.8125rem] lg:shadow-[0_22px_44px_-20px_rgb(122_94_58/0.6)]"
              >
                <span className="bg-accent/10 grid size-9 shrink-0 place-items-center rounded-full lg:size-10">
                  <Icon className="text-accent size-5" strokeWidth={1.25} aria-hidden="true" />
                </span>
                <span className="lg:max-w-[7rem]">{label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <style>{`@keyframes hero-in{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}@keyframes offer-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}@keyframes hero-zoom{from{transform:scale(1)}to{transform:scale(1.07)}}@keyframes hero-glow{0%,100%{opacity:.55;transform:scale(.96)}50%{opacity:1;transform:scale(1.04)}}`}</style>
    </section>
  );
}

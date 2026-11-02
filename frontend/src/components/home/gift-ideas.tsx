import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/ui/reveal";
import { ShowcaseHeading } from "./showcase-heading";

const IDEAS = [
  { label: "Pour lui", href: "/cadeaux/pour-lui", image: "/images/gifts/cadeau-pour-lui.webp" },
  { label: "Pour elle", href: "/cadeaux/pour-elle", image: "/images/gifts/cadeau-pour-elle.webp" },
];

/** Home "Idées cadeaux": two gift entry points, his and hers, right after the weekly deals. */
export function GiftIdeas() {
  return (
    <section
      className="relative isolate overflow-hidden py-14 md:py-20"
      aria-labelledby="gift-ideas-title"
    >
      <div className="container-luxe">
        <ShowcaseHeading
          id="gift-ideas-title"
          watermark="Cadeaux"
          eyebrow="Pour lui & pour elle"
          title={
            <>
              Idées <em className="text-accent font-medium italic">cadeaux</em>
            </>
          }
          description="Montres, sacs et accessoires choisis pour faire plaisir, prêts à offrir."
        />

        <ul className="mx-auto grid max-w-5xl grid-cols-2 gap-3 md:gap-5">
          {IDEAS.map((g, i) => (
            <li key={g.href}>
              <Reveal delay={i * 0.1}>
                <Link
                  href={g.href}
                  className="group bg-surface-2 relative block aspect-[4/3] overflow-hidden rounded-xl md:rounded-2xl"
                >
                  <Image
                    src={g.image}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 512px, 50vw"
                    quality={80}
                    className="ease-luxe object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent"
                  />
                  <span className="font-display absolute inset-x-0 bottom-3 text-center text-xl text-white drop-shadow-sm md:bottom-6 md:text-4xl">
                    {g.label}
                  </span>
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>

        <div className="mt-8 flex justify-center md:mt-12">
          {/* Same dress as the hero's "Voir l'offre" pill: black, gold lettering, a light sweep and a gold arrow badge. */}
          <Link
            href="/packs"
            className="group bg-fg text-gold-light ease-luxe relative inline-flex items-center gap-2 overflow-hidden rounded-full py-2 pr-2 pl-4 text-[0.6875rem] font-semibold tracking-[0.16em] whitespace-nowrap uppercase shadow-[0_12px_26px_-10px_rgb(138_107_58/0.75)] transition-all duration-300 before:absolute before:inset-0 before:-translate-x-full before:animate-[shimmer_2.8s_ease-in-out_infinite] before:bg-gradient-to-r before:from-transparent before:via-white/25 before:to-transparent hover:-translate-y-0.5 hover:shadow-[0_16px_30px_-8px_rgb(138_107_58/0.9)] active:translate-y-0 active:scale-95 md:h-13 md:gap-3 md:py-2 md:pr-2 md:pl-7 md:text-[0.8125rem]"
          >
            <span className="relative">Trouver son cadeau</span>
            <span className="bg-gold-light text-fg relative flex size-6 items-center justify-center rounded-full transition-colors duration-300 group-hover:bg-white md:size-9">
              <ArrowRight
                className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5 md:size-4"
                aria-hidden="true"
              />
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}

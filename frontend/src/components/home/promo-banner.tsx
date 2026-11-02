import Image from "next/image";
import { ButtonLink } from "@/components/ui/button";
import type { Banner } from "@/lib/types";

export function PromoBanner({ banner }: { banner: Banner }) {
  return (
    <section className="container-luxe py-6">
      <div className="relative isolate overflow-hidden rounded-2xl bg-inverse text-inverse-fg">
        {banner.image && <Image src={banner.image} alt="" fill sizes="(min-width: 1280px) 1280px, 100vw" className="-z-10 object-cover object-right opacity-80" />}
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-inverse via-inverse/80 to-transparent" />
        <div className="max-w-lg px-8 py-16 md:px-14 md:py-24">
          {banner.eyebrow && <p className="eyebrow mb-4 text-accent">{banner.eyebrow}</p>}
          <h2 className="font-display text-4xl leading-tight md:text-5xl">{banner.title}</h2>
          {banner.subtitle && <p className="mt-4 text-sm leading-relaxed text-inverse-muted md:text-base">{banner.subtitle}</p>}
          {banner.cta_url && (
            <ButtonLink href={banner.cta_url} variant="inverse" className="mt-8">
              {banner.cta_label ?? "Découvrir"}
            </ButtonLink>
          )}
        </div>
      </div>
    </section>
  );
}

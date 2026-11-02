import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ProductCarousel } from "@/components/home/product-carousel";
import { Listing } from "@/components/shop/listing";
import { ListingSkeleton } from "@/components/shop/listing-skeleton";
import { ShopHero } from "@/components/shop/shop-hero";
import { SectionHeading } from "@/components/ui/section-heading";
import { getProducts } from "@/lib/api/catalog";
import type { SearchParams } from "./query";

export const GIFTS = {
  men: {
    href: "/cadeaux/pour-lui",
    label: "Pour lui",
    title: "Cadeaux pour lui",
    description: "Montres, portefeuilles, ceintures et coffrets assortis : de quoi lui faire plaisir, prêt à offrir.",
    image: "/images/gifts/cadeau-pour-lui.webp",
  },
  women: {
    href: "/cadeaux/pour-elle",
    label: "Pour elle",
    title: "Cadeaux pour elle",
    description: "Montres, sacs, lunettes et coffrets assortis : un détail élégant qu’elle remarquera, prêt à offrir.",
    image: "/images/gifts/cadeau-pour-elle.webp",
  },
} as const;

type GiftFor = keyof typeof GIFTS;

/** Gift landing for one recipient: ready-made packs first, then every piece that suits them. */
export function GiftPage({ gender, searchParams }: { gender: GiftFor; searchParams: Promise<SearchParams> }) {
  const gift = GIFTS[gender];
  const other = GIFTS[gender === "men" ? "women" : "men"];

  return (
    <>
      <ShopHero eyebrow="Idées cadeaux" title={gift.title} description={gift.description} crumbs={[{ label: "Idées cadeaux" }, { label: gift.label }]} />

      <Suspense>
        <GiftPacks gender={gender} />
      </Suspense>

      <section className="container-luxe pt-12 pb-16 md:pt-16 md:pb-20" aria-labelledby="gift-listing-title">
        <h2 id="gift-listing-title" className="mb-8 font-display text-3xl leading-tight tracking-tight md:mb-10 md:text-[2.5rem]">
          Toutes les idées {gender === "men" ? "pour lui" : "pour elle"}
        </h2>
        <Suspense fallback={<ListingSkeleton />}>
          <Listing pathname={gift.href} base={{ gender }} searchParams={searchParams} />
        </Suspense>
      </section>

      <section className="container-luxe pb-24">
        <Link href={other.href} className="group relative flex aspect-[16/7] items-end overflow-hidden rounded-2xl bg-surface-2 md:aspect-[16/5]">
          <Image src={other.image} alt="" fill sizes="(min-width: 1280px) 1200px, 100vw" quality={75} className="object-cover transition-transform duration-700 ease-luxe group-hover:scale-[1.03]" />
          <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/30 to-transparent" />
          <span className="relative p-6 text-white md:p-10">
            <span className="eyebrow block text-white/75">Vous cherchez aussi</span>
            <span className="mt-2 flex items-center gap-3 font-display text-3xl md:text-5xl">
              {other.title}
              <ArrowRight className="size-6 transition-transform group-hover:translate-x-1 md:size-8" strokeWidth={1.5} aria-hidden="true" />
            </span>
          </span>
        </Link>
      </section>
    </>
  );
}

async function GiftPacks({ gender }: { gender: GiftFor }) {
  const packs = await getProducts({ type: "pack", gender, in_stock: "1", per_page: "8" }).catch(() => null);
  if (!packs?.data.length) return null;
  return (
    <section className="container-luxe pt-12 md:pt-16" aria-label="Coffrets cadeaux">
      <SectionHeading eyebrow="Prêts à offrir" title="Les coffrets cadeaux" description="Plusieurs pièces assorties, réunies dans une même attention." href="/packs" />
      <ProductCarousel products={packs.data} label="Coffrets cadeaux" />
    </section>
  );
}

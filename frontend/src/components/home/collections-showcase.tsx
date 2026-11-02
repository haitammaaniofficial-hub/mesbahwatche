import Image from "next/image";
import Link from "next/link";
import { ShowcaseHeading } from "./showcase-heading";

export const COLLECTIONS = [
  { label: "Hommes", href: "/hommes", image: "/images/collections/hommes-lunettes.webp" },
  { label: "Femmes", href: "/femmes", image: "/images/collections/femmes-sac-noir.webp" },
  { label: "Packs", href: "/packs", image: "/images/collections/packs-coffret-lunettes.webp" },
  { label: "Accessoires", href: "/boutique", image: "/images/collections/accessoires-casquette-ceinture.webp" },
];

export function CollectionsGrid() {
  return (
    <ul className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
      {COLLECTIONS.map((c) => (
        <li key={c.href + c.label}>
          <Link href={c.href} className="group relative block aspect-[65/71] overflow-hidden rounded-xl bg-surface-2">
            <Image
              src={c.image}
              alt=""
              fill
              sizes="(min-width: 1024px) 25vw, 50vw"
              quality={80}
              className="object-cover transition-transform duration-700 ease-luxe group-hover:scale-105"
            />
            <span className="absolute inset-x-0 bottom-0 flex h-[17%] items-center justify-center bg-black/40 font-display text-xl text-white backdrop-blur-[2px] transition-colors group-hover:bg-black/55 md:text-[1.625rem]">
              {c.label}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function CollectionsShowcase() {
  return (
    <section className="container-luxe relative isolate overflow-hidden py-14 md:py-20">
      <ShowcaseHeading
        watermark="Collections"
        eyebrow="La collection"
        title={
          <>
            Nos <em className="font-medium text-accent italic">collections</em>
          </>
        }
        description="Pour lui, pour elle ou pour offrir : trouvez la pièce qui vous ressemble."
      />
      <CollectionsGrid />
    </section>
  );
}

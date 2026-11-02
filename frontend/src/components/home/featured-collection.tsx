import Image from "next/image";
import { ProductCard } from "@/components/product/product-card";
import { ButtonLink } from "@/components/ui/button";
import type { Collection, ProductCard as ProductCardType } from "@/lib/types";

export function FeaturedCollection({ collection, products }: { collection: Collection; products: ProductCardType[] }) {
  return (
    <section className="bg-surface-2/60 py-20 md:py-28">
      <div className="container-luxe grid gap-10 lg:grid-cols-[1fr_1.25fr] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-inverse lg:aspect-[4/5]">
            {collection.image && <Image src={collection.image} alt={collection.name} fill sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover" />}
          </div>
          <p className="eyebrow mt-8 text-accent">Collection</p>
          <h2 className="mt-3 font-display text-4xl md:text-5xl">{collection.name}</h2>
          {collection.tagline && <p className="mt-3 font-display text-xl italic text-muted">{collection.tagline}</p>}
          {collection.description && <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">{collection.description}</p>}
          <ButtonLink href={`/collections/${collection.slug}`} variant="outline" className="mt-8">
            Explorer la collection
          </ButtonLink>
        </div>
        <ul className="grid grid-cols-2 gap-x-3 gap-y-6 md:gap-x-6 md:gap-y-10">
          {products.slice(0, 4).map((p) => (
            <li key={p.id}>
              <ProductCard product={p} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

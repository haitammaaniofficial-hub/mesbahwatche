import Image from "next/image";
import Link from "next/link";
import { SectionHeading } from "@/components/ui/section-heading";
import type { Category } from "@/lib/types";

export function CategoryTiles({ categories }: { categories: Category[] }) {
  if (!categories.length) return null;
  return (
    <section className="container-luxe py-20 md:py-28">
      <SectionHeading eyebrow="Univers" title="Trouvez la pièce qui vous ressemble" href="/boutique" hrefLabel="Toute la boutique" />
      <ul className="scrollbar-none -mx-(--gutter) flex snap-x gap-4 overflow-x-auto px-(--gutter) sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-4">
        {categories.map((c, i) => (
          <li key={c.id} className="w-[64vw] shrink-0 snap-start sm:w-auto">
            <Link href={`/categorie/${c.slug}`} className="group block">
              <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-surface-2">
                {c.image && (
                  <Image src={c.image} alt="" fill sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 64vw" className="object-cover transition-transform duration-700 ease-luxe group-hover:scale-105" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
                <div className="absolute inset-x-5 bottom-5 flex items-end justify-between text-white">
                  <span>
                    <span className="block text-[0.625rem] tracking-[0.25em] opacity-80">{String(i + 1).padStart(2, "0")}</span>
                    <span className="font-display text-2xl leading-tight">{c.name}</span>
                  </span>
                  <span aria-hidden="true" className="translate-x-0 transition-transform group-hover:translate-x-1">→</span>
                </div>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

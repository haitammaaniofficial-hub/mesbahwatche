import Image from "next/image";
import Link from "next/link";

const CATEGORIES = [
  { label: "Montres", href: "/categorie/montres", image: "/images/categories/categorie-montres.webp" },
  { label: "Sacs", href: "/categorie/sacs", image: "/images/categories/categorie-sacs.webp" },
  { label: "Portefeuilles", href: "/categorie/portefeuilles", image: "/images/categories/categorie-portefeuilles.webp" },
  { label: "Ceintures", href: "/categorie/ceintures", image: "/images/categories/categorie-ceintures.webp" },
  { label: "Lunettes", href: "/categorie/lunettes", image: "/images/categories/categorie-lunettes.webp" },
  { label: "Casquettes", href: "/categorie/casquettes", image: "/images/categories/categorie-casquettes.webp" },
];

export function CategoryCircles() {
  return (
    <section aria-label="Catégories" className="container-luxe pb-14 md:pb-20">
      <ul className="mx-auto flex max-w-6xl flex-wrap justify-center gap-x-4 gap-y-7 sm:flex-nowrap sm:gap-x-5 md:gap-x-8 lg:gap-x-12">
        {CATEGORIES.map((c) => (
          <li key={c.href} className="w-[calc((100%-2rem)/3)] sm:w-auto sm:flex-1 lg:max-w-52">
            <Link href={c.href} className="group flex flex-col items-center gap-3 md:gap-4">
              <span className="relative block aspect-square w-full overflow-hidden rounded-full border border-accent/60 bg-surface-2 shadow-[0_14px_32px_-14px_rgb(70_45_20/0.4)] transition-[box-shadow,translate] duration-500 ease-luxe group-hover:-translate-y-1 group-hover:shadow-[0_22px_44px_-16px_rgb(70_45_20/0.5)]">
                <Image
                  src={c.image}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 208px, (min-width: 640px) 20vw, 33vw"
                  quality={85}
                  className="object-cover transition-transform duration-700 ease-luxe group-hover:scale-105"
                />
              </span>
              <span className="font-display text-lg leading-none transition-colors group-hover:text-accent lg:text-[1.375rem]">
                {c.label}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

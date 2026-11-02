import Link from "next/link";
import { Reveal } from "@/components/ui/reveal";

const GUIDES = [
  { href: "/hommes", eyebrow: "Pour lui", title: "Une montre qui l’accompagne chaque jour", cta: "Sélection homme" },
  { href: "/femmes", eyebrow: "Pour elle", title: "L’élégance d’un détail qui se remarque", cta: "Sélection femme" },
  { href: "/categorie/packs-couple", eyebrow: "Pour vous deux", title: "Des pièces assorties, un même moment", cta: "Packs couple" },
];

export function GiftGuide() {
  return (
    <section className="bg-inverse py-20 text-inverse-fg md:py-28">
      <div className="container-luxe">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow text-accent">L’art d’offrir</p>
          <h2 className="mt-4 font-display text-4xl leading-tight md:text-5xl">Un cadeau, c’est une attention qui dure</h2>
          <p className="mt-4 text-sm leading-relaxed text-inverse-muted md:text-base">
            Anniversaire, Aïd, fiançailles ou simple envie de faire plaisir : choisissez la présentation en coffret, et le cadeau est prêt.
          </p>
        </div>
        <ul className="mt-14 grid gap-4 md:grid-cols-3">
          {GUIDES.map((g, i) => (
            <li key={g.href}>
              <Reveal delay={i * 0.1}>
                <Link href={g.href} className="group flex h-full flex-col justify-between rounded-2xl border border-white/10 p-8 transition-colors hover:border-accent/60 hover:bg-white/[0.03] md:min-h-72">
                  <p className="eyebrow text-accent">{g.eyebrow}</p>
                  <p className="mt-10 font-display text-3xl leading-snug">{g.title}</p>
                  <p className="mt-8 text-sm text-inverse-muted transition-colors group-hover:text-inverse-fg">
                    {g.cta} <span aria-hidden="true">→</span>
                  </p>
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

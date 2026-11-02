import {
  ArrowRight,
  BadgeCheck,
  Flame,
  Gift,
  Layers,
  RefreshCcw,
  ShieldCheck,
  ShoppingBag,
  Truck,
  Wallet,
  Watch,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { InstagramIcon, TikTokIcon, WhatsAppIcon } from "@/components/layout/social-icons";
import { StoryReviews } from "@/components/home/story-reviews";
import { Accordion } from "@/components/ui/accordion";
import { Rating } from "@/components/ui/rating";
import { Reveal } from "@/components/ui/reveal";
import { formatMoney, whatsappLink } from "@/lib/format";
import { STORY_REVIEWS } from "@/lib/story-reviews";
import type { ProductCard, Review } from "@/lib/types";
import { Countdown } from "./countdown";

/* Server-rendered sections of the 1+1=3 offer page, top to bottom. */

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="eyebrow text-accent mb-4 flex items-center justify-center gap-3 md:justify-start">
      <span aria-hidden="true" className="bg-accent/60 h-px w-8" />
      {children}
    </p>
  );
}

/* ------------------------------------------------------------------ trust */

export function TrustStrip({
  deliveryDelay,
  exchangeHours,
}: {
  deliveryDelay?: string;
  exchangeHours: number;
}) {
  const items = [
    {
      icon: Wallet,
      title: "Paiement à la livraison",
      text: "Rien à payer en ligne : vous réglez au livreur.",
    },
    {
      icon: Truck,
      title: `Livraison ${deliveryDelay ?? "24 à 48 heures"}`,
      text: "Votre trio expédié dans un seul colis.",
    },
    {
      icon: Gift,
      title: "Remise automatique",
      text: "Aucun code : le cadeau est déduit au panier.",
    },
    {
      icon: RefreshCcw,
      title: `Échange sous ${exchangeHours} h`,
      text: "Gratuit si l’article arrive abîmé.",
    },
  ];
  return (
    <section aria-label="Nos engagements" className="container-luxe mt-3 md:mt-4">
      <ul className="border-border bg-surface grid grid-cols-2 gap-x-4 gap-y-6 rounded-2xl border px-5 py-8 sm:px-8 md:grid-cols-4 md:px-12 md:py-10">
        {items.map((item) => (
          <li
            key={item.title}
            className="flex flex-col items-center gap-2 text-center md:flex-row md:items-start md:gap-3.5 md:text-left"
          >
            <span className="bg-accent-soft text-accent flex size-11 shrink-0 items-center justify-center rounded-full">
              <item.icon className="size-5" strokeWidth={1.5} aria-hidden="true" />
            </span>
            <span>
              <span className="block text-sm font-semibold">{item.title}</span>
              <span className="text-muted mt-0.5 block text-xs leading-relaxed">{item.text}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ------------------------------------------------------------ how it works */

export function HowItWorks() {
  const steps = [
    {
      icon: Watch,
      title: "Choisissez 2 articles",
      text: "Montres, sacs, portefeuilles, ceintures, lunettes, casquettes : tout se combine.",
    },
    {
      icon: ShoppingBag,
      title: "Ajoutez-en un 3ème",
      text: "Homme, femme, mixte : mélangez librement les univers et les envies.",
    },
    {
      icon: Gift,
      title: "Le moins cher est offert",
      text: "La remise s’applique toute seule au panier. 6 articles ? 2 offerts.",
      gift: true,
    },
  ];
  return (
    <section id="etapes" className="scroll-mt-24 py-16 md:py-24" aria-labelledby="etapes-title">
      <div className="container-luxe">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="eyebrow text-accent mb-4">Simple comme 1, 2, 3</p>
          <h2 id="etapes-title" className="font-display text-4xl leading-tight md:text-5xl">
            Trois gestes, <span className="text-accent italic">un cadeau.</span>
          </h2>
        </Reveal>

        <ol className="relative mt-12 grid gap-4 md:mt-16 md:grid-cols-3 md:gap-6">
          <span
            aria-hidden="true"
            className="from-border via-accent/50 to-accent absolute top-10 right-[16%] left-[16%] hidden h-px bg-gradient-to-r md:block"
          />
          {steps.map((step, i) => (
            <li key={step.title}>
              <Reveal
                delay={i * 0.12}
                className={`relative flex h-full flex-col items-center rounded-2xl border px-6 pt-8 pb-7 text-center ${step.gift ? "border-accent/50 bg-accent-soft" : "border-border bg-surface"}`}
              >
                <span
                  className={`relative flex size-14 items-center justify-center rounded-full ring-8 ${step.gift ? "bg-accent ring-bg dark:text-inverse text-white" : "bg-fg text-bg ring-bg"}`}
                >
                  <step.icon className="size-6" strokeWidth={1.5} aria-hidden="true" />
                  <span className="bg-bg text-fg ring-border absolute -top-1 -right-1 flex size-6 items-center justify-center rounded-full text-[0.6875rem] font-semibold ring-1">
                    {i + 1}
                  </span>
                </span>
                <h3 className="mt-5 text-lg font-semibold">{step.title}</h3>
                <p className="text-muted mt-2 max-w-xs text-sm leading-relaxed">{step.text}</p>
              </Reveal>
            </li>
          ))}
        </ol>

        <p className="text-subtle mx-auto mt-8 max-w-xl text-center text-xs leading-relaxed">
          Offre valable sur tous les articles de la boutique, packs compris. Un article offert
          par tranche de 3 : le moins cher de chaque tranche.
        </p>
      </div>
    </section>
  );
}

/* --------------------------------------------------------- real scarcity */

/** Only pieces whose real stock is under the low-stock threshold; renders nothing otherwise. */
export function SellingFast({ products }: { products: ProductCard[] }) {
  const low = products
    .filter((p) => p.low_stock !== null && p.in_stock && p.image && p.price !== null)
    .slice(0, 4);
  if (low.length === 0) return null;
  return (
    <section className="container-luxe py-14 md:py-20" aria-labelledby="stock-title">
      <Reveal className="flex flex-col items-center gap-3 text-center md:flex-row md:items-end md:justify-between md:text-left">
        <div>
          <p className="eyebrow text-danger mb-3 flex items-center justify-center gap-2 md:justify-start">
            <Flame className="size-3.5" aria-hidden="true" />
            Stock limité
          </p>
          <h2 id="stock-title" className="font-display text-3xl leading-tight md:text-4xl">
            Ces pièces partent vite
          </h2>
        </div>
        <p className="text-muted max-w-sm text-sm">
          Les quantités affichées sont celles de notre stock, en temps réel.
        </p>
      </Reveal>
      <ul className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
        {low.map((p) => (
          <li key={p.id}>
            <Link href={`/produit/${p.slug}`} className="group block">
              <span className="bg-surface-2 relative block aspect-square overflow-hidden rounded-xl">
                <Image
                  src={p.image!.url}
                  alt={p.image!.alt ?? p.name}
                  fill
                  sizes="(min-width: 768px) 22vw, 46vw"
                  quality={70}
                  className="ease-luxe object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <span className="bg-danger absolute top-2 left-2 rounded-full px-2.5 py-1 text-[0.6875rem] font-semibold text-white">
                  Plus que {p.low_stock}
                </span>
              </span>
              <span className="mt-2.5 line-clamp-1 block text-sm font-medium">{p.name}</span>
              <span className="text-muted text-sm">{formatMoney(p.price)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ----------------------------------------------------------- social proof */

export function SocialProof({
  reviews,
  reviewStats,
}: {
  reviews: Review[];
  reviewStats: { count: number; average: number };
}) {
  return (
    <section className="relative overflow-hidden py-16 md:py-24" aria-labelledby="avis-title">
      <div
        aria-hidden="true"
        className="bg-accent-soft/70 pointer-events-none absolute top-1/3 left-1/2 size-[40rem] -translate-x-1/2 blur-3xl"
      />
      <StoryReviews
        heading={
          <div className="relative max-w-2xl">
            <p className="eyebrow text-accent mb-4 flex items-center gap-3">
              <span aria-hidden="true" className="bg-accent/60 h-px w-8" />
              <InstagramIcon className="size-3.5" aria-hidden="true" />
              {STORY_REVIEWS.length} clients nous ont écrit
            </p>
            <h2
              id="avis-title"
              className="font-display text-4xl leading-[1.05] tracking-tight md:text-[3.25rem]"
            >
              Ils ont reçu leur colis. <span className="text-accent italic">Ils en parlent.</span>
            </h2>
            <p className="text-muted mt-4 max-w-md text-sm leading-relaxed md:text-base">
              Leurs messages et leurs photos, tels qu’ils nous les ont envoyés sur Instagram et
              WhatsApp. Touchez une story pour la lire.
            </p>
          </div>
        }
      />

      {reviews.length > 0 && (
        <div className="container-luxe relative mt-14">
          {reviewStats.count > 0 && (
            <p className="mb-6 flex items-center gap-3 text-sm">
              <Rating value={reviewStats.average} size="md" />
              <span>
                <strong className="font-semibold">
                  {reviewStats.average.toFixed(1).replace(".", ",")}/5
                </strong>{" "}
                <span className="text-muted">· {reviewStats.count} avis publiés sur le site</span>
              </span>
            </p>
          )}
          <ul className="grid gap-4 md:grid-cols-3">
            {reviews.slice(0, 3).map((r) => (
              <li
                key={r.id}
                className="border-border bg-surface flex flex-col rounded-2xl border p-6"
              >
                <Rating value={r.rating} />
                {r.title && <p className="mt-3 font-semibold">{r.title}</p>}
                <p className="text-muted mt-2 line-clamp-5 text-sm leading-relaxed">“{r.body}”</p>
                <p className="mt-auto flex items-center justify-between gap-3 pt-5 text-xs">
                  <span className="font-medium">
                    {r.author_name}
                    {r.city && <span className="text-subtle"> · {r.city}</span>}
                  </span>
                  {r.is_verified_purchase && (
                    <span className="text-success flex items-center gap-1">
                      <BadgeCheck className="size-3.5" aria-hidden="true" />
                      Achat vérifié
                    </span>
                  )}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

/* -------------------------------------------------------------- authority */

export function Maison({
  brands,
  instagram,
  tiktok,
}: {
  brands: string[];
  instagram?: string | null;
  tiktok?: string | null;
}) {
  const handle = (url: string) => "@" + url.replace(/\/$/, "").split("/").pop()!.replace(/^@/, "");
  return (
    <section className="bg-inverse text-inverse-fg" aria-labelledby="maison-title">
      <div className="container-luxe grid items-center gap-10 py-14 md:grid-cols-[1fr_1.2fr] md:gap-16 md:py-20">
        <Reveal className="text-center md:text-left">
          <Eyebrow>La maison</Eyebrow>
          <h2 id="maison-title" className="font-display text-4xl leading-tight md:text-5xl">
            Sélectionné par <span className="text-accent italic">Mesbah Watches</span>
          </h2>
          <p className="text-inverse-muted mt-4 text-sm leading-relaxed md:text-base">
            Montres, maroquinerie et accessoires choisis pour offrir, dans des marques horlogères
            que nous connaissons. Et une communauté qui nous suit, nous écrit, et revient.
          </p>
          {(instagram || tiktok) && (
            <div className="mt-6 flex flex-wrap justify-center gap-3 md:justify-start">
              {instagram && (
                <a
                  href={instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:ring-accent inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm ring-1 ring-white/15 transition-colors"
                >
                  <InstagramIcon className="size-4" aria-hidden="true" />
                  {handle(instagram)}
                </a>
              )}
              {tiktok && (
                <a
                  href={tiktok}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:ring-accent inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm ring-1 ring-white/15 transition-colors"
                >
                  <TikTokIcon className="size-4" aria-hidden="true" />
                  {handle(tiktok)}
                </a>
              )}
            </div>
          )}
        </Reveal>

        {brands.length > 0 && (
          <Reveal delay={0.1}>
            <p className="eyebrow text-inverse-muted mb-5 text-center md:text-left">
              Les marques de la boutique
            </p>
            <ul className="flex flex-wrap gap-px overflow-hidden bg-white/10">
              {brands.map((name) => (
                <li
                  key={name}
                  className="bg-inverse text-inverse-fg/85 flex h-20 grow basis-[calc(50%-1px)] items-center justify-center px-3 text-center font-[family-name:var(--font-jost)] text-lg font-semibold tracking-[0.18em] uppercase sm:basis-[calc(33.333%-1px)] md:h-24"
                >
                  {name}
                </li>
              ))}
            </ul>
          </Reveal>
        )}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------- guarantee */

export function Guarantee({
  exchangeHours,
  exchangeFee,
  whatsapp,
}: {
  exchangeHours: number;
  exchangeFee: number;
  whatsapp?: string | null;
}) {
  const chat = whatsappLink(
    whatsapp,
    "Bonjour Mesbah Watches, j’ai une question sur l’offre 1+1=3.",
  );
  return (
    <section className="container-luxe py-16 md:py-24" aria-labelledby="garantie-title">
      <Reveal>
        <div className="border-accent/40 bg-accent-soft grid gap-8 rounded-2xl border p-7 md:grid-cols-[auto_1fr] md:items-center md:gap-12 md:p-12">
          <span className="bg-bg text-accent ring-accent/40 mx-auto flex size-24 items-center justify-center rounded-full ring-1 md:size-32">
            <ShieldCheck className="size-12 md:size-16" strokeWidth={1.1} aria-hidden="true" />
          </span>
          <div className="text-center md:text-left">
            <h2
              id="garantie-title"
              className="font-display text-3xl leading-tight md:text-[2.75rem]"
            >
              Vous commandez <span className="text-accent italic">l’esprit tranquille.</span>
            </h2>
            <ul className="mt-6 grid gap-4 text-left text-sm sm:grid-cols-3">
              <li className="flex gap-3">
                <Wallet
                  className="text-accent mt-0.5 size-5 shrink-0"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <span>
                  <strong className="block font-semibold">Zéro paiement en ligne</strong>
                  <span className="text-muted">
                    Vous payez au livreur, à la réception de votre colis.
                  </span>
                </span>
              </li>
              <li className="flex gap-3">
                <RefreshCcw
                  className="text-accent mt-0.5 size-5 shrink-0"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <span>
                  <strong className="block font-semibold">Échange gratuit</strong>
                  <span className="text-muted">
                    Si l’article arrive abîmé ou en cas d’erreur de notre part.
                  </span>
                </span>
              </li>
              <li className="flex gap-3">
                <Layers
                  className="text-accent mt-0.5 size-5 shrink-0"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <span>
                  <strong className="block font-semibold">Changement d’avis</strong>
                  <span className="text-muted">
                    Échange possible pour {formatMoney(exchangeFee)}, sur demande sous{" "}
                    {exchangeHours} h après la livraison.
                  </span>
                </span>
              </li>
            </ul>
            {chat && (
              <a
                href={chat}
                target="_blank"
                rel="noopener noreferrer"
                className="decoration-accent/40 hover:decoration-accent mt-7 inline-flex items-center gap-2 text-sm font-medium underline underline-offset-4"
              >
                <WhatsAppIcon className="size-4 text-[#25d366]" />
                Une question avant de commander ? Écrivez-nous sur WhatsApp
              </a>
            )}
          </div>
        </div>
      </Reveal>
    </section>
  );
}

/* -------------------------------------------------------------------- faq */

export function OfferFaq({
  deliveryDelay,
  exchangeHours,
  exchangeFee,
}: {
  deliveryDelay?: string;
  exchangeHours: number;
  exchangeFee: number;
}) {
  const items = [
    {
      id: "articles",
      title: "Quels articles sont concernés ?",
      content:
        "Tous les articles vendus à l’unité : montres, sacs, portefeuilles, ceintures, lunettes de soleil et casquettes, pour homme comme pour femme. Les packs cadeaux, déjà composés, ne sont pas inclus.",
    },
    {
      id: "offert",
      title: "Quel article m’est offert ?",
      content:
        "Le moins cher des trois. La remise apparaît automatiquement dans votre panier et au moment de commander : aucun code à saisir.",
    },
    {
      id: "plus",
      title: "Et si je prends plus de 3 articles ?",
      content:
        "Un article est offert à chaque tranche de 3 : 6 articles, 2 offerts ; 9 articles, 3 offerts. Les articles sont classés du plus cher au moins cher, et chaque troisième est gratuit.",
    },
    {
      id: "code",
      title: "Puis-je utiliser un code promo en plus ?",
      content:
        "Oui, si votre code est valide : il s’applique sur le montant restant après l’offre, selon ses conditions.",
    },
    {
      id: "paiement",
      title: "Comment je paie, et quand est-ce que je reçois ma commande ?",
      content: `Vous payez à la livraison, directement au livreur. Le délai de livraison est de ${deliveryDelay ?? "24 à 48 heures"}.`,
    },
    {
      id: "echange",
      title: "Et si un article ne me convient pas ?",
      content: `Nous ne remboursons pas, mais nous échangeons : gratuitement si l’article est abîmé ou en cas d’erreur de notre part, et pour ${formatMoney(exchangeFee)} dans les autres cas. La demande se fait dans les ${exchangeHours} heures qui suivent la livraison.`,
    },
    {
      id: "fin",
      title: "Jusqu’à quand l’offre est-elle valable ?",
      content:
        "Jusqu’au dernier jour du mois inclus, à 23 h 59. Le compte à rebours en haut de la page indique le temps qu’il reste.",
    },
  ];
  return (
    <section
      className="container-luxe grid gap-10 pb-16 md:grid-cols-[1fr_1.6fr] md:gap-16 md:pb-24"
      aria-labelledby="faq-title"
    >
      <Reveal className="text-center md:text-left">
        <Eyebrow>Questions fréquentes</Eyebrow>
        <h2 id="faq-title" className="font-display text-4xl leading-tight md:text-5xl">
          Tout savoir sur <span className="text-accent italic">l’offre 1+1=3</span>
        </h2>
      </Reveal>
      <Accordion items={items} defaultOpen="articles" />
    </section>
  );
}

/* -------------------------------------------------------------- final cta */

export function FinalCta() {
  return (
    <section
      className="bg-inverse text-inverse-fg relative isolate mb-12 overflow-hidden md:mb-16"
      aria-labelledby="final-title"
    >
      <div
        aria-hidden="true"
        className="bg-accent/15 absolute top-1/2 left-1/2 -z-10 size-[36rem] -translate-x-1/2 -translate-y-1/2 blur-3xl"
      />
      <div className="container-luxe flex flex-col items-center py-16 text-center md:py-24">
        <Countdown align="center" />
        <h2
          id="final-title"
          className="font-display mt-8 max-w-2xl text-4xl leading-tight md:text-6xl"
        >
          Votre cadeau <span className="text-accent italic">vous attend.</span>
        </h2>
        <p className="text-inverse-muted mt-4 max-w-md text-sm leading-relaxed md:text-base">
          Deux articles dans le panier, et le troisième est pour nous. Il ne reste plus qu’à
          choisir.
        </p>
        <a
          href="#composer"
          className="group bg-accent text-inverse shadow-accent/60 ease-luxe mt-8 inline-flex min-h-14 items-center gap-2.5 rounded-lg px-8 text-sm font-semibold tracking-wide shadow-[0_10px_40px_-10px] transition-transform duration-300 hover:-translate-y-0.5"
        >
          <Gift className="size-4" aria-hidden="true" />
          Composer mon trio maintenant
          <ArrowRight
            className="size-4 transition-transform group-hover:translate-x-1"
            aria-hidden="true"
          />
        </a>
      </div>
    </section>
  );
}

import { ArrowRight, Gift, Star, Wallet } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Breadcrumbs, type Crumb } from "@/components/ui/breadcrumbs";
import { getCheckoutOptions, getHome, getSettings } from "@/lib/api/catalog";

/**
 * Black header of the listing pages (boutique, hommes, femmes, catégories…):
 * title, the 1+1=3 offer and proof points. The `dark` class swaps the semantic
 * tokens so the shared children (breadcrumbs, accent) read on black. It only
 * states what is configured in the store settings.
 */
export async function ShopHero({
  eyebrow,
  title,
  description,
  crumbs,
  offerLink = true,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  crumbs: Crumb[];
  /** Hidden on /offres itself, where "Voir les offres" would point to the same page. */
  offerLink?: boolean;
}) {
  const [settings, home, options] = await Promise.all([
    getSettings(),
    getHome().catch(() => null),
    getCheckoutOptions().catch(() => null),
  ]);
  const reviews = home?.review_stats;
  const cod = options?.payment_methods.some((p) => p.code === "cod");
  const trio = settings["offer.trio_enabled"] !== false;
  const instagram = settings["social.instagram"];
  const handle = instagram?.replace(/\/$/, "").split("/").pop();

  return (
    <header>
      <div className="dark relative overflow-hidden bg-bg text-fg">
        <div aria-hidden="true" className="pointer-events-none absolute -top-48 -right-40 size-[36rem] bg-accent/10 blur-3xl" />

        <div className="container-luxe relative pt-8 pb-10 md:pt-12 md:pb-14">
          <Breadcrumbs items={crumbs} />

          <div className="mt-8 grid gap-7 md:mt-12 md:gap-10 lg:grid-cols-[1.4fr_1fr] lg:items-end lg:gap-16">
            <div className="max-w-2xl">
              {eyebrow && <p className="eyebrow mb-3 text-accent">{eyebrow}</p>}
              <h1 className="font-display text-4xl leading-tight tracking-tight md:text-6xl">{title}</h1>
              {description && <p className="mt-4 text-sm leading-relaxed text-muted md:text-base">{description}</p>}

              <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-3 text-xs text-muted">
                {reviews && reviews.count > 0 && (
                  <li className="flex items-center gap-2">
                    <Star className="size-3.5 fill-accent text-accent" aria-hidden="true" />
                    <span>
                      <strong className="font-medium text-fg">{reviews.average.toFixed(1)}/5</strong> · {reviews.count} avis clients
                    </span>
                  </li>
                )}
                {cod && (
                  <li className="flex items-center gap-2">
                    <Wallet className="size-3.5 text-accent" strokeWidth={1.5} aria-hidden="true" />
                    <strong className="font-medium text-fg">Paiement à la livraison</strong>
                  </li>
                )}
                {instagram && handle && (
                  <li>
                    <a href={instagram} target="_blank" rel="noopener noreferrer" className="hover:text-fg">
                      Suivez-nous sur Instagram <span className="text-fg">@{handle}</span>
                    </a>
                  </li>
                )}
              </ul>
            </div>

            {trio && (
              <aside className="relative rounded-xl border border-accent/40 bg-white/[0.03] p-4 sm:rounded-2xl sm:p-7">
                <p className="eyebrow flex items-center gap-2 text-accent">
                  <Gift className="size-3.5" strokeWidth={1.5} aria-hidden="true" />
                  Offre en cours
                </p>
                <p className="mt-2 font-[family-name:var(--font-jost)] text-3xl font-medium leading-none tracking-wide sm:mt-3 md:text-5xl">1+1=3</p>
                <p className="mt-2 text-xs leading-relaxed text-muted sm:mt-3 sm:text-sm">
                  Ajoutez 3 pièces au panier : <span className="text-fg">la moins chère vous est offerte</span>, automatiquement.
                </p>
                {offerLink && (
                  <Link href="/offres" className="group mt-3 inline-flex items-center gap-2 text-xs font-medium sm:mt-5 sm:text-sm text-accent">
                    Voir les offres
                    <ArrowRight className="size-3.5 sm:size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </Link>
                )}
              </aside>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

/** Same footprint as ShopHero while a dynamic title (search term) resolves. */
export function ShopHeroSkeleton() {
  return (
    <div className="h-64 animate-pulse bg-inverse md:h-80" />
  );
}

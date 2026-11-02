import type { Metadata } from "next";
import { Suspense } from "react";
import { OfferTrio } from "@/components/home/offer-trio";
import { OfferHero } from "@/components/offer/offer-hero";
import { FinalCta, Guarantee, HowItWorks, Maison, OfferFaq, SellingFast, SocialProof, TrustStrip } from "@/components/offer/sections";
import { StickyOfferCta } from "@/components/offer/sticky-cta";
import { Listing } from "@/components/shop/listing";
import { ListingSkeleton } from "@/components/shop/listing-skeleton";
import { ShopHero } from "@/components/shop/shop-hero";
import { getBrands, getHome, getProducts, getSettings } from "@/lib/api/catalog";
import { buildTrios } from "@/lib/offer";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Offre 1+1=3 : le 3ème article offert",
  description: "Choisissez 2 articles, le 3ème vous est offert : montres, sacs, portefeuilles, ceintures, lunettes. Paiement à la livraison, livraison en 24 à 48 h au Maroc.",
  alternates: { canonical: "/offres" },
  openGraph: { title: `1+1=3 : le 3ème article offert | ${SITE_NAME}`, description: "Choisissez 2 articles, le 3ème vous est offert. Paiement à la livraison." },
};

/**
 * The site's "Offres" page, dedicated to the 1+1=3 offer. If the offer is
 * switched off in the admin, it falls back to the products on real markdown.
 */
export default async function OffresPage(props: PageProps<"/offres">) {
  const settings = await getSettings();
  if (settings["offer.trio_enabled"] === false) {
    return (
      <>
        <ShopHero eyebrow="En ce moment" title="Offres" description="Les pièces actuellement proposées à prix réduit." crumbs={[{ label: "Offres" }]} offerLink={false} />
        <div className="container-luxe pt-10 pb-24 md:pt-14">
          <Suspense fallback={<ListingSkeleton />}>
            <Listing pathname="/offres" base={{ on_sale: "1" }} searchParams={props.searchParams} showGender emptyTitle="Aucune offre en cours" emptyDescription="Revenez bientôt ou inscrivez-vous à la newsletter pour être informé(e) de nos prochaines offres." />
          </Suspense>
        </div>
      </>
    );
  }

  const [home, eligible, brands] = await Promise.all([
    getHome(),
    getProducts({ in_stock: "1", per_page: "24", sort: "best_selling" }),
    getBrands().catch(() => []),
  ]);

  const products = [...eligible.data, ...home.best_sellers, ...home.new_arrivals];
  const deliveryDelay = settings["shipping.delivery_delay"] ?? undefined;
  const exchangeHours = settings["policy.exchange_window_hours"] ?? 48;
  const exchangeFee = settings["policy.exchange_fee"] ?? 70;

  return (
    <>
      <OfferHero trio={buildTrios(products)[0] ?? null} reviewStats={home.review_stats} deliveryDelay={deliveryDelay} />
      <TrustStrip deliveryDelay={deliveryDelay} exchangeHours={exchangeHours} />
      <HowItWorks />
      <div id="composer" className="scroll-mt-24">
        <OfferTrio reviewStats={home.review_stats} deliveryDelay={deliveryDelay} landing />
      </div>
      <SellingFast products={eligible.data} />
      <SocialProof reviews={home.reviews} reviewStats={home.review_stats} />
      <Maison brands={brands.map((b) => b.name).filter((name) => name !== SITE_NAME)} instagram={settings["social.instagram"]} tiktok={settings["social.tiktok"]} />
      <Guarantee exchangeHours={exchangeHours} exchangeFee={exchangeFee} whatsapp={settings["contact.whatsapp"]} />
      <OfferFaq deliveryDelay={deliveryDelay} exchangeHours={exchangeHours} exchangeFee={exchangeFee} />
      <FinalCta />
      <StickyOfferCta />
    </>
  );
}

import { CategoryCircles } from "@/components/home/category-circles";
import { CollectionsShowcase } from "@/components/home/collections-showcase";
import { GiftIdeas } from "@/components/home/gift-ideas";
import { Hero } from "@/components/home/hero";
import { HomeFaq } from "@/components/home/home-faq";
import { InstagramReels } from "@/components/home/instagram-reels";
import { OfferTrio } from "@/components/home/offer-trio";
import { ProductTabs } from "@/components/home/product-tabs";
import { ReviewsSection } from "@/components/home/reviews-section";
import { WeeklyDeals } from "@/components/home/weekly-deals";
import { JsonLd } from "@/components/content/json-ld";
import { getFaqs, getHome, getSettings } from "@/lib/api/catalog";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export default async function HomePage() {
  const [home, settings, faqs] = await Promise.all([getHome(), getSettings(), getFaqs()]);

  return (
    <>
      <Hero banner={home.hero[0]} />
      <CollectionsShowcase />
      <CategoryCircles />
      {settings["offer.trio_enabled"] !== false && (
        <OfferTrio reviewStats={home.review_stats} deliveryDelay={settings["shipping.delivery_delay"] ?? undefined} />
      )}
      <ProductTabs newArrivals={home.new_arrivals} bestSellers={home.best_sellers} />
      <WeeklyDeals products={home.weekly_deals ?? []} />
      <GiftIdeas />
      <ReviewsSection />
      <InstagramReels instagram={settings["social.instagram"]} />
      <HomeFaq faqs={faqs} whatsapp={settings["contact.whatsapp"]} hours={settings["contact.hours"]} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Organization",
          name: SITE_NAME,
          url: SITE_URL,
          sameAs: [settings["social.instagram"], settings["social.tiktok"], settings["social.facebook"]].filter(Boolean),
          ...(settings["contact.whatsapp"]
            ? { contactPoint: { "@type": "ContactPoint", telephone: settings["contact.whatsapp"], contactType: "customer service", areaServed: "MA", availableLanguage: ["French", "Arabic"] } }
            : {}),
        }}
      />
    </>
  );
}

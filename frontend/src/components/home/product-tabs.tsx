import { Tabs } from "@/components/ui/tabs";
import type { ProductCard as ProductCardType } from "@/lib/types";
import { ProductCarousel } from "./product-carousel";
import { ShowcaseHeading } from "./showcase-heading";

/** Home "Nouveautés / Meilleures ventes" section: the "Nos collections" heading style, a pill switch, one Swiper carousel per tab. */
export function ProductTabs({ newArrivals, bestSellers }: { newArrivals: ProductCardType[]; bestSellers: ProductCardType[] }) {
  const tabs = [
    { id: "nouveautes", label: "Nouveautés", products: newArrivals },
    { id: "meilleures-ventes", label: "Meilleures ventes", products: bestSellers },
  ].filter((tab) => tab.products.length > 0);

  if (!tabs.length) return null;
  return (
    <section className="container-luxe relative isolate overflow-hidden py-14 md:py-20" aria-labelledby="product-tabs-title">
      <ShowcaseHeading
        id="product-tabs-title"
        watermark="Sélection"
        eyebrow="La sélection"
        title={
          <>
            Notre <em className="font-medium text-accent italic">sélection</em>
          </>
        }
        description="Les dernières arrivées et les pièces que nos clients préfèrent."
      />
      <Tabs
        variant="pills"
        items={tabs.map((tab) => ({
          id: tab.id,
          label: tab.label,
          content: <ProductCarousel products={tab.products} label={tab.label} />,
        }))}
      />
    </section>
  );
}

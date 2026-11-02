import type { Metadata } from "next";
import { CollectionsGrid } from "@/components/home/collections-showcase";
import { ShopHero } from "@/components/shop/shop-hero";

export const metadata: Metadata = {
  title: "Collections",
  description: "Nos collections : Hommes, Femmes, Packs et Accessoires.",
  alternates: { canonical: "/collections" },
};

export default function CollectionsPage() {
  return (
    <>
      <ShopHero eyebrow="Collections" title="Nos collections" description="Hommes, Femmes, Packs et Accessoires : trouvez la pièce qui vous ressemble." crumbs={[{ label: "Collections" }]} />
      <div className="container-luxe pt-10 pb-24 md:pt-14">
        <CollectionsGrid />
      </div>
    </>
  );
}

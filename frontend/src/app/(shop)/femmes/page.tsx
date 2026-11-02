import type { Metadata } from "next";
import { Suspense } from "react";
import { Listing } from "@/components/shop/listing";
import { ListingSkeleton } from "@/components/shop/listing-skeleton";
import { ShopHero } from "@/components/shop/shop-hero";

export const metadata: Metadata = {
  title: "Femmes",
  description: "Montres, sacs, porte-monnaie et accessoires pensés pour elle.",
  alternates: { canonical: "/femmes" },
};

export default function FemmesPage(props: PageProps<"/femmes">) {
  return (
    <>
      <ShopHero eyebrow="Pour elle" title="Femmes" description="Montres, sacs, porte-monnaie et accessoires pensés pour elle." crumbs={[{ label: "Femmes" }]} />
      <div className="container-luxe pt-10 pb-24 md:pt-14">
        <Suspense fallback={<ListingSkeleton />}>
          <Listing pathname="/femmes" base={{ gender: "women" }} searchParams={props.searchParams} />
        </Suspense>
      </div>
    </>
  );
}

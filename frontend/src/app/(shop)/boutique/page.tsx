import type { Metadata } from "next";
import { Suspense } from "react";
import { Listing } from "@/components/shop/listing";
import { ListingSkeleton } from "@/components/shop/listing-skeleton";
import { ShopHero } from "@/components/shop/shop-hero";

export const metadata: Metadata = {
  title: "La boutique",
  description: "Montres, sacs, portefeuilles, ceintures, lunettes, casquettes et packs cadeaux.",
  alternates: { canonical: "/boutique" },
};

export default function BoutiquePage(props: PageProps<"/boutique">) {
  return (
    <>
      <ShopHero eyebrow="Toutes nos pièces" title="La boutique" description="Montres, sacs, portefeuilles, ceintures, lunettes, casquettes et packs cadeaux." crumbs={[{ label: "La boutique" }]} />
      <div className="container-luxe pt-10 pb-24 md:pt-14">
        <Suspense fallback={<ListingSkeleton />}>
          <Listing pathname="/boutique" base={{}} searchParams={props.searchParams} showGender />
        </Suspense>
      </div>
    </>
  );
}

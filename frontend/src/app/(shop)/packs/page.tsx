import type { Metadata } from "next";
import { Suspense } from "react";
import { Listing } from "@/components/shop/listing";
import { ListingSkeleton } from "@/components/shop/listing-skeleton";
import { ShopHero } from "@/components/shop/shop-hero";

export const metadata: Metadata = {
  title: "Packs cadeaux",
  description: "Plusieurs pièces assorties, réunies pour faire plaisir sans hésiter.",
  alternates: { canonical: "/packs" },
};

export default function PacksPage(props: PageProps<"/packs">) {
  return (
    <>
      <ShopHero eyebrow="Prêts à offrir" title="Packs cadeaux" description="Plusieurs pièces assorties, réunies pour faire plaisir sans hésiter." crumbs={[{ label: "Packs cadeaux" }]} />
      <div className="container-luxe pt-10 pb-24 md:pt-14">
        <Suspense fallback={<ListingSkeleton />}>
          <Listing pathname="/packs" base={{ type: "pack" }} searchParams={props.searchParams} showGender showCategories={false} />
        </Suspense>
      </div>
    </>
  );
}

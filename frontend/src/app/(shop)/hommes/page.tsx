import type { Metadata } from "next";
import { Suspense } from "react";
import { Listing } from "@/components/shop/listing";
import { ListingSkeleton } from "@/components/shop/listing-skeleton";
import { ShopHero } from "@/components/shop/shop-hero";

export const metadata: Metadata = {
  title: "Hommes",
  description: "Montres, portefeuilles, ceintures et accessoires pensés pour lui.",
  alternates: { canonical: "/hommes" },
};

export default function HommesPage(props: PageProps<"/hommes">) {
  return (
    <>
      <ShopHero eyebrow="Pour lui" title="Hommes" description="Montres, portefeuilles, ceintures et accessoires pensés pour lui." crumbs={[{ label: "Hommes" }]} />
      <div className="container-luxe pt-10 pb-24 md:pt-14">
        <Suspense fallback={<ListingSkeleton />}>
          <Listing pathname="/hommes" base={{ gender: "men" }} searchParams={props.searchParams} />
        </Suspense>
      </div>
    </>
  );
}

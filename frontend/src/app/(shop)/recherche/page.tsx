import type { Metadata } from "next";
import { Suspense } from "react";
import { Listing } from "@/components/shop/listing";
import { ListingSkeleton } from "@/components/shop/listing-skeleton";
import { ShopHero, ShopHeroSkeleton } from "@/components/shop/shop-hero";

export const metadata: Metadata = { title: "Recherche", robots: { index: false, follow: true } };

async function SearchTitle({ searchParams }: { searchParams: PageProps<"/recherche">["searchParams"] }) {
  const q = (await searchParams).q;
  const term = Array.isArray(q) ? q[0] : q;
  return <ShopHero eyebrow="Recherche" title={term ? `« ${term} »` : "Rechercher"} crumbs={[{ label: "Recherche" }]} />;
}

export default function SearchPage(props: PageProps<"/recherche">) {
  return (
    <>
      <Suspense fallback={<ShopHeroSkeleton />}>
        <SearchTitle searchParams={props.searchParams} />
      </Suspense>
      <div className="container-luxe pt-10 pb-24 md:pt-14">
        <Suspense fallback={<ListingSkeleton />}>
          <Listing pathname="/recherche" base={{}} searchParams={props.searchParams} showGender emptyTitle="Aucun résultat" emptyDescription="Vérifiez l’orthographe ou essayez un terme plus général : « montre », « sac », « pack »…" />
        </Suspense>
      </div>
    </>
  );
}

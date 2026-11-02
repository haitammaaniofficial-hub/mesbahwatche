import type { Metadata } from "next";
import { WishlistPage } from "@/components/account/wishlist-page";
import { PageHeader } from "@/components/shop/page-header";

export const metadata: Metadata = { title: "Mes favoris", robots: { index: false } };

export default function Page() {
  return (
    <>
      <PageHeader eyebrow="Favoris" title="Vos coups de cœur" crumbs={[{ label: "Favoris" }]} />
      <div className="container-luxe pb-24">
        <WishlistPage />
      </div>
    </>
  );
}

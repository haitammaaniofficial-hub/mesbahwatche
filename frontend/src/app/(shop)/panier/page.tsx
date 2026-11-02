import type { Metadata } from "next";
import { CartPage } from "@/components/cart/cart-page";
import { PageHeader } from "@/components/shop/page-header";
import { getSettings } from "@/lib/api/catalog";

export const metadata: Metadata = { title: "Panier", robots: { index: false } };

export default async function Page() {
  const settings = await getSettings();
  return (
    <>
      <PageHeader title="Votre panier" crumbs={[{ label: "Panier" }]} />
      <div className="container-luxe pb-24">
        <CartPage trio={settings["offer.trio_enabled"] !== false} />
      </div>
    </>
  );
}

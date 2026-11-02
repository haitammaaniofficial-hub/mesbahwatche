import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderConfirmation } from "@/components/checkout/order-confirmation";
import { Skeleton } from "@/components/ui/skeleton";
import { getHome, getSettings } from "@/lib/api/catalog";

export const metadata: Metadata = { title: "Commande confirmée", robots: { index: false } };

export default async function ConfirmationPage() {
  const [settings, home] = await Promise.all([getSettings(), getHome().catch(() => null)]);
  return (
    <div className="container-luxe py-12 md:py-20">
      <Suspense fallback={<Skeleton className="mx-auto h-96 max-w-3xl" />}>
        <OrderConfirmation
          trust={{
            deliveryDelay: settings["shipping.delivery_delay"] ?? null,
            exchangeHours: settings["policy.exchange_window_hours"] ?? null,
            whatsapp: settings["contact.whatsapp"] ?? null,
            instagram: settings["social.instagram"] ?? null,
            trioEnabled: settings["offer.trio_enabled"] !== false,
            reviews: home?.reviews ?? [],
            reviewStats: home?.review_stats ?? null,
          }}
        />
      </Suspense>
    </div>
  );
}

import type { Metadata } from "next";
import { CheckoutFlow } from "@/components/checkout/checkout-flow";
import { getCheckoutOptions, getHome, getSettings } from "@/lib/api/catalog";

export const metadata: Metadata = { title: "Commande", robots: { index: false } };

export default async function CheckoutPage() {
  const [options, settings, home] = await Promise.all([
    getCheckoutOptions(),
    getSettings(),
    // Reviews are reassurance only; the checkout must never fail because of them.
    getHome().catch(() => null),
  ]);

  return (
    <CheckoutFlow
      options={options}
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
  );
}

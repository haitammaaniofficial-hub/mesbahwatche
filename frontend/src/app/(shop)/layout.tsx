import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { ConsentAndAnalytics } from "@/components/layout/consent";
import { Footer } from "@/components/layout/footer";
import { Header, HeaderFallback } from "@/components/layout/header";
import { WhatsAppFloat } from "@/components/layout/whatsapp-float";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { Suspense } from "react";
import { getCheckoutOptions, getSettings } from "@/lib/api/catalog";
import { currentYear } from "@/lib/time";

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const [settings, options, year] = await Promise.all([
    getSettings(),
    // The footer only uses this to mention cash on delivery; never let it break the layout.
    getCheckoutOptions().catch(() => null),
    currentYear(),
  ]);

  return (
    <>
      {settings["announcement.enabled"] && <AnnouncementBar settings={settings} />}
      <Suspense fallback={<HeaderFallback />}>
        <Header />
      </Suspense>
      <main id="contenu" className="min-h-[60vh]">
        {children}
      </main>
      <Footer settings={settings} payments={options?.payment_methods ?? []} year={year} />
      <Suspense>
        <CartDrawer
          trio={settings["offer.trio_enabled"] !== false}
          reassurance={{
            deliveryDelay: settings["shipping.delivery_delay"] ?? null,
            exchangeHours: settings["policy.exchange_window_hours"] ?? null,
            cod: options?.payment_methods.some((p) => p.code === "cod") ?? false,
          }}
        />
        <WhatsAppFloat phone={settings["contact.whatsapp"]} instagram={settings["social.instagram"]} />
      </Suspense>
      <ConsentAndAnalytics />
    </>
  );
}

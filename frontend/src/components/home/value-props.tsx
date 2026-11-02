import { Gift, RefreshCcw, Truck, Wallet } from "lucide-react";
import Link from "next/link";
import type { ComponentType, SVGProps } from "react";
import { WhatsAppColorIcon } from "@/components/layout/social-icons";
import { cn } from "@/lib/cn";
import type { PaymentMethod, PublicSettings } from "@/lib/types";

export type TrustItem = { icon: ComponentType<SVGProps<SVGSVGElement>>; title: string; text: string; href: string };

/** Only states policies that are configured in the store settings. */
export function trustItems(settings: PublicSettings, payments: PaymentMethod[]): TrustItem[] {
  return [
    settings["shipping.delivery_delay"] && {
      icon: Truck,
      title: `Livraison en ${settings["shipping.delivery_delay"]}`,
      text: "Expédition rapide de votre commande.",
      href: "/livraison-paiement",
    },
    payments.some((p) => p.code === "cod") && {
      icon: Wallet,
      title: "Paiement à la livraison",
      text: "Vous réglez à la réception.",
      href: "/livraison-paiement",
    },
    settings["policy.exchange_window_hours"] && {
      icon: RefreshCcw,
      title: `Échange sous ${settings["policy.exchange_window_hours"]} h`,
      text: "Selon nos conditions d’échange.",
      href: "/retours-echanges",
    },
    { icon: Gift, title: "Prêt à offrir", text: "Coffrets et packs pensés pour faire plaisir.", href: "/packs" },
    settings["contact.whatsapp"] && {
      icon: WhatsAppColorIcon,
      title: "Conseil sur WhatsApp",
      text: "Une question ? Écrivez-nous.",
      href: "/contact",
    },
  ].filter(Boolean) as TrustItem[];
}

export function ValueProps({
  settings,
  payments,
  className,
}: {
  settings: PublicSettings;
  payments: PaymentMethod[];
  className?: string;
}) {
  const items = trustItems(settings, payments);

  return (
    <section aria-label="Nos engagements" className={cn("rounded-2xl border border-border bg-surface-2/50", className)}>
      <ul className="grid grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-border">
        {items.slice(0, 4).map(({ icon: Icon, title, text, href }) => (
          <li key={title}>
            <Link
              href={href}
              className="group flex h-full flex-col items-center gap-2.5 px-3 py-5 text-center sm:flex-row sm:gap-3 sm:px-5 sm:text-left lg:py-4"
            >
              <span className="grid size-9 shrink-0 place-items-center bg-accent/10 text-accent">
                <Icon className="size-4" strokeWidth={1.5} aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm leading-tight font-medium group-hover:underline group-hover:underline-offset-4">{title}</span>
                <span className="mt-1 block text-xs leading-snug text-muted">{text}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

"use client";

import { usePathname } from "next/navigation";
import { InstagramIcon, WhatsAppIcon } from "@/components/layout/social-icons";
import { cn } from "@/lib/cn";
import { whatsappLink } from "@/lib/format";

// Instagram's official logo gradient.
const INSTAGRAM_GRADIENT =
  "radial-gradient(circle at 30% 107%, #fdf497 0%, #fdf497 5%, #fd5949 45%, #d6249f 60%, #285aeb 90%)";

const BUTTON =
  "flex size-13 items-center justify-center rounded-full text-white shadow-lg transition-transform hover:scale-105";

export function WhatsAppFloat({ phone, instagram }: { phone?: string | null; instagram?: string | null }) {
  const pathname = usePathname();
  const href = whatsappLink(phone, "Bonjour Mesbah Watches, j’ai une question.");
  if ((!href && !instagram) || pathname.startsWith("/commande") || pathname.startsWith("/produit")) return null;

  return (
    // On /offres the mobile offer bar takes the bottom edge, so the buttons sit above it.
    <div className={cn("fixed right-5 bottom-5 z-30 flex flex-col gap-3", pathname === "/offres" && "max-md:bottom-24")}>
      {instagram && (
        <a
          href={instagram}
          target="_blank"
          rel="noopener noreferrer"
          className={BUTTON}
          style={{ background: INSTAGRAM_GRADIENT }}
          aria-label="Nous suivre sur Instagram"
        >
          <InstagramIcon className="size-7" strokeWidth={2} />
        </a>
      )}
      {href && (
        <a href={href} target="_blank" rel="noopener noreferrer" className={cn(BUTTON, "bg-[#25d366]")} aria-label="Nous contacter sur WhatsApp">
          <WhatsAppIcon className="size-7" />
        </a>
      )}
    </div>
  );
}

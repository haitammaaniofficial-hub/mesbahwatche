"use client";

import { Heart, User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { Dialog } from "@/components/ui/dialog";
import { cn } from "@/lib/cn";
import { MAIN_NAV } from "@/lib/site";
import { ThemeToggle } from "./theme-toggle";

export function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const pathname = usePathname();
  useEffect(() => {
    onClose();
    // close on navigation
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return (
    <Dialog open={open} onClose={onClose} title="Menu" side="left">
      <nav aria-label="Navigation mobile" className="flex h-full flex-col px-6 py-6">
        <ul className="space-y-1">
          <li>
            <Link href="/" className="block py-2.5 font-sans text-base font-medium">Accueil</Link>
          </li>
          {MAIN_NAV.map((item) => {
            const promo = item.href === "/offres";
            return (
              <li key={item.href}>
                <Link href={item.href} className={cn("block py-2.5 font-sans text-base font-medium", promo && "text-danger")}>
                  {item.label}
                  {promo && (
                    <span aria-hidden className="ml-1.5">
                      🔥
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="mt-4 space-y-1 border-t border-border pt-4 text-sm">
          <Link href="/compte" className="flex items-center gap-3 py-2"><User className="size-4" strokeWidth={1.5} /> Mon compte</Link>
          <Link href="/favoris" className="flex items-center gap-3 py-2"><Heart className="size-4" strokeWidth={1.5} /> Mes favoris</Link>
          <div className="flex items-center gap-3 py-2">
            <ThemeToggle className="flex size-8 items-center justify-center rounded-full border border-border" /> Apparence
          </div>
        </div>
      </nav>
    </Dialog>
  );
}

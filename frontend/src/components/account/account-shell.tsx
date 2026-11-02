"use client";

import { Heart, LogOut, MapPin, Package, Settings, User } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/cn";
import { useSession } from "@/stores/session";

const NAV = [
  { href: "/compte", label: "Tableau de bord", icon: User },
  { href: "/compte/commandes", label: "Mes commandes", icon: Package },
  { href: "/compte/adresses", label: "Mes adresses", icon: MapPin },
  { href: "/favoris", label: "Mes favoris", icon: Heart },
  { href: "/compte/parametres", label: "Paramètres", icon: Settings },
];

export function AccountShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, status, load, logout } = useSession();

  useEffect(() => {
    load().then((u) => {
      if (!u) router.replace(`/compte/connexion?redirect=${encodeURIComponent(pathname)}`);
    });
  }, [load, router, pathname]);

  return (
    <div className="container-luxe grid grid-cols-1 gap-6 py-8 md:gap-10 md:py-16 lg:grid-cols-[15rem_1fr] lg:gap-16">
      {/* min-w-0 lets the tab row scroll instead of widening the grid column past the screen. */}
      <aside className="min-w-0">
        <p className="eyebrow text-accent">Mon compte</p>
        <p className="mt-2 font-display text-2xl">{user ? `Bonjour ${user.name.split(" ")[0]}` : " "}</p>
        <nav aria-label="Espace client" className="scrollbar-none -mx-(--gutter) mt-4 flex gap-1 overflow-x-auto px-(--gutter) [mask-image:linear-gradient(to_right,black_85%,transparent)] md:mt-6 lg:mx-0 lg:flex-col lg:px-0 lg:[mask-image:none]">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = href === "/compte" ? pathname === href : pathname.startsWith(href);
            return (
              <Link key={href} href={href} aria-current={active ? "page" : undefined} className={cn("flex shrink-0 items-center gap-3 rounded-lg px-4 py-2.5 text-sm transition-colors", active ? "bg-fg text-bg" : "text-muted hover:bg-surface-2 hover:text-fg")}>
                <Icon className="size-4" strokeWidth={1.5} /> {label}
              </Link>
            );
          })}
          <button
            type="button"
            onClick={async () => {
              await logout();
              router.replace("/");
            }}
            className="flex shrink-0 items-center gap-3 rounded-lg px-4 py-2.5 text-sm text-muted hover:bg-surface-2 hover:text-fg"
          >
            <LogOut className="size-4" strokeWidth={1.5} /> Déconnexion
          </button>
        </nav>
      </aside>
      <div className="min-w-0">{status === "authenticated" ? children : <Skeleton className="h-80 w-full" />}</div>
    </div>
  );
}

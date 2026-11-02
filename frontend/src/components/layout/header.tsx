"use client";

import { Heart, Menu, Search, ShoppingCart, User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { useHydrated } from "@/lib/use-hydrated";
import { MAIN_NAV } from "@/lib/site";
import { useCart } from "@/stores/cart";
import { useWishlist } from "@/stores/wishlist";
import { Logo } from "./logo";
import { MobileMenu } from "./mobile-menu";
import { SearchOverlay } from "./search-overlay";
import { ThemeToggle } from "./theme-toggle";

// A flat full-width bar at every size. Phones (< md) keep it to menu, search, logo, account and
// cart; md and up add the links, search field and extras.
const shell =
  "sticky top-0 z-40 border-b border-border bg-surface transition-shadow duration-500 ease-luxe";
// Equal side columns keep the logo dead center whatever each side holds.
const bar =
  "container-luxe grid h-16 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 sm:h-20 md:gap-3 lg:h-24 lg:gap-6";
// Same icon buttons on every screen: square, no hover fill, 20px glyphs.
const iconBtn = "relative flex size-11 shrink-0 cursor-pointer items-center justify-center text-fg";
const icon = "size-5";
const logoSize = "h-12 md:h-14 lg:h-[3.75rem]";

function CountBadge({ count }: { count: number }) {
  if (!count) return null;
  return (
    <span className="bg-accent absolute top-0 right-0 flex size-[1.125rem] items-center justify-center rounded-full text-[0.625rem] font-semibold text-white">
      {count > 99 ? "99+" : count}
    </span>
  );
}

export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const hydrated = useHydrated();
  const cartCount = useCart((s) => s.cart?.item_count ?? 0);
  const openCart = useCart((s) => s.openDrawer);
  const wishCount = useWishlist((s) => s.ids.length);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <header className={cn(shell, scrolled && "shadow-[0_8px_24px_-16px_rgb(0_0_0/0.35)]")}>
        <div className={bar}>
          <div className="flex min-w-0 items-center gap-1 md:gap-0.5">
            <button
              type="button"
              className={cn(iconBtn, "xl:hidden")}
              onClick={() => setMenuOpen(true)}
              aria-label="Ouvrir le menu"
            >
              <Menu className="size-6" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              className={cn(iconBtn, "xl:hidden")}
              onClick={() => setSearchOpen(true)}
              aria-label="Rechercher"
            >
              <Search className={icon} strokeWidth={1.5} />
            </button>

            {/* Below xl the links don't fit beside a centered logo, so they live in the menu drawer. */}
            <nav aria-label="Navigation principale" className="hidden xl:block">
              <ul className="flex items-center gap-4 2xl:gap-6">
                {MAIN_NAV.map((item) => {
                  const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                  const promo = item.href === "/offres";
                  return (
                    <li key={item.href} className="shrink-0">
                      <Link
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "after:bg-accent relative py-2 font-sans text-sm transition-colors after:absolute after:inset-x-0 after:-bottom-1 after:h-0.5 after:origin-left after:rounded-full after:transition-transform after:duration-300 2xl:text-[0.9375rem]",
                          active
                            ? "font-semibold after:scale-x-100"
                            : "after:scale-x-0 hover:after:scale-x-100",
                          promo
                            ? "text-danger font-medium"
                            : active
                              ? "text-fg"
                              : "text-muted hover:text-fg",
                        )}
                      >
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
            </nav>
          </div>

          <Logo className={cn("shrink-0", logoSize)} />

          <div className="flex min-w-0 items-center justify-end gap-1 md:gap-1 xl:gap-2">
            {/* Looks like a field so shoppers see search at a glance; opens the live-suggestion overlay. */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="group border-border bg-bg/60 hover:border-fg/40 mr-2 hidden h-11 w-64 cursor-pointer items-center justify-between gap-3 rounded-full border px-5 text-left transition-colors xl:flex"
            >
              <span className="text-muted group-hover:text-fg truncate font-sans text-sm transition-colors">
                Rechercher une montre…
              </span>
              <Search className="text-muted size-[1.1rem] shrink-0" strokeWidth={1.5} />
            </button>

            <ThemeToggle className={cn(iconBtn, "hidden md:flex")} iconClassName={icon} />
            <Link
              href="/favoris"
              className={cn(iconBtn, "hidden md:flex")}
              aria-label={`Favoris (${hydrated ? wishCount : 0})`}
            >
              <Heart className={icon} strokeWidth={1.5} />
              {hydrated && <CountBadge count={wishCount} />}
            </Link>
            <Link href="/compte" className={iconBtn} aria-label="Mon compte">
              <User className={icon} strokeWidth={1.5} />
            </Link>
            <button
              type="button"
              className={iconBtn}
              onClick={openCart}
              aria-label={`Panier (${cartCount} article${cartCount > 1 ? "s" : ""})`}
            >
              <ShoppingCart className={icon} strokeWidth={1.5} />
              {/* Always shown, even at 0, so the cart reads as a live counter. */}
              <span className="bg-accent absolute top-0 right-0 flex size-[1.125rem] items-center justify-center rounded-full text-[0.625rem] font-semibold text-white">
                {hydrated ? (cartCount > 99 ? "99+" : cartCount) : 0}
              </span>
            </button>
          </div>
        </div>
      </header>

      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}

/** Static placeholder with identical geometry, used while the header hydrates on dynamic routes. */
export function HeaderFallback() {
  return (
    <header className={shell}>
      <div className={bar}>
        <span />
        <Logo className={cn("shrink-0", logoSize)} />
        <span />
      </div>
    </header>
  );
}

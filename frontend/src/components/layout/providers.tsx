"use client";

import { ThemeProvider } from "next-themes";
import { useEffect, type ReactNode } from "react";
import { Toaster } from "sonner";
import { captureAttribution } from "@/lib/analytics";
import { useCart } from "@/stores/cart";
import { useSession } from "@/stores/session";
import { useWishlist } from "@/stores/wishlist";

function Bootstrap() {
  const loadSession = useSession((s) => s.load);
  const loadCart = useCart((s) => s.load);
  const syncWishlist = useWishlist((s) => s.sync);

  useEffect(() => {
    // The back-office has its own session; no storefront cart or tracking there.
    if (window.location.pathname.startsWith("/admin")) return;
    captureAttribution();
    loadCart();
    loadSession().then((user) => {
      if (user) syncWishlist();
    });
  }, [loadCart, loadSession, syncWishlist]);

  return null;
}

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
      {children}
      <Bootstrap />
      <Toaster
        position="top-center"
        toastOptions={{
          classNames: {
            toast: "!rounded-xl !border-border !bg-surface !text-fg !shadow-xl",
            description: "!text-muted",
          },
        }}
      />
    </ThemeProvider>
  );
}

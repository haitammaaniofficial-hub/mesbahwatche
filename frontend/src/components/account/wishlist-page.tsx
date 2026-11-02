"use client";

import { Heart } from "lucide-react";
import { useEffect, useState } from "react";
import { ProductCard } from "@/components/product/product-card";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ProductGridSkeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api/client";
import { useHydrated } from "@/lib/use-hydrated";
import type { ProductCard as ProductCardType } from "@/lib/types";
import { useWishlist } from "@/stores/wishlist";

export function WishlistPage() {
  const hydrated = useHydrated();
  const ids = useWishlist((s) => s.ids);
  const [fetched, setFetched] = useState<{ key: string; products: ProductCardType[] } | null>(null);
  const key = ids.join(",");

  useEffect(() => {
    if (!hydrated || !key) return;
    api
      .get<{ data: ProductCardType[] }>(`/products/by-ids?ids=${key}`)
      .then((r) => {
        const order = key.split(",").map(Number);
        setFetched({ key, products: [...r.data].sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id)) });
      })
      .catch(() => setFetched({ key, products: [] }));
  }, [hydrated, key]);

  const products = !hydrated ? null : !key ? [] : fetched?.products ?? null;
  if (products === null) return <ProductGridSkeleton count={4} />;
  const visible = products.filter((p) => ids.includes(p.id));
  if (!visible.length) {
    return <EmptyState icon={Heart} title="Aucun favori pour le moment" description="Touchez le cœur sur un produit pour le retrouver ici." action={<ButtonLink href="/boutique">Explorer la boutique</ButtonLink>} />;
  }
  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-6 md:gap-x-6 md:gap-y-10 lg:grid-cols-3">
      {visible.map((p) => (
        <li key={p.id}>
          <ProductCard product={p} removable />
        </li>
      ))}
    </ul>
  );
}

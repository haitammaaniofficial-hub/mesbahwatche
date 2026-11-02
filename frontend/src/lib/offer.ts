import type { ProductCard } from "@/lib/types";

/* The 1+1=3 offer, client-side preview. The API (PricingService) is the source of truth for totals. */

export type Trio = { items: ProductCard[]; freeIndex: number; total: number; free: number };

export const GIFT = 2;

/** Moves the cheapest item into the gift slot (the 3rd), as the offer makes the cheapest one free. */
export function cheapestAsGift<T extends { price: number } | null>(items: T[]): T[] {
  if (items.some((item) => item === null)) return items;
  const prices = items.map((item) => item!.price);
  const cheapest = prices.lastIndexOf(Math.min(...prices));
  if (cheapest === GIFT) return items;
  return items.map((item, i) => (i === GIFT ? items[cheapest] : i === cheapest ? items[GIFT] : item));
}

export function buildTrios(products: ProductCard[]): Trio[] {
  const seen = new Set<number>();
  const pool = products.filter((p) => {
    if (seen.has(p.id) || p.price === null || !p.image || !p.in_stock) return false;
    seen.add(p.id);
    return true;
  });
  if (pool.length < 3) return [];
  // Interleave so each example mixes different picks rather than neighbours.
  const step = Math.ceil(pool.length / 3);
  const count = Math.min(step, 6);
  const trios: Trio[] = [];
  for (let i = 0; i < count; i++) {
    const picked = [pool[i], pool[(i + step) % pool.length], pool[(i + 2 * step) % pool.length]];
    if (new Set(picked.map((p) => p.id)).size < 3) continue;
    const items = cheapestAsGift(picked.map((p) => ({ product: p, price: p.price ?? 0 }))).map((x) => x.product);
    const prices = items.map((p) => p.price ?? 0);
    trios.push({ items, freeIndex: GIFT, total: prices.reduce((a, b) => a + b, 0), free: prices[GIFT] });
  }
  return trios;
}

/** Mirrors PricingService: units ranked dearest first, every third one is free. Returns the free amount. */
export function trioSavings(prices: number[]): number {
  return [...prices].sort((a, b) => b - a).reduce((sum, price, rank) => (rank % 3 === 2 ? sum + price : sum), 0);
}

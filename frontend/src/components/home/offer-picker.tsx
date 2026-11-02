"use client";

import { ArrowLeft, Check, CircleCheck, Gift, Plus } from "lucide-react";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { findVariant } from "@/lib/variants";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api/client";
import { cn } from "@/lib/cn";
import { formatMoney } from "@/lib/format";
import type { Category, Paginated, Product, ProductCard } from "@/lib/types";

export type TrioPick = { product: ProductCard; variantId: number; variantName: string | null; price: number };

/** What a filled slot needs: a TrioPick, or an item already in the cart. */
export type PickedSlot = { product: { id: number; name: string; image: { url: string } | null }; price: number };

export const ORDINALS = ["1er", "2ème", "3ème"] as const;
const ORDINAL_WORDS = ["premier", "deuxième", "troisième"] as const;

/**
 * Drawer where the visitor fills the 1+1=3 trio without leaving the home
 * page: category chips, a product grid, and an option step for products
 * with several variants. It stays open between picks and closes on the third.
 */
export function OfferPicker({
  open,
  slot,
  picks,
  onClose,
  onPick,
  onSlotChange,
  busy = false,
  added,
}: {
  open: boolean;
  slot: number;
  picks: (PickedSlot | null)[];
  onClose: () => void;
  onPick: (pick: TrioPick) => void;
  onSlotChange: (slot: number) => void;
  /** A pick is being saved (e.g. added to the cart): choices are disabled meanwhile. */
  busy?: boolean;
  /** Name of the piece just added to the cart, confirmed at the top. */
  added?: string | null;
}) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [category, setCategory] = useState("");
  const [products, setProducts] = useState<ProductCard[] | null>(null);
  const [detail, setDetail] = useState<Product | null>(null);
  const [loadingSlug, setLoadingSlug] = useState<string | null>(null);
  const cache = useRef(new Map<string, ProductCard[]>());

  useEffect(() => {
    if (!open || categories.length) return;
    api
      .get<Category[]>("/categories")
      .then((all) => setCategories(all.filter((c) => c.parent_id === null && (c.products_count ?? 0) > 0)))
      .catch(() => {});
  }, [open, categories.length]);

  useEffect(() => {
    if (!open) return;
    const cached = cache.current.get(category);
    if (cached) {
      setProducts(cached);
      return;
    }
    let cancelled = false;
    setProducts(null);
    const params = new URLSearchParams({ in_stock: "1", per_page: "48", sort: "best_selling" });
    if (category) params.set("category", category);
    api
      .get<Paginated<ProductCard>>(`/products?${params}`)
      .then((res) => {
        const list = res.data.filter((p) => p.price !== null && p.in_stock);
        cache.current.set(category, list);
        if (!cancelled) setProducts(list);
      })
      .catch(() => !cancelled && setProducts([]));
    return () => {
      cancelled = true;
    };
  }, [open, category]);

  // Each new slot (or reopening) starts from the product list, not a previous option step.
  function pick(value: TrioPick) {
    setDetail(null);
    onPick(value);
  }

  function close() {
    setDetail(null);
    onClose();
  }

  function changeSlot(next: number) {
    setDetail(null);
    onSlotChange(next);
  }

  async function choose(product: ProductCard) {
    if (product.variants_count <= 1 && product.default_variant_id !== null) {
      pick({ product, variantId: product.default_variant_id, variantName: null, price: product.price ?? 0 });
      return;
    }
    setLoadingSlug(product.slug);
    try {
      setDetail(await api.get<Product>(`/products/${product.slug}`));
    } finally {
      setLoadingSlug(null);
    }
  }

  const filled = picks.filter(Boolean).length;
  // Items at or under this price end up as the free gift (the cheapest of the three).
  const others = picks.filter((p, i) => i !== slot && p !== null) as PickedSlot[];
  const giftMax = others.length === 2 ? Math.min(...others.map((p) => p.price)) : slot === 2 ? Infinity : -Infinity;
  const hint =
    giftMax > -Infinity
      ? "Les articles à 0 MAD vous sont offerts"
      : filled === 0
        ? "Le moins cher des trois vous sera offert"
        : "Encore 2 articles et le moins cher est offert";

  return (
    <Dialog open={open} onClose={close} title={slot === 2 ? "Choisissez votre cadeau offert" : `Choisissez votre ${ORDINAL_WORDS[slot]} article`} side="right">
      <div className="sticky top-0 z-10 border-b border-border bg-surface/95 px-6 pt-4 pb-3 backdrop-blur">
        {added && (
          <p role="status" className="mb-3 flex items-center gap-2 rounded-lg bg-success/10 px-3 py-2 text-xs">
            <CircleCheck className="size-4 shrink-0 text-success" strokeWidth={2} aria-hidden="true" />
            <span className="min-w-0 truncate">
              <strong className="font-semibold">{added}</strong> ajouté à votre panier
            </span>
          </p>
        )}
        <Stepper picks={picks} slot={slot} onSlotChange={changeSlot} />
        <p className="mt-3 text-center text-xs text-muted">{hint}</p>
        {!detail && categories.length > 0 && (
          <div className="scrollbar-none -mx-6 mt-3 flex gap-2 overflow-x-auto px-6">
            {[{ slug: "", name: "Tout" }, ...categories].map((c) => (
              <button
                key={c.slug}
                type="button"
                aria-pressed={category === c.slug}
                onClick={() => setCategory(c.slug)}
                className={cn(
                  "h-9 shrink-0 border px-4 text-xs whitespace-nowrap transition-colors",
                  category === c.slug ? "border-fg bg-fg text-bg" : "border-border hover:border-fg",
                )}
              >
                {c.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {detail ? (
        <VariantStep product={detail} giftMax={giftMax} busy={busy} onBack={() => setDetail(null)} onPick={pick} />
      ) : (
        <ul className="grid grid-cols-2 gap-x-3 gap-y-5 p-6">
          {products === null
            ? Array.from({ length: 6 }, (_, i) => (
                <li key={i}>
                  <Skeleton className="aspect-square" />
                  <Skeleton className="mt-2 h-3 w-3/4" />
                </li>
              ))
            : products.map((p) => {
                const chosen = picks.some((pick) => pick?.product.id === p.id);
                return (
                  <li key={p.id}>
                    <button type="button" onClick={() => choose(p)} disabled={busy || loadingSlug !== null} className="group block w-full text-left disabled:opacity-60">
                      <span className={cn("relative block aspect-square overflow-hidden rounded-lg bg-surface-2", chosen && "ring-2 ring-accent")}>
                        {p.image && <Image src={p.image.url} alt="" fill sizes="(min-width: 448px) 200px, 45vw" quality={70} className="object-cover transition-transform duration-500 ease-luxe group-hover:scale-105" />}
                        <span
                          className={cn(
                            "absolute right-2 bottom-2 flex size-9 items-center justify-center shadow-md transition-transform group-hover:scale-110",
                            chosen ? "bg-accent text-white" : "bg-surface text-fg",
                          )}
                        >
                          {loadingSlug === p.slug ? <span className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" /> : chosen ? <Check className="size-4" /> : <Plus className="size-4" />}
                        </span>
                      </span>
                      <span className="mt-2 line-clamp-1 text-center text-sm font-medium" title={p.name}>{p.name}</span>
                      {(p.price ?? 0) <= giftMax ? (
                        <span className="flex flex-wrap items-baseline justify-center gap-x-1.5 text-sm">
                          <span className="font-semibold text-accent">{formatMoney(0)}</span>
                          <span className="text-xs text-subtle line-through">{formatMoney(p.price)}</span>
                          <span className="flex items-center gap-1 text-[0.6875rem] font-semibold uppercase tracking-[0.1em] text-accent">
                            <Gift className="size-3" strokeWidth={2} aria-hidden="true" /> Offert
                          </span>
                        </span>
                      ) : (
                        <span className="block text-center text-sm text-muted">
                          {p.has_price_range && "Dès "}
                          {formatMoney(p.price)}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
          {products?.length === 0 && <li className="col-span-2 py-10 text-center text-sm text-muted">Aucun article disponible dans cette catégorie.</li>}
        </ul>
      )}
    </Dialog>
  );
}

function Stepper({ picks, slot, onSlotChange }: { picks: (PickedSlot | null)[]; slot: number; onSlotChange: (slot: number) => void }) {
  return (
    <ol className="relative flex items-center justify-between px-2">
      <span aria-hidden="true" className="absolute inset-x-6 top-1/2 h-1 -translate-y-1/2 rounded-full bg-surface-3" />
      <span
        aria-hidden="true"
        className="absolute top-1/2 left-6 h-1 -translate-y-1/2 bg-accent transition-[width] duration-500 ease-luxe"
        style={{ width: `calc((100% - 3rem) * ${Math.min(picks.filter(Boolean).length, 2) / 2})` }}
      />
      {picks.map((pick, i) => (
        <li key={i} className="relative">
          <button
            type="button"
            onClick={() => onSlotChange(i)}
            aria-label={`Article ${i + 1}${pick ? ` : ${pick.product.name}` : ""}`}
            aria-current={slot === i ? "step" : undefined}
            className={cn(
              "relative flex size-12 items-center justify-center overflow-hidden border-2 bg-surface text-sm font-semibold transition-all",
              slot === i ? "border-accent ring-4 ring-accent/20" : pick ? "border-accent" : "border-border text-muted",
            )}
          >
            {pick?.product.image ? (
              <Image src={pick.product.image.url} alt="" fill sizes="48px" className="object-cover" />
            ) : i === 2 ? (
              <Gift className="size-5 text-accent" strokeWidth={1.75} />
            ) : (
              i + 1
            )}
          </button>
        </li>
      ))}
    </ol>
  );
}

function VariantStep({ product, giftMax, busy, onBack, onPick }: { product: Product; giftMax: number; busy: boolean; onBack: () => void; onPick: (pick: TrioPick) => void }) {
  const initial = product.variants.find((v) => v.in_stock) ?? product.variants[0];
  const [selection, setSelection] = useState<Record<string, string>>(() => ({ ...(initial?.options ?? {}) }));
  const variant = useMemo(() => (product.options.length ? findVariant(product.variants, selection) : product.variants[0]), [product, selection]);
  const image = product.images.find((img) => img.variant_id === variant?.id) ?? product.images[0] ?? product.image;
  const price = variant?.price ?? product.price ?? 0;
  const isGift = price <= giftMax;

  return (
    <div className="p-6">
      <button type="button" onClick={onBack} className="mb-4 inline-flex items-center gap-2 text-sm text-muted hover:text-fg">
        <ArrowLeft className="size-4" /> Retour aux articles
      </button>
      <div className="flex gap-4">
        <span className="relative size-24 shrink-0 overflow-hidden rounded-lg bg-surface-2">{image && <Image src={image.url} alt="" fill sizes="96px" className="object-cover" />}</span>
        <div>
          <p className="font-display text-xl leading-tight">{product.name}</p>
          {isGift ? (
            <p className="mt-1 flex flex-wrap items-baseline gap-x-2 text-sm">
              <span className="font-semibold text-accent">{formatMoney(0)}</span>
              <span className="text-subtle line-through">{formatMoney(price)}</span>
              <span className="flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.1em] text-accent">
                <Gift className="size-3.5" strokeWidth={2} aria-hidden="true" /> Cadeau offert
              </span>
            </p>
          ) : (
            <p className="mt-1 text-sm text-muted">{formatMoney(price)}</p>
          )}
        </div>
      </div>
      {product.options.map((option) => (
        <fieldset key={option.name} className="mt-6">
          <legend className="mb-3 text-sm">
            {option.name} : <span className="text-muted">{selection[option.name]}</span>
          </legend>
          <div className="flex flex-wrap gap-2">
            {option.values.map((value) => {
              const active = selection[option.name] === value;
              const candidate = findVariant(product.variants, { ...selection, [option.name]: value });
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelection((s) => ({ ...s, [option.name]: value }))}
                  className={cn(
                    "min-h-11 border px-5 text-sm transition-all",
                    active ? "border-fg bg-fg text-bg" : "border-border hover:border-fg",
                    !candidate?.in_stock && "text-subtle line-through decoration-subtle/60",
                  )}
                >
                  {value}
                  {option.name === "Emballage" && candidate && <span className={cn("ml-2 text-xs", active ? "text-bg/70" : "text-muted")}>{formatMoney(candidate.price)}</span>}
                </button>
              );
            })}
          </div>
        </fieldset>
      ))}
      <Button
        size="lg"
        variant="accent"
        className="mt-8 w-full"
        disabled={busy || !variant?.in_stock}
        onClick={() => variant && onPick({ product, variantId: variant.id, variantName: variant.name, price: variant.price })}
      >
        {variant?.in_stock === false ? "Rupture de stock" : !variant ? "Combinaison indisponible" : isGift ? "Ajouter mon cadeau offert" : "Ajouter à mon trio"}
      </Button>
    </div>
  );
}

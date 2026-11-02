"use client";

import { ChevronLeft, ChevronRight, CircleCheck, RefreshCcw, Truck, Wallet } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { CompactCountdown } from "@/components/offer/countdown";
import { InstagramColorIcon, WhatsAppColorIcon } from "@/components/layout/social-icons";
import { Button } from "@/components/ui/button";
import { QuantitySelector } from "@/components/ui/quantity";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/cn";
import { discountPercent, formatMoney, whatsappLink } from "@/lib/format";
import { SITE_URL } from "@/lib/site";
import { trioSavings } from "@/lib/offer";
import { STORY_REVIEWS } from "@/lib/story-reviews";
import { findVariant } from "@/lib/variants";
import type { PaymentMethod, Product, PublicSettings, Variant } from "@/lib/types";
import { useCart } from "@/stores/cart";
import type { TrioPick } from "@/components/home/offer-picker";
import { StickyBuyBar } from "./sticky-buy-bar";
import { TrioBuilder } from "./trio-builder";
import { WishlistButton } from "./wishlist-button";

export function ProductPurchase({
  product,
  settings,
  payments,
  highlights,
}: {
  product: Product;
  settings: PublicSettings;
  payments: PaymentMethod[];
  highlights: string[];
}) {
  const router = useRouter();
  const add = useCart((s) => s.add);
  const pending = useCart((s) => s.pending);

  const initial = product.variants.find((v) => v.in_stock) ?? product.variants[0];
  const [selection, setSelection] = useState<Record<string, string>>(() => ({ ...(initial?.options ?? {}) }));
  const [quantity, setQuantity] = useState(1);
  const [extras, setExtras] = useState<TrioPick[]>([]);
  const [pickerSlot, setPickerSlot] = useState<number | null>(null);

  const variant = useMemo(() => (product.options.length ? findVariant(product.variants, selection) : product.variants[0]), [product, selection]);
  const available = Boolean(variant?.in_stock);
  const price = variant?.price ?? product.price ?? 0;
  const compareAt = variant?.compare_at_price ?? null;
  const pct = discountPercent(price, compareAt);
  const maxQty = variant?.max_quantity ?? 1;
  const trio = settings["offer.trio_enabled"] !== false;
  // The chosen bundle, kept within what the selected variant can be ordered in.
  const qty = Math.min(quantity, Math.max(1, maxQty));
  const own: TrioPick | null = variant?.in_stock ? { product, variantId: variant.id, variantName: variant.name, price: variant.price } : null;
  const picked = trio ? extras : [];
  const savings = trio ? trioSavings([...Array.from({ length: qty }, () => price), ...picked.map((e) => e.price)]) : 0;
  const total = price * qty + picked.reduce((sum, e) => sum + e.price, 0) - savings;
  // Items in the first group of three, and so the next empty slot of the offer.
  const filled = Math.min(3, (own ? Math.min(qty, 3) : 0) + picked.length);

  useEffect(() => {
    track("view_item", { content_ids: [String(product.id)], value: product.price, currency: "MAD", item_name: product.name });
  }, [product.id, product.name, product.price]);

  /** From the sticky bar: opens the picker on the next free slot, or brings the completed offer into view. */
  function openOffer() {
    if (filled < 3) setPickerSlot(filled);
    else document.getElementById("trio-offer")?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  /** Whether choosing `value` for `option` leads to a purchasable variant. */
  function optionAvailable(option: string, value: string) {
    const v = findVariant(product.variants, { ...selection, [option]: value });
    return Boolean(v?.in_stock);
  }

  /** Adds this piece, then the extra picks of the 1+1=3 offer; the cart stays closed until the shopper opens it. */
  async function addToCart(buyNow = false) {
    if (!variant) return;
    const lines = [
      { id: variant.id, qty, name: product.name, price: variant.price },
      ...picked.map((e) => ({ id: e.variantId, qty: 1, name: e.product.name, price: e.price })),
    ];
    for (const line of lines) {
      if (!(await add(line.id, line.qty, { name: line.name, price: line.price }))) return;
    }
    setExtras([]);
    if (buyNow) router.push("/commande");
    else toast.success("Ajouté au panier", { description: product.name });
  }

  const wa = whatsappLink(
    settings["contact.whatsapp"],
    `Bonjour, je suis intéressé(e) par « ${product.name}${variant?.name ? ` — ${variant.name}` : ""} » (${formatMoney(price)}).\n${SITE_URL}/produit/${product.slug}`,
  );
  const instagram = settings["social.instagram"];
  const cod = payments.some((p) => p.code === "cod");

  return (
    <div className="space-y-6">
      {/* Price + offer */}
      <div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          {pct && compareAt && (
            <span className="text-lg text-subtle line-through tabular-nums">
              <span className="sr-only">Prix initial : </span>
              {formatMoney(compareAt)}
            </span>
          )}
          <span className="text-2xl font-semibold tabular-nums">{formatMoney(price)}</span>
          {pct && <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-semibold text-accent-strong">−{pct} %</span>}
        </div>
        <p className="mt-1 text-xs text-subtle">
          Prix TTC en dirhams marocains{trio && maxQty >= 3 && <> · ou {formatMoney(price * 2)} les 3 avec l’offre 1+1=3</>}
        </p>
      </div>

      {highlights.length > 0 && (
        <ul className="space-y-2 text-sm">
          {highlights.map((h) => (
            <li key={h} className="flex items-start gap-2.5">
              <CircleCheck className="mt-px size-[1.125rem] shrink-0 fill-accent text-surface" strokeWidth={2} aria-hidden="true" />
              <span>{h}</span>
            </li>
          ))}
        </ul>
      )}

      <SocialProof />

      {/* Offer scarcity: the monthly 1+1=3 deadline and the real remaining stock */}
      {trio && (
        <div className="flex items-center gap-3 text-[0.6875rem] font-semibold uppercase tracking-[0.16em]" aria-label="Fin de l’offre">
          <span className="h-px flex-1 bg-border" />
          <span className="flex items-center gap-2 text-center">
            Offre du mois · fin dans <CompactCountdown className="text-accent-strong" />
          </span>
          <span className="h-px flex-1 bg-border" />
        </div>
      )}

      {/* Quantity + offer: any product of the store can complete the trio */}
      {trio && (
        <TrioBuilder
          own={own}
          quantity={qty}
          maxQuantity={maxQty}
          disabled={!available}
          extras={extras}
          onQuantityChange={setQuantity}
          onExtrasChange={setExtras}
          pickerSlot={pickerSlot}
          onPickerSlotChange={setPickerSlot}
        />
      )}

      <StockLine variant={variant} />

      {product.options.map((option) => (
        <fieldset key={option.name}>
          <legend className="mb-2.5 text-sm">
            {option.name} : <span className="text-muted">{selection[option.name]}</span>
          </legend>
          <div className="flex flex-wrap gap-2">
            {option.values.map((value) => {
              const active = selection[option.name] === value;
              const ok = optionAvailable(option.name, value);
              const priced = findVariant(product.variants, { ...selection, [option.name]: value });
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelection((s) => ({ ...s, [option.name]: value }))}
                  className={cn(
                    "relative min-h-10 rounded-full border px-5 text-sm transition-all",
                    active ? "border-fg bg-fg text-bg" : "border-border hover:border-fg",
                    !ok && "text-subtle line-through decoration-subtle/60",
                  )}
                >
                  {value}
                  {option.name === "Emballage" && priced && <span className={cn("ml-2 text-xs", active ? "text-bg/70" : "text-muted")}>{formatMoney(priced.price)}</span>}
                </button>
              );
            })}
          </div>
        </fieldset>
      ))}

      {/* Checkout buttons */}
      <div id="purchase-cta" className="space-y-3">
        {!trio && (
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted">Quantité</span>
            <QuantitySelector value={qty} onChange={setQuantity} max={maxQty} disabled={!available} />
          </div>
        )}
        <Button
          size="lg"
          className="w-full rounded-full bg-linear-to-r from-gold-dark via-accent to-gold-dark text-white hover:brightness-110 dark:text-inverse"
          disabled={!available}
          loading={pending}
          onClick={() => addToCart()}
        >
          {available ? `Ajouter au panier${qty + picked.length > 1 ? ` · ${formatMoney(total)}` : ""}` : "Rupture de stock"}
        </Button>
        <Button size="lg" variant="primary" className="w-full rounded-full" disabled={!available || pending} onClick={() => addToCart(true)}>
          Commander maintenant
        </Button>
        {payments.length > 0 && (
          <ul className="flex flex-wrap items-center justify-center gap-2 pt-1" aria-label="Moyens de paiement">
            {payments.map((p) => (
              <li key={p.code} className="flex items-center gap-1.5 rounded-md border border-border bg-surface px-2.5 py-1 text-[0.6875rem] font-medium text-muted">
                <Wallet className="size-3.5 text-accent" strokeWidth={1.75} aria-hidden="true" />
                {p.label}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Favorite and contact */}
      <div className="flex gap-3">
        <WishlistButton productId={product.id} name={product.name} withLabel className="h-12 flex-1 rounded-full" />
        {wa && (
          <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full border border-border text-sm hover:border-fg">
            <WhatsAppColorIcon className="size-4" /> Une question ?
          </a>
        )}
      </div>

      {/* Trust policy */}
      <ul className="grid grid-cols-3 divide-x divide-border border-y border-border py-4 text-center">
        {settings["shipping.delivery_delay"] && (
          <TrustItem icon={<Truck className="size-5" strokeWidth={1.5} />} title="Livraison rapide" text={`En ${settings["shipping.delivery_delay"]}${cod ? ", payée à la réception" : ""}`} />
        )}
        {instagram && (
          <TrustItem
            icon={<InstagramColorIcon className="size-5" />}
            title="Vu sur Instagram"
            text={
              <a href={instagram} target="_blank" rel="noopener noreferrer" className="underline-offset-2 hover:underline">
                Nos clients en vidéo
              </a>
            }
          />
        )}
        {settings["policy.exchange_window_hours"] && (
          <TrustItem
            icon={<RefreshCcw className="size-5" strokeWidth={1.5} />}
            title={`Échange sous ${settings["policy.exchange_window_hours"]} h`}
            text={
              <Link href="/retours-echanges" className="underline-offset-2 hover:underline">
                Voir les conditions
              </Link>
            }
          />
        )}
      </ul>

      <StickyBuyBar
        name={product.name}
        image={product.images[0]?.url ?? product.image?.url ?? null}
        total={total}
        available={available}
        pending={pending}
        offer={trio ? { filled, savings } : null}
        onOffer={openOffer}
        onCheckout={() => addToCart(true)}
      />
    </div>
  );
}

function TrustItem({ icon, title, text }: { icon: React.ReactNode; title: string; text: React.ReactNode }) {
  return (
    <li className="flex flex-col items-center gap-1 px-2">
      <span className="text-accent">{icon}</span>
      <span className="text-xs font-semibold">{title}</span>
      <span className="text-[0.6875rem] leading-tight text-muted">{text}</span>
    </li>
  );
}

/** Real stock only: a pulsing warning when genuinely low, otherwise a calm "in stock". */
function StockLine({ variant }: { variant: Variant | undefined }) {
  const [label, tone] = !variant
    ? (["Cette combinaison n’est pas disponible", "muted"] as const)
    : !variant.in_stock
      ? (["Rupture de stock pour le moment", "danger"] as const)
      : variant.low_stock
        ? ([variant.low_stock === 1 ? "Dernière pièce disponible" : `Presque épuisé : plus que ${variant.low_stock} en stock`, "danger"] as const)
        : (["En stock, prêt à être expédié", "success"] as const);
  const color = { muted: "text-muted bg-subtle", danger: "text-danger bg-danger", success: "text-success bg-success" }[tone];
  const [text, dot] = color.split(" ");

  return (
    <p aria-live="polite" className={cn("flex items-center gap-2 text-sm font-medium", text)}>
      <span className="relative flex size-2" aria-hidden="true">
        {variant?.in_stock && <span className={cn("absolute inline-flex size-full rounded-full opacity-75 motion-safe:animate-ping", dot)} />}
        <span className={cn("relative inline-flex size-2 rounded-full", dot)} />
      </span>
      {label}
    </p>
  );
}

/** Customers' own messages from the "LES AVIS" Instagram highlight, one at a time. */
function SocialProof() {
  const [i, setI] = useState(0);
  const review = STORY_REVIEWS[i];
  if (!review) return null;
  const go = (step: number) => setI((n) => (n + step + STORY_REVIEWS.length) % STORY_REVIEWS.length);

  return (
    <figure className="flex items-center gap-2 rounded-xl border border-border bg-surface p-2.5">
      <button type="button" onClick={() => go(-1)} aria-label="Avis précédent" className="flex size-7 shrink-0 items-center justify-center rounded-full text-muted hover:bg-surface-2 hover:text-fg">
        <ChevronLeft className="size-4" />
      </button>
      <span className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-surface-2">
        <Image src={review.src} alt={review.alt} fill sizes="48px" className="object-cover" />
      </span>
      <div className="min-w-0 flex-1" aria-live="polite">
        <figcaption className="flex items-center gap-1.5 text-xs font-semibold">
          Message client · {review.channel}
          <CircleCheck className="size-3.5 fill-accent text-surface" strokeWidth={2} aria-hidden="true" />
        </figcaption>
        <blockquote className="mt-0.5 line-clamp-2 text-xs leading-snug text-muted">
          « {review.quote} »{review.fr && <span className="text-subtle"> — {review.fr}</span>}
        </blockquote>
      </div>
      <button type="button" onClick={() => go(1)} aria-label="Avis suivant" className="flex size-7 shrink-0 items-center justify-center rounded-full text-muted hover:bg-surface-2 hover:text-fg">
        <ChevronRight className="size-4" />
      </button>
    </figure>
  );
}

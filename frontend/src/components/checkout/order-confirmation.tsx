"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Check, Copy, Gift, PackageCheck, PhoneCall, Plus, RefreshCcw, Truck, Wallet } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { TotalsList } from "@/components/cart/order-summary";
import { InstagramIcon, WhatsAppColorIcon } from "@/components/layout/social-icons";
import { CompactCountdown, useOfferCountdown } from "@/components/offer/countdown";
import { ButtonLink, buttonClass } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api/client";
import { cn } from "@/lib/cn";
import { formatMoney, formatPhone, whatsappLink } from "@/lib/format";
import type { Order, ProductCard } from "@/lib/types";
import { useSession } from "@/stores/session";
import { GuaranteeSeal, ReviewProof, StoryProof, type TrustInfo } from "./trust";

const EASE = [0.22, 1, 0.36, 1] as const;

/** "24 à 48 heures" → [24, 48]; anything else → null (no date is shown rather than a guessed one). */
function delayHours(delay: string | null): [number, number] | null {
  const m = delay?.match(/(\d+)\D+?(\d+)\s*h/i);
  return m ? [Number(m[1]), Number(m[2])] : null;
}

const dayFormat = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long" });

/**
 * Thank-you page: what happens next, the order recap, one honest add-on offer
 * (added to the same parcel through the confirmation call) and the brand's proof.
 */
export function OrderConfirmation({ trust }: { trust: TrustInfo }) {
  const { number } = useParams<{ number: string }>();
  const token = useSearchParams().get("t");
  const user = useSession((s) => s.user);
  const reduce = useReducedMotion();
  const offer = useOfferCountdown();
  const [order, setOrder] = useState<Order | null>(null);
  const [failed, setFailed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [addOns, setAddOns] = useState<ProductCard[]>([]);

  useEffect(() => {
    api
      .get<Order>(`/orders/${encodeURIComponent(number)}${token ? `?t=${encodeURIComponent(token)}` : ""}`)
      .then(setOrder)
      .catch(() => setFailed(true));
  }, [number, token]);

  // Pieces that go with the first item, minus what is already in the parcel.
  const firstSlug = order?.items?.find((i) => i.product_slug)?.product_slug;
  useEffect(() => {
    if (!firstSlug || !order) return;
    const owned = new Set(order.items?.map((i) => i.product_id));
    api
      .get<ProductCard[]>(`/products/${encodeURIComponent(firstSlug)}/complementary`)
      .then((list) => setAddOns(list.filter((p) => p.in_stock && p.price !== null && !owned.has(p.id)).slice(0, 3)))
      .catch(() => undefined);
  }, [firstSlug, order]);

  if (failed) {
    return <EmptyState title="Commande introuvable" description="Ce lien n’est plus valide. Retrouvez vos commandes dans votre compte ou contactez-nous." action={<ButtonLink href="/">Retour à l’accueil</ButtonLink>} />;
  }
  if (!order) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <Skeleton className="mx-auto size-24 rounded-full" />
        <Skeleton className="mx-auto h-12 w-2/3" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  const firstName = order.customer.name.split(" ")[0];
  const wa = whatsappLink(trust.whatsapp, `Bonjour, j’ai une question sur ma commande ${order.number}.`);
  const cod = order.payment_method === "cod";
  const hours = delayHours(trust.deliveryDelay);
  const placed = order.timestamps.placed_at ? new Date(order.timestamps.placed_at).getTime() : null;
  const window_ = hours && placed && offer.hydrated ? hours.map((h) => dayFormat.format(new Date(placed + h * 3_600_000))) : null;
  const units = order.items?.reduce((n, i) => n + i.quantity, 0) ?? 0;

  async function copyNumber() {
    try {
      await navigator.clipboard.writeText(order!.number);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard unavailable
    }
  }

  const steps = [
    { icon: Check, title: "Commande reçue", text: "Enregistrée à l’instant. Merci pour votre confiance.", done: true },
    { icon: PhoneCall, title: "Appel de confirmation", text: `Un conseiller vous appelle au ${formatPhone(order.customer.phone)} pour valider l’adresse.` },
    { icon: PackageCheck, title: "Préparation", text: "Votre commande est préparée et emballée avec soin." },
    {
      icon: Truck,
      title: "Livraison",
      text: window_ ? `Estimée entre ${window_[0]} et ${window_[1]}.` : trust.deliveryDelay ? `Livrée en ${trust.deliveryDelay}.` : "Livrée à votre porte.",
    },
  ];

  return (
    <div className="mx-auto max-w-4xl">
      {/* Hero */}
      <div className="relative text-center">
        <div aria-hidden="true" className="pointer-events-none absolute top-0 left-1/2 -z-10 size-[28rem] -translate-x-1/2 -translate-y-1/4 rounded-full bg-accent-soft/80 blur-3xl" />
        <motion.span
          className="relative mx-auto grid size-24 place-items-center"
          initial={reduce ? false : { scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.8, ease: EASE }}
        >
          <span className="absolute inset-0 rounded-full bg-success/15 motion-safe:animate-ping [animation-duration:2.4s] [animation-iteration-count:2]" />
          <span className="relative grid size-20 place-items-center rounded-full bg-success text-white ring-8 ring-success/15">
            <Check className="size-10" strokeWidth={2} aria-hidden="true" />
          </span>
        </motion.span>

        <motion.div initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2, ease: EASE }}>
          <button type="button" onClick={copyNumber} className="eyebrow mt-7 inline-flex items-center gap-2 rounded-full border border-accent/30 bg-surface px-4 py-1.5 text-accent transition-colors hover:border-accent" aria-label={`Copier le numéro de commande ${order.number}`}>
            Commande n° {order.number}
            {copied ? <Check className="size-3.5" aria-hidden="true" /> : <Copy className="size-3.5" aria-hidden="true" />}
          </button>
          <h1 className="mt-5 font-display text-4xl leading-[1.05] md:text-6xl">
            Merci {firstName}, <span className="text-accent italic">c’est confirmé.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl leading-relaxed text-muted md:text-lg">
            Votre commande est entre de bonnes mains. Bientôt, vous ouvrirez le coffret, et ce petit moment sera le vôtre.
          </p>
        </motion.div>
      </div>

      {/* Most important next step */}
      <motion.section
        initial={reduce ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.35, ease: EASE }}
        className="mt-10 flex flex-col gap-4 rounded-2xl bg-inverse p-6 text-inverse-fg sm:flex-row sm:items-center md:p-7"
      >
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-inverse-accent/15 text-inverse-accent">
          <PhoneCall className="size-5" strokeWidth={1.5} aria-hidden="true" />
        </span>
        <div className="flex-1">
          <p className="font-medium">Gardez votre téléphone à portée de main</p>
          <p className="mt-1 text-sm text-inverse-muted">
            Nous vous appelons au <span className="font-medium text-inverse-fg tabular-nums">{formatPhone(order.customer.phone)}</span> pour confirmer l’adresse{trust.whatsapp && (
              <>
                , depuis le <span className="font-medium text-inverse-fg tabular-nums">{formatPhone(trust.whatsapp)}</span>
              </>
            )}. Répondre, c’est faire partir votre colis plus vite.
          </p>
        </div>
        {wa && (
          <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-inverse-fg px-5 text-sm font-medium text-inverse hover:bg-inverse-fg/85">
            <WhatsAppColorIcon className="size-4" /> Nous écrire
          </a>
        )}
      </motion.section>

      {/* Timeline */}
      <ol className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map(({ icon: Icon, title, text, done }, i) => (
          <li key={title} className={cn("relative rounded-2xl border p-5", done ? "border-success/40 bg-success/5" : "border-border bg-surface")}>
            <span className={cn("grid size-9 place-items-center rounded-full", done ? "bg-success text-white" : "bg-accent-soft text-accent")}>
              <Icon className="size-4" strokeWidth={done ? 2.5 : 1.5} aria-hidden="true" />
            </span>
            <p className="mt-3 text-sm font-medium">
              <span className="text-subtle tabular-nums">0{i + 1}</span> · {title}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted">{text}</p>
          </li>
        ))}
      </ol>

      {/* Add-on offer: same parcel, settled during the confirmation call */}
      {addOns.length > 0 && (
        <section aria-labelledby="addon-title" className="mt-14 overflow-hidden rounded-3xl border border-accent/40 bg-accent-soft/40">
          <div className="flex flex-col gap-4 p-6 md:flex-row md:items-end md:justify-between md:p-8">
            <div>
              <p className="eyebrow flex items-center gap-2 text-accent">
                <Gift className="size-3.5" aria-hidden="true" /> Réservé à votre commande
              </p>
              <h2 id="addon-title" className="mt-3 font-display text-3xl leading-tight md:text-4xl">
                Votre colis n’est pas encore parti.
              </h2>
              <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted">
                Ajoutez une pièce qui l’accompagne : elle voyage dans le même colis, avec la même livraison. Notre conseiller vous confirme le nouveau total au téléphone.
              </p>
            </div>
            <p className="flex shrink-0 items-center gap-2 text-xs font-medium text-accent-strong">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full rounded-full bg-accent opacity-75 motion-safe:animate-ping" />
                <span className="relative inline-flex size-2 rounded-full bg-accent" />
              </span>
              Possible jusqu’à l’expédition
            </p>
          </div>
          <ul className="grid gap-px bg-accent/20 sm:grid-cols-3">
            {addOns.map((p) => {
              const link = whatsappLink(trust.whatsapp, `Bonjour, je viens de passer la commande ${order.number}. Je souhaite ajouter « ${p.name} » (${formatMoney(p.price)}) au même colis.`);
              return (
                <li key={p.id} className="flex flex-col bg-surface p-4">
                  <Link href={`/produit/${p.slug}`} className="group relative aspect-square overflow-hidden rounded-xl bg-surface-2">
                    {p.image && <Image src={p.image.url} alt={p.image.alt ?? p.name} fill sizes="(min-width: 640px) 18rem, 90vw" className="object-cover transition-transform duration-700 ease-luxe group-hover:scale-105" />}
                    {p.low_stock !== null && p.low_stock > 0 && (
                      <span className="absolute top-2 left-2 rounded-full bg-bg/90 px-2.5 py-1 text-[0.6875rem] font-medium text-warning">Plus que {p.low_stock}</span>
                    )}
                  </Link>
                  <p className="mt-3 line-clamp-1 text-sm font-medium">{p.name}</p>
                  <p className="mt-0.5 text-sm tabular-nums">
                    {formatMoney(p.price)}
                    {p.compare_at_price && p.price !== null && p.compare_at_price > p.price && <span className="ml-2 text-xs text-subtle line-through">{formatMoney(p.compare_at_price)}</span>}
                  </p>
                  {link && (
                    <a href={link} target="_blank" rel="noopener noreferrer" className={buttonClass("primary", "sm", "mt-3 w-full")}>
                      <Plus className="size-3.5" aria-hidden="true" /> Ajouter à mon colis
                    </a>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* Recap */}
      <section className="mt-14 grid gap-6 md:grid-cols-[1fr_18rem]">
        <div className="rounded-2xl bg-surface-2/70 p-6 md:p-8">
          <h2 className="font-display text-2xl">Récapitulatif</h2>
          <ul className="mt-5 divide-y divide-border">
            {order.items?.map((item) => (
              <li key={item.id} className="flex items-center gap-4 py-4">
                <span className="relative h-16 w-14 shrink-0 overflow-hidden rounded-lg bg-surface">
                  {item.image && <Image src={item.image} alt="" fill sizes="56px" className="object-cover" />}
                </span>
                <span className="flex-1 text-sm">
                  {item.name}
                  {item.variant_name && <span className="block text-xs text-muted">{item.variant_name}</span>}
                  <span className="block text-xs text-muted">
                    Qté {item.quantity}
                    {item.free_quantity > 0 && <span className="ml-2 font-medium text-accent-strong">· {item.free_quantity} offert{item.free_quantity > 1 ? "s" : ""}</span>}
                  </span>
                </span>
                <span className="text-sm tabular-nums">{formatMoney(item.line_total)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4">
            <TotalsList totals={{ ...order.totals, shipping_pending: order.shipping_fee_pending, tax_included: true }} couponCode={order.coupon_code} />
          </div>
        </div>
        <div className="space-y-4 text-sm">
          <div className="rounded-2xl border border-border p-5">
            <p className="eyebrow mb-2 text-subtle">Livraison</p>
            <p>{order.customer.name}</p>
            <p className="text-muted">{order.shipping_address.address_line}<br />{order.shipping_address.city}</p>
          </div>
          <div className="rounded-2xl border border-border p-5">
            <p className="eyebrow mb-2 text-subtle">Paiement</p>
            {cod ? (
              <p className="flex items-start gap-2">
                <Wallet className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
                <span>À la livraison : préparez <strong className="font-semibold tabular-nums">{formatMoney(order.totals.total)}</strong>{order.shipping_fee_pending && " + frais de livraison confirmés au téléphone"}.</span>
              </p>
            ) : (
              <p>{order.payment_method}</p>
            )}
          </div>
          {trust.exchangeHours && (
            <div className="flex items-start gap-2 rounded-2xl border border-border p-5">
              <RefreshCcw className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
              <span>Échange gratuit sous {trust.exchangeHours} h si l’article arrive abîmé. <Link href="/retours-echanges" className="underline underline-offset-4">Conditions</Link></span>
            </div>
          )}
        </div>
      </section>

      {/* Proof & promise */}
      <section className="mt-14 grid items-start gap-8 md:grid-cols-2">
        <div className="flex flex-col gap-5 rounded-2xl border border-accent/30 bg-accent-soft/40 p-6 sm:flex-row sm:items-center md:p-7">
          <GuaranteeSeal className="text-accent" label="Merci pour votre confiance · Mesbah Watches · " />
          <div>
            <p className="font-display text-2xl leading-tight">Vous rejoignez la famille Mesbah.</p>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Une maison marocaine qui livre partout au Maroc, avec un conseiller joignable à chaque étape. Quand vous la recevrez, montrez-la-nous : vos photos sont nos plus beaux avis.
            </p>
          </div>
        </div>
        <div className="space-y-6">
          <StoryProof title="Ils ont ouvert leur colis avant vous" />
          <ReviewProof reviews={trust.reviews} stats={trust.reviewStats} limit={1} />
        </div>
      </section>

      {/* 1+1=3, for a next order */}
      {trust.trioEnabled && (
        <section className="mt-14 flex flex-col items-center gap-5 rounded-3xl bg-inverse px-6 py-10 text-center text-inverse-fg md:flex-row md:justify-between md:px-10 md:text-left">
          <div>
            <p className="eyebrow text-inverse-accent">Offre 1+1=3 · {offer.hydrated ? `jusqu’au ${offer.endLabel}` : "ce mois-ci"}</p>
            <p className="mt-3 font-display text-3xl leading-tight md:text-4xl">
              {units >= 3 ? "Un cadeau à faire ?" : "Pensez au prochain cadeau."}{" "}
              <span className="text-inverse-accent italic">Le 3ème est offert.</span>
            </p>
            <p className="mt-2 text-sm text-inverse-muted">
              Fin dans <CompactCountdown className="font-semibold text-inverse-fg" />
            </p>
          </div>
          <Link href="/offres" className={buttonClass("inverse", "lg", "shrink-0")}>
            Composer mon trio <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </section>
      )}

      <div className="mt-12 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <ButtonLink href="/boutique" variant="outline">Continuer mes achats</ButtonLink>
        {trust.instagram && (
          <a href={trust.instagram} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center gap-2 rounded-lg border border-border px-6 text-sm hover:border-fg">
            <InstagramIcon className="size-4" aria-hidden="true" /> Suivre @mesbahwatches
          </a>
        )}
        {!user && (
          <ButtonLink href="/compte/inscription" variant="ghost">
            Créer un compte pour suivre ma commande
          </ButtonLink>
        )}
      </div>
    </div>
  );
}

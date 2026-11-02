"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronDown, Gift, Home, Lock, MapPin, Phone, RefreshCcw, ShieldCheck, ShoppingBag, Truck, User, Wallet } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useForm, type FieldPath } from "react-hook-form";
import { toast } from "sonner";
import { CouponForm } from "@/components/cart/coupon-form";
import { TrioProgress } from "@/components/cart/trio-upsell";
import { WhatsAppColorIcon } from "@/components/layout/social-icons";
import { Button, ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Field, Input, Textarea } from "@/components/ui/form";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { api } from "@/lib/api/client";
import { ApiError, errorMessage } from "@/lib/api/errors";
import { getAttribution, track } from "@/lib/analytics";
import { cn } from "@/lib/cn";
import { formatMoney, pluralize, whatsappLink } from "@/lib/format";
import { checkoutSchema, type CheckoutValues } from "@/lib/schemas";
import type { Address, Cart, CheckoutOptions, Order } from "@/lib/types";
import { useCart } from "@/stores/cart";
import { useSession } from "@/stores/session";
import { CheckoutSummary, useCartProducts } from "./checkout-summary";
import { GuaranteeSeal, ReviewProof, StoryProof, type TrustInfo } from "./trust";

/** Where details used to be remembered on the device; cleared so the form always opens empty. */
const LEGACY_REMEMBER_KEY = "mw_checkout";
const FORM_ID = "checkout-form";

/** Fields shown on the page, in order, so a server error can scroll to the first one. */
const FIELDS: FieldPath<CheckoutValues>[] = ["customer_name", "customer_phone", "city", "address_line", "notes", "shipping_method_id", "payment_method"];

const signature = (c: Cart | null | undefined) => c?.items.map((i) => `${i.id}:${i.variant_id}:${i.quantity}`).join(",");

function RadioCard({ checked, onSelect, title, description, aside }: { checked: boolean; onSelect: () => void; title: string; description?: ReactNode; aside?: ReactNode }) {
  return (
    <label className={cn("flex cursor-pointer items-start gap-4 rounded-xl border p-4 transition-colors", checked ? "border-accent bg-accent-soft/50" : "border-border hover:border-fg/40")}>
      <input type="radio" checked={checked} onChange={onSelect} className="mt-1 size-4 accent-[var(--accent)]" />
      <span className="flex-1">
        <span className="block text-sm font-medium">{title}</span>
        {description && <span className="mt-0.5 block text-xs text-muted">{description}</span>}
      </span>
      {aside && <span className="text-sm tabular-nums">{aside}</span>}
    </label>
  );
}

/** Input with a leading icon. */
function IconInput({ icon: Icon, children }: { icon: typeof User; children: ReactNode }) {
  return (
    <div className="relative [&_input]:pl-11 [&_textarea]:pl-11">
      <Icon className="pointer-events-none absolute top-3.5 left-4 size-4 text-subtle" strokeWidth={1.5} aria-hidden="true" />
      {children}
    </div>
  );
}

/**
 * One-page checkout: four fields, a promo code and one button. Every reassurance on
 * the page comes from the store settings, real stock and moderated reviews.
 */
export function CheckoutFlow({ options, trust }: { options: CheckoutOptions; trust: TrustInfo }) {
  const router = useRouter();
  const { cart, loaded, load } = useCart();
  const user = useSession((s) => s.user);
  const [quote, setQuote] = useState<Cart | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [summaryOpen, setSummaryOpen] = useState(false);
  /** Set once the order exists, so emptying the cart does not flash the empty state before the redirect. */
  const [placed, setPlaced] = useState(false);
  const [gift, setGift] = useState(false);

  const form = useForm<CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
    mode: "onTouched",
    defaultValues: {
      customer_name: "",
      customer_phone: "",
      customer_email: "",
      city: "",
      address_line: "",
      notes: "",
      shipping_method_id: options.shipping_methods[0]?.id ?? 0,
      payment_method: options.payment_methods[0]?.code ?? "",
      remember: false,
    },
  });
  const { register, formState, watch, setValue, handleSubmit, setError, getValues, setFocus } = form;
  const values = watch();
  const errors = formState.errors;

  // The form always opens empty: nothing is prefilled from the device or the account.
  useEffect(() => {
    try {
      localStorage.removeItem(LEGACY_REMEMBER_KEY);
    } catch {
      // ignore storage errors
    }
  }, []);

  // A signed-in customer's saved addresses are offered as shortcuts; they fill the form only when tapped.
  useEffect(() => {
    if (!user) return;
    api.get<Address[]>("/account/addresses").then(setAddresses).catch(() => undefined);
  }, [user]);

  useEffect(() => {
    if (loaded && cart?.items.length) {
      track("begin_checkout", { value: cart.totals.total, currency: "MAD", content_ids: cart.items.map((i) => String(i.variant_id)) });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded]);

  // Re-price with the chosen delivery method (fees, free-shipping threshold).
  const shippingId = values.shipping_method_id;
  const couponCode = cart?.coupon?.code;
  const itemSignature = signature(cart);
  useEffect(() => {
    if (!shippingId || !itemSignature) return;
    api.get<{ data: Cart }>(`/cart?shipping_method_id=${shippingId}`).then((r) => setQuote(r.data)).catch(() => undefined);
  }, [shippingId, itemSignature, couponCode]);

  // Options, variants and real stock for the editable summary.
  const products = useCartProducts(cart);

  // The delivery quote only while it matches the cart; right after an edit the store's cart is fresher.
  const summaryCart = quote && signature(quote) === itemSignature ? quote : cart;
  const shipping = useMemo(() => options.shipping_methods.find((m) => m.id === shippingId), [options, shippingId]);
  const cod = options.payment_methods.some((p) => p.code === "cod");
  const payingCod = values.payment_method === "cod";
  const total = summaryCart?.totals.total;

  const offerSaving = summaryCart?.totals.offer_discount ?? 0;

  /** From a finished trio straight to the first empty field. */
  function goToForm() {
    document.getElementById("delivery-title")?.scrollIntoView({ behavior: "smooth", block: "start" });
    const empty = (["customer_name", "customer_phone", "city", "address_line"] as const).find((f) => !getValues(f));
    if (empty) window.setTimeout(() => setFocus(empty), 400);
  }

  const submit = handleSubmit(
    async (data) => {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { remember, ...payload } = data;
      const notes = gift ? ["Commande cadeau", payload.notes].filter(Boolean).join(" — ") : payload.notes;

      try {
        const res = await api.post<{ data: Order; access_token: string; redirect_url: string | null }>("/checkout", {
          ...payload,
          customer_email: payload.customer_email || null,
          notes: notes || null,
          attribution: getAttribution(),
        });
        track("purchase", {
          transaction_id: res.data.number,
          value: res.data.totals.total,
          currency: "MAD",
          content_ids: res.data.items?.map((i) => String(i.product_id)),
        });
        setPlaced(true);
        await load(true);
        if (res.redirect_url) {
          window.location.assign(res.redirect_url);
          return;
        }
        router.replace(`/commande/confirmation/${res.data.number}?t=${res.access_token}`);
      } catch (error) {
        if (error instanceof ApiError) {
          const failed = FIELDS.filter((f) => error.errors[f]);
          failed.forEach((f) => setError(f, { message: error.errors[f][0] }));
          if (failed[0] && failed[0] !== "shipping_method_id" && failed[0] !== "payment_method") setFocus(failed[0]);
          if (error.status === 409) await load(true);
        }
        toast.error(errorMessage(error));
      }
    },
    (invalid) => {
      // Focus alone can leave the field under the mobile sticky bar.
      const first = FIELDS.find((f) => invalid[f]);
      if (first) document.querySelector(`[name="${first}"]`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      toast.error("Il manque une information pour expédier votre commande.");
    },
  );

  if (!loaded) {
    return (
      <div className="container-luxe grid gap-10 pt-10 pb-24 lg:grid-cols-[1fr_28rem]">
        <div className="space-y-4">
          <Skeleton className="h-24 w-2/3" />
          <Skeleton className="h-96 w-full" />
        </div>
        <Skeleton className="h-[32rem] w-full" />
      </div>
    );
  }

  if (placed) {
    return (
      <div className="container-luxe flex min-h-[50vh] flex-col items-center justify-center gap-4 py-16 text-center">
        <Spinner className="size-6 text-accent" />
        <p className="font-display text-2xl">Votre commande est enregistrée…</p>
      </div>
    );
  }

  if (!cart?.items.length) {
    return (
      <div className="container-luxe py-16">
        <EmptyState icon={ShoppingBag} title="Votre panier est vide" description="Ajoutez un article pour passer commande." action={<ButtonLink href="/boutique">Découvrir la boutique</ButtonLink>} />
      </div>
    );
  }

  const wa = whatsappLink(trust.whatsapp, "Bonjour, j’ai une question avant de valider ma commande.");
  const promises = [
    cod && { icon: Wallet, title: "Paiement à la livraison", text: "Rien à payer en ligne. Vous réglez au livreur." },
    trust.deliveryDelay && { icon: Truck, title: `Livrée en ${trust.deliveryDelay}`, text: "Partout au Maroc, à votre porte." },
    trust.exchangeHours && { icon: RefreshCcw, title: `Échange sous ${trust.exchangeHours} h`, text: "Gratuit si l’article arrive abîmé." },
    { icon: ShieldCheck, title: "Données protégées", text: "Utilisées uniquement pour votre livraison." },
  ].filter(Boolean) as { icon: typeof Wallet; title: string; text: string }[];

  const itemCount = summaryCart?.item_count ?? cart.item_count;

  const summary = summaryCart && <CheckoutSummary cart={summaryCart} products={products} />;

  return (
    <div className="pb-32 lg:pb-24">
      {/* Reassurance ribbon */}
      <div className="border-b border-border bg-surface/60">
        <ul className="container-luxe flex items-center gap-x-6 sm:justify-center gap-y-1 overflow-x-auto py-2.5 text-[0.6875rem] font-medium tracking-wide whitespace-nowrap text-muted [scrollbar-width:none] sm:text-xs">
          <li className="flex items-center gap-1.5"><Lock className="size-3.5 text-accent" aria-hidden="true" /> Commande sécurisée</li>
          {promises.slice(0, 3).map((p) => (
            <li key={p.title} className="flex items-center gap-1.5"><p.icon className="size-3.5 text-accent" aria-hidden="true" /> {p.title}</li>
          ))}
        </ul>
      </div>

      <div className="container-luxe grid gap-8 pt-8 md:pt-12 lg:grid-cols-[1fr_28rem] lg:gap-14">
        <div className="min-w-0">
          <header>
            <p className="eyebrow flex items-center gap-3 text-accent">
              <span aria-hidden="true" className="h-px w-8 bg-accent/60" /> Dernière étape
            </p>
            <h1 className="mt-3 font-display text-4xl leading-[1.05] md:text-5xl">
              Encore un instant, <span className="text-accent italic">et elle est à vous.</span>
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted md:text-base">
              Quatre informations, trente secondes.{cod && " Aucun paiement maintenant : vous réglez à la réception, une fois le colis entre vos mains."}
            </p>
          </header>

          {/* Mobile: collapsible order summary */}
          <section className="mt-6 overflow-hidden rounded-2xl border border-border bg-surface lg:hidden">
            <button type="button" onClick={() => setSummaryOpen((o) => !o)} aria-expanded={summaryOpen} className="flex w-full items-center justify-between gap-3 px-5 py-4 text-sm">
              <span className="flex items-center gap-2 font-medium">
                <ShoppingBag className="size-4 text-accent" aria-hidden="true" />
                {summaryOpen ? "Masquer" : "Modifier"} ma commande ({itemCount})
                <ChevronDown className={cn("size-4 transition-transform", summaryOpen && "rotate-180")} aria-hidden="true" />
              </span>
              <span className="font-semibold whitespace-nowrap tabular-nums">{formatMoney(total)}</span>
            </button>
            {summaryOpen && <div className="border-t border-border px-5 py-5">{summary}</div>}
          </section>

          {trust.trioEnabled && summaryCart && <TrioProgress cart={summaryCart} onCheckout={goToForm} className="mt-6 lg:hidden" />}

          <section aria-labelledby="delivery-title" className="mt-6 rounded-2xl border border-border bg-surface p-5 md:p-8">
            <div className="flex items-center justify-between gap-4">
              <h2 id="delivery-title" className="font-display text-2xl">Où livrons-nous votre commande ?</h2>
              {!user && (
                <Link href="/compte/connexion?redirect=/commande" className="hidden shrink-0 text-xs text-muted underline underline-offset-4 hover:text-fg sm:inline">Déjà client ?</Link>
              )}
            </div>

            {addresses.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {addresses.map((a) => (
                  <button key={a.id} type="button" onClick={() => { setValue("city", a.city, { shouldValidate: true }); setValue("address_line", a.address_line, { shouldValidate: true }); }} className={cn("rounded-full border px-4 py-2 text-xs", values.address_line === a.address_line ? "border-accent bg-accent-soft" : "border-border hover:border-fg")}>
                    {a.label || a.city} — {a.address_line.slice(0, 28)}
                  </button>
                ))}
              </div>
            )}

            <form id={FORM_ID} onSubmit={submit} noValidate className="mt-6 grid gap-5 sm:grid-cols-2">
              <Field label="Nom complet" required error={errors.customer_name?.message} className="sm:col-span-2">
                {(a) => <IconInput icon={User}><Input {...a} {...register("customer_name")} autoComplete="name" /></IconInput>}
              </Field>
              <Field label="Téléphone" required error={errors.customer_phone?.message} hint="Format : 06 12 34 56 78. Notre conseiller vous appelle pour confirmer avant l’envoi.">
                {(a) => <IconInput icon={Phone}><Input {...a} {...register("customer_phone")} type="tel" inputMode="tel" autoComplete="tel" /></IconInput>}
              </Field>
              <Field label="Ville" required error={errors.city?.message}>
                {(a) => (
                  <IconInput icon={MapPin}>
                    <Input {...a} {...register("city")} list="cities" autoComplete="address-level2" />
                    <datalist id="cities">{options.cities.map((c) => <option key={c} value={c} />)}</datalist>
                  </IconInput>
                )}
              </Field>
              <Field label="Adresse complète" required error={errors.address_line?.message} className="sm:col-span-2" hint="Rue, numéro, quartier, un repère : le livreur vous trouvera du premier coup.">
                {(a) => <IconInput icon={Home}><Textarea {...a} {...register("address_line")} rows={2} autoComplete="street-address" /></IconInput>}
              </Field>

              {options.shipping_methods.length > 1 && (
                <fieldset className="space-y-3 sm:col-span-2">
                  <legend className="mb-3 text-xs font-medium tracking-wide text-muted">Mode de livraison</legend>
                  {options.shipping_methods.map((m) => (
                    <RadioCard
                      key={m.id}
                      checked={shippingId === m.id}
                      onSelect={() => setValue("shipping_method_id", m.id, { shouldValidate: true })}
                      title={m.name}
                      description={[m.estimated_delivery && `Délai : ${m.estimated_delivery}`, m.free_shipping_threshold && `Offerte dès ${formatMoney(m.free_shipping_threshold)}`].filter(Boolean).join(" · ")}
                      aside={m.fee === null ? <span className="text-xs text-muted">Confirmé par téléphone</span> : m.fee === 0 ? "Offerte" : formatMoney(m.fee)}
                    />
                  ))}
                </fieldset>
              )}
              {errors.shipping_method_id && <p className="text-xs text-danger sm:col-span-2">{errors.shipping_method_id.message}</p>}

              {options.payment_methods.length > 1 ? (
                <fieldset className="space-y-3 sm:col-span-2">
                  <legend className="mb-3 text-xs font-medium tracking-wide text-muted">Paiement</legend>
                  {options.payment_methods.map((p) => (
                    <RadioCard key={p.code} checked={values.payment_method === p.code} onSelect={() => setValue("payment_method", p.code, { shouldValidate: true })} title={p.label} description={p.description} />
                  ))}
                </fieldset>
              ) : (
                <div className="flex items-center gap-3 rounded-xl bg-surface-2/70 px-4 py-3 text-sm sm:col-span-2">
                  <Wallet className="size-4 shrink-0 text-accent" aria-hidden="true" />
                  <span>
                    <span className="font-medium">{options.payment_methods[0]?.label}</span>
                    {shipping?.name && <span className="text-muted"> · {shipping.name}{shipping.estimated_delivery && ` (${shipping.estimated_delivery})`}</span>}
                  </span>
                </div>
              )}
              {errors.payment_method && <p className="text-xs text-danger sm:col-span-2">{errors.payment_method.message}</p>}

              <div className={cn("rounded-xl border p-4 transition-colors sm:col-span-2", gift ? "border-accent bg-accent-soft/50" : "border-border")}>
                <label className="flex cursor-pointer items-start gap-3">
                  <input type="checkbox" checked={gift} onChange={(e) => setGift(e.target.checked)} className="mt-0.5 size-4 shrink-0 accent-[var(--accent)]" />
                  <span>
                    <span className="flex items-center gap-2 text-sm font-medium">
                      <Gift className="size-4 text-accent" strokeWidth={1.75} aria-hidden="true" /> C’est pour offrir
                    </span>
                    <span className="mt-0.5 block text-xs text-muted">L’équipe qui prépare votre colis en est informée.</span>
                  </span>
                </label>
                {gift && (
                  <Field label="Une précision pour l’équipe (facultatif)" error={errors.notes?.message} className="mt-4">
                    {(a) => <Textarea {...a} {...register("notes")} rows={2} />}
                  </Field>
                )}
              </div>
            </form>

            {/* The promo form sits outside the checkout form: forms cannot be nested. */}
            <div className="mt-6 border-t border-border pt-6">
              <p className="mb-3 text-xs font-medium tracking-wide text-muted">Code promo</p>
              <CouponForm defaultOpen />
            </div>

            <Button type="submit" form={FORM_ID} variant="accent" size="lg" className="mt-8 h-auto w-full flex-col gap-1 py-4 whitespace-normal" loading={formState.isSubmitting} disabled={summaryCart?.has_issues}>
              <span className="flex items-center gap-2 tracking-[0.08em] sm:tracking-[0.14em]"><Lock className="size-4" aria-hidden="true" /> Je confirme ma commande</span>
              <span className="text-xs font-normal tracking-normal normal-case opacity-90">
                {formatMoney(total)}{payingCod && " · à régler à la livraison"}
              </span>
            </Button>
            <p className="mt-4 text-xs leading-relaxed text-subtle">
              En confirmant, vous acceptez nos <Link href="/conditions" className="underline">conditions générales de vente</Link> et notre{" "}
              <Link href="/retours-echanges" className="underline">politique d’échange</Link>.
            </p>
          </section>

          {/* Guarantee */}
          <section aria-label="Nos garanties" className="mt-6 flex flex-col gap-6 rounded-2xl border border-accent/30 bg-accent-soft/40 p-5 sm:flex-row sm:items-center md:p-8">
            <GuaranteeSeal className="mx-auto text-accent sm:mx-0" />
            <ul className="grid flex-1 gap-4 sm:grid-cols-2">
              {promises.map((p) => (
                <li key={p.title} className="flex items-start gap-3">
                  <p.icon className="mt-0.5 size-4 shrink-0 text-accent" strokeWidth={1.75} aria-hidden="true" />
                  <span>
                    <span className="block text-sm font-medium">{p.title}</span>
                    <span className="block text-xs leading-snug text-muted">{p.text}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <StoryProof className="mt-8 lg:hidden" />
          <ReviewProof className="mt-8 lg:hidden" reviews={trust.reviews} stats={trust.reviewStats} />
        </div>

        <aside className="hidden h-fit space-y-8 lg:sticky lg:top-28 lg:block">
          {trust.trioEnabled && summaryCart && <TrioProgress cart={summaryCart} onCheckout={goToForm} />}
          <section className="rounded-2xl bg-surface-2/70 p-6">
            <div className="mb-6 flex items-baseline justify-between">
              <h2 className="font-display text-2xl">Votre commande</h2>
              <span className="text-xs text-muted">{pluralize(itemCount, "article")}</span>
            </div>
            {summary}
          </section>
          <StoryProof />
          <ReviewProof reviews={trust.reviews} stats={trust.reviewStats} />
          {wa && (
            <a href={wa} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-2xl border border-border p-4 text-sm transition-colors hover:border-fg">
              <WhatsAppColorIcon className="size-6 shrink-0" />
              <span>
                <span className="block font-medium">Une hésitation ?</span>
                <span className="block text-xs text-muted">Un conseiller vous répond sur WhatsApp.</span>
              </span>
            </a>
          )}
        </aside>
      </div>

      {/* Mobile sticky CTA */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-bg/95 px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur lg:hidden">
        <Button type="submit" form={FORM_ID} variant="accent" size="lg" className="h-13 w-full" loading={formState.isSubmitting} disabled={summaryCart?.has_issues}>
          <Lock className="size-4" aria-hidden="true" /> Confirmer · {formatMoney(total)}
        </Button>
        {trust.trioEnabled && offerSaving > 0 && (
          <p className="mt-1.5 text-center text-[0.6875rem] text-muted">1+1=3 appliqué · vous économisez {formatMoney(offerSaving)}</p>
        )}
      </div>
    </div>
  );
}

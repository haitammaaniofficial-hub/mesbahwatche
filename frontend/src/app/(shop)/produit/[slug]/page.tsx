import { Award, Gift, MessageCircle, ShieldCheck, Sparkles, Wallet } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { JsonLd } from "@/components/content/json-ld";
import { Markdown } from "@/components/content/markdown";
import { ProductCarousel } from "@/components/home/product-carousel";
import { ProductCard } from "@/components/product/product-card";
import { OfferBanner } from "@/components/product/offer-banner";
import { ProductGallery } from "@/components/product/product-gallery";
import { ProductPurchase } from "@/components/product/product-purchase";
import { ProductReviews } from "@/components/product/product-reviews";
import { Accordion } from "@/components/ui/accordion";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Rating } from "@/components/ui/rating";
import { SectionHeading } from "@/components/ui/section-heading";
import { Skeleton } from "@/components/ui/skeleton";
import {
  getCheckoutOptions,
  getProduct,
  getProducts,
  getSettings,
} from "@/lib/api/catalog";
import { SITE_URL } from "@/lib/site";
import type { Product } from "@/lib/types";

export async function generateStaticParams() {
  const { data } = await getProducts({ per_page: "48", sort: "best_selling" });
  return data.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(props: PageProps<"/produit/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const product = await getProduct(slug);
  if (!product) return { title: "Produit introuvable" };
  const description = product.seo.description ?? product.short_description ?? undefined;
  return {
    title: product.seo.title ? { absolute: product.seo.title } : product.name,
    description,
    alternates: { canonical: `/produit/${slug}` },
    openGraph: {
      type: "website",
      title: product.name,
      description,
      images: product.images.slice(0, 4).map((i) => ({ url: i.url, alt: i.alt ?? product.name })),
    },
  };
}

function productJsonLd(product: Product) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.short_description ?? undefined,
    image: product.images.map((i) => i.url),
    sku: product.variants[0]?.sku,
    brand: product.brand ? { "@type": "Brand", name: product.brand.name } : undefined,
    offers: product.variants.map((v) => ({
      "@type": "Offer",
      sku: v.sku,
      price: v.price.toFixed(2),
      priceCurrency: "MAD",
      availability: v.in_stock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: `${SITE_URL}/produit/${product.slug}`,
    })),
    // Only real, approved reviews are aggregated.
    ...(product.reviews_count > 0 && product.rating_avg
      ? { aggregateRating: { "@type": "AggregateRating", ratingValue: product.rating_avg, reviewCount: product.reviews_count } }
      : {}),
  };
}

async function ProductContent({ params }: { params: PageProps<"/produit/[slug]">["params"] }) {
  const { slug } = await params;
  const [product, settings, options] = await Promise.all([getProduct(slug), getSettings(), getCheckoutOptions()]);
  if (!product) notFound();

  const category = product.categories.find((c) => c.parent_id !== null) ?? product.categories[0];
  const crumbs = [
    { label: "Boutique", href: "/boutique" },
    ...(category ? [{ label: category.name, href: `/categorie/${category.slug}` }] : []),
    { label: product.name },
  ];

  const details = [
    product.description && { id: "description", title: "Description", content: <Markdown className="text-sm">{product.description}</Markdown> },
    product.specifications.length > 0 && {
      id: "specs",
      title: "Caractéristiques",
      content: (
        <dl className="divide-y divide-border">
          {product.specifications.map((s) => (
            <div key={s.label} className="grid grid-cols-2 gap-4 py-2.5">
              <dt className="text-subtle">{s.label}</dt>
              <dd className="text-fg">{s.value}</dd>
            </div>
          ))}
          {product.variants.length === 1 && (
            <div className="grid grid-cols-2 gap-4 py-2.5">
              <dt className="text-subtle">Référence</dt>
              <dd className="text-fg">{product.variants[0].sku}</dd>
            </div>
          )}
        </dl>
      ),
    },
    {
      id: "delivery",
      title: "Livraison, paiement & échanges",
      content: (
        <div className="space-y-2">
          {settings["shipping.delivery_delay"] && <p>Livraison en {settings["shipping.delivery_delay"]}.</p>}
          {options.payment_methods.length > 0 && <p>Paiement : {options.payment_methods.map((p) => p.label.toLowerCase()).join(", ")}.</p>}
          {settings["policy.refunds_accepted"] === false && <p>Les remboursements ne sont pas acceptés.</p>}
          {settings["policy.exchange_window_hours"] && (
            <p>
              Échange possible dans les {settings["policy.exchange_window_hours"]} heures suivant la réception : gratuit en cas d’article endommagé ou d’erreur de notre part
              {settings["policy.exchange_fee"] ? `, ${settings["policy.exchange_fee"]} DH de frais dans les autres cas` : ""}.
            </p>
          )}
          <p>
            <Link href="/retours-echanges" className="underline underline-offset-4">Politique complète de retours et d’échanges</Link>
          </p>
        </div>
      ),
    },
  ].filter(Boolean) as { id: string; title: string; content: React.ReactNode }[];

  const trio = settings["offer.trio_enabled"] !== false;
  const subheading = product.type === "pack" ? "Pack cadeau" : [product.brand?.name, category?.name].filter(Boolean).join(" · ") || "Mesbah Watches";
  const highlights = product.specifications.slice(0, 3).map((s) => `${s.label} : ${s.value}`);

  return (
    <>
      <div className="container-luxe pt-6">
        <Breadcrumbs items={crumbs} />
      </div>
      <section className="container-luxe grid gap-8 pb-12 pt-6 lg:grid-cols-[1.1fr_1fr] lg:gap-14 lg:pb-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <ProductGallery images={product.images} name={product.name} videoUrl={product.video_url} />
        </div>
        <div>
          <OfferBanner trio={trio} announcement={settings["announcement.enabled"] ? settings["announcement.text"] : null} />
          <p className="eyebrow mt-6 text-accent">{subheading}</p>
          <h1 className="mt-2 font-display text-4xl leading-[1.05] tracking-tight md:text-5xl">{product.name}</h1>
          {product.short_description && <p className="mt-3 text-base leading-relaxed text-muted">{product.short_description}</p>}

          {/* Authority + rating */}
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="inline-flex items-center gap-2 rounded-full bg-inverse py-1 pr-3.5 pl-1 text-xs font-medium text-inverse-fg">
              <span className="flex size-6 items-center justify-center rounded-full bg-gold-light text-gold-dark">
                <Award className="size-3.5" strokeWidth={2} aria-hidden="true" />
              </span>
              {product.is_best_seller ? "Parmi nos meilleures ventes" : `Sélection ${settings["store.name"] ?? "Mesbah Watches"}`}
              {product.brand && <span className="text-inverse-muted">· {product.brand.name}</span>}
            </span>
            {product.reviews_count > 0 && product.rating_avg && (
              <a href="#avis" className="inline-flex items-center gap-2 text-sm">
                <Rating value={product.rating_avg} size="md" />
                <span className="text-muted underline-offset-4 hover:underline">{product.reviews_count} avis</span>
              </a>
            )}
          </div>

          <div className="mt-6">
            <ProductPurchase product={product} settings={settings} payments={options.payment_methods} highlights={highlights} />
          </div>
          <Accordion className="mt-8" items={details} defaultOpen="description" />
        </div>
      </section>

      <BenefitsBand
        items={[
          product.options.some((o) => o.name === "Emballage") && { icon: Gift, title: "Prêt à offrir", text: "Version coffret disponible" },
          options.payment_methods.some((p) => p.code === "cod") && { icon: Wallet, title: "Paiement à la livraison", text: "Vous payez à la réception" },
          settings["contact.whatsapp"] && { icon: MessageCircle, title: "Conseil personnalisé", text: "Une équipe qui répond sur WhatsApp" },
          { icon: ShieldCheck, title: "Commande simple", text: "Sans création de compte" },
          { icon: Sparkles, title: "Sélection soignée", text: "Chaque pièce choisie par notre équipe" },
        ]}
      />

      <Suspense fallback={null}>
        <BestSellers excludeId={product.id} />
      </Suspense>

      {product.pack_items.length > 0 && (
        <section className="bg-surface-2/60 py-16 md:py-24">
          <div className="container-luxe">
            <p className="eyebrow text-accent">Dans ce pack</p>
            <h2 className="mt-3 font-display text-3xl md:text-4xl">Les pièces réunies</h2>
            <ul className="mt-10 grid grid-cols-2 gap-x-3 gap-y-6 md:gap-x-6 md:gap-y-10 lg:grid-cols-3">
              {product.pack_items.map(
                (item, i) =>
                  item.product && (
                    <li key={i}>
                      <ProductCard product={item.product} />
                    </li>
                  ),
              )}
            </ul>
          </div>
        </section>
      )}

      <section id="avis" className="container-luxe scroll-mt-28 py-16 md:py-24">
        <p className="eyebrow text-accent">Avis clients</p>
        <h2 className="mb-10 mt-3 font-display text-3xl md:text-4xl">Ils l’ont reçu</h2>
        <ProductReviews slug={product.slug} productName={product.name} />
      </section>

      <JsonLd data={productJsonLd(product)} />
    </>
  );
}

type Benefit = { icon: typeof Gift; title: string; text: string };

function BenefitsBand({ items }: { items: (Benefit | false | null | undefined | "")[] }) {
  const list = items.filter(Boolean).slice(0, 4) as Benefit[];
  return (
    <section className="border-y border-border bg-surface-2/60">
      <ul className="container-luxe grid grid-cols-2 gap-x-4 gap-y-6 py-8 md:grid-cols-4">
        {list.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex items-center gap-3">
            <Icon className="size-7 shrink-0 text-accent" strokeWidth={1.25} aria-hidden="true" />
            <span>
              <span className="block text-sm font-semibold">{title}</span>
              <span className="block text-xs text-muted">{text}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

async function BestSellers({ excludeId }: { excludeId: number }) {
  const { data } = await getProducts({ sort: "best_selling", in_stock: "1", per_page: "13" });
  const products = data.filter((p) => p.id !== excludeId).slice(0, 12);
  if (!products.length) return null;
  return (
    <section className="container-luxe py-16 md:py-20">
      <SectionHeading
        eyebrow="Best-sellers"
        title="Nos meilleures ventes"
        description="Les pièces que nos clients commandent le plus en ce moment."
        href="/boutique?sort=best_selling"
      />
      <ProductCarousel products={products} label="Nos meilleures ventes" />
    </section>
  );
}

function ProductSkeleton() {
  return (
    <div className="container-luxe grid gap-10 py-10 lg:grid-cols-[1.15fr_1fr] lg:gap-16" role="status" aria-label="Chargement du produit">
      <Skeleton className="aspect-[4/5] w-full" />
      <div className="space-y-5">
        <Skeleton className="h-12 w-3/4" />
        <Skeleton className="h-5 w-1/2" />
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-11 w-full" />
        <Skeleton className="h-14 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    </div>
  );
}

export default function ProductPage(props: PageProps<"/produit/[slug]">) {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <ProductContent params={props.params} />
    </Suspense>
  );
}

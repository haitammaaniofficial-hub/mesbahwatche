import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductGrid } from "@/components/product/product-card";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Pagination } from "@/components/ui/pagination";
import { ProductGridSkeleton, Skeleton } from "@/components/ui/skeleton";
import { getCollection, getCollections } from "@/lib/api/catalog";

export async function generateStaticParams() {
  return (await getCollections()).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata(props: PageProps<"/collections/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const result = await getCollection(slug);
  if (!result) return {};
  const c = result.data;
  return {
    title: c.seo.title ? { absolute: c.seo.title } : c.name,
    description: c.seo.description ?? c.description ?? c.tagline ?? undefined,
    alternates: { canonical: `/collections/${slug}` },
    openGraph: c.image ? { images: [{ url: c.image }] } : undefined,
  };
}

async function CollectionContent({ params, searchParams }: Pick<PageProps<"/collections/[slug]">, "params" | "searchParams">) {
  const { slug } = await params;
  const raw = (await searchParams).page;
  const page = Math.max(1, Number.parseInt(String(Array.isArray(raw) ? raw[0] : (raw ?? "1")), 10) || 1);
  const result = await getCollection(slug, page);
  if (!result) notFound();
  const { data: c, products, meta } = result;

  return (
    <>
      <section className="container-luxe pt-8">
        <Breadcrumbs items={[{ label: "Collections", href: "/collections" }, { label: c.name }]} />
        <div className="mt-8 grid items-end gap-8 md:grid-cols-2 md:gap-14">
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-inverse">
            {c.image && <Image src={c.image} alt={c.name} fill preload sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />}
          </div>
          <div className="pb-2">
            <p className="eyebrow text-accent">Collection</p>
            <h1 className="mt-3 font-display text-5xl leading-tight md:text-6xl">{c.name}</h1>
            {c.tagline && <p className="mt-3 font-display text-2xl italic text-muted">{c.tagline}</p>}
            {c.description && <p className="mt-5 max-w-md text-sm leading-relaxed text-muted">{c.description}</p>}
          </div>
        </div>
      </section>
      <section className="container-luxe py-16 md:py-24">
        <ProductGrid products={products} priorityCount={4} />
        <div className="mt-16">
          <Pagination
            current={meta.current_page}
            last={meta.last_page}
            hrefFor={(p) => (p > 1 ? `/collections/${slug}?page=${p}` : `/collections/${slug}`)}
          />
        </div>
      </section>
    </>
  );
}

export default function CollectionPage(props: PageProps<"/collections/[slug]">) {
  return (
    <Suspense
      fallback={
        <div className="container-luxe space-y-12 py-12">
          <Skeleton className="aspect-[3/1] w-full" />
          <ProductGridSkeleton />
        </div>
      }
    >
      <CollectionContent params={props.params} searchParams={props.searchParams} />
    </Suspense>
  );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Listing } from "@/components/shop/listing";
import { ListingSkeleton } from "@/components/shop/listing-skeleton";
import { ShopHero } from "@/components/shop/shop-hero";
import { getCategories, getCategory } from "@/lib/api/catalog";

export async function generateStaticParams() {
  const categories = await getCategories();
  return categories.flatMap((c) => [c, ...(c.children ?? [])]).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata(props: PageProps<"/categorie/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const category = await getCategory(slug);
  if (!category) return {};
  return {
    title: category.seo.title ? { absolute: category.seo.title } : category.name,
    description: category.seo.description ?? category.description ?? undefined,
    alternates: { canonical: `/categorie/${slug}` },
  };
}

async function CategoryContent(props: PageProps<"/categorie/[slug]">) {
  const { slug } = await props.params;
  const category = await getCategory(slug);
  if (!category) notFound();

  const crumbs = [
    { label: "Boutique", href: "/boutique" },
    ...(category.parent ? [{ label: category.parent.name, href: `/categorie/${category.parent.slug}` }] : []),
    { label: category.name },
  ];

  return (
    <>
      <ShopHero eyebrow="Catégorie" title={category.name} description={category.description} crumbs={crumbs} />
      <div className="container-luxe pt-10 pb-24 md:pt-14">
        <Suspense fallback={<ListingSkeleton />}>
          <Listing pathname={`/categorie/${slug}`} base={{ category: slug }} searchParams={props.searchParams} showCategories={false} showGender />
        </Suspense>
      </div>
    </>
  );
}

export default function CategoryPage(props: PageProps<"/categorie/[slug]">) {
  return (
    <Suspense fallback={<div className="container-luxe py-16"><ListingSkeleton /></div>}>
      <CategoryContent {...props} />
    </Suspense>
  );
}

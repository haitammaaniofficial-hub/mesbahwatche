import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Markdown } from "@/components/content/markdown";
import { PageHeader } from "@/components/shop/page-header";
import { getPage } from "@/lib/api/catalog";
import { formatDate } from "@/lib/format";

export async function cmsMetadata(slug: string): Promise<Metadata> {
  const page = await getPage(slug);
  if (!page) return {};
  return {
    title: page.seo.title ? { absolute: page.seo.title } : page.title,
    description: page.seo.description ?? undefined,
    alternates: { canonical: `/${slug}` },
  };
}

export async function CmsPage({ slug, eyebrow }: { slug: string; eyebrow?: string }) {
  const page = await getPage(slug);
  if (!page) notFound();
  return (
    <>
      <PageHeader eyebrow={eyebrow} title={page.title} crumbs={[{ label: page.title }]} />
      <article className="container-luxe pb-24">
        <div className="max-w-3xl">
          <Markdown>{page.body}</Markdown>
          <p className="mt-12 text-xs text-subtle">Dernière mise à jour : {formatDate(page.updated_at)}</p>
        </div>
      </article>
    </>
  );
}

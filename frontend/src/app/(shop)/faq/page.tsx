import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/content/json-ld";
import { PageHeader } from "@/components/shop/page-header";
import { Accordion } from "@/components/ui/accordion";
import { getFaqs } from "@/lib/api/catalog";

export const metadata: Metadata = {
  title: "Questions fréquentes",
  description: "Livraison, paiement, échanges, commande : toutes les réponses à vos questions.",
  alternates: { canonical: "/faq" },
};

export default async function FaqPage() {
  const faqs = await getFaqs();
  const groups = Object.entries(
    faqs.reduce<Record<string, typeof faqs>>((acc, f) => {
      (acc[f.category] ??= []).push(f);
      return acc;
    }, {}),
  );

  return (
    <>
      <PageHeader eyebrow="Aide" title="Questions fréquentes" description="Vous ne trouvez pas votre réponse ? Écrivez-nous, nous répondons rapidement." crumbs={[{ label: "FAQ" }]} />
      <div className="container-luxe grid gap-12 pb-24 lg:grid-cols-[14rem_1fr]">
        <nav aria-label="Rubriques" className="hidden lg:block">
          <ul className="sticky top-28 space-y-2 text-sm">
            {groups.map(([category]) => (
              <li key={category}>
                <a href={`#${encodeURIComponent(category)}`} className="text-muted hover:text-fg">{category}</a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="max-w-3xl space-y-12">
          {groups.map(([category, items]) => (
            <section key={category} id={encodeURIComponent(category)} className="scroll-mt-28">
              <h2 className="mb-4 font-display text-2xl">{category}</h2>
              <Accordion items={items.map((f) => ({ id: f.id, title: f.question, content: <p>{f.answer}</p> }))} />
            </section>
          ))}
          <p className="text-sm text-muted">
            Une autre question ? <Link href="/contact" className="text-fg underline underline-offset-4">Contactez-nous</Link>.
          </p>
        </div>
      </div>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
        }}
      />
    </>
  );
}

import { NewsletterForm } from "./newsletter-form";

export function NewsletterBand() {
  return (
    <section className="border-t border-border bg-surface-2/60">
      <div className="container-luxe grid items-center gap-8 py-16 md:grid-cols-2 md:py-20">
        <div>
          <p className="eyebrow text-accent">Newsletter</p>
          <h2 className="mt-3 font-display text-3xl md:text-4xl">Soyez les premiers informés</h2>
          <p className="mt-3 max-w-md text-sm text-muted">Nouveautés, retours en stock et idées cadeaux. Désinscription en un clic.</p>
        </div>
        <NewsletterForm source="home" />
      </div>
    </section>
  );
}

import Link from "next/link";
import { buttonClass } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <p className="eyebrow text-accent">Erreur 404</p>
      <h1 className="mt-4 font-display text-5xl md:text-6xl">Cette page s’est égarée</h1>
      <p className="mt-4 max-w-md text-muted">Le lien est peut-être incorrect ou le produit n’est plus disponible.</p>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Link href="/" className={buttonClass("primary")}>Retour à l’accueil</Link>
        <Link href="/boutique" className={buttonClass("outline")}>Voir la boutique</Link>
      </div>
    </main>
  );
}

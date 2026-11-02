"use client";

import { Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { api } from "@/lib/api/client";
import { track } from "@/lib/analytics";
import { formatMoney } from "@/lib/format";
import type { ProductCard } from "@/lib/types";

const SUGGESTIONS = ["Montre homme", "Montre femme", "Coffret", "Pack", "Sac", "Portefeuille"];

export function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [results, setResults] = useState<ProductCard[]>([]);
  const [loading, setLoading] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) setTimeout(() => input.current?.focus(), 50);
  }, [open]);

  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) return;
    const controller = new AbortController();
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const { data } = await api.get<{ data: ProductCard[] }>(`/search/suggest?q=${encodeURIComponent(term)}`);
        if (!controller.signal.aborted) setResults(data);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 220);
    return () => {
      controller.abort();
      clearTimeout(t);
    };
  }, [q]);

  const shown = q.trim().length >= 2 ? results : [];

  function submit(term = q) {
    if (!term.trim()) return;
    track("search", { search_term: term });
    onClose();
    router.push(`/recherche?q=${encodeURIComponent(term.trim())}`);
  }

  return (
    <Dialog open={open} onClose={onClose} title="Rechercher" side="center" className="mt-[8vh] mb-auto">
      <div className="p-6">
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
          className="relative"
        >
          <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-subtle" strokeWidth={1.5} aria-hidden="true" />
          <input
            ref={input}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            type="search"
            placeholder="Une montre, un sac, un pack…"
            aria-label="Rechercher un produit"
            className="h-14 w-full rounded-xl border border-border bg-surface-2/60 pl-12 pr-12 text-base outline-none focus:border-fg/40"
          />
          {loading && <Spinner className="absolute right-4 top-1/2 size-4 -translate-y-1/2 text-subtle" />}
        </form>

        {shown.length > 0 ? (
          <ul className="mt-5 divide-y divide-border">
            {shown.map((p) => (
              <li key={p.id}>
                <Link href={`/produit/${p.slug}`} onClick={onClose} className="flex items-center gap-4 py-3">
                  <span className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-surface-2">
                    {p.image && <Image src={p.image.url} alt="" fill sizes="56px" className="object-cover" />}
                  </span>
                  <span className="flex-1 text-sm">{p.name}</span>
                  <span className="text-sm text-muted tabular-nums">{formatMoney(p.price)}</span>
                </Link>
              </li>
            ))}
            <li className="pt-4">
              <button type="button" onClick={() => submit()} className="text-sm underline underline-offset-4">
                Voir tous les résultats pour « {q} »
              </button>
            </li>
          </ul>
        ) : (
          <div className="mt-6">
            <p className="eyebrow mb-3 text-subtle">Recherches populaires</p>
            <div className="flex flex-wrap gap-2">
              {SUGGESTIONS.map((s) => (
                <button key={s} type="button" onClick={() => submit(s)} className="rounded-full border border-border px-4 py-2 text-sm hover:border-fg">
                  {s}
                </button>
              ))}
            </div>
            {q.trim().length >= 2 && !loading && <p className="mt-6 text-sm text-muted">Aucun produit ne correspond à « {q} ».</p>}
          </div>
        )}
      </div>
    </Dialog>
  );
}

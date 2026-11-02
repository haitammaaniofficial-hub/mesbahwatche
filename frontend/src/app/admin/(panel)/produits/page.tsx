"use client";

import { Plus, Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { AdminPageHeader } from "@/components/admin/shell";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Select } from "@/components/ui/form";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, Td, Th } from "@/components/ui/table";
import { formatMoney } from "@/lib/format";
import { qs, useResource } from "@/lib/admin/use-resource";
import type { Paginated, ProductCard } from "@/lib/types";

function ProductsList() {
  const router = useRouter();
  const params = useSearchParams();
  const type = params.get("type") ?? "";
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [stock, setStock] = useState(params.get("stock") ?? "");
  const [page, setPage] = useState(1);
  const { data, loading } = useResource<Paginated<ProductCard>>(`/admin/products${qs({ q, status, stock, type, page, sort: "newest" })}`);

  return (
    <>
      <AdminPageHeader title={type === "pack" ? "Packs" : "Produits"} description={data ? `${data.meta.total} élément(s)` : undefined} actions={<ButtonLink href="/admin/produits/nouveau" size="sm"><Plus className="size-4" /> Nouveau produit</ButtonLink>} />
      <div className="mb-4 flex flex-wrap gap-3">
        <div className="relative w-full max-w-xs">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-subtle" />
          <input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Nom, SKU, code-barres…" aria-label="Rechercher" className="h-10 w-full border border-border bg-surface pl-9 pr-4 text-sm outline-none" />
        </div>
        <Select aria-label="Type" value={type} onChange={(e) => router.replace(`/admin/produits${e.target.value ? `?type=${e.target.value}` : ""}`)} className="h-10 w-40">
          <option value="">Tous les types</option>
          <option value="simple">Produits</option>
          <option value="pack">Packs</option>
        </Select>
        <Select aria-label="Statut" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="h-10 w-40">
          <option value="">Tous statuts</option>
          <option value="active">Actifs</option>
          <option value="inactive">Inactifs</option>
        </Select>
        <Select aria-label="Stock" value={stock} onChange={(e) => { setStock(e.target.value); setPage(1); }} className="h-10 w-40">
          <option value="">Tout stock</option>
          <option value="low">Stock faible</option>
        </Select>
      </div>

      {!data ? (
        <Skeleton className="h-96 w-full" />
      ) : data.data.length === 0 ? (
        <EmptyState title="Aucun produit" action={<ButtonLink href="/admin/produits/nouveau">Créer un produit</ButtonLink>} />
      ) : (
        <div className={loading ? "opacity-60" : undefined}>
          <Table>
            <thead>
              <tr>
                <Th className="w-16" />
                <Th>Produit</Th>
                <Th>SKU</Th>
                <Th className="text-right">Prix</Th>
                <Th className="text-right">Stock</Th>
                <Th className="text-right">Ventes</Th>
                <Th>Statut</Th>
              </tr>
            </thead>
            <tbody>
              {data.data.map((p) => (
                <tr key={p.id} className="cursor-pointer hover:bg-surface-2/40" onClick={() => router.push(`/admin/produits/${p.id}`)}>
                  <Td>
                    <span className="relative block size-11 overflow-hidden bg-surface-2">{p.image && <Image src={p.image.url} alt="" fill sizes="44px" className="object-cover" />}</span>
                  </Td>
                  <Td>
                    <Link href={`/admin/produits/${p.id}`} className="font-medium hover:underline" onClick={(e) => e.stopPropagation()}>{p.name}</Link>
                    <span className="block text-xs text-muted">{p.variants_count} variante(s){p.type === "pack" && " · Pack"}</span>
                  </Td>
                  <Td className="font-mono text-xs">{p.sku}</Td>
                  <Td className="text-right tabular-nums">{formatMoney(p.price)}</Td>
                  <Td className={`text-right tabular-nums ${(p.stock_total ?? 0) <= 0 ? "text-danger" : ""}`}>{p.stock_total}</Td>
                  <Td className="text-right tabular-nums">{p.sales_count}</Td>
                  <Td>{p.is_active ? <Badge tone="success">Actif</Badge> : <Badge>Inactif</Badge>}</Td>
                </tr>
              ))}
            </tbody>
          </Table>
          {data.meta.last_page > 1 && (
            <div className="mt-4 flex items-center justify-end gap-2 text-sm">
              <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>Précédent</Button>
              <span className="text-muted">{data.meta.current_page} / {data.meta.last_page}</span>
              <Button size="sm" variant="outline" disabled={page >= data.meta.last_page} onClick={() => setPage(page + 1)}>Suivant</Button>
            </div>
          )}
        </div>
      )}
    </>
  );
}

export default function ProductsAdmin() {
  return (
    <Suspense>
      <ProductsList />
    </Suspense>
  );
}

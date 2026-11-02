"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { toast } from "sonner";
import { AdminPageHeader } from "@/components/admin/shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/form";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, Td, Th } from "@/components/ui/table";
import { api } from "@/lib/api/client";
import { errorMessage } from "@/lib/api/errors";
import { qs, useResource } from "@/lib/admin/use-resource";

interface Row {
  id: number;
  product: { id: number; name: string };
  name: string | null;
  sku: string;
  barcode: string | null;
  stock: number;
  low_stock_threshold: number;
  track_inventory: boolean;
}

function StockInput({ row, onSaved }: { row: Row; onSaved: (stock: number) => void }) {
  const [value, setValue] = useState(String(row.stock));
  const dirty = Number(value) !== row.stock;
  return (
    <form
      className="flex items-center justify-end gap-2"
      onSubmit={async (e) => {
        e.preventDefault();
        try {
          const res = await api.patch<{ data: { stock: number } }>(`/admin/inventory/${row.id}`, { stock: Number(value) });
          onSaved(res.data.stock);
          toast.success(`Stock mis à jour : ${row.sku}`);
        } catch (err) {
          toast.error(errorMessage(err));
        }
      }}
    >
      <input type="number" min={0} value={value} onChange={(e) => setValue(e.target.value)} aria-label={`Stock ${row.sku}`} className="h-9 w-20 border border-border bg-surface px-2 text-right text-sm tabular-nums" />
      <Button type="submit" size="sm" variant={dirty ? "primary" : "ghost"} disabled={!dirty}>OK</Button>
    </form>
  );
}

function Inventory() {
  const params = useSearchParams();
  const [filter, setFilter] = useState(params.get("filter") ?? "");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const { data, setData, loading } = useResource<{ data: Row[]; meta: { current_page: number; last_page: number; total: number } }>(`/admin/inventory${qs({ filter, q, page })}`);

  return (
    <>
      <AdminPageHeader title="Inventaire" description="Stock par variante (SKU). Le stock est décrémenté à chaque commande et réintégré en cas d’annulation." />
      <div className="mb-4 flex flex-wrap gap-3">
        <div className="relative w-full max-w-xs">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-subtle" />
          <input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Produit, SKU, code-barres" aria-label="Rechercher" className="h-10 w-full border border-border bg-surface pl-9 pr-4 text-sm outline-none" />
        </div>
        <Select aria-label="Filtre" value={filter} onChange={(e) => { setFilter(e.target.value); setPage(1); }} className="h-10 w-48">
          <option value="">Toutes les variantes</option>
          <option value="low">Stock faible</option>
          <option value="out">En rupture</option>
        </Select>
      </div>
      {!data ? (
        <Skeleton className="h-96 w-full" />
      ) : (
        <div className={loading ? "opacity-60" : undefined}>
          <Table>
            <thead>
              <tr>
                <Th>Produit</Th>
                <Th>SKU</Th>
                <Th>Code-barres</Th>
                <Th>État</Th>
                <Th className="text-right">Stock</Th>
              </tr>
            </thead>
            <tbody>
              {data.data.map((row) => (
                <tr key={row.id}>
                  <Td><Link href={`/admin/produits/${row.product.id}`} className="hover:underline">{row.product.name}</Link>{row.name && <span className="block text-xs text-muted">{row.name}</span>}</Td>
                  <Td className="font-mono text-xs">{row.sku}</Td>
                  <Td className="font-mono text-xs">{row.barcode ?? "—"}</Td>
                  <Td>{!row.track_inventory ? <Badge>Non suivi</Badge> : row.stock <= 0 ? <Badge tone="danger">Rupture</Badge> : row.stock <= row.low_stock_threshold ? <Badge tone="warning">Faible</Badge> : <Badge tone="success">OK</Badge>}</Td>
                  <Td><StockInput row={row} onSaved={(stock) => setData((d) => (d ? { ...d, data: d.data.map((r) => (r.id === row.id ? { ...r, stock } : r)) } : d))} /></Td>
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

export default function InventoryPage() {
  return (
    <Suspense>
      <Inventory />
    </Suspense>
  );
}

"use client";

import { Download, Search } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { OrderStatusBadge } from "@/components/account/status-badge";
import { AdminPageHeader } from "@/components/admin/shell";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/form";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, Td, Th } from "@/components/ui/table";
import { cn } from "@/lib/cn";
import { formatDate, formatMoney } from "@/lib/format";
import { qs, useResource } from "@/lib/admin/use-resource";
import type { Order, Paginated } from "@/lib/types";

const TABS = [
  { value: "", label: "Toutes" },
  { value: "pending", label: "Soumises" },
  { value: "confirmed", label: "Confirmées" },
  { value: "processing", label: "En préparation" },
  { value: "shipped", label: "Expédiées" },
  { value: "delivered", label: "Livrées" },
  { value: "cancelled", label: "Annulées" },
  { value: "refunded", label: "Remboursées" },
];

function OrdersList() {
  const router = useRouter();
  const params = useSearchParams();
  const status = params.get("status") ?? "";
  const [q, setQ] = useState(params.get("q") ?? "");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(1);
  const query = qs({ status, q, from, to });
  const { data, loading } = useResource<Paginated<Order> & { status_counts: Record<string, number> }>(`/admin/orders${qs({ status, q, from, to, page })}`);
  const total = data ? Object.values(data.status_counts).reduce((a, b) => a + Number(b), 0) : 0;

  return (
    <>
      <AdminPageHeader
        title="Commandes"
        actions={
          <a href={`/api/proxy/v1/admin/orders/export${query}`} className="inline-flex h-9 items-center gap-2 border border-border bg-surface px-4 text-xs hover:border-fg">
            <Download className="size-3.5" /> Exporter CSV
          </a>
        }
      />
      <div className="scrollbar-none mb-4 flex gap-1 overflow-x-auto border-b border-border">
        {TABS.map((t) => {
          const count = t.value ? data?.status_counts[t.value] ?? 0 : total;
          return (
            <button key={t.value} type="button" onClick={() => { setPage(1); router.replace(`/admin/commandes${t.value ? `?status=${t.value}` : ""}`); }} className={cn("-mb-px shrink-0 border-b-2 px-3 pb-3 text-sm", status === t.value ? "border-fg text-fg" : "border-transparent text-muted hover:text-fg")}>
              {t.label} <span className="text-xs text-subtle">{count}</span>
            </button>
          );
        })}
      </div>
      <div className="mb-4 flex flex-wrap items-end gap-3">
        <div className="relative w-full max-w-xs">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-subtle" />
          <input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="N°, nom, téléphone, ville…" aria-label="Rechercher" className="h-10 w-full border border-border bg-surface pl-9 pr-4 text-sm outline-none" />
        </div>
        <label className="text-xs text-muted">Du <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="mt-1 h-10 w-40" /></label>
        <label className="text-xs text-muted">Au <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="mt-1 h-10 w-40" /></label>
      </div>

      {!data ? (
        <Skeleton className="h-96 w-full" />
      ) : data.data.length === 0 ? (
        <EmptyState title="Aucune commande" description="Aucune commande ne correspond à ces filtres." />
      ) : (
        <div className={loading ? "opacity-60" : undefined}>
          <Table>
            <thead>
              <tr>
                <Th>Commande</Th>
                <Th>Client</Th>
                <Th>Ville</Th>
                <Th>Date</Th>
                <Th>Statut</Th>
                <Th className="text-right">Total</Th>
              </tr>
            </thead>
            <tbody>
              {data.data.map((o) => (
                <tr key={o.number} className="cursor-pointer hover:bg-surface-2/40" onClick={() => router.push(`/admin/commandes/${o.number}`)}>
                  <Td><Link href={`/admin/commandes/${o.number}`} className="font-medium hover:underline" onClick={(e) => e.stopPropagation()}>{o.number}</Link><span className="block text-xs text-muted">{o.items_count} article(s)</span></Td>
                  <Td>{o.customer.name}<span className="block text-xs text-muted">{o.customer.phone}</span></Td>
                  <Td>{o.shipping_address.city}</Td>
                  <Td className="whitespace-nowrap text-xs">{formatDate(o.timestamps.placed_at, true)}</Td>
                  <Td><OrderStatusBadge status={o.status} label={o.status_label} /></Td>
                  <Td className="text-right tabular-nums">{formatMoney(o.totals.total)}</Td>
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

export default function OrdersAdmin() {
  return (
    <Suspense>
      <OrdersList />
    </Suspense>
  );
}

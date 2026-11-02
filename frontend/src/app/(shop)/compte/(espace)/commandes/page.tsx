"use client";

import { Package } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { OrderStatusBadge } from "@/components/account/status-badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api/client";
import { formatDate, formatMoney } from "@/lib/format";
import type { Order, Paginated } from "@/lib/types";

export default function OrdersPage() {
  const [result, setResult] = useState<Paginated<Order> | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);

  function load(page = 1) {
    return api
      .get<Paginated<Order>>(`/account/orders?page=${page}`)
      .then((r) => {
        setResult(r);
        setOrders((prev) => (page === 1 ? r.data : [...prev, ...r.data]));
      })
      .catch(() => setResult({ data: [], meta: { current_page: 1, last_page: 1, per_page: 10, total: 0 } }));
  }

  useEffect(() => {
    api
      .get<Paginated<Order>>("/account/orders")
      .then((r) => {
        setResult(r);
        setOrders(r.data);
      })
      .catch(() => setResult({ data: [], meta: { current_page: 1, last_page: 1, per_page: 10, total: 0 } }));
  }, []);

  return (
    <div>
      <h1 className="mb-8 font-display text-4xl">Mes commandes</h1>
      {!result ? (
        <Skeleton className="h-64 w-full" />
      ) : orders.length === 0 ? (
        <EmptyState icon={Package} title="Aucune commande" description="Vos commandes passées avec ce compte apparaîtront ici." action={<ButtonLink href="/boutique">Commencer mes achats</ButtonLink>} />
      ) : (
        <>
          <ul className="space-y-3">
            {orders.map((o) => (
              <li key={o.number}>
                <Link href={`/compte/commandes/${o.number}`} className="grid gap-3 rounded-xl border border-border p-5 hover:border-fg/40 sm:grid-cols-[1fr_auto_auto] sm:items-center sm:gap-8">
                  <span>
                    <span className="block font-medium">{o.number}</span>
                    <span className="text-xs text-muted">Passée le {formatDate(o.timestamps.placed_at)} · {o.items_count} article(s)</span>
                  </span>
                  <OrderStatusBadge status={o.status} label={o.status_label} />
                  <span className="tabular-nums">{formatMoney(o.totals.total)}</span>
                </Link>
              </li>
            ))}
          </ul>
          {result.meta.current_page < result.meta.last_page && (
            <Button variant="outline" className="mt-6" onClick={() => load(result.meta.current_page + 1)}>
              Charger plus
            </Button>
          )}
        </>
      )}
    </div>
  );
}

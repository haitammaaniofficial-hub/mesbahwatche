"use client";

import { Package } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { OrderStatusBadge } from "@/components/account/status-badge";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api/client";
import { cn } from "@/lib/cn";
import { formatDate, formatMoney } from "@/lib/format";
import type { Order, Paginated } from "@/lib/types";
import { useSession } from "@/stores/session";

export default function AccountDashboard() {
  const user = useSession((s) => s.user);
  const [orders, setOrders] = useState<Order[] | null>(null);

  useEffect(() => {
    api.get<Paginated<Order>>("/account/orders").then((r) => setOrders(r.data)).catch(() => setOrders([]));
  }, []);

  return (
    <div className="space-y-10">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
        {[
          { label: "Commandes", value: orders?.length ?? "—", href: "/compte/commandes", className: "" },
          { label: "Téléphone", value: user?.phone ?? "Non renseigné", href: "/compte/parametres", className: "" },
          { label: "E-mail", value: user?.email, href: "/compte/parametres", className: "col-span-2 sm:col-span-1" },
        ].map((c) => (
          <Link key={c.label} href={c.href} className={cn("min-w-0 rounded-xl border border-border p-4 hover:border-fg/40 sm:p-5", c.className)}>
            <p className="eyebrow text-subtle">{c.label}</p>
            <p className="mt-2 truncate text-sm">{c.value}</p>
          </Link>
        ))}
      </div>
      <section>
        <h1 className="mb-4 font-display text-2xl sm:mb-6 sm:text-3xl">Dernières commandes</h1>
        {orders === null ? (
          <Skeleton className="h-40 w-full" />
        ) : orders.length === 0 ? (
          <EmptyState icon={Package} title="Aucune commande pour le moment" action={<ButtonLink href="/boutique">Découvrir la boutique</ButtonLink>} />
        ) : (
          <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border">
            {orders.slice(0, 5).map((o) => (
              <li key={o.number}>
                <Link href={`/compte/commandes/${o.number}`} className="flex flex-wrap items-center justify-between gap-3 p-4 hover:bg-surface-2/50 sm:p-5">
                  <span>
                    <span className="block text-sm font-medium">{o.number}</span>
                    <span className="text-xs text-muted">{formatDate(o.timestamps.placed_at)} · {o.items_count} article(s)</span>
                  </span>
                  <span className="flex items-center gap-4">
                    <OrderStatusBadge status={o.status} label={o.status_label} />
                    <span className="text-sm tabular-nums">{formatMoney(o.totals.total)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

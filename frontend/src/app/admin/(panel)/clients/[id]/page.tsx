"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { OrderStatusBadge } from "@/components/account/status-badge";
import { AdminPageHeader, Card } from "@/components/admin/shell";
import { StatCard } from "@/components/admin/stat-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api/client";
import { errorMessage } from "@/lib/api/errors";
import { formatDate, formatMoney } from "@/lib/format";
import { useResource } from "@/lib/admin/use-resource";
import type { Address, Order, User } from "@/lib/types";

export default function CustomerPage() {
  const { id } = useParams<{ id: string }>();
  const { data, setData } = useResource<{ data: User; orders: Order[]; addresses: Address[] }>(`/admin/customers/${id}`);
  if (!data) return <Skeleton className="h-[60vh] w-full" />;
  const user = data.data;

  async function toggle() {
    if (!confirm(user.is_active ? "Désactiver ce compte ? Le client sera déconnecté." : "Réactiver ce compte ?")) return;
    try {
      const updated = await api.patch<User>(`/admin/customers/${id}`, { is_active: !user.is_active });
      setData((d) => (d ? { ...d, data: { ...d.data, ...updated } } : d));
      toast.success(updated.is_active ? "Compte réactivé" : "Compte désactivé");
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  return (
    <>
      <AdminPageHeader
        title={user.name}
        description={<><Link href="/admin/clients" className="hover:underline">← Clients</Link> · inscrit le {formatDate(user.created_at)}</>}
        actions={<><Badge tone={user.is_active ? "success" : "danger"}>{user.is_active ? "Actif" : "Désactivé"}</Badge><Button size="sm" variant="outline" onClick={toggle}>{user.is_active ? "Désactiver" : "Réactiver"}</Button></>}
      />
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard label="Commandes" value={user.orders_count ?? 0} />
        <StatCard label="Total livré" value={formatMoney(user.orders_sum_total ?? 0)} />
        <StatCard label="Dernière connexion" value={<span className="text-xl">{user.last_login_at ? formatDate(user.last_login_at) : "—"}</span>} />
      </div>
      <div className="grid gap-6 xl:grid-cols-[1fr_22rem]">
        <Card title="Historique des commandes">
          <ul className="divide-y divide-border">
            {data.orders.map((o) => (
              <li key={o.number}>
                <Link href={`/admin/commandes/${o.number}`} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm hover:bg-surface-2/40">
                  <span>{o.number}<span className="block text-xs text-muted">{formatDate(o.timestamps.placed_at)}</span></span>
                  <span className="flex items-center gap-3"><OrderStatusBadge status={o.status} label={o.status_label} /><span className="tabular-nums">{formatMoney(o.totals.total)}</span></span>
                </Link>
              </li>
            ))}
            {!data.orders.length && <li className="py-6 text-center text-sm text-muted">Aucune commande</li>}
          </ul>
        </Card>
        <div className="space-y-6">
          <Card title="Contact">
            <p className="text-sm">{user.email}</p>
            <p className="text-sm text-muted">{user.phone ?? "—"}</p>
            <p className="mt-2 text-xs text-muted">Newsletter : {user.marketing_opt_in ? "oui" : "non"}</p>
          </Card>
          <Card title="Adresses">
            <ul className="space-y-3 text-sm">
              {data.addresses.map((a) => <li key={a.id}>{a.address_line}, {a.city}{a.is_default && <Badge tone="accent" className="ml-2">Défaut</Badge>}</li>)}
              {!data.addresses.length && <li className="text-muted">Aucune</li>}
            </ul>
          </Card>
        </div>
      </div>
    </>
  );
}

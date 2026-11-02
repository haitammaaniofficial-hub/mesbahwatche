"use client";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AdminPageHeader } from "@/components/admin/shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/form";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, Td, Th } from "@/components/ui/table";
import { formatDate, formatMoney } from "@/lib/format";
import { qs, useResource } from "@/lib/admin/use-resource";
import type { Paginated, User } from "@/lib/types";

export default function CustomersPage() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [role, setRole] = useState("customer");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const { data, loading } = useResource<Paginated<User>>(`/admin/customers${qs({ q, role, status, page })}`);

  return (
    <>
      <AdminPageHeader title="Clients" description="Comptes clients. Les commandes invitées sont regroupées par numéro de téléphone dans chaque commande." />
      <div className="mb-4 flex flex-wrap gap-3">
        <div className="relative w-full max-w-xs">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-subtle" />
          <input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Nom, e-mail, téléphone" aria-label="Rechercher" className="h-10 w-full border border-border bg-surface pl-9 pr-4 text-sm outline-none" />
        </div>
        <Select aria-label="Rôle" value={role} onChange={(e) => { setRole(e.target.value); setPage(1); }} className="h-10 w-44">
          <option value="customer">Clients</option>
          <option value="staff">Équipe</option>
          <option value="admin">Administrateurs</option>
          <option value="all">Tous</option>
        </Select>
        <Select aria-label="Statut" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="h-10 w-40">
          <option value="">Tous statuts</option>
          <option value="active">Actifs</option>
          <option value="disabled">Désactivés</option>
        </Select>
      </div>
      {!data ? (
        <Skeleton className="h-96 w-full" />
      ) : (
        <div className={loading ? "opacity-60" : undefined}>
          <Table>
            <thead>
              <tr>
                <Th>Nom</Th>
                <Th>Contact</Th>
                <Th className="text-right">Commandes</Th>
                <Th className="text-right">Total livré</Th>
                <Th>Inscrit le</Th>
                <Th>Statut</Th>
              </tr>
            </thead>
            <tbody>
              {data.data.map((u) => (
                <tr key={u.id} className="cursor-pointer hover:bg-surface-2/40" onClick={() => router.push(`/admin/clients/${u.id}`)}>
                  <Td className="font-medium">{u.name}</Td>
                  <Td className="text-xs">{u.email}<span className="block text-muted">{u.phone}</span></Td>
                  <Td className="text-right tabular-nums">{u.orders_count ?? 0}</Td>
                  <Td className="text-right tabular-nums">{formatMoney(u.orders_sum_total ?? 0)}</Td>
                  <Td className="text-xs">{formatDate(u.created_at)}</Td>
                  <Td>{u.is_active ? <Badge tone="success">Actif</Badge> : <Badge tone="danger">Désactivé</Badge>}</Td>
                </tr>
              ))}
              {!data.data.length && <tr><Td colSpan={6} className="py-10 text-center text-muted">Aucun compte</Td></tr>}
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

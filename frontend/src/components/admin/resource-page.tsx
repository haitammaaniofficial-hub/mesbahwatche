"use client";

import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, Td, Th } from "@/components/ui/table";
import { api } from "@/lib/api/client";
import { ApiError, errorMessage } from "@/lib/api/errors";
import { qs, useResource } from "@/lib/admin/use-resource";
import type { Paginated } from "@/lib/types";
import { FieldControl, type FieldDef } from "./fields";
import { AdminPageHeader } from "./shell";

export interface Column<T> {
  label: string;
  render: (row: T) => ReactNode;
  className?: string;
}

interface ResourcePageProps<T extends { id: number }> {
  title: string;
  description?: string;
  endpoint: string;
  singular: string;
  columns: Column<T>[];
  fields: FieldDef[];
  defaults: Record<string, unknown>;
  /** Maps a loaded record to form values (e.g. image URL → stored path). */
  toForm?: (row: T) => Record<string, unknown>;
  searchable?: boolean;
  /** Extra fetch after open (e.g. collection product ids). */
  loadDetail?: boolean;
}

/** Generic list + create/edit/delete page for simple back-office entities. */
export function ResourcePage<T extends { id: number }>({ title, description, endpoint, singular, columns, fields, defaults, toForm, searchable = true, loadDetail }: ResourcePageProps<T>) {
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const { data, loading, reload } = useResource<Paginated<T>>(`${endpoint}${qs({ q, page })}`);
  const [editing, setEditing] = useState<{ id: number | null; values: Record<string, unknown> } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  async function open(row?: T) {
    setErrors({});
    if (!row) return setEditing({ id: null, values: { ...defaults } });
    let record = row;
    if (loadDetail) record = await api.get<T>(`${endpoint}/${row.id}`);
    setEditing({ id: row.id, values: { ...defaults, ...(toForm ? toForm(record) : (record as Record<string, unknown>)) } });
  }

  async function save() {
    if (!editing) return;
    setSaving(true);
    setErrors({});
    try {
      const payload = Object.fromEntries(fields.map((f) => [f.name, editing.values[f.name]]));
      if (editing.id) await api.put(`${endpoint}/${editing.id}`, payload);
      else await api.post(endpoint, payload);
      toast.success(`${singular} enregistré(e)`);
      setEditing(null);
      reload();
    } catch (error) {
      if (error instanceof ApiError) setErrors(Object.fromEntries(Object.entries(error.errors).map(([k, v]) => [k, v[0]])));
      toast.error(errorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  async function remove(row: T) {
    if (!confirm(`Supprimer définitivement cet élément ?`)) return;
    try {
      await api.delete(`${endpoint}/${row.id}`);
      toast.success("Supprimé");
      reload();
    } catch (error) {
      toast.error(errorMessage(error));
    }
  }

  return (
    <>
      <AdminPageHeader title={title} description={description} actions={<Button size="sm" onClick={() => open()}><Plus className="size-4" /> Ajouter</Button>} />
      {searchable && (
        <div className="relative mb-4 max-w-sm">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-subtle" />
          <input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Rechercher…" aria-label="Rechercher" className="h-10 w-full border border-border bg-surface pl-9 pr-4 text-sm outline-none focus:border-fg/40" />
        </div>
      )}

      {!data ? (
        <Skeleton className="h-64 w-full" />
      ) : data.data.length === 0 ? (
        <EmptyState title="Rien pour le moment" description={`Aucun(e) ${singular.toLowerCase()} trouvé(e).`} action={<Button onClick={() => open()}>Ajouter</Button>} />
      ) : (
        <div className={loading ? "opacity-60" : undefined}>
          <Table>
            <thead>
              <tr>
                {columns.map((c) => <Th key={c.label} className={c.className}>{c.label}</Th>)}
                <Th className="w-24 text-right">Actions</Th>
              </tr>
            </thead>
            <tbody>
              {data.data.map((row) => (
                <tr key={row.id} className="hover:bg-surface-2/40">
                  {columns.map((c) => <Td key={c.label} className={c.className}>{c.render(row)}</Td>)}
                  <Td className="text-right">
                    <div className="flex justify-end gap-1">
                      <button type="button" onClick={() => open(row)} className="p-2 hover:bg-surface-2" aria-label="Modifier"><Pencil className="size-4" /></button>
                      <button type="button" onClick={() => remove(row)} className="p-2 text-danger hover:bg-danger/10" aria-label="Supprimer"><Trash2 className="size-4" /></button>
                    </div>
                  </Td>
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

      <Dialog open={editing !== null} onClose={() => setEditing(null)} title={editing?.id ? `Modifier — ${singular}` : `Nouveau — ${singular}`} className="w-[min(94vw,44rem)]">
        {editing && (
          <form
            className="p-6"
            onSubmit={(e) => {
              e.preventDefault();
              save();
            }}
          >
            <div className="grid gap-5 sm:grid-cols-2">
              {fields.map((f) => (
                <FieldControl key={f.name} def={f} values={editing.values} error={errors[f.name]} setValue={(name, value) => setEditing((s) => (s ? { ...s, values: { ...s.values, [name]: value } } : s))} />
              ))}
            </div>
            <div className="mt-8 flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setEditing(null)}>Annuler</Button>
              <Button type="submit" loading={saving}>Enregistrer</Button>
            </div>
          </form>
        )}
      </Dialog>
    </>
  );
}

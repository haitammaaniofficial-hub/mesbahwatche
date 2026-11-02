"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { MapPin, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Checkbox, Field, Input, Textarea } from "@/components/ui/form";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api/client";
import { ApiError, errorMessage } from "@/lib/api/errors";
import { formatPhone } from "@/lib/format";
import { addressSchema } from "@/lib/schemas";
import type { Address } from "@/lib/types";

type Values = z.infer<typeof addressSchema>;

function AddressForm({ address, onSaved }: { address?: Address; onSaved: () => void }) {
  const { register, handleSubmit, formState, setError } = useForm<Values>({
    resolver: zodResolver(addressSchema),
    defaultValues: address ? { ...address, label: address.label ?? "", phone: formatPhone(address.phone) } : { is_default: false },
  });
  const e = formState.errors;
  return (
    <form
      noValidate
      className="space-y-4 p-6"
      onSubmit={handleSubmit(async (values) => {
        try {
          if (address) await api.put(`/account/addresses/${address.id}`, values);
          else await api.post("/account/addresses", values);
          toast.success("Adresse enregistrée");
          onSaved();
        } catch (error) {
          if (error instanceof ApiError) Object.entries(error.errors).forEach(([k, v]) => setError(k as keyof Values, { message: v[0] }));
          toast.error(errorMessage(error));
        }
      })}
    >
      <Field label="Libellé (ex. Maison, Bureau)" error={e.label?.message}>{(a) => <Input {...a} {...register("label")} />}</Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nom complet" required error={e.full_name?.message}>{(a) => <Input {...a} {...register("full_name")} autoComplete="name" />}</Field>
        <Field label="Téléphone" required error={e.phone?.message}>{(a) => <Input {...a} {...register("phone")} type="tel" autoComplete="tel" />}</Field>
      </div>
      <Field label="Ville" required error={e.city?.message}>{(a) => <Input {...a} {...register("city")} autoComplete="address-level2" />}</Field>
      <Field label="Adresse complète" required error={e.address_line?.message}>{(a) => <Textarea {...a} {...register("address_line")} rows={2} autoComplete="street-address" />}</Field>
      <Checkbox label="Adresse par défaut" {...register("is_default")} />
      <Button type="submit" className="w-full" loading={formState.isSubmitting}>Enregistrer</Button>
    </form>
  );
}

export default function AddressesPage() {
  const [addresses, setAddresses] = useState<Address[] | null>(null);
  const [editing, setEditing] = useState<Address | "new" | null>(null);

  const load = () => api.get<Address[]>("/account/addresses").then(setAddresses).catch(() => setAddresses([]));
  useEffect(() => {
    load();
  }, []);

  return (
    <div>
      <div className="mb-8 flex items-center justify-between gap-4">
        <h1 className="font-display text-4xl">Mes adresses</h1>
        <Button size="sm" onClick={() => setEditing("new")}><Plus className="size-4" /> Ajouter</Button>
      </div>
      {!addresses ? (
        <Skeleton className="h-40 w-full" />
      ) : addresses.length === 0 ? (
        <EmptyState icon={MapPin} title="Aucune adresse enregistrée" description="Vos adresses sont aussi enregistrées automatiquement lors de vos commandes." />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {addresses.map((a) => (
            <li key={a.id} className="rounded-xl border border-border p-5 text-sm">
              <div className="flex items-center justify-between gap-2">
                <p className="font-medium">{a.label || a.city}</p>
                {a.is_default && <Badge tone="accent">Par défaut</Badge>}
              </div>
              <p className="mt-2 text-muted">{a.full_name}<br />{a.address_line}<br />{a.city}<br />{formatPhone(a.phone)}</p>
              <div className="mt-4 flex gap-4 text-xs">
                <button type="button" className="underline underline-offset-4" onClick={() => setEditing(a)}>Modifier</button>
                <button
                  type="button"
                  className="text-danger underline underline-offset-4"
                  onClick={async () => {
                    if (!confirm("Supprimer cette adresse ?")) return;
                    await api.delete(`/account/addresses/${a.id}`).catch((err) => toast.error(errorMessage(err)));
                    load();
                  }}
                >
                  Supprimer
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <Dialog open={editing !== null} onClose={() => setEditing(null)} title={editing === "new" ? "Nouvelle adresse" : "Modifier l’adresse"}>
        {editing !== null && (
          <AddressForm
            address={editing === "new" ? undefined : editing}
            onSaved={() => {
              setEditing(null);
              load();
            }}
          />
        )}
      </Dialog>
    </div>
  );
}

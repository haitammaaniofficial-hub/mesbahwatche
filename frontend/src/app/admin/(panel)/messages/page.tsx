"use client";

import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { AdminPageHeader, Card } from "@/components/admin/shell";
import { Badge } from "@/components/ui/badge";
import { Tabs } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api/client";
import { errorMessage } from "@/lib/api/errors";
import { formatDate } from "@/lib/format";
import { useResource } from "@/lib/admin/use-resource";

interface Message { id: number; name: string; phone: string | null; email: string | null; subject: string | null; message: string; is_read: boolean; created_at: string }
interface Subscriber { id: number; email: string; source: string | null; created_at: string }

export default function MessagesPage() {
  const messages = useResource<{ data: Message[]; total: number }>("/admin/messages?per_page=50");
  const subscribers = useResource<{ data: Subscriber[]; total: number }>("/admin/subscribers?per_page=200");

  return (
    <>
      <AdminPageHeader title="Messages" />
      <Tabs
        items={[
          {
            id: "contact",
            label: `Formulaire de contact (${messages.data?.total ?? 0})`,
            content: !messages.data ? <Skeleton className="h-64" /> : (
              <ul className="space-y-3">
                {messages.data.data.map((m) => (
                  <li key={m.id}>
                    <Card>
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="text-sm">
                          <p className="font-medium">{m.name} {!m.is_read && <Badge tone="accent" className="ml-1">Nouveau</Badge>}</p>
                          <p className="text-xs text-muted">{[m.phone, m.email].filter(Boolean).join(" · ")} · {formatDate(m.created_at, true)}</p>
                        </div>
                        <div className="flex gap-2">
                          {!m.is_read && <button type="button" className="text-xs underline" onClick={() => api.patch(`/admin/messages/${m.id}`).then(messages.reload)}>Marquer lu</button>}
                          <button type="button" aria-label="Supprimer" className="text-danger" onClick={() => confirm("Supprimer ce message ?") && api.delete(`/admin/messages/${m.id}`).then(messages.reload).catch((e) => toast.error(errorMessage(e)))}><Trash2 className="size-4" /></button>
                        </div>
                      </div>
                      {m.subject && <p className="mt-3 text-sm font-medium">{m.subject}</p>}
                      <p className="mt-1 whitespace-pre-line text-sm text-muted">{m.message}</p>
                    </Card>
                  </li>
                ))}
                {!messages.data.data.length && <p className="py-10 text-center text-sm text-muted">Aucun message.</p>}
              </ul>
            ),
          },
          {
            id: "newsletter",
            label: `Newsletter (${subscribers.data?.total ?? 0})`,
            content: !subscribers.data ? <Skeleton className="h-64" /> : (
              <Card>
                <ul className="divide-y divide-border text-sm">
                  {subscribers.data.data.map((s) => (
                    <li key={s.id} className="flex justify-between gap-3 py-2"><span>{s.email}</span><span className="text-xs text-muted">{s.source} · {formatDate(s.created_at)}</span></li>
                  ))}
                  {!subscribers.data.data.length && <li className="py-6 text-center text-muted">Aucun inscrit.</li>}
                </ul>
              </Card>
            ),
          },
        ]}
      />
    </>
  );
}

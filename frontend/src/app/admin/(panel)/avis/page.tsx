"use client";

import { BadgeCheck, Eye, EyeOff, Trash2 } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { toast } from "sonner";
import { AdminPageHeader } from "@/components/admin/shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/form";
import { Rating } from "@/components/ui/rating";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api/client";
import { errorMessage } from "@/lib/api/errors";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/format";
import { qs, useResource } from "@/lib/admin/use-resource";
import type { Paginated, Review } from "@/lib/types";

const TABS = [
  { value: "pending", label: "À modérer" },
  { value: "approved", label: "Publiés" },
  { value: "hidden", label: "Masqués" },
];

function Reviews() {
  const [status, setStatus] = useState(useSearchParams().get("status") ?? "pending");
  const [page, setPage] = useState(1);
  const [replying, setReplying] = useState<number | null>(null);
  const [reply, setReply] = useState("");
  const { data, reload } = useResource<Paginated<Review> & { status_counts: Record<string, number> }>(`/admin/reviews${qs({ status, page })}`);

  async function update(id: number, body: Record<string, unknown>, message: string) {
    try {
      await api.patch(`/admin/reviews/${id}`, body);
      toast.success(message);
      setReplying(null);
      reload();
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  return (
    <>
      <AdminPageHeader title="Avis clients" description="Chaque avis est relu avant publication. Le contenu d’un avis n’est jamais modifié : approuvez, masquez ou répondez." />
      <div className="mb-6 flex gap-1 border-b border-border">
        {TABS.map((t) => (
          <button key={t.value} type="button" onClick={() => { setStatus(t.value); setPage(1); }} className={cn("-mb-px border-b-2 px-3 pb-3 text-sm", status === t.value ? "border-fg" : "border-transparent text-muted")}>
            {t.label} <span className="text-xs text-subtle">{data?.status_counts[t.value] ?? 0}</span>
          </button>
        ))}
      </div>
      {!data ? (
        <Skeleton className="h-64 w-full" />
      ) : data.data.length === 0 ? (
        <p className="py-16 text-center text-sm text-muted">Aucun avis dans cette rubrique.</p>
      ) : (
        <ul className="space-y-4">
          {data.data.map((r) => (
            <li key={r.id} className="border border-border bg-surface p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <Rating value={r.rating} />
                  <p className="mt-2 text-sm"><span className="font-medium">{r.author_name}</span>{r.city && <span className="text-muted"> · {r.city}</span>} <span className="text-xs text-subtle">· {formatDate(r.created_at, true)}</span></p>
                  {r.product && <Link href={`/produit/${r.product.slug}`} target="_blank" className="text-xs underline">{r.product.name}</Link>}
                </div>
                {r.is_verified_purchase ? <Badge tone="success"><BadgeCheck className="size-3" /> Achat vérifié</Badge> : <Badge tone="outline">Non vérifié</Badge>}
              </div>
              {r.title && <p className="mt-3 font-medium">{r.title}</p>}
              <p className="mt-1 text-sm text-muted">{r.body}</p>
              {r.admin_reply && replying !== r.id && <p className="mt-3 bg-surface-2 p-3 text-sm"><span className="eyebrow mr-2 text-accent">Réponse</span>{r.admin_reply}</p>}
              {replying === r.id && (
                <div className="mt-3 space-y-2">
                  <Textarea rows={2} value={reply} onChange={(e) => setReply(e.target.value)} aria-label="Réponse publique" />
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => update(r.id, { admin_reply: reply || null }, "Réponse enregistrée")}>Publier la réponse</Button>
                    <Button size="sm" variant="ghost" onClick={() => setReplying(null)}>Annuler</Button>
                  </div>
                </div>
              )}
              <div className="mt-4 flex flex-wrap gap-2">
                {r.status !== "approved" && <Button size="sm" onClick={() => update(r.id, { status: "approved" }, "Avis publié")}><Eye className="size-3.5" /> Approuver</Button>}
                {r.status !== "hidden" && <Button size="sm" variant="outline" onClick={() => update(r.id, { status: "hidden" }, "Avis masqué")}><EyeOff className="size-3.5" /> Masquer</Button>}
                <Button size="sm" variant="ghost" onClick={() => { setReplying(r.id); setReply(r.admin_reply ?? ""); }}>Répondre</Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-danger"
                  onClick={async () => {
                    if (!confirm("Supprimer définitivement cet avis ?")) return;
                    await api.delete(`/admin/reviews/${r.id}`).then(() => { toast.success("Avis supprimé"); reload(); }).catch((e) => toast.error(errorMessage(e)));
                  }}
                >
                  <Trash2 className="size-3.5" /> Supprimer
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {data && data.meta.last_page > 1 && (
        <div className="mt-4 flex items-center justify-end gap-2 text-sm">
          <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>Précédent</Button>
          <span className="text-muted">{data.meta.current_page} / {data.meta.last_page}</span>
          <Button size="sm" variant="outline" disabled={page >= data.meta.last_page} onClick={() => setPage(page + 1)}>Suivant</Button>
        </div>
      )}
    </>
  );
}

export default function ReviewsPage() {
  return (
    <Suspense>
      <Reviews />
    </Suspense>
  );
}

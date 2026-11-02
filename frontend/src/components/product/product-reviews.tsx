"use client";

import { BadgeCheck, MessageSquareText } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Rating } from "@/components/ui/rating";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api/client";
import { formatDate } from "@/lib/format";
import type { Paginated, Review, ReviewSummary } from "@/lib/types";
import { ReviewForm } from "./review-form";

type ReviewsResponse = Paginated<Review> & { summary: ReviewSummary };

export function ProductReviews({ slug, productName }: { slug: string; productName: string }) {
  const [data, setData] = useState<ReviewsResponse | null>(null);
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<Review[]>([]);
  const [formOpen, setFormOpen] = useState(false);

  const load = useCallback(
    async (p: number) => {
      const res = await api.get<ReviewsResponse>(`/products/${slug}/reviews?page=${p}`);
      setData(res);
      setItems((prev) => (p === 1 ? res.data : [...prev, ...res.data]));
    },
    [slug],
  );

  useEffect(() => {
    api
      .get<ReviewsResponse>(`/products/${slug}/reviews?page=1`)
      .then((res) => {
        setData(res);
        setItems(res.data);
      })
      .catch(() => setData({ data: [], meta: { current_page: 1, last_page: 1, per_page: 6, total: 0 }, summary: { average: null, count: 0, distribution: {} } }));
  }, [slug]);

  if (!data) {
    return (
      <div className="grid gap-6 md:grid-cols-3">
        <Skeleton className="h-40" />
        <Skeleton className="h-40 md:col-span-2" />
      </div>
    );
  }

  const { summary } = data;

  return (
    <div>
      {summary.count === 0 ? (
        <EmptyState
          icon={MessageSquareText}
          title="Aucun avis pour le moment"
          description="Vous avez reçu ce produit ? Partagez votre expérience avec les prochains clients."
          action={<Button variant="outline" onClick={() => setFormOpen(true)}>Donner mon avis</Button>}
        />
      ) : (
        <div className="grid gap-10 lg:grid-cols-[18rem_1fr] lg:gap-16">
          <div>
            <p className="font-display text-6xl">{summary.average?.toFixed(1)}</p>
            <Rating value={summary.average ?? 0} size="md" className="mt-2" />
            <p className="mt-2 text-sm text-muted">{summary.count} avis publiés après modération</p>
            <ul className="mt-6 space-y-2">
              {[5, 4, 3, 2, 1].map((r) => {
                const n = summary.distribution[r] ?? 0;
                return (
                  <li key={r} className="flex items-center gap-3 text-xs">
                    <span className="w-3 text-muted">{r}</span>
                    <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2">
                      <span className="block h-full bg-accent" style={{ width: `${summary.count ? (n / summary.count) * 100 : 0}%` }} />
                    </span>
                    <span className="w-6 text-right text-muted tabular-nums">{n}</span>
                  </li>
                );
              })}
            </ul>
            <Button variant="outline" className="mt-8 w-full" onClick={() => setFormOpen(true)}>
              Donner mon avis
            </Button>
          </div>
          <div>
            <ul className="divide-y divide-border">
              {items.map((r) => (
                <li key={r.id} className="py-6 first:pt-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Rating value={r.rating} />
                    <span className="text-xs text-subtle">{formatDate(r.created_at)}</span>
                  </div>
                  {r.title && <p className="mt-3 font-medium">{r.title}</p>}
                  <p className="mt-2 text-sm leading-relaxed text-muted">{r.body}</p>
                  <p className="mt-3 flex flex-wrap items-center gap-3 text-xs">
                    <span>
                      {r.author_name}
                      {r.city && <span className="text-subtle"> · {r.city}</span>}
                    </span>
                    {r.is_verified_purchase && (
                      <span className="inline-flex items-center gap-1 text-success">
                        <BadgeCheck className="size-3.5" /> Achat vérifié
                      </span>
                    )}
                  </p>
                  {r.admin_reply && (
                    <div className="mt-4 rounded-xl bg-surface-2 p-4 text-sm">
                      <p className="eyebrow mb-1 text-accent">Réponse de Mesbah Watches</p>
                      <p className="text-muted">{r.admin_reply}</p>
                    </div>
                  )}
                </li>
              ))}
            </ul>
            {data.meta.current_page < data.meta.last_page && (
              <Button
                variant="outline"
                className="mt-4"
                onClick={() => {
                  const next = page + 1;
                  setPage(next);
                  load(next);
                }}
              >
                Voir plus d’avis
              </Button>
            )}
          </div>
        </div>
      )}
      <Dialog open={formOpen} onClose={() => setFormOpen(false)} title={`Votre avis sur ${productName}`}>
        <ReviewForm slug={slug} onDone={() => setFormOpen(false)} />
      </Dialog>
    </div>
  );
}

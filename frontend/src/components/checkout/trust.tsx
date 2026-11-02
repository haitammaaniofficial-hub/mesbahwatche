import { BadgeCheck, Quote } from "lucide-react";
import Image from "next/image";
import { InstagramIcon } from "@/components/layout/social-icons";
import { Rating } from "@/components/ui/rating";
import { cn } from "@/lib/cn";
import { STORY_HIGHLIGHT_URL, STORY_REVIEWS } from "@/lib/story-reviews";
import type { Review } from "@/lib/types";

/* Trust blocks shared by the checkout and thank-you pages. They only state real data and published policies. */

export type TrustInfo = {
  deliveryDelay: string | null;
  exchangeHours: number | null;
  whatsapp: string | null;
  instagram: string | null;
  trioEnabled: boolean;
  reviews: Review[];
  reviewStats: { count: number; average: number } | null;
};

/** A certificate-style seal: the brand's own guarantee, written around a ring. */
export function GuaranteeSeal({ className, label = "Garantie Mesbah · Commande protégée · " }: { className?: string; label?: string }) {
  return (
    <span className={cn("relative grid size-24 shrink-0 place-items-center", className)} aria-hidden="true">
      <svg viewBox="0 0 100 100" className="absolute inset-0 size-full motion-safe:animate-[spin_28s_linear_infinite]">
        <defs>
          <path id="seal-ring" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" />
        </defs>
        <circle cx="50" cy="50" r="48" fill="none" stroke="currentColor" strokeOpacity="0.35" strokeWidth="0.75" />
        <circle cx="50" cy="50" r="30" fill="none" stroke="currentColor" strokeOpacity="0.35" strokeWidth="0.75" />
        <text className="fill-current text-[7.5px] font-medium uppercase" textLength="236" lengthAdjust="spacingAndGlyphs">
          <textPath href="#seal-ring" textLength="236" lengthAdjust="spacingAndGlyphs">{label}</textPath>
        </text>
      </svg>
      <span className="grid size-12 place-items-center rounded-full bg-accent text-white dark:text-inverse">
        <BadgeCheck className="size-6" strokeWidth={1.5} />
      </span>
    </span>
  );
}

/** Thumbnails of real customer stories from the "LES AVIS" Instagram highlight. */
export function StoryProof({ count = 4, title = "Ils ont reçu la leur", className }: { count?: number; title?: string; className?: string }) {
  const stories = STORY_REVIEWS.slice(0, count);
  return (
    <div className={className}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium">{title}</p>
        <a href={STORY_HIGHLIGHT_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs text-muted underline-offset-4 hover:text-fg hover:underline">
          <InstagramIcon className="size-3.5" aria-hidden="true" /> Voir les {STORY_REVIEWS.length} avis
        </a>
      </div>
      <ul className="mt-3 grid grid-cols-4 gap-2">
        {stories.map((s) => (
          <li key={s.src} className="group relative aspect-[9/14] overflow-hidden rounded-lg bg-surface-2">
            <Image src={s.src} alt={s.alt} fill sizes="(min-width: 1024px) 6rem, 22vw" className="object-cover transition-transform duration-700 ease-luxe group-hover:scale-105" />
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-1.5 pt-6 pb-1.5 text-[0.625rem] leading-tight text-white">
              <span className="line-clamp-2">« {s.fr ?? s.quote} »</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Rating summary plus a few moderated reviews; renders nothing until the store has reviews. */
export function ReviewProof({ reviews, stats, limit = 2, className }: { reviews: Review[]; stats: TrustInfo["reviewStats"]; limit?: number; className?: string }) {
  const shown = reviews.filter((r) => r.body.trim().length > 0).slice(0, limit);
  if (!stats?.count || !shown.length) return null;
  return (
    <div className={cn("space-y-3", className)}>
      <p className="flex flex-wrap items-center gap-2 text-sm">
        <Rating value={stats.average} />
        <span className="font-medium tabular-nums">{stats.average.toFixed(1)}/5</span>
        <span className="text-muted">· {stats.count} avis clients</span>
      </p>
      {shown.map((r) => (
        <figure key={r.id} className="rounded-xl border border-border bg-surface p-4">
          <Quote className="size-4 text-accent/60" aria-hidden="true" />
          <blockquote className="mt-1.5 line-clamp-3 text-sm leading-relaxed">{r.body}</blockquote>
          <figcaption className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
            <span className="font-medium text-fg">{r.author_name}</span>
            {r.city && <span>· {r.city}</span>}
            {r.is_verified_purchase && (
              <span className="inline-flex items-center gap-1 text-success">
                <BadgeCheck className="size-3.5" aria-hidden="true" /> Achat vérifié
              </span>
            )}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

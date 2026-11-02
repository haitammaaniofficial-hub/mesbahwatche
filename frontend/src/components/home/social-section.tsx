import Image from "next/image";
import { InstagramIcon, TikTokIcon } from "@/components/layout/social-icons";
import type { Banner, PublicSettings } from "@/lib/types";

function handle(url: string): string {
  return "@" + url.replace(/\/$/, "").split("/").pop()!.replace(/^@/, "").split("?")[0];
}

export function SocialSection({ settings, posts }: { settings: PublicSettings; posts: Banner[] }) {
  const instagram = settings["social.instagram"];
  const tiktok = settings["social.tiktok"];
  if (!instagram && !tiktok) return null;

  return (
    <section className="container-luxe py-20 md:py-28">
      <div className="mx-auto max-w-xl text-center">
        <p className="eyebrow text-accent">Communauté</p>
        <h2 className="mt-4 font-display text-4xl md:text-5xl">Rejoignez-nous sur les réseaux</h2>
        <p className="mt-4 text-sm text-muted">Nouveautés, vidéos de nos produits et coulisses : suivez-nous.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {instagram && (
            <a href={instagram} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center gap-2.5 rounded-lg border border-border px-6 text-sm hover:border-fg">
              <InstagramIcon className="size-4" /> {handle(instagram)}
            </a>
          )}
          {tiktok && (
            <a href={tiktok} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center gap-2.5 rounded-lg border border-border px-6 text-sm hover:border-fg">
              <TikTokIcon className="size-4" /> {handle(tiktok)}
            </a>
          )}
        </div>
      </div>
      {posts.length > 0 && (
        <ul className="mt-12 grid grid-cols-3 gap-2 md:grid-cols-6">
          {posts.slice(0, 6).map((p) => (
            <li key={p.id} className="relative aspect-square overflow-hidden rounded-xl bg-surface-2">
              <a href={p.cta_url ?? instagram ?? "#"} target="_blank" rel="noopener noreferrer" aria-label={p.title}>
                {p.image && <Image src={p.image} alt={p.title} fill sizes="(min-width: 768px) 16vw, 33vw" className="object-cover transition-transform duration-500 hover:scale-105" />}
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

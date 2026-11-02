"use client";

import { ChevronLeft, ChevronRight, Expand, Play } from "lucide-react";
import Image from "next/image";
import { useRef, useState, type MouseEvent } from "react";
import { Dialog } from "@/components/ui/dialog";
import { cn } from "@/lib/cn";
import type { Image as ImageType } from "@/lib/types";

function videoEmbed(url: string): { type: "file" | "iframe"; src: string } | null {
  if (/\.(mp4|webm)(\?|$)/i.test(url)) return { type: "file", src: url };
  const yt = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/)|youtu\.be\/)([\w-]{11})/);
  if (yt) return { type: "iframe", src: `https://www.youtube-nocookie.com/embed/${yt[1]}?rel=0` };
  return null;
}

function VideoPlayer({ video, name }: { video: { type: "file" | "iframe"; src: string }; name: string }) {
  return video.type === "file" ? (
    <video src={video.src} controls autoPlay muted playsInline className="h-full w-full object-contain" />
  ) : (
    <iframe src={video.src} title={`Vidéo — ${name}`} className="h-full w-full" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
  );
}

/**
 * Product gallery: one large image with a strip of thumbnails under it (five
 * in view, arrows past that). Swipeable on mobile, hover-zoom on desktop,
 * full-screen lightbox, and an optional real product video as the last thumb.
 */
export function ProductGallery({ images, name, videoUrl }: { images: ImageType[]; name: string; videoUrl?: string | null }) {
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const [lightbox, setLightbox] = useState(false);
  const [showVideo, setShowVideo] = useState(false);
  const [videoDialog, setVideoDialog] = useState(false);
  const track = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const video = videoUrl ? videoEmbed(videoUrl) : null;
  const current = images[index];

  function onMove(e: MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    setZoom({ x: ((e.clientX - rect.left) / rect.width) * 100, y: ((e.clientY - rect.top) / rect.height) * 100 });
  }

  function select(i: number) {
    const next = (i + images.length) % images.length;
    setIndex(next);
    setShowVideo(false);
    const slide = track.current?.children[next] as HTMLElement | undefined;
    if (track.current && slide) track.current.scrollTo({ left: slide.offsetLeft, behavior: "smooth" });
    const thumb = strip.current?.children[next] as HTMLElement | undefined;
    if (strip.current && thumb) strip.current.scrollTo({ left: thumb.offsetLeft - strip.current.clientWidth / 2 + thumb.clientWidth / 2, behavior: "smooth" });
  }

  function openVideo() {
    if (window.matchMedia("(min-width: 1024px)").matches) setShowVideo(true);
    else setVideoDialog(true);
  }

  if (!images.length) {
    return <div className="flex aspect-square items-center justify-center rounded-2xl bg-surface-2 font-display text-5xl text-subtle">MW</div>;
  }

  const thumbClass = "relative aspect-square shrink-0 basis-[calc((100%-3rem)/5)] snap-start overflow-hidden rounded-xl bg-surface-2 transition";

  return (
    <div>
      {/* Main stage (desktop) */}
      <div className="relative hidden lg:block">
        {showVideo && video ? (
          <div className="aspect-square overflow-hidden rounded-2xl bg-black">
            <VideoPlayer video={video} name={name} />
          </div>
        ) : (
          <div
            className="relative aspect-square cursor-zoom-in overflow-hidden rounded-2xl bg-surface-2"
            onMouseMove={onMove}
            onMouseLeave={() => setZoom(null)}
            onClick={() => setLightbox(true)}
          >
            <Image
              src={current.url}
              alt={current.alt ?? name}
              fill
              preload={index === 0}
              sizes="(min-width: 1024px) 50vw, 100vw"
              quality={80}
              className="object-cover transition-transform duration-200 ease-out"
              style={zoom ? { transform: "scale(2)", transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
            />
            <span className="pointer-events-none absolute bottom-4 right-4 flex items-center gap-1.5 rounded-full bg-surface/85 px-3 py-1.5 text-xs backdrop-blur">
              <Expand className="size-3.5" /> Agrandir
            </span>
          </div>
        )}
      </div>

      {/* Swipe carousel (mobile) */}
      <div
        ref={track}
        className="scrollbar-none -mx-(--gutter) flex snap-x snap-mandatory overflow-x-auto sm:mx-0 lg:hidden"
        onScroll={(e) => {
          const el = e.currentTarget;
          setIndex(Math.min(images.length - 1, Math.round(el.scrollLeft / el.clientWidth)));
        }}
      >
        {images.map((img, i) => (
          <button key={img.id} type="button" onClick={() => setLightbox(true)} className="relative aspect-square w-full shrink-0 snap-center overflow-hidden bg-surface-2 sm:rounded-2xl" aria-label={`Agrandir l’image ${i + 1}`}>
            <Image src={img.url} alt={img.alt ?? name} fill preload={i === 0} sizes="100vw" quality={80} className="object-cover" />
          </button>
        ))}
      </div>

      {/* Thumbnail strip (all sizes) */}
      {(images.length > 1 || video) && (
        <div className="relative mt-3 lg:mt-4">
          <div ref={strip} className="scrollbar-none flex snap-x gap-3 overflow-x-auto">
            {images.map((img, i) => (
              <button
                key={img.id}
                type="button"
                onClick={() => select(i)}
                aria-label={`Image ${i + 1}`}
                aria-current={i === index && !showVideo}
                className={cn(thumbClass, i === index && !showVideo ? "ring-2 ring-accent ring-inset" : "opacity-75 hover:opacity-100")}
              >
                <Image src={img.url} alt="" fill sizes="(min-width: 1024px) 120px, 20vw" className="object-cover" />
              </button>
            ))}
            {video && (
              <button type="button" onClick={openVideo} aria-label="Voir la vidéo" className={cn(thumbClass, showVideo ? "ring-2 ring-accent ring-inset" : "hover:opacity-90")}>
                <Image src={(images[1] ?? images[0]).url} alt="" fill sizes="(min-width: 1024px) 120px, 20vw" className="object-cover brightness-75" />
                <span className="absolute inset-0 flex items-center justify-center">
                  <span className="flex size-10 items-center justify-center rounded-full bg-surface/90 text-fg shadow-md">
                    <Play className="ml-0.5 size-4 fill-current" />
                  </span>
                </span>
              </button>
            )}
          </div>
          {images.length > 1 && (
            <>
              <button type="button" onClick={() => select(index - 1)} aria-label="Image précédente" className="absolute top-1/2 -left-3 hidden size-8 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-surface shadow-sm hover:border-fg sm:flex">
                <ChevronLeft className="size-4" />
              </button>
              <button type="button" onClick={() => select(index + 1)} aria-label="Image suivante" className="absolute top-1/2 -right-3 hidden size-8 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-surface shadow-sm hover:border-fg sm:flex">
                <ChevronRight className="size-4" />
              </button>
            </>
          )}
        </div>
      )}

      {videoDialog && video && (
        <Dialog open onClose={() => setVideoDialog(false)} title={`Vidéo — ${name}`} side="center">
          <div className="aspect-[9/16] max-h-[75vh] w-full overflow-hidden rounded-xl bg-black">
            <VideoPlayer video={video} name={name} />
          </div>
        </Dialog>
      )}

      <Dialog open={lightbox} onClose={() => setLightbox(false)} title={name} side="center" className="w-[min(96vw,64rem)]">
        <div className="relative aspect-square max-h-[80vh] w-full overflow-hidden rounded-xl bg-surface-2">
          <Image src={current.url} alt={current.alt ?? name} fill sizes="96vw" quality={80} className="object-contain" />
        </div>
        {images.length > 1 && (
          <div className="flex justify-center gap-2 p-4">
            {images.map((img, i) => (
              <button key={img.id} type="button" onClick={() => setIndex(i)} aria-label={`Image ${i + 1}`} className={cn("relative size-14 overflow-hidden rounded-lg", i === index ? "ring-1 ring-fg" : "opacity-60")}>
                <Image src={img.url} alt="" fill sizes="56px" className="object-cover" />
              </button>
            ))}
          </div>
        )}
      </Dialog>
    </div>
  );
}

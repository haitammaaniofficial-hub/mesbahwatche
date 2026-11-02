"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, Pause, Play, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Swiper as SwiperType } from "swiper";
import { A11y, EffectCube } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/effect-cube";
import {
  InstagramColorIcon,
  InstagramIcon,
  WhatsAppColorIcon,
} from "@/components/layout/social-icons";
import { cn } from "@/lib/cn";
import { STORY_HIGHLIGHT_URL, STORY_REVIEWS, type StoryReview } from "@/lib/story-reviews";

const EASE = [0.22, 1, 0.36, 1] as const;
const STORY_MS = 5500;
/** Cruising velocity of the rail, in px/s; negative moves the cards left to right. */
const FLOW_SPEED = -45;
const CARD = "aspect-[9/16] w-[40vw] max-w-[12.5rem] sm:w-44 lg:w-48";

/**
 * Real customer messages from the "LES AVIS" Instagram highlight: an endless,
 * left-to-right rail of story cards that opens a full-screen, Instagram-style
 * viewer (cube transition, timed progress bars, tap / hold / swipe / arrow keys).
 */
export function StoryReviews({ heading }: { heading: ReactNode }) {
  const reduce = useReducedMotion();
  const [openAt, setOpenAt] = useState<number | null>(null);
  const [seen, setSeen] = useState<ReadonlySet<number>>(() => new Set());
  const markSeen = (i: number) => setSeen((s) => (s.has(i) ? s : new Set(s).add(i)));

  return (
    <div>
      <div className="container-luxe mb-4 flex flex-col items-center md:mb-6">
        {heading}
        <button
          type="button"
          onClick={() =>
            setOpenAt(seen.size && seen.size < STORY_REVIEWS.length ? firstUnseen(seen) : 0)
          }
          className="group rounded-full border-border bg-surface hover:border-accent hover:bg-accent-soft -mt-4 inline-flex shrink-0 items-center gap-2 border py-2 pr-4 pl-2 text-sm transition-colors duration-300 md:-mt-6"
        >
          <span className="bg-fg text-bg grid size-7 rounded-full place-items-center transition-transform duration-300 group-hover:scale-110">
            <Play className="ml-0.5 size-3 fill-current" aria-hidden="true" />
          </span>
          Tout regarder
        </button>
      </div>

      <StoryRail seen={seen} paused={openAt !== null} onOpen={setOpenAt} />

      {openAt !== null && (
        <StoryViewer
          start={openAt}
          reduce={!!reduce}
          onSeen={markSeen}
          onClose={() => setOpenAt(null)}
        />
      )}
    </div>
  );
}

/**
 * Endless rail drifting left to right on a 3D drum: the centre card comes forward and
 * lights up, the edges recede, and every card bobs gently. It eases to a stop under
 * the mouse, can be dragged and flung, and speeds up while the page is scrolled.
 * Two copies of the stories make the loop seamless; the second one is hidden from assistive tech and the tab order.
 */
function StoryRail({
  seen,
  paused,
  onOpen,
}: {
  seen: ReadonlySet<number>;
  paused: boolean;
  onOpen: (i: number) => void;
}) {
  const reduce = useReducedMotion();
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLDivElement | null)[]>([]);
  const offset = useRef(0);
  const velocity = useRef(FLOW_SPEED);
  const hold = useRef({ hover: false, paused });
  const drag = useRef<{ startX: number; lastX: number; lastT: number; moved: boolean; v: number } | null>(null);
  const suppressClick = useRef(false);
  const n = STORY_REVIEWS.length;
  const copies = reduce ? 1 : 2;

  useEffect(() => {
    hold.current.paused = paused;
  }, [paused]);

  useEffect(() => {
    const vp = viewport.current;
    const tr = track.current;
    if (reduce || !vp || !tr) return;
    let raf = 0;
    let last = performance.now();
    let lastScroll = window.scrollY;

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const scrolled = Math.abs(window.scrollY - lastScroll);
      lastScroll = window.scrollY;

      if (!drag.current?.moved) {
        const boost = Math.min((scrolled / Math.max(dt, 0.001)) * 0.3, 700);
        const target = hold.current.hover || hold.current.paused ? 0 : FLOW_SPEED + Math.sign(FLOW_SPEED) * boost;
        velocity.current += (target - velocity.current) * Math.min(1, dt * 2.5);
        offset.current += velocity.current * dt;
      }
      const period = (items.current[n]?.offsetLeft ?? 0) - (items.current[0]?.offsetLeft ?? 0);
      if (period > 0) offset.current = ((offset.current % period) + period) % period;
      tr.style.transform = `translate3d(${-offset.current}px,0,0)`;

      const half = vp.clientWidth / 2;
      items.current.forEach((el, i) => {
        if (!el) return;
        const t = Math.max(-1.6, Math.min(1.6, (el.offsetLeft + el.offsetWidth / 2 - offset.current - half) / half));
        const a = Math.min(Math.abs(t), 1);
        const bob = Math.sin(now / 900 + i * 0.9) * 5;
        el.style.transform = `translate3d(0,${bob - (1 - a) * 12}px,${-a * 110}px) rotateY(${t * 26}deg) scale(${1.04 - a * 0.1})`;
        el.style.setProperty("--f", (1 - a).toFixed(3));
      });
      raf = requestAnimationFrame(tick);
    };

    // Only animate while the rail is on screen.
    const io = new IntersectionObserver(
      ([entry]) => {
        cancelAnimationFrame(raf);
        if (entry.isIntersecting) {
          last = performance.now();
          lastScroll = window.scrollY;
          raf = requestAnimationFrame(tick);
        }
      },
      { rootMargin: "120px" },
    );
    io.observe(vp);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [reduce, n]);

  const release = () => {
    const d = drag.current;
    drag.current = null;
    if (!d?.moved) return;
    velocity.current = Math.max(-2500, Math.min(2500, d.v));
    suppressClick.current = true;
    requestAnimationFrame(() => (suppressClick.current = false));
  };

  return (
    <motion.div
      className="container-luxe"
      initial={reduce ? false : { opacity: 0, x: -120 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 1.1, ease: EASE }}
    >
      <div
        ref={viewport}
        role="region"
        aria-label="Stories des avis clients"
        onPointerEnter={(e) => e.pointerType === "mouse" && (hold.current.hover = true)}
        onPointerLeave={() => (hold.current.hover = false)}
        onFocus={() => (hold.current.hover = true)}
        onBlur={() => (hold.current.hover = false)}
        onPointerDown={(e) => {
          if (reduce || (e.pointerType === "mouse" && e.button !== 0)) return;
          drag.current = { startX: e.clientX, lastX: e.clientX, lastT: e.timeStamp, moved: false, v: 0 };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) return;
          if (!d.moved && Math.abs(e.clientX - d.startX) > 6) {
            d.moved = true;
            e.currentTarget.setPointerCapture(e.pointerId);
          }
          if (d.moved) {
            const dx = e.clientX - d.lastX;
            offset.current -= dx;
            d.v = (-dx / (Math.max(e.timeStamp - d.lastT, 1) / 1000)) * 0.7 + d.v * 0.3;
          }
          d.lastX = e.clientX;
          d.lastT = e.timeStamp;
        }}
        onPointerUp={release}
        onPointerCancel={release}
        onClickCapture={(e) => {
          if (!suppressClick.current) return;
          e.preventDefault();
          e.stopPropagation();
        }}
        className={cn(
          "relative [mask-image:linear-gradient(to_right,transparent,#000_7%,#000_93%,transparent)]",
          reduce ? "scrollbar-none overflow-x-auto" : "cursor-grab touch-pan-y overflow-hidden [perspective:1100px] active:cursor-grabbing",
        )}
      >
        <div ref={track} className="pointer-events-none flex w-max gap-4 py-10 will-change-transform [transform-style:preserve-3d] md:gap-6 md:py-12">
          {Array.from({ length: copies }, (_, copy) =>
            STORY_REVIEWS.map((story, i) => (
              <div
                key={`${copy}-${story.src}`}
                ref={(el) => {
                  items.current[copy * n + i] = el;
                }}
                className="pointer-events-auto shrink-0 will-change-transform [transform-style:preserve-3d]"
              >
                <StoryCard story={story} index={i} seen={seen.has(i)} duplicate={copy > 0} onOpen={() => onOpen(i)} />
              </div>
            )),
          )}
        </div>
      </div>
    </motion.div>
  );
}

function firstUnseen(seen: ReadonlySet<number>): number {
  return STORY_REVIEWS.findIndex((_, i) => !seen.has(i));
}

function ChannelBadge({
  channel,
  className,
}: {
  channel: StoryReview["channel"];
  className?: string;
}) {
  const Icon = channel === "WhatsApp" ? WhatsAppColorIcon : InstagramColorIcon;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 bg-black/45 py-1 pr-2.5 pl-1.5 text-[0.625rem] font-medium tracking-wide text-white backdrop-blur-md",
        className,
      )}
    >
      <Icon className="size-3.5" aria-hidden="true" /> {channel}
    </span>
  );
}

/** Rail card: rotating gold ring until it has been watched, then a quiet border like Instagram. */
function StoryCard({
  story,
  index,
  seen,
  duplicate,
  onOpen,
}: {
  story: StoryReview;
  index: number;
  seen: boolean;
  duplicate?: boolean;
  onOpen: () => void;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.button
      type="button"
      onClick={onOpen}
      aria-hidden={duplicate || undefined}
      tabIndex={duplicate ? -1 : undefined}
      aria-label={`Voir l’avis ${index + 1} : « ${story.quote} »`}
      initial={reduce ? false : { opacity: 0, y: 32, rotate: index % 2 ? 2 : -2 }}
      whileInView={{ opacity: 1, y: 0, rotate: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.8, delay: Math.min(index, 6) * 0.07, ease: EASE }}
      // --f (0–1) is set by the rail: how close this card is to the centre.
      style={{ boxShadow: "0 34px 50px -26px rgb(0 0 0 / calc(var(--f, 0) * 0.85))" }}
      className={cn(
        CARD,
        "group ease-luxe relative block shrink-0 cursor-pointer overflow-hidden rounded-xl p-[2.5px] text-left transition-transform duration-500 hover:-translate-y-1.5",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "absolute -inset-1/2 transition-opacity duration-700",
          seen
            ? "bg-border"
            : "animate-[spin_6s_linear_infinite] bg-[conic-gradient(from_0deg,var(--accent),var(--accent-soft),var(--accent-strong),#b59460,var(--accent))] motion-reduce:animate-none",
        )}
      />
      <span className="bg-surface-2 ring-bg relative block size-full overflow-hidden rounded-[10px] ring-2">
        <Image
          src={story.src}
          alt=""
          fill
          sizes="(min-width: 1024px) 12rem, (min-width: 640px) 11rem, 40vw"
          quality={70}
          className="ease-luxe object-cover transition-transform duration-[1.2s] group-hover:scale-110"
        />
        <span
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-black/30"
        />
        {/* Cards away from the centre dim; a band of light sweeps across each in turn. */}
        <span
          aria-hidden="true"
          className="absolute inset-0 bg-black transition-opacity duration-300 group-hover:!opacity-0"
          style={{ opacity: "calc((1 - var(--f, 1)) * 0.45)" }}
        />
        <span
          aria-hidden="true"
          className="absolute inset-0 animate-[story-shine_7s_ease-in-out_infinite_backwards] bg-[linear-gradient(105deg,transparent_35%,rgb(255_255_255/0.32)_50%,transparent_65%)] motion-reduce:hidden"
          style={{ animationDelay: `${index * 0.63}s` }}
        />
        <ChannelBadge channel={story.channel} className="absolute top-2.5 left-2.5" />
        <span
          aria-hidden="true"
          className="ease-luxe absolute top-1/2 left-1/2 grid size-12 -translate-1/2 scale-75 place-items-center rounded-full bg-white/90 text-black opacity-0 shadow-lg transition-all duration-500 group-hover:scale-100 group-hover:opacity-100"
        >
          <Play className="ml-0.5 size-5 fill-current" />
        </span>
        <span className="font-display absolute inset-x-3 bottom-3 line-clamp-3 text-lg leading-[1.15] text-white drop-shadow md:text-xl">
          « {story.quote} »
        </span>
      </span>
    </motion.button>
  );
}

/** Full-screen story player on a native <dialog> (focus trap, Escape, inert page). */
function StoryViewer({
  start,
  reduce,
  onSeen,
  onClose,
}: {
  start: number;
  reduce: boolean;
  onSeen: (i: number) => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [swiper, setSwiper] = useState<SwiperType | null>(null);
  const [index, setIndex] = useState(start);
  const [userPaused, setUserPaused] = useState(reduce);
  const [holding, setHolding] = useState(false);
  const fills = useRef<(HTMLSpanElement | null)[]>([]);
  const elapsed = useRef(0);
  const n = STORY_REVIEWS.length;
  const story = STORY_REVIEWS[index];
  const paused = userPaused || holding;

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    el.showModal();
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, []);

  useEffect(() => onSeen(index), [index, onSeen]);

  // Past bars full, upcoming empty; the current one is driven by the timer below.
  useEffect(() => {
    elapsed.current = 0;
    fills.current.forEach((el, i) => {
      if (el) el.style.transform = `scaleX(${i < index ? 1 : 0})`;
    });
  }, [index]);

  const close = () => dialog.current?.close();
  const go = (i: number) => {
    if (i >= n) return close();
    if (i < 0) elapsed.current = 0;
    else swiper?.slideTo(i);
  };

  useEffect(() => {
    if (paused || !swiper) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      elapsed.current += now - last;
      last = now;
      const p = Math.min(elapsed.current / STORY_MS, 1);
      const bar = fills.current[index];
      if (bar) bar.style.transform = `scaleX(${p})`;
      if (p >= 1) {
        if (index + 1 >= n) dialog.current?.close();
        else swiper.slideNext();
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [paused, swiper, index, n]);

  return (
    <dialog
      ref={dialog}
      aria-label="Stories des avis clients"
      onClose={onClose}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(index + 1);
        else if (e.key === "ArrowLeft") go(index - 1);
        else if (e.key === " ") {
          e.preventDefault();
          setUserPaused((p) => !p);
        }
      }}
      onClick={(e) => e.target === dialog.current && close()}
      className="m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-transparent p-0 text-white backdrop:bg-[#000000]/90 backdrop:backdrop-blur-xl"
    >
      <div
        className="flex size-full items-center justify-center"
        onClick={(e) => e.target === e.currentTarget && close()}
      >
        <NavArrow side="left" disabled={index === 0} onClick={() => go(index - 1)} />

        <motion.div
          initial={reduce ? false : { opacity: 0, scale: 0.9, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.55, ease: EASE }}
          className="relative h-dvh w-full overflow-hidden bg-black sm:aspect-[9/16] sm:h-[min(92dvh,56rem)] sm:w-auto sm:rounded-2xl sm:shadow-[0_40px_120px_-20px_rgba(0,0,0,0.8)]"
        >
          <Swiper
            modules={[EffectCube, A11y]}
            effect={reduce ? "slide" : "cube"}
            cubeEffect={{ shadow: false, slideShadows: true }}
            initialSlide={start}
            speed={reduce ? 0 : 650}
            a11y={{
              prevSlideMessage: "Avis précédent",
              nextSlideMessage: "Avis suivant",
              slideLabelMessage: "Avis {{index}} sur {{slidesLength}}",
            }}
            onSwiper={setSwiper}
            onSlideChange={(s) => setIndex(s.activeIndex)}
            onTouchStart={() => setHolding(true)}
            onTouchEnd={() => setHolding(false)}
            onClick={(s, e) => {
              const box = s.el.getBoundingClientRect();
              const x = "clientX" in e ? (e as MouseEvent).clientX : box.left + box.width;
              // Swiper keeps its first handlers, so this reads the instance and refs, never state.
              const to = x - box.left < box.width / 3 ? s.activeIndex - 1 : s.activeIndex + 1;
              if (to >= n) dialog.current?.close();
              else if (to < 0) elapsed.current = 0;
              else s.slideTo(to);
            }}
            className="size-full"
          >
            {STORY_REVIEWS.map((s, i) => (
              <SwiperSlide key={s.src} className="relative overflow-hidden bg-black">
                {/* Blurred copy fills the frame behind the screenshot on any aspect ratio. */}
                <Image
                  src={s.src}
                  alt=""
                  fill
                  sizes="40vh"
                  quality={70}
                  aria-hidden="true"
                  className="scale-110 object-cover opacity-50 blur-2xl"
                />
                <Image
                  src={s.src}
                  alt={s.alt}
                  fill
                  sizes="(min-width: 640px) 52dvh, 100vw"
                  quality={80}
                  priority={i === start}
                  draggable={false}
                  className="object-contain select-none"
                />
              </SwiperSlide>
            ))}
          </Swiper>

          {/* Chrome sits above the slides but lets taps through to them. */}
          <div className="pointer-events-none absolute inset-x-0 top-0 z-10 bg-gradient-to-b from-black/70 to-transparent px-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-10">
            <div className="flex gap-1" aria-hidden="true">
              {STORY_REVIEWS.map((s, i) => (
                <span
                  key={s.src}
                  className="relative h-[3px] flex-1 overflow-hidden bg-white/30"
                >
                  <span
                    ref={(el) => {
                      fills.current[i] = el;
                    }}
                    style={{ transform: `scaleX(${i < start ? 1 : 0})` }}
                    className="absolute inset-0 origin-left bg-white"
                  />
                </span>
              ))}
            </div>
            <div className="mt-3 flex items-center gap-2.5">
              <span className="relative size-9 shrink-0 overflow-hidden bg-white ring-2 ring-[#b59460]">
                <Image src="/logo.avif" alt="" fill sizes="36px" className="object-contain p-1" />
              </span>
              <span className="flex min-w-0 flex-col leading-tight">
                <span className="text-sm font-semibold">mesbahwatches</span>
                <span className="text-[0.6875rem] text-white/70">
                  Les avis · {index + 1}/{n}
                </span>
              </span>
              <ChannelBadge channel={story.channel} className="ml-1" />
              <span className="ml-auto flex items-center gap-1">
                <IconButton
                  label={paused ? "Reprendre" : "Mettre en pause"}
                  onClick={() => setUserPaused((p) => !p)}
                >
                  {paused ? (
                    <Play className="size-4 fill-current" />
                  ) : (
                    <Pause className="size-4 fill-current" />
                  )}
                </IconButton>
                <IconButton label="Fermer les stories" onClick={close}>
                  <X className="size-5" />
                </IconButton>
              </span>
            </div>
          </div>

          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/85 via-black/50 to-transparent px-5 pt-16 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
            <motion.div
              key={index}
              initial={reduce ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15, ease: EASE }}
            >
              <p className="font-display text-2xl leading-tight">« {story.quote} »</p>
              {story.fr && <p className="mt-1 text-sm text-white/70 italic">{story.fr}</p>}
            </motion.div>
            <a
              href={STORY_HIGHLIGHT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="pointer-events-auto mt-4 inline-flex items-center gap-2 rounded-full border border-white/30 px-4 py-2 text-xs font-medium backdrop-blur-sm transition-colors hover:bg-white hover:text-black"
            >
              <InstagramIcon className="size-3.5" aria-hidden="true" /> Voir le highlight sur
              Instagram
            </a>
          </div>
        </motion.div>

        <NavArrow side="right" disabled={false} onClick={() => go(index + 1)} />
      </div>
    </dialog>
  );
}

function IconButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="pointer-events-auto grid size-9 place-items-center transition-colors hover:bg-white/15"
    >
      {children}
    </button>
  );
}

function NavArrow({
  side,
  disabled,
  onClick,
}: {
  side: "left" | "right";
  disabled: boolean;
  onClick: () => void;
}) {
  const Icon = side === "left" ? ArrowLeft : ArrowRight;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={side === "left" ? "Avis précédent" : "Avis suivant"}
      className={cn(
        "mx-6 hidden size-12 shrink-0 place-items-center border border-white/25 text-white transition-all duration-300 hover:bg-white hover:text-black disabled:pointer-events-none disabled:opacity-0 sm:grid",
      )}
    >
      <Icon className="size-5" strokeWidth={1.75} />
    </button>
  );
}

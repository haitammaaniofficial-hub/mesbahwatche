"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Gift } from "lucide-react";
import { useEffect, useState } from "react";

const LINES = [
  "Une pour vous, une pour celui ou celle que vous aimez… et la troisième en cadeau.",
  "Ajoutez 3 articles de votre choix : le moins cher vous est offert.",
  "Faites-vous plaisir, faites plaisir… et la 3ème pièce ne vous coûte rien.",
];

const EQUATION = ["1", "+", "1", "=", "3"];

/**
 * The emotional offer banner above the product title: the monthly 1+1=3 offer
 * (or the store announcement), with a light sweep, a wiggling gift, the
 * equation popping in and the subline rotating. Static under reduced motion.
 */
export function OfferBanner({ trio, announcement }: { trio: boolean; announcement: string | null | undefined }) {
  const reduce = useReducedMotion();
  const [line, setLine] = useState(0);

  useEffect(() => {
    if (reduce || !trio) return;
    const id = window.setInterval(() => setLine((n) => (n + 1) % LINES.length), 4000);
    return () => window.clearInterval(id);
  }, [reduce, trio]);

  if (!trio && !announcement) return null;

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="relative isolate flex items-start gap-3 overflow-hidden rounded-xl border border-accent/30 bg-accent-soft/70 p-3.5"
    >
      {/* Light sweep */}
      {!reduce && (
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 -left-1/3 -z-10 w-1/3 -skew-x-12 bg-linear-to-r from-transparent via-white/60 to-transparent dark:via-white/10"
          animate={{ x: ["0%", "450%"] }}
          transition={{ duration: 1.6, ease: "easeInOut", repeat: Infinity, repeatDelay: 2.6, delay: 0.8 }}
        />
      )}

      {/* Gift: a pulsing halo and a little wiggle */}
      <span className="relative flex size-9 shrink-0 items-center justify-center">
        {!reduce && (
          <motion.span
            aria-hidden="true"
            className="absolute inset-0 rounded-lg bg-accent"
            animate={{ scale: [1, 1.45], opacity: [0.45, 0] }}
            transition={{ duration: 1.6, ease: "easeOut", repeat: Infinity, repeatDelay: 0.6 }}
          />
        )}
        <motion.span
          className="relative flex size-9 items-center justify-center rounded-lg bg-accent text-white dark:text-inverse"
          animate={reduce ? undefined : { rotate: [0, -14, 12, -8, 6, 0], scale: [1, 1.12, 1.12, 1.06, 1.03, 1] }}
          transition={{ duration: 0.9, ease: "easeInOut", repeat: Infinity, repeatDelay: 2.4, delay: 1 }}
        >
          <Gift className="size-4.5" strokeWidth={1.75} aria-hidden="true" />
        </motion.span>
      </span>

      {trio ? (
        <div className="min-w-0">
          <p className="inline-flex items-center rounded-md bg-inverse px-2 py-0.5 text-sm font-semibold text-inverse-fg">
            <span className="sr-only">1+1=3</span>
            <span aria-hidden="true" className="inline-flex">
              {EQUATION.map((char, i) => (
                <motion.span
                  key={i}
                  className={char === "3" ? "text-gold-light" : undefined}
                  initial={reduce ? false : { opacity: 0, y: 8, scale: 0.6 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ delay: 0.3 + i * 0.12, type: "spring", stiffness: 500, damping: char === "3" ? 9 : 22 }}
                >
                  {char}
                </motion.span>
              ))}
            </span>
            <motion.span initial={reduce ? false : { opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1, duration: 0.4 }}>
              &nbsp;: la 3ème pièce vous est offerte
            </motion.span>
          </p>

          {/* Rotating subline; every line sits in the same cell so the height never jumps. */}
          <p className="mt-1.5 grid text-xs leading-relaxed text-muted" aria-live="off">
            {LINES.map((text) => (
              <span key={text} aria-hidden="true" className="invisible col-start-1 row-start-1">
                {text}
              </span>
            ))}
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={line}
                className="col-start-1 row-start-1"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35 }}
              >
                {LINES[line]}
              </motion.span>
            </AnimatePresence>
          </p>
        </div>
      ) : (
        <p className="self-center text-sm font-medium">{announcement}</p>
      )}
    </motion.div>
  );
}

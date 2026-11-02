"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Gift } from "lucide-react";
import { useEffect, useState } from "react";
import { CompactCountdown } from "./countdown";

/**
 * Mobile bottom bar that keeps the offer one tap away once the hero has
 * scrolled out, and steps aside while the trio composer or the footer is on screen.
 */
export function StickyOfferCta() {
  const [pastHero, setPastHero] = useState(false);
  const [covered, setCovered] = useState(false);

  useEffect(() => {
    const onScroll = () => setPastHero(window.scrollY > 640);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const targets = [document.getElementById("composer"), document.querySelector("footer")].filter((el): el is HTMLElement => el !== null);
    const visible = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target);
          else visible.delete(entry.target);
        }
        setCovered(visible.size > 0);
      },
      { threshold: 0 },
    );
    targets.forEach((el) => observer.observe(el));

    return () => {
      window.removeEventListener("scroll", onScroll);
      observer.disconnect();
    };
  }, []);

  const show = pastHero && !covered;

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-inverse/95 px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] text-inverse-fg backdrop-blur-md md:hidden"
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "100%" }}
          transition={{ type: "spring", stiffness: 320, damping: 32 }}
        >
          <div className="flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-[0.8125rem] font-semibold">
                1+1=3 · <span className="text-accent">le 3ème offert</span>
              </p>
              <p className="text-[0.6875rem] text-inverse-muted">
                Fin dans <CompactCountdown className="font-medium text-inverse-fg" />
              </p>
            </div>
            <a href="#composer" className="inline-flex h-11 shrink-0 items-center gap-2 rounded-lg bg-accent px-4 text-sm font-semibold text-inverse">
              <Gift className="size-4" aria-hidden="true" />
              J’en profite
            </a>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

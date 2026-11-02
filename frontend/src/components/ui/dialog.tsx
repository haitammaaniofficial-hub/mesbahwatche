"use client";

import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  /** "center" = modal, "right" / "left" / "bottom" = drawer. */
  side?: "center" | "right" | "left" | "bottom";
  className?: string;
  hideTitle?: boolean;
}

const placement = {
  center: "m-auto rounded-2xl w-[min(92vw,36rem)] max-h-[90vh]",
  right: "ml-auto mr-0 h-dvh max-h-dvh w-[min(100vw,28rem)]",
  left: "mr-auto ml-0 h-dvh max-h-dvh w-[min(88vw,24rem)]",
  bottom: "mb-0 mt-auto rounded-t-2xl w-full max-w-none max-h-[85dvh]",
};

const enter = {
  center: "animate-[dialog-in_.35s_var(--ease-luxe)]",
  right: "animate-[drawer-right_.4s_var(--ease-luxe)]",
  left: "animate-[drawer-left_.4s_var(--ease-luxe)]",
  bottom: "animate-[drawer-up_.4s_var(--ease-luxe)]",
};

/** Dialogs can stack (a picker over the cart drawer): the page scrolls again only once none is open. */
function unlockScroll() {
  if (!document.querySelector("dialog[open]")) document.documentElement.style.overflow = "";
}

/**
 * Accessible modal / drawer built on the native <dialog> element, which
 * provides focus trapping, Escape handling and inert background.
 */
export function Dialog({ open, onClose, title, children, side = "center", className, hideTitle }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let cancelled = false;
    const show = () => {
      if (cancelled || el.open) return;
      el.showModal();
      document.documentElement.style.overflow = "hidden";
    };
    if (open && !el.open) {
      // Effects run child first: a dialog opening inside one that opens in the same render
      // waits for it, or the parent would take the top layer above it.
      const parent = el.parentElement?.closest("dialog");
      if (parent && !parent.open) queueMicrotask(show);
      else show();
    } else if (!open && el.open) {
      el.close();
    }
    if (!open) unlockScroll();
    return () => {
      cancelled = true;
      unlockScroll();
    };
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      // React bubbles close/cancel from a dialog nested in this one; only react to our own.
      onClose={(e) => {
        if (e.target === ref.current) onClose();
      }}
      onCancel={(e) => {
        if (e.target !== ref.current) return;
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      className={cn(
        "overflow-hidden bg-surface p-0 text-fg shadow-2xl backdrop:bg-black/40 backdrop:backdrop-blur-[2px]",
        placement[side],
        open && enter[side],
        className,
      )}
    >
      {open && (
        <div className="flex h-full max-h-[inherit] flex-col">
          <header className={cn("flex items-center justify-between gap-4 border-b border-border px-6 py-4", hideTitle && "sr-only")}>
            <h2 className="font-display text-xl">{title}</h2>
            <button type="button" onClick={onClose} className="-mr-2 rounded-full p-2 hover:bg-surface-2" aria-label="Fermer">
              <X className="size-5" />
            </button>
          </header>
          <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
        </div>
      )}
      <style>{`
        @keyframes dialog-in { from { opacity: 0; transform: translateY(12px) scale(.98) } to { opacity: 1; transform: none } }
        @keyframes drawer-right { from { transform: translateX(100%) } to { transform: none } }
        @keyframes drawer-left { from { transform: translateX(-100%) } to { transform: none } }
        @keyframes drawer-up { from { transform: translateY(100%) } to { transform: none } }
      `}</style>
    </dialog>
  );
}

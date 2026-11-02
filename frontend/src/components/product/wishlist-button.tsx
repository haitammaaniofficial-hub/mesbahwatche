"use client";

import { Heart, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/cn";
import { useSession } from "@/stores/session";
import { useWishlist } from "@/stores/wishlist";
import { useHydrated } from "@/lib/use-hydrated";

export function WishlistButton({
  productId,
  name,
  className,
  withLabel,
  variant = "toggle",
}: {
  productId: number;
  name: string;
  className?: string;
  withLabel?: boolean;
  /** "remove" shows a cross that only takes the product out of the favourites (used on the favourites page). */
  variant?: "toggle" | "remove";
}) {
  const hydrated = useHydrated();
  const active = useWishlist((s) => s.ids.includes(productId));
  const toggle = useWishlist((s) => s.toggle);
  const authenticated = useSession((s) => s.status === "authenticated");
  const on = hydrated && active;
  // Only a tap that adds the piece makes the heart bounce, not one already saved when the page loads.
  const [popping, setPopping] = useState(false);

  if (variant === "remove") {
    return (
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          if (!useWishlist.getState().ids.includes(productId)) return;
          toggle(productId, { authenticated });
          toast.success("Retiré de vos favoris", {
            description: name,
            action: {
              label: "Annuler",
              onClick: () => {
                if (!useWishlist.getState().ids.includes(productId)) toggle(productId, { authenticated });
              },
            },
          });
        }}
        aria-label={`Retirer ${name} des favoris`}
        title="Retirer des favoris"
        className={cn(
          "inline-flex size-9 items-center justify-center rounded-full bg-surface/85 text-fg backdrop-blur transition-all hover:bg-danger hover:text-white",
          className,
        )}
      >
        <X className="size-4" strokeWidth={1.75} aria-hidden="true" />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        const added = toggle(productId, { authenticated });
        setPopping(added);
        toast.success(added ? "Ajouté à vos favoris" : "Retiré de vos favoris", { description: name });
      }}
      aria-pressed={on}
      aria-label={on ? `Retirer ${name} des favoris` : `Ajouter ${name} aux favoris`}
      title={on ? "Retirer des favoris" : "Ajouter aux favoris"}
      className={cn(
        "inline-flex items-center justify-center gap-2 transition-all",
        withLabel ? "h-14 rounded-lg border border-border px-5 text-sm hover:border-fg" : "size-9 rounded-full bg-surface/85 backdrop-blur hover:bg-surface",
        className,
      )}
    >
      <Heart
        className={cn("size-4 transition-colors", on ? "fill-accent text-accent" : "text-fg", popping && "motion-safe:animate-[pop_0.45s_ease-out]")}
        strokeWidth={1.5}
        onAnimationEnd={() => setPopping(false)}
      />
      {withLabel && <span>{on ? "Dans vos favoris" : "Favoris"}</span>}
    </button>
  );
}

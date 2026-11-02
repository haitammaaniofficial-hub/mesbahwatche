"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { api } from "@/lib/api/client";
import { track } from "@/lib/analytics";

interface WishlistState {
  ids: number[];
  has: (id: number) => boolean;
  toggle: (id: number, opts?: { authenticated?: boolean }) => boolean;
  /** Merges local favourites into the account after login. */
  sync: () => Promise<void>;
}

export const useWishlist = create<WishlistState>()(
  persist(
    (set, get) => ({
      ids: [],
      has: (id) => get().ids.includes(id),
      toggle: (id, opts) => {
        const adding = !get().ids.includes(id);
        set({ ids: adding ? [id, ...get().ids].slice(0, 100) : get().ids.filter((x) => x !== id) });
        if (adding) track("add_to_wishlist", { content_ids: [String(id)] });
        if (opts?.authenticated) {
          const call = adding
            ? api.post("/account/wishlist", { product_ids: [id] })
            : api.delete(`/account/wishlist/${id}`);
          call.catch(() => undefined);
        }
        return adding;
      },
      sync: async () => {
        try {
          const { data } = await api.post<{ data: number[] }>("/account/wishlist", {
            product_ids: get().ids,
          });
          set({ ids: Array.from(new Set([...get().ids, ...data])) });
        } catch {
          // keep local favourites
        }
      },
    }),
    { name: "mw_wishlist", partialize: (s) => ({ ids: s.ids }) },
  ),
);

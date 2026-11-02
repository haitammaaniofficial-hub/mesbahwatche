"use client";

import { create } from "zustand";
import { toast } from "sonner";
import { api } from "@/lib/api/client";
import { errorMessage } from "@/lib/api/errors";
import { track } from "@/lib/analytics";
import type { Cart } from "@/lib/types";

interface CartState {
  cart: Cart | null;
  loaded: boolean;
  pending: boolean;
  drawerOpen: boolean;
  load: (force?: boolean) => Promise<void>;
  add: (variantId: number, quantity?: number, meta?: { name?: string; price?: number | null; openDrawer?: boolean }) => Promise<boolean>;
  update: (itemId: number, quantity: number) => Promise<void>;
  remove: (itemId: number) => Promise<void>;
  applyCoupon: (code: string) => Promise<string | null>;
  removeCoupon: () => Promise<void>;
  openDrawer: () => void;
  closeDrawer: () => void;
}

type CartResponse = { data: Cart };

export const useCart = create<CartState>((set, get) => {
  /** Runs a cart mutation and stores the server's recalculated cart. */
  async function mutate(fn: () => Promise<CartResponse>): Promise<boolean> {
    set({ pending: true });
    try {
      const { data } = await fn();
      set({ cart: data, loaded: true });
      return true;
    } catch (error) {
      toast.error(errorMessage(error));
      return false;
    } finally {
      set({ pending: false });
    }
  }

  return {
    cart: null,
    loaded: false,
    pending: false,
    drawerOpen: false,

    load: async (force = false) => {
      if (get().loaded && !force) return;
      try {
        const { data } = await api.get<CartResponse>("/cart");
        set({ cart: data, loaded: true });
      } catch {
        set({ loaded: true });
      }
    },

    add: async (variantId, quantity = 1, meta) => {
      const ok = await mutate(() => api.post<CartResponse>("/cart/items", { variant_id: variantId, quantity }));
      if (ok) {
        if (meta?.openDrawer !== false) set({ drawerOpen: true });
        track("add_to_cart", {
          content_ids: [String(variantId)],
          value: (meta?.price ?? 0) * quantity,
          currency: "MAD",
          item_name: meta?.name,
        });
      }
      return ok;
    },

    update: async (itemId, quantity) => {
      await mutate(() => api.patch<CartResponse>(`/cart/items/${itemId}`, { quantity }));
    },

    remove: async (itemId) => {
      await mutate(() => api.delete<CartResponse>(`/cart/items/${itemId}`));
    },

    applyCoupon: async (code) => {
      set({ pending: true });
      try {
        const { data } = await api.post<CartResponse>("/cart/coupon", { code });
        set({ cart: data });
        return null;
      } catch (error) {
        return errorMessage(error);
      } finally {
        set({ pending: false });
      }
    },

    removeCoupon: async () => {
      await mutate(() => api.delete<CartResponse>("/cart/coupon"));
    },

    openDrawer: () => set({ drawerOpen: true }),
    closeDrawer: () => set({ drawerOpen: false }),
  };
});

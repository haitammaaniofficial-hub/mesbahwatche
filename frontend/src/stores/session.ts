"use client";

import { create } from "zustand";
import { authRequest } from "@/lib/api/client";
import type { User } from "@/lib/types";

type Status = "idle" | "loading" | "authenticated" | "guest";

interface SessionState {
  user: User | null;
  status: Status;
  load: () => Promise<User | null>;
  login: (email: string, password: string) => Promise<User>;
  register: (data: Record<string, unknown>) => Promise<User>;
  logout: () => Promise<void>;
  setUser: (user: User) => void;
}

let inflight: Promise<User | null> | null = null;

export const useSession = create<SessionState>((set, get) => ({
  user: null,
  status: "idle",

  load: async () => {
    if (get().status === "authenticated" || get().status === "guest") return get().user;
    inflight ??= authRequest<{ user: User | null }>("me")
      .then(({ user }) => {
        set({ user, status: user ? "authenticated" : "guest" });
        return user;
      })
      .catch(() => {
        set({ user: null, status: "guest" });
        return null;
      })
      .finally(() => {
        inflight = null;
      });
    set({ status: "loading" });
    return inflight;
  },

  login: async (email, password) => {
    const { user } = await authRequest<{ user: User }>("login", { email, password });
    set({ user, status: "authenticated" });
    return user;
  },

  register: async (data) => {
    const { user } = await authRequest<{ user: User }>("register", data);
    set({ user, status: "authenticated" });
    return user;
  },

  logout: async () => {
    await authRequest("logout", {});
    set({ user: null, status: "guest" });
  },

  setUser: (user) => set({ user, status: "authenticated" }),
}));

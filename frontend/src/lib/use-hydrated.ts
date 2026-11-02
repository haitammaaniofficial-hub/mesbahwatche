"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** True after hydration, so persisted client state doesn't cause mismatches. */
export function useHydrated(): boolean {
  return useSyncExternalStore(subscribe, () => true, () => false);
}

"use client";

import { useCallback, useEffect, useState, type SetStateAction } from "react";
import { api } from "@/lib/api/client";
import { errorMessage } from "@/lib/api/errors";

interface State<T> {
  key: string | null;
  data: T | null;
  error: string | null;
}

/** Fetches an admin endpoint; keeps previous data while refetching. */
export function useResource<T>(path: string | null) {
  const [nonce, setNonce] = useState(0);
  const [state, setState] = useState<State<T>>({ key: null, data: null, error: null });
  const key = path ? `${path}#${nonce}` : null;

  useEffect(() => {
    if (!path) return;
    let cancelled = false;
    api
      .get<T>(path)
      .then((data) => !cancelled && setState({ key, data, error: null }))
      .catch((e) => !cancelled && setState((s) => ({ ...s, key, error: errorMessage(e) })));
    return () => {
      cancelled = true;
    };
  }, [path, key]);

  const reload = useCallback(() => setNonce((n) => n + 1), []);
  const setData = useCallback(
    (action: SetStateAction<T | null>) =>
      setState((s) => ({ ...s, data: typeof action === "function" ? (action as (prev: T | null) => T | null)(s.data) : action })),
    [],
  );

  return { data: state.data, error: state.error, loading: path !== null && state.key !== key, reload, setData };
}

export function qs(params: Record<string, string | number | null | undefined>): string {
  const p = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== null && v !== undefined && v !== "") p.set(k, String(v));
  });
  const s = p.toString();
  return s ? `?${s}` : "";
}

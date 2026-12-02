"use client";

import { useCallback, useEffect, useRef, useState, type DependencyList } from "react";
import { getErrorMessage } from "@/lib/api";

interface UseApiState<T> {
  data: T | undefined;
  error: string | null;
  loading: boolean;
  /** Re-run the request. Keeps the current data visible while reloading. */
  refetch: () => Promise<void>;
  setData: React.Dispatch<React.SetStateAction<T | undefined>>;
}

/**
 * Minimal data-fetching hook: runs `fn` on mount and whenever `deps` change, ignores responses
 * from stale requests, and exposes loading/error/refetch.
 */
export function useApi<T>(fn: () => Promise<T>, deps: DependencyList = [], opts: { enabled?: boolean } = {}): UseApiState<T> {
  const enabled = opts.enabled ?? true;
  const [data, setData] = useState<T>();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(enabled);
  const requestId = useRef(0);
  const fnRef = useRef(fn);
  // Keep the latest closure without re-triggering the request (runs before the fetch effect).
  useEffect(() => {
    fnRef.current = fn;
  });

  const run = useCallback(async () => {
    const id = ++requestId.current;
    setLoading(true);
    setError(null);
    try {
      const result = await fnRef.current();
      if (id === requestId.current) setData(result);
    } catch (err) {
      if (id === requestId.current) setError(getErrorMessage(err));
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!enabled) {
      setLoading(false);
      return;
    }
    void run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, run, ...deps]);

  return { data, error, loading, refetch: run, setData };
}

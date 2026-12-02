"use client";

import { useEffect, useState } from "react";

/** Seconds remaining until `target` (a timestamp or ISO string); 0 once passed. */
export function useCountdown(target?: string | number | null): number {
  const compute = () => (target ? Math.max(0, Math.ceil((new Date(target).getTime() - Date.now()) / 1000)) : 0);
  const [left, setLeft] = useState(compute);

  useEffect(() => {
    setLeft(compute());
    if (!target) return;
    const t = setInterval(() => {
      const v = compute();
      setLeft(v);
      if (v <= 0) clearInterval(t);
    }, 1000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);

  return left;
}

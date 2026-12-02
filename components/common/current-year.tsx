"use client";

import { useEffect, useState } from "react";

/** Renders the current year on the client (avoids a time read during prerendering). */
export function CurrentYear() {
  const [year, setYear] = useState<number | null>(null);
  useEffect(() => setYear(new Date().getFullYear()), []);
  return <>{year ?? ""}</>;
}

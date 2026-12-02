"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { PageSkeleton } from "@/components/common/loading-skeleton";
import { useAuth } from "@/hooks/use-auth";

/**
 * Client-side route protection. The API independently enforces auth on every protected endpoint,
 * so this only controls what the UI shows.
 */
export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [loading, user, router, pathname]);

  if (loading || !user) return <PageSkeleton />;
  return <>{children}</>;
}

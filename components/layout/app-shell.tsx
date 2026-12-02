import { Suspense } from "react";
import { PageSkeleton } from "@/components/common/loading-skeleton";
import { Header } from "./header";
import { Sidebar } from "./sidebar";

/**
 * Sidebar + header frame shared by all in-app pages (public pages render it too, with a guest nav).
 * Components that read the URL (pathname / dynamic params) sit inside Suspense boundaries so the
 * frame can be prerendered for dynamic routes (required since Next.js 16).
 */
export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <Suspense fallback={<aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r bg-sidebar lg:block" />}>
        <Sidebar />
      </Suspense>
      <div className="lg:pl-64">
        <Suspense fallback={<div className="sticky top-0 z-20 h-16 border-b bg-background/80" />}>
          <Header />
        </Suspense>
        <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <Suspense fallback={<PageSkeleton />}>{children}</Suspense>
        </main>
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Logo } from "@/components/common/logo";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "#how-it-works", label: "How it works" },
  { href: "/explore", label: "Explore" },
  { href: "#chocolates", label: "Buy me a chocolate" },
  { href: "#community", label: "Community" },
];

export function PublicNavbar() {
  const { user, loading } = useAuth();
  return (
    <header className="sticky top-0 z-30 border-b border-transparent bg-background/75 backdrop-blur-md supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />
        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className={cn("flex items-center gap-2 transition-opacity", loading && "opacity-0")}>
          {user ? (
            <Link href="/dashboard" className={buttonVariants({ size: "sm" })}>
              Go to dashboard
            </Link>
          ) : (
            <>
              <Link href="/login" className={buttonVariants({ variant: "ghost", size: "sm" })}>
                Sign in
              </Link>
              <Link href="/register" className={buttonVariants({ size: "sm" })}>
                Join free
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

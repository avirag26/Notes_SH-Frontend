"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Upload } from "lucide-react";
import { Logo } from "@/components/common/logo";
import { ChocolateIcon } from "@/components/common/chocolate-icon";
import { buttonVariants } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { formatINR, formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import { NAV_SECTIONS } from "./nav-items";

export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { user } = useAuth();

  return (
    <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-4" aria-label="Main">
      {NAV_SECTIONS.map((section) => {
        const items = section.items.filter((i) => user || i.public);
        if (!items.length) return null;
        return (
          <div key={section.title}>
            <p className="px-3 pb-1.5 text-[11px] font-semibold tracking-wider text-muted-foreground/80 uppercase">{section.title}</p>
            <ul className="space-y-0.5">
              {items.map((item) => {
                const active = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(`${item.href}/`));
                const Icon = item.icon;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                        active ? "bg-sidebar-accent text-sidebar-accent-foreground" : "text-sidebar-foreground/75 hover:bg-muted hover:text-foreground",
                      )}
                    >
                      <Icon className={cn("size-[18px]", active ? "text-primary" : "text-muted-foreground group-hover:text-foreground")} />
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}

export function Sidebar() {
  const { user } = useAuth();
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r bg-sidebar lg:flex">
      <div className="flex h-16 items-center border-b px-5">
        <Logo href={user ? "/dashboard" : "/"} />
      </div>
      <SidebarNav />
      <SidebarFooter />
    </aside>
  );
}

export function SidebarFooter({ onNavigate }: { onNavigate?: () => void }) {
  const { user } = useAuth();
  if (!user) {
    return (
      <div className="m-3 rounded-2xl border bg-accent/50 p-4">
        <p className="text-sm font-semibold">Join your campus community</p>
        <p className="mt-1 text-xs text-muted-foreground">Upload notes, download resources and earn chocolates.</p>
        <Link href="/register" onClick={onNavigate} className={cn(buttonVariants({ size: "sm" }), "mt-3 w-full")}>
          Create free account
        </Link>
      </div>
    );
  }
  return (
    <div className="m-3 space-y-3">
      <Link href="/chocolates" onClick={onNavigate} className="block rounded-2xl bg-cocoa-soft p-4 ring-1 ring-cocoa/10 transition hover:ring-cocoa/25">
        <p className="flex items-center gap-1.5 text-xs font-medium text-cocoa">
          <ChocolateIcon className="size-3.5" /> Your chocolates
        </p>
        <p className="mt-1 font-heading text-2xl font-semibold text-cocoa tabular-nums">{formatNumber(user.chocolateBalance)}</p>
        <p className="text-xs text-cocoa/75">{formatINR(user.totalEarnings)} simulated earnings</p>
      </Link>
      <Link href="/upload" onClick={onNavigate} className={cn(buttonVariants(), "w-full")}>
        <Upload /> Upload notes
      </Link>
    </div>
  );
}

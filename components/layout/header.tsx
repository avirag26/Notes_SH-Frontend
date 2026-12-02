"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, Menu, Search, Settings, Upload, UserRound } from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { UserAvatar } from "@/components/common/user-avatar";
import { DesignationBadge } from "@/components/common/designation-badge";
import { Logo } from "@/components/common/logo";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";
import { SidebarFooter, SidebarNav } from "./sidebar";

export function Header() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState("");

  const handleLogout = async () => {
    await logout();
    toast.success("Signed out. See you soon!");
    router.push("/");
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b bg-background/80 px-4 backdrop-blur-md sm:px-6">
      <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open menu">
        <Menu />
      </Button>
      <div className="lg:hidden">
        <Logo compact href={user ? "/dashboard" : "/"} />
      </div>

      {pathname !== "/explore" ? (
        <form
          className="relative hidden max-w-md flex-1 md:block"
          onSubmit={(e) => {
            e.preventDefault();
            router.push(`/explore${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ""}`);
          }}
          role="search"
        >
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search notes, subjects…"
            aria-label="Search notes"
            className="h-9 w-full rounded-lg border bg-card pr-3 pl-9 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40"
          />
        </form>
      ) : (
        <div className="flex-1" />
      )}
      <div className="flex-1 md:hidden" />

      <div className="ml-auto flex items-center gap-2">
        {user ? (
          <>
            <Link href="/upload" className={cn(buttonVariants({ size: "sm" }), "hidden sm:inline-flex")}>
              <Upload /> Upload
            </Link>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={<button className="flex items-center gap-2 rounded-full p-0.5 pr-0.5 outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/40 sm:pr-3" />}
              >
                <UserAvatar name={user.name} src={user.profileImage} size="sm" />
                <span className="hidden max-w-32 truncate text-sm font-medium sm:block">{user.name}</span>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-60">
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="space-y-1 py-2">
                    <p className="truncate text-sm font-semibold text-foreground">{user.name}</p>
                    <p className="truncate text-xs font-normal">{user.email}</p>
                    <DesignationBadge designation={user.designation} size="xs" />
                  </DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => router.push("/profile")}>
                  <UserRound /> Profile
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => router.push("/settings")}>
                  <Settings /> Settings
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} variant="destructive">
                  <LogOut /> Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        ) : (
          <>
            <Link href={`/login?next=${encodeURIComponent(pathname)}`} className={buttonVariants({ variant: "ghost", size: "sm" })}>
              Sign in
            </Link>
            <Link href="/register" className={buttonVariants({ size: "sm" })}>
              Join free
            </Link>
          </>
        )}
      </div>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-72 gap-0 p-0">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <div className="flex h-16 items-center border-b px-5">
            <Logo href={user ? "/dashboard" : "/"} />
          </div>
          <SidebarNav onNavigate={() => setMobileOpen(false)} />
          <SidebarFooter onNavigate={() => setMobileOpen(false)} />
        </SheetContent>
      </Sheet>
    </header>
  );
}

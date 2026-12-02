"use client";

import Link from "next/link";
import { ArrowRight, Compass, Download, FileText, IndianRupee, Upload } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { StatCard } from "@/components/common/stat-card";
import { DesignationBadge } from "@/components/common/designation-badge";
import { ChocolateIcon } from "@/components/common/chocolate-icon";
import { DemoBadge } from "@/components/common/demo-badge";
import { EmptyState } from "@/components/common/empty-state";
import { NoteGridSkeleton } from "@/components/common/loading-skeleton";
import { Skeleton } from "@/components/ui/skeleton";
import { RequireAuth } from "@/components/layout/require-auth";
import { ActivityList } from "@/components/dashboard/activity-list";
import { EarningsChart } from "@/components/dashboard/earnings-chart";
import { NoteCard } from "@/components/notes/note-card";
import { useAuth } from "@/hooks/use-auth";
import { useApi } from "@/hooks/use-api";
import { firstName, formatINR, formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import { dashboardService } from "@/services/dashboard.service";
import { notesService } from "@/services/notes.service";

function Overview() {
  const { user } = useAuth();
  const overview = useApi(() => dashboardService.overview(), []);
  const earnings = useApi(() => dashboardService.earnings(), []);
  const myNotes = useApi(() => notesService.myUploads({ limit: 3 }), []);
  const trending = useApi(() => notesService.list({ sort: "downloads", limit: 3 }), []);
  const s = overview.data?.stats;

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <section className="relative overflow-hidden rounded-3xl border bg-card p-6 shadow-soft sm:p-8">
        <div className="bg-dots pointer-events-none absolute inset-y-0 right-0 w-1/2 opacity-70 [mask-image:linear-gradient(to_left,black,transparent)]" />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <DesignationBadge designation={user!.designation} />
              <span className="text-xs text-muted-foreground">{user!.college}</span>
            </div>
            <h1 className="mt-3 text-2xl font-semibold sm:text-3xl">Welcome back, {firstName(user!.name)}!</h1>
            <p className="mt-1.5 max-w-xl text-muted-foreground">Discover knowledge, share your notes, and support your college community.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/upload" className={buttonVariants({ size: "lg" })}>
              <Upload /> Upload notes
            </Link>
            <Link href="/explore" className={buttonVariants({ variant: "outline", size: "lg" })}>
              <Compass /> Explore
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Your statistics">
        <StatCard label="Notes uploaded" value={formatNumber(s?.totalNotes ?? 0)} icon={FileText} tone="indigo" loading={overview.loading && !s} hint="Public and private" />
        <StatCard label="Total downloads" value={formatNumber(s?.totalDownloads ?? 0)} icon={Download} tone="sky" loading={overview.loading && !s} hint="Across all your notes" />
        <StatCard
          label="Chocolates received"
          value={formatNumber(s?.chocolatesReceived ?? 0)}
          icon={ChocolateIcon}
          tone="cocoa"
          loading={overview.loading && !s}
          hint={s ? `From ${s.uniqueSupporters} supporter${s.uniqueSupporters === 1 ? "" : "s"}` : undefined}
        />
        <StatCard label="Total earnings" value={formatINR(s?.totalEarnings ?? 0)} icon={IndianRupee} tone="emerald" loading={overview.loading && !s} hint={<DemoBadge label="Simulated" className="mt-0.5" />} />
      </section>
      {overview.error ? <p className="text-sm text-destructive">{overview.error}</p> : null}

      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <section className="rounded-2xl border bg-card p-5 shadow-soft sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-sans text-base font-semibold tracking-normal">Monthly earnings</h2>
              <p className="text-sm text-muted-foreground">Simulated rupees from chocolates, last 12 months</p>
            </div>
            <Link href="/chocolates" className="text-sm font-medium text-primary hover:underline">
              Details
            </Link>
          </div>
          <div className="mt-2">{earnings.data ? <EarningsChart data={earnings.data.monthly} height={240} /> : <Skeleton className="mt-6 h-[240px] rounded-xl" />}</div>
        </section>

        <section className="rounded-2xl border bg-card p-5 shadow-soft sm:p-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-sans text-base font-semibold tracking-normal">Recent activity</h2>
            <Link href="/transactions" className="text-sm font-medium text-primary hover:underline">
              View all
            </Link>
          </div>
          {overview.data ? (
            <ActivityList items={overview.data.recentActivity} />
          ) : (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-12 rounded-xl" />
              ))}
            </div>
          )}
        </section>
      </div>

      <section>
        <div className="mb-4 flex items-end justify-between">
          <div>
            <h2 className="font-sans text-lg font-semibold tracking-normal">Your latest uploads</h2>
            <p className="text-sm text-muted-foreground">Keep sharing, your notes help classmates every day.</p>
          </div>
          <Link href="/my-uploads" className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}>
            Manage <ArrowRight />
          </Link>
        </div>
        {myNotes.loading && !myNotes.data ? (
          <NoteGridSkeleton count={3} />
        ) : myNotes.data?.items.length ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {myNotes.data.items.map((n) => (
              <NoteCard key={n._id} note={{ ...n, uploadedBy: { _id: user!._id, name: user!.name, designation: user!.designation, profileImage: user!.profileImage } }} showSupport={false} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Upload}
            title="You haven't uploaded any notes yet"
            description="Share your first set of notes. It takes less than a minute."
            action={
              <Link href="/upload" className={buttonVariants()}>
                <Upload /> Upload your first note
              </Link>
            }
          />
        )}
      </section>

      <section>
        <div className="mb-4 flex items-end justify-between">
          <div>
            <h2 className="font-sans text-lg font-semibold tracking-normal">Trending on campus</h2>
            <p className="text-sm text-muted-foreground">The most downloaded notes right now.</p>
          </div>
          <Link href="/explore?sort=downloads" className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}>
            Explore <ArrowRight />
          </Link>
        </div>
        {trending.data ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {trending.data.items.map((n) => (
              <NoteCard key={n._id} note={n} />
            ))}
          </div>
        ) : (
          <NoteGridSkeleton count={3} />
        )}
      </section>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <RequireAuth>
      <Overview />
    </RequireAuth>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { HandHeart, IndianRupee, Sparkles, Users } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StatCard } from "@/components/common/stat-card";
import { ChocolateIcon } from "@/components/common/chocolate-icon";
import { DemoBadge } from "@/components/common/demo-badge";
import { UserAvatar } from "@/components/common/user-avatar";
import { EmptyState } from "@/components/common/empty-state";
import { Pagination } from "@/components/common/pagination";
import { RequireAuth } from "@/components/layout/require-auth";
import { EarningsChart } from "@/components/dashboard/earnings-chart";
import { TransactionTable } from "@/components/payments/transaction-table";
import { useApi } from "@/hooks/use-api";
import { useAuth } from "@/hooks/use-auth";
import { formatINR, formatNumber, timeAgo } from "@/lib/format";
import { dashboardService } from "@/services/dashboard.service";
import { paymentsService } from "@/services/payments.service";
import type { CreatorSummary } from "@/types";

function MyChocolates() {
  const { user } = useAuth();
  const [page, setPage] = useState(1);
  const earnings = useApi(() => dashboardService.earnings(), []);
  const received = useApi(() => paymentsService.received({ page, limit: 8 }), [page]);
  const t = earnings.data?.totals;
  const loading = earnings.loading && !t;

  return (
    <div className="space-y-8">
      {/* Creator hero */}
      <section className="relative overflow-hidden rounded-3xl bg-[oklch(0.32_0.07_45)] p-6 text-white sm:p-8">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_85%_20%,oklch(0.6_0.12_60/0.55),transparent_55%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(oklch(1_0_0/0.08)_1px,transparent_1px)] [background-size:18px_18px]" />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <UserAvatar name={user!.name} src={user!.profileImage} size="lg" className="ring-4 ring-white/15" />
            <div>
              <h1 className="text-2xl font-semibold sm:text-3xl">Your knowledge makes a difference!</h1>
              <p className="mt-1 text-white/75">Share your notes and receive appreciation from your community.</p>
            </div>
          </div>
          <div className="rounded-2xl bg-white/10 px-5 py-4 ring-1 ring-white/15 backdrop-blur-sm">
            <p className="flex items-center gap-1.5 text-xs font-medium text-white/70">
              <ChocolateIcon className="size-3.5" /> Chocolate balance
            </p>
            <p className="font-heading text-4xl font-semibold tabular-nums">{formatNumber(t?.chocolatesReceived ?? user!.chocolateBalance)}</p>
            <p className="text-xs text-white/70">{formatINR(t?.totalEarnings ?? user!.totalEarnings)} · simulated</p>
          </div>
        </div>
      </section>

      <div className="flex items-start gap-3 rounded-2xl border border-warning/25 bg-warning-soft px-4 py-3 text-sm text-warning">
        <Sparkles className="mt-0.5 size-4 shrink-0" />
        <p>
          <span className="font-semibold">Demo balances only.</span> Earnings are simulated for this demo. There are no withdrawals or payouts, and no real
          money is ever transferred.
        </p>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Chocolates received" value={formatNumber(t?.chocolatesReceived ?? 0)} icon={ChocolateIcon} tone="cocoa" loading={loading} />
        <StatCard label="Total earnings" value={formatINR(t?.totalEarnings ?? 0)} icon={IndianRupee} tone="emerald" loading={loading} hint={<DemoBadge label="Simulated" />} />
        <StatCard label="Successful supports" value={formatNumber(t?.successfulSupports ?? 0)} icon={HandHeart} tone="indigo" loading={loading} />
        <StatCard label="Unique supporters" value={formatNumber(t?.uniqueSupporters ?? 0)} icon={Users} tone="sky" loading={loading} />
      </section>

      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <section className="rounded-2xl border bg-card p-5 shadow-soft sm:p-6">
          <h2 className="font-sans text-base font-semibold tracking-normal">Monthly earnings</h2>
          <p className="text-sm text-muted-foreground">Simulated rupees received per month</p>
          <div className="mt-2">{earnings.data ? <EarningsChart data={earnings.data.monthly} height={280} /> : <Skeleton className="mt-6 h-[280px] rounded-xl" />}</div>
        </section>

        <section className="rounded-2xl border bg-card p-5 shadow-soft sm:p-6">
          <h2 className="font-sans text-base font-semibold tracking-normal">Recent supporters</h2>
          <p className="mb-4 text-sm text-muted-foreground">People who sent you chocolates</p>
          {earnings.data ? (
            earnings.data.recentSupporters.length ? (
              <ul className="space-y-3">
                {earnings.data.recentSupporters.map((s) => {
                  const sup = typeof s.supporterId === "object" ? (s.supporterId as CreatorSummary) : undefined;
                  return (
                    <li key={s._id} className="flex gap-3">
                      <UserAvatar name={s.supporterName} src={sup?.profileImage} size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <Link href={sup ? `/creators/${sup._id}` : "#"} className="truncate text-sm font-medium hover:underline">
                            {s.supporterName}
                          </Link>
                          <span className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-cocoa">
                            <ChocolateIcon className="size-3.5" />×{s.chocolateQuantity}
                          </span>
                        </div>
                        {s.message ? <p className="line-clamp-2 text-sm text-foreground/80">&ldquo;{s.message}&rdquo;</p> : null}
                        <p className="truncate text-xs text-muted-foreground">
                          {s.noteTitle} · {s.completedAt ? timeAgo(s.completedAt) : ""}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <EmptyState
                icon={HandHeart}
                title="No supporters yet"
                description="Share great notes and the chocolates will follow."
                className="border-0 bg-transparent py-8"
                action={
                  <Link href="/upload" className={buttonVariants({ size: "sm" })}>
                    Upload notes
                  </Link>
                }
              />
            )
          ) : (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-12 rounded-xl" />
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="overflow-hidden rounded-2xl border bg-card shadow-soft">
        <div className="flex items-center justify-between border-b px-5 py-4">
          <div>
            <h2 className="font-sans text-base font-semibold tracking-normal">Transaction history</h2>
            <p className="text-sm text-muted-foreground">Successful chocolates received</p>
          </div>
          <DemoBadge />
        </div>
        <TransactionTable
          transactions={received.data?.items}
          mode="received"
          loading={received.loading}
          emptyTitle="No chocolates received yet"
          emptyDescription="When someone supports your notes, it will appear here."
        />
        {received.data && received.data.meta.totalPages > 1 ? (
          <div className="border-t px-5 py-4">
            <Pagination meta={received.data.meta} onPageChange={setPage} />
          </div>
        ) : null}
      </section>
    </div>
  );
}

export default function ChocolatesPage() {
  return (
    <RequireAuth>
      <MyChocolates />
    </RequireAuth>
  );
}

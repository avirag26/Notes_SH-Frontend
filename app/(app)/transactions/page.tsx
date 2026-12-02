"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { PageHeader } from "@/components/common/page-header";
import { Pagination } from "@/components/common/pagination";
import { NativeSelect } from "@/components/common/form-field";
import { DemoBadge } from "@/components/common/demo-badge";
import { PageSkeleton } from "@/components/common/loading-skeleton";
import { RequireAuth } from "@/components/layout/require-auth";
import { TransactionTable } from "@/components/payments/transaction-table";
import { useApi } from "@/hooks/use-api";
import { cn } from "@/lib/utils";
import { paymentsService } from "@/services/payments.service";

const STATUSES = ["all", "SUCCESS", "FAILED", "CANCELLED", "PENDING", "EXPIRED"] as const;

function Transactions() {
  const params = useSearchParams();
  const [tab, setTab] = useState<"sent" | "received">(params.get("tab") === "received" ? "received" : "sent");
  const [status, setStatus] = useState<(typeof STATUSES)[number]>("all");
  const [page, setPage] = useState(1);

  const { data, loading } = useApi(
    () => (tab === "sent" ? paymentsService.myTransactions({ page, limit: 10, status }) : paymentsService.received({ page, limit: 10 })),
    [tab, status, page],
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Transactions"
        description="Every chocolate you've sent and received. History is permanent and can't be edited."
        actions={<DemoBadge label="All payments simulated" />}
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1 rounded-xl bg-muted p-1" role="tablist">
          {(
            [
              { v: "sent", label: "Sent", icon: ArrowUpRight },
              { v: "received", label: "Received", icon: ArrowDownLeft },
            ] as const
          ).map((t) => (
            <button
              key={t.v}
              role="tab"
              aria-selected={tab === t.v}
              onClick={() => {
                setTab(t.v);
                setPage(1);
              }}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-sm font-medium transition",
                tab === t.v ? "bg-card shadow-sm" : "text-muted-foreground hover:text-foreground",
              )}
            >
              <t.icon className="size-4" /> {t.label}
            </button>
          ))}
        </div>
        {tab === "sent" ? (
          <div className="sm:w-48">
            <NativeSelect
              value={status}
              onChange={(e) => {
                setStatus(e.target.value as (typeof STATUSES)[number]);
                setPage(1);
              }}
              aria-label="Filter by status"
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s === "all" ? "All statuses" : s.charAt(0) + s.slice(1).toLowerCase()}
                </option>
              ))}
            </NativeSelect>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Only successful payments are credited to you.</p>
        )}
      </div>

      <div className="overflow-hidden rounded-2xl border bg-card shadow-soft">
        <TransactionTable
          transactions={data?.items}
          mode={tab}
          loading={loading}
          emptyTitle={tab === "sent" ? "You haven't sent any chocolates yet" : "No chocolates received yet"}
          emptyDescription={tab === "sent" ? "Find notes you love on Explore and support their creators." : "Upload helpful notes and your supporters will show up here."}
        />
      </div>
      <Pagination meta={data?.meta} onPageChange={setPage} />
    </div>
  );
}

export default function TransactionsPage() {
  return (
    <RequireAuth>
      <Suspense fallback={<PageSkeleton />}>
        <Transactions />
      </Suspense>
    </RequireAuth>
  );
}

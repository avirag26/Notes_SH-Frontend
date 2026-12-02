import Link from "next/link";
import { Receipt } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { UserAvatar } from "@/components/common/user-avatar";
import { EmptyState } from "@/components/common/empty-state";
import { ChocolateIcon } from "@/components/common/chocolate-icon";
import { TableSkeleton } from "@/components/common/loading-skeleton";
import { formatDateTime, formatINR } from "@/lib/format";
import type { CreatorSummary, Transaction } from "@/types";
import { PaymentStatusBadge } from "./payment-status-badge";

function party(t: Transaction, mode: "received" | "sent") {
  const ref = mode === "received" ? t.supporterId : t.creatorId;
  const name = mode === "received" ? t.supporterName : t.creatorName;
  const obj = typeof ref === "object" && ref ? (ref as CreatorSummary) : undefined;
  return { id: obj?._id ?? (typeof ref === "string" ? ref : undefined), name, image: obj?.profileImage };
}

/**
 * Transaction history. `received` shows the supporter column (creator view);
 * `sent` shows who the user supported.
 */
export function TransactionTable({
  transactions,
  mode,
  loading,
  emptyTitle = "No transactions yet",
  emptyDescription,
}: {
  transactions?: Transaction[];
  mode: "received" | "sent";
  loading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
}) {
  if (loading && !transactions) return <TableSkeleton />;
  if (!transactions?.length) {
    return <EmptyState icon={Receipt} title={emptyTitle} description={emptyDescription} className="m-4 border-0 bg-transparent" />;
  }

  return (
    <>
      {/* Desktop table */}
      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="pl-5">Transaction ID</TableHead>
              <TableHead>{mode === "received" ? "Supporter" : "Creator"}</TableHead>
              <TableHead>Note</TableHead>
              <TableHead className="text-right">Chocolates</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="pr-5">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {transactions.map((t) => {
              const p = party(t, mode);
              return (
                <TableRow key={t._id}>
                  <TableCell className="pl-5 font-mono text-xs text-muted-foreground">{t.transactionId}</TableCell>
                  <TableCell>
                    <Link href={p.id ? `/creators/${p.id}` : "#"} className="flex items-center gap-2 hover:underline">
                      <UserAvatar name={p.name} src={p.image} size="xs" />
                      <span className="font-medium">{p.name}</span>
                    </Link>
                  </TableCell>
                  <TableCell className="max-w-[240px]">
                    <Link href={`/notes/${t.noteId}`} className="line-clamp-1 hover:text-primary hover:underline" title={t.noteTitle}>
                      {t.noteTitle}
                    </Link>
                    {t.message ? <p className="line-clamp-1 text-xs text-muted-foreground italic">&ldquo;{t.message}&rdquo;</p> : null}
                  </TableCell>
                  <TableCell className="text-right">
                    <span className="inline-flex items-center gap-1 font-medium text-cocoa">
                      <ChocolateIcon className="size-3.5" />
                      {t.chocolateQuantity}
                    </span>
                  </TableCell>
                  <TableCell className="text-right font-semibold tabular-nums">{formatINR(t.amount)}</TableCell>
                  <TableCell className="text-xs whitespace-nowrap text-muted-foreground">{formatDateTime(t.completedAt ?? t.createdAt)}</TableCell>
                  <TableCell className="pr-5">
                    <PaymentStatusBadge status={t.paymentStatus} />
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {/* Mobile cards */}
      <ul className="divide-y md:hidden">
        {transactions.map((t) => {
          const p = party(t, mode);
          return (
            <li key={t._id} className="flex gap-3 p-4">
              <UserAvatar name={p.name} src={p.image} size="sm" />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="truncate text-sm font-medium">{p.name}</p>
                  <p className="text-sm font-semibold tabular-nums">{formatINR(t.amount)}</p>
                </div>
                <Link href={`/notes/${t.noteId}`} className="line-clamp-1 text-xs text-muted-foreground hover:underline">
                  {t.noteTitle}
                </Link>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <PaymentStatusBadge status={t.paymentStatus} />
                  <span className="inline-flex items-center gap-1 text-cocoa">
                    <ChocolateIcon className="size-3" />×{t.chocolateQuantity}
                  </span>
                  <span>{formatDateTime(t.completedAt ?? t.createdAt)}</span>
                </div>
                <p className="mt-1 font-mono text-[10px] text-muted-foreground">{t.transactionId}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}

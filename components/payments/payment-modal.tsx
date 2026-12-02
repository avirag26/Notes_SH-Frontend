"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AlertTriangle, Check, CheckCircle2, ChevronRight, Landmark, Loader2, RotateCcw, ShieldCheck, X, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button, buttonVariants } from "@/components/ui/button";
import { UserAvatar } from "@/components/common/user-avatar";
import { ChocolateIcon } from "@/components/common/chocolate-icon";
import { useCountdown } from "@/hooks/use-countdown";
import { getErrorMessage } from "@/lib/api";
import { formatDateTime, formatINR } from "@/lib/format";
import { cn } from "@/lib/utils";
import { paymentsService } from "@/services/payments.service";
import type { CreatorSummary, Transaction } from "@/types";

type Stage = "review" | "processing" | "success" | "failed" | "cancelled";

/**
 * Simulated UPI checkout ("DemoPay"). Visually inspired by modern Indian UPI apps without using
 * any real brand. Every action calls the backend's mock endpoints - nothing touches a real gateway.
 */
export function PaymentModal({
  open,
  transaction,
  creator,
  onClose,
  onSuccess,
  onRetry,
}: {
  open: boolean;
  transaction: Transaction | null;
  creator: CreatorSummary;
  onClose: () => void;
  onSuccess?: (txn: Transaction) => void;
  onRetry?: () => void;
}) {
  const [stage, setStage] = useState<Stage>("review");
  const [processingLabel, setProcessingLabel] = useState("Processing payment");
  const [result, setResult] = useState<Transaction | null>(null);
  const [error, setError] = useState<string | null>(null);
  const busy = useRef(false);
  const secondsLeft = useCountdown(transaction?.expiresAt);

  useEffect(() => {
    if (open) {
      setStage("review");
      setResult(null);
      setError(null);
      busy.current = false;
    }
  }, [open, transaction?._id]);

  if (!transaction) return null;
  const expired = secondsLeft <= 0 && stage === "review";

  const run = async (kind: "pay" | "success" | "failure") => {
    if (busy.current) return; // guard against double clicks; the backend also rejects duplicates
    busy.current = true;
    setError(null);
    setStage("processing");
    setProcessingLabel(kind === "pay" ? "Securing demo payment" : kind === "success" ? "Simulating success" : "Simulating failure");
    try {
      // A short, realistic pause so the processing state is visible.
      await new Promise((r) => setTimeout(r, kind === "pay" ? 1600 : 900));
      if (kind === "failure") {
        const res = await paymentsService.simulateFailure(transaction._id);
        setResult(res.data.transaction);
        setStage("failed");
      } else {
        setProcessingLabel("Confirming with server");
        const res = await paymentsService.simulateSuccess(transaction._id);
        setResult(res.data.transaction);
        setStage("success");
        onSuccess?.(res.data.transaction);
      }
    } catch (err) {
      setError(getErrorMessage(err));
      setStage("failed");
    } finally {
      busy.current = false;
    }
  };

  const cancel = async () => {
    if (busy.current) return;
    busy.current = true;
    try {
      await paymentsService.cancel(transaction._id);
      setStage("cancelled");
      toast.message("Payment cancelled", { description: "You were not charged." });
      onClose();
    } catch (err) {
      // Already finalised (e.g. expired) - just close.
      toast.error(getErrorMessage(err));
      onClose();
    } finally {
      busy.current = false;
    }
  };

  /** Closing the sheet while still in review cancels the pending transaction. */
  const handleOpenChange = (next: boolean) => {
    if (next) return;
    if (stage === "processing") return;
    if (stage === "review" && !expired) void cancel();
    else onClose();
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent showCloseButton={false} className="gap-0 overflow-hidden rounded-3xl p-0 sm:max-w-[400px]">
        {/* Demo banner */}
        <div className="flex items-center justify-center gap-1.5 bg-amber-100 px-4 py-1.5 text-[11px] font-semibold tracking-wide text-amber-900 uppercase">
          <AlertTriangle className="size-3.5" />
          Simulated payment · no real money moves
        </div>

        {/* App header */}
        <div className="relative bg-gradient-to-br from-[#1a3fd1] via-[#2f5bea] to-[#4c7cf4] px-5 pt-4 pb-14 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="grid size-7 place-items-center rounded-lg bg-white/15 text-sm font-bold ring-1 ring-white/25">D</span>
              <span className="text-sm font-semibold tracking-tight">DemoPay UPI</span>
            </div>
            {stage === "review" ? (
              <button
                type="button"
                onClick={() => void cancel()}
                className="grid size-8 place-items-center rounded-full bg-white/10 transition hover:bg-white/20"
                aria-label="Cancel payment"
              >
                <X className="size-4" />
              </button>
            ) : null}
          </div>
          <DialogTitle className="sr-only">Demo UPI payment</DialogTitle>
          <DialogDescription className="sr-only">
            Simulated payment of {formatINR(transaction.amount)} to {creator.name}. No real money is charged.
          </DialogDescription>
        </div>

        {/* Payee card overlapping header */}
        <div className="relative -mt-10 px-5">
          <div className="rounded-2xl bg-card p-4 text-center shadow-lift ring-1 ring-border">
            <div className="mx-auto -mt-10 w-fit rounded-full bg-card p-1">
              <UserAvatar name={creator.name} src={creator.profileImage} size="lg" />
            </div>
            <p className="mt-1.5 text-sm text-muted-foreground">Paying</p>
            <p className="font-semibold">{creator.name}</p>
            <p className="mt-0.5 inline-flex items-center gap-1.5 rounded-full bg-muted px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
              {transaction.payeeVpa}
              <span className="rounded bg-amber-200 px-1 font-sans text-[9px] font-bold text-amber-900">DEMO</span>
            </p>
            <p className="mt-3 font-heading text-4xl font-semibold tracking-tight tabular-nums">{formatINR(transaction.amount)}</p>
            <p className="mt-1 text-sm text-balance text-cocoa">
              <ChocolateIcon className="mr-1 inline size-4 align-[-3px]" />
              {transaction.chocolateQuantity} chocolate{transaction.chocolateQuantity === 1 ? "" : "s"} · {transaction.noteTitle}
            </p>
          </div>
        </div>

        <div className="px-5 pt-4 pb-5">
          {stage === "review" && (
            <div className="space-y-3 animate-float-up">
              <div className="flex items-center gap-3 rounded-xl border bg-card px-3 py-2.5">
                <span className="grid size-9 place-items-center rounded-lg bg-blue-50 text-blue-700">
                  <Landmark className="size-4" />
                </span>
                <div className="flex-1 text-left">
                  <p className="text-sm font-medium">Demo Bank ···· 4821</p>
                  <p className="text-xs text-muted-foreground">Sandbox account · not a real bank</p>
                </div>
                <ChevronRight className="size-4 text-muted-foreground" />
              </div>

              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span className="font-mono">Ref {transaction.paymentReference}</span>
                <span className={cn("tabular-nums", secondsLeft < 60 && "text-destructive")}>
                  {expired ? "Session expired" : `Expires in ${mm}:${ss}`}
                </span>
              </div>

              {expired ? (
                <Button size="lg" className="w-full" onClick={onRetry}>
                  <RotateCcw /> Start a new payment
                </Button>
              ) : (
                <>
                  <Button size="lg" className="w-full bg-[#1a3fd1] text-white hover:bg-[#1a3fd1]/90" onClick={() => void run("pay")}>
                    <ShieldCheck />
                    Pay Now {formatINR(transaction.amount)}
                  </Button>
                  <div className="rounded-xl border border-dashed bg-muted/40 p-2.5">
                    <p className="mb-2 text-center text-[11px] font-medium tracking-wide text-muted-foreground uppercase">Developer controls</p>
                    <div className="grid grid-cols-3 gap-2">
                      <Button variant="outline" size="sm" className="text-success" onClick={() => void run("success")}>
                        <Check /> Success
                      </Button>
                      <Button variant="outline" size="sm" className="text-destructive" onClick={() => void run("failure")}>
                        <X /> Failure
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => void cancel()}>
                        Cancel
                      </Button>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {stage === "processing" && (
            <div className="flex flex-col items-center py-6" role="status" aria-live="polite">
              <div className="relative grid size-16 place-items-center">
                <span className="absolute inset-0 rounded-full bg-blue-500/30 animate-pulse-ring" />
                <span className="absolute inset-0 rounded-full bg-blue-500/20 animate-pulse-ring [animation-delay:0.5s]" />
                <span className="relative grid size-14 place-items-center rounded-full bg-[#1a3fd1] text-white">
                  <Loader2 className="size-6 animate-spin" />
                </span>
              </div>
              <p className="mt-4 font-medium">{processingLabel}…</p>
              <p className="text-xs text-muted-foreground">Please don&apos;t close this window</p>
            </div>
          )}

          {stage === "success" && result && (
            <div className="flex flex-col items-center py-2 text-center animate-float-up" role="status" aria-live="polite">
              <span className="grid size-14 place-items-center rounded-full bg-success text-white shadow-lg shadow-success/30">
                <CheckCircle2 className="size-7" />
              </span>
              <p className="mt-3 font-heading text-lg font-semibold">Chocolates delivered!</p>
              <p className="text-sm text-muted-foreground">
                {creator.name} received {result.chocolateQuantity} chocolate{result.chocolateQuantity === 1 ? "" : "s"}. Thank you for supporting your community.
              </p>
              <dl className="mt-4 w-full space-y-1.5 rounded-xl bg-muted/60 p-3 text-left text-xs">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Transaction ID</dt>
                  <dd className="font-mono">{result.transactionId}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Status</dt>
                  <dd className="font-medium text-success">SUCCESS (demo)</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Completed</dt>
                  <dd>{result.completedAt ? formatDateTime(result.completedAt) : "-"}</dd>
                </div>
              </dl>
              <div className="mt-4 grid w-full grid-cols-2 gap-2">
                <Link href="/transactions" className={buttonVariants({ variant: "outline" })} onClick={onClose}>
                  View history
                </Link>
                <Button onClick={onClose}>Done</Button>
              </div>
            </div>
          )}

          {stage === "failed" && (
            <div className="flex flex-col items-center py-2 text-center animate-float-up" role="alert">
              <span className="grid size-14 place-items-center rounded-full bg-red-500 text-white shadow-lg shadow-red-500/30">
                <XCircle className="size-7" />
              </span>
              <p className="mt-3 font-heading text-lg font-semibold">Payment failed</p>
              <p className="text-sm text-muted-foreground">{error ?? result?.failureReason ?? "The demo payment was declined."} You were not charged.</p>
              {result ? <p className="mt-2 font-mono text-[11px] text-muted-foreground">{result.transactionId}</p> : null}
              <div className="mt-4 grid w-full grid-cols-2 gap-2">
                <Button variant="outline" onClick={onClose}>
                  Close
                </Button>
                <Button onClick={onRetry}>
                  <RotateCcw /> Try again
                </Button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

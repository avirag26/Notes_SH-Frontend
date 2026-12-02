"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ChocolateIcon } from "@/components/common/chocolate-icon";
import { useAuth } from "@/hooks/use-auth";
import { getErrorMessage } from "@/lib/api";
import { cn } from "@/lib/utils";
import { paymentsService } from "@/services/payments.service";
import type { CreatorSummary, Transaction } from "@/types";
import { ChocolateSupportModal, type SupportSelection } from "./chocolate-support-modal";
import { PaymentModal } from "./payment-modal";

/**
 * "Buy Me a Chocolate" entry point. Orchestrates:
 * choose chocolates -> backend creates a PENDING demo transaction -> DemoPay checkout -> result.
 */
export function SupportButton({
  creator,
  notes,
  size = "default",
  label = "Buy me a chocolate",
  className,
  onSupported,
}: {
  creator: CreatorSummary;
  notes: { _id: string; title: string }[];
  size?: "sm" | "default" | "lg";
  label?: string;
  className?: string;
  onSupported?: (txn: Transaction) => void;
}) {
  const { user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [chooseOpen, setChooseOpen] = useState(false);
  const [payOpen, setPayOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [lastSelection, setLastSelection] = useState<SupportSelection | undefined>();

  const isOwn = user?._id === creator._id;

  const start = () => {
    if (!user) {
      toast.info("Sign in to send chocolates", { description: "It only takes a minute to join." });
      router.push(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }
    setChooseOpen(true);
  };

  const handleContinue = async (selection: SupportSelection) => {
    setLastSelection(selection);
    setCreating(true);
    try {
      const { transaction: txn } = await paymentsService.create({
        noteId: selection.noteId,
        chocolateQuantity: selection.chocolates,
        amount: selection.amount,
        message: selection.message || undefined,
      });
      setTransaction(txn);
      setChooseOpen(false);
      setPayOpen(true);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setCreating(false);
    }
  };

  const button = (
    <Button
      size={size}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!isOwn) start();
      }}
      disabled={isOwn || notes.length === 0}
      className={cn("bg-cocoa text-cocoa-foreground hover:bg-cocoa/90", className)}
    >
      <ChocolateIcon />
      {label}
    </Button>
  );

  return (
    <>
      {isOwn ? (
        <Tooltip>
          <TooltipTrigger render={<span className="inline-flex" />}>{button}</TooltipTrigger>
          <TooltipContent>You can&apos;t send chocolates to your own notes</TooltipContent>
        </Tooltip>
      ) : (
        button
      )}

      {user && !isOwn ? (
        <>
          <ChocolateSupportModal
            open={chooseOpen}
            onOpenChange={setChooseOpen}
            creator={creator}
            notes={notes}
            initial={lastSelection}
            submitting={creating}
            onContinue={handleContinue}
          />
          <PaymentModal
            open={payOpen}
            transaction={transaction}
            creator={creator}
            onClose={() => setPayOpen(false)}
            onSuccess={(txn) => onSupported?.(txn)}
            onRetry={() => {
              setPayOpen(false);
              setChooseOpen(true);
            }}
          />
        </>
      ) : null}
    </>
  );
}

"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Loader2, Minus, Plus } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { UserAvatar } from "@/components/common/user-avatar";
import { DesignationBadge } from "@/components/common/designation-badge";
import { ChocolateIcon } from "@/components/common/chocolate-icon";
import { DemoBadge } from "@/components/common/demo-badge";
import { NativeSelect } from "@/components/common/form-field";
import { CHOCOLATE_MAX, CHOCOLATE_PRESETS, CHOCOLATE_UNIT_PRICE } from "@/lib/constants";
import { firstName, formatINR } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { CreatorSummary } from "@/types";

export interface SupportSelection {
  noteId: string;
  chocolates: number;
  amount: number;
  message: string;
}

export function ChocolateSupportModal({
  open,
  onOpenChange,
  creator,
  notes,
  initial,
  submitting,
  onContinue,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  creator: CreatorSummary;
  /** Notes the support can be attached to. The first one is selected by default. */
  notes: { _id: string; title: string }[];
  initial?: Partial<SupportSelection>;
  submitting?: boolean;
  onContinue: (selection: SupportSelection) => void;
}) {
  const [chocolates, setChocolates] = useState(initial?.chocolates ?? 3);
  const [custom, setCustom] = useState(false);
  const [customAmount, setCustomAmount] = useState("");
  const [message, setMessage] = useState(initial?.message ?? "");
  const [noteId, setNoteId] = useState(initial?.noteId ?? notes[0]?._id ?? "");

  useEffect(() => {
    if (open) {
      setChocolates(initial?.chocolates ?? 3);
      setCustom(Boolean(initial?.chocolates && !CHOCOLATE_PRESETS.some((p) => p.chocolates === initial.chocolates)));
      setCustomAmount(initial?.chocolates ? String(initial.chocolates * CHOCOLATE_UNIT_PRICE) : "");
      setMessage(initial?.message ?? "");
      setNoteId(initial?.noteId ?? notes[0]?._id ?? "");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const customError = useMemo(() => {
    if (!custom) return null;
    const n = Number(customAmount);
    if (!customAmount) return "Enter an amount";
    if (!Number.isInteger(n) || n % CHOCOLATE_UNIT_PRICE !== 0) return `Use a multiple of ₹${CHOCOLATE_UNIT_PRICE}`;
    if (n < CHOCOLATE_UNIT_PRICE) return `Minimum is ₹${CHOCOLATE_UNIT_PRICE}`;
    if (n > CHOCOLATE_MAX * CHOCOLATE_UNIT_PRICE) return `Maximum is ₹${CHOCOLATE_MAX * CHOCOLATE_UNIT_PRICE}`;
    return null;
  }, [custom, customAmount]);

  const qty = custom ? (customError ? 0 : Number(customAmount) / CHOCOLATE_UNIT_PRICE) : chocolates;
  const amount = qty * CHOCOLATE_UNIT_PRICE;
  const canContinue = qty > 0 && !customError && Boolean(noteId) && !submitting;

  const stepCustom = (delta: number) => {
    const current = Number(customAmount) || 0;
    const next = Math.min(CHOCOLATE_MAX * CHOCOLATE_UNIT_PRICE, Math.max(CHOCOLATE_UNIT_PRICE, current + delta));
    setCustomAmount(String(next));
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !submitting && onOpenChange(o)}>
      <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-md">
        {/* Header */}
        <div className="relative bg-cocoa-soft px-6 pt-6 pb-5">
          <div className="bg-dots pointer-events-none absolute inset-0 opacity-50" />
          <div className="relative flex items-center gap-3">
            <UserAvatar name={creator.name} src={creator.profileImage} size="lg" className="ring-4 ring-white" />
            <div className="min-w-0">
              <DialogTitle className="font-heading text-lg leading-tight">Enjoyed these notes?</DialogTitle>
              <DialogDescription className="mt-0.5 text-sm text-foreground/70">
                Support <span className="font-semibold text-foreground">{creator.name}</span> with a chocolate!
              </DialogDescription>
              <div className="mt-1.5 flex items-center gap-2">
                <DesignationBadge designation={creator.designation} size="xs" />
                {creator.department ? <span className="truncate text-xs text-muted-foreground">{creator.department}</span> : null}
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-5 px-6 py-5">
          {notes.length > 1 ? (
            <div className="space-y-1.5">
              <Label htmlFor="support-note" className="text-[0.8rem]">
                For which note?
              </Label>
              <NativeSelect id="support-note" value={noteId} onChange={(e) => setNoteId(e.target.value)}>
                {notes.map((n) => (
                  <option key={n._id} value={n._id}>
                    {n.title}
                  </option>
                ))}
              </NativeSelect>
            </div>
          ) : null}

          <div>
            <p className="mb-2 text-[0.8rem] font-medium">Choose your chocolates</p>
            <div className="grid grid-cols-3 gap-2">
              {CHOCOLATE_PRESETS.map((p) => {
                const active = !custom && chocolates === p.chocolates;
                return (
                  <button
                    key={p.chocolates}
                    type="button"
                    onClick={() => {
                      setCustom(false);
                      setChocolates(p.chocolates);
                    }}
                    aria-pressed={active}
                    className={cn(
                      "group flex flex-col items-center rounded-xl border px-2 py-2.5 transition-all hover:-translate-y-0.5 hover:border-cocoa/40",
                      active ? "border-cocoa bg-cocoa-soft ring-2 ring-cocoa/20" : "bg-card",
                    )}
                  >
                    <span className="flex items-center gap-0.5 text-cocoa">
                      <ChocolateIcon className="size-4" />
                      <span className="text-sm font-semibold">×{p.chocolates}</span>
                    </span>
                    <span className="mt-0.5 text-xs text-muted-foreground">{formatINR(p.amount)}</span>
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => {
                  setCustom(true);
                  if (!customAmount) setCustomAmount("150");
                }}
                aria-pressed={custom}
                className={cn(
                  "flex flex-col items-center justify-center rounded-xl border px-2 py-2.5 text-sm font-semibold transition-all hover:-translate-y-0.5 hover:border-cocoa/40",
                  custom ? "border-cocoa bg-cocoa-soft text-cocoa ring-2 ring-cocoa/20" : "bg-card",
                )}
              >
                Custom
                <span className="text-xs font-normal text-muted-foreground">₹10 steps</span>
              </button>
            </div>

            {custom ? (
              <div className="mt-3">
                <div className="flex items-center gap-2">
                  <Button type="button" variant="outline" size="icon" onClick={() => stepCustom(-10)} aria-label="Decrease by ₹10">
                    <Minus />
                  </Button>
                  <div className="relative flex-1">
                    <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground">₹</span>
                    <input
                      inputMode="numeric"
                      aria-label="Custom amount in rupees"
                      value={customAmount}
                      onChange={(e) => setCustomAmount(e.target.value.replace(/\D/g, "").slice(0, 4))}
                      className="h-10 w-full rounded-lg border border-input bg-card pr-3 pl-7 text-center text-base font-semibold tabular-nums outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                    />
                  </div>
                  <Button type="button" variant="outline" size="icon" onClick={() => stepCustom(10)} aria-label="Increase by ₹10">
                    <Plus />
                  </Button>
                </div>
                {customError ? <p className="mt-1.5 text-xs font-medium text-destructive">{customError}</p> : null}
              </div>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="support-message" className="text-[0.8rem]">
              Message to {firstName(creator.name)} <span className="font-normal text-muted-foreground">(optional)</span>
            </Label>
            <Textarea
              id="support-message"
              value={message}
              onChange={(e) => setMessage(e.target.value.slice(0, 280))}
              placeholder="Thanks for the clear explanations!"
              rows={2}
              className="resize-none bg-card"
            />
            <p className="text-right text-[11px] text-muted-foreground">{message.length}/280</p>
          </div>

          {/* Summary */}
          <div className="flex items-center justify-between rounded-xl bg-muted/70 px-4 py-3">
            <div>
              <p className="text-xs text-muted-foreground">You&apos;re sending</p>
              <p className="flex items-center gap-1.5 font-semibold text-cocoa">
                <ChocolateIcon />
                {qty > 0 ? `${qty} chocolate${qty === 1 ? "" : "s"}` : "-"}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground">Amount</p>
              <p className="font-heading text-xl font-semibold tabular-nums">{qty > 0 ? formatINR(amount) : "-"}</p>
            </div>
          </div>

          <Button
            size="lg"
            className="w-full bg-cocoa text-cocoa-foreground hover:bg-cocoa/90"
            disabled={!canContinue}
            onClick={() => onContinue({ noteId, chocolates: qty, amount, message: message.trim() })}
          >
            {submitting ? <Loader2 className="animate-spin" /> : null}
            Continue to Payment
            {!submitting ? <ArrowRight /> : null}
          </Button>
          <div className="flex items-center justify-center gap-2 text-center text-[11px] text-muted-foreground">
            <DemoBadge label="Simulated" /> No real money is charged. Earnings are demo balances.
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

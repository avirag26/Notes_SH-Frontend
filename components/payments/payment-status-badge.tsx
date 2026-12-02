import { CheckCircle2, Clock, Hourglass, MinusCircle, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { PaymentStatus } from "@/types";

const MAP: Record<PaymentStatus, { label: string; className: string; icon: typeof CheckCircle2 }> = {
  SUCCESS: { label: "Success", className: "bg-success-soft text-success ring-success/20", icon: CheckCircle2 },
  FAILED: { label: "Failed", className: "bg-red-50 text-red-600 ring-red-200", icon: XCircle },
  PENDING: { label: "Pending", className: "bg-warning-soft text-warning ring-warning/25", icon: Clock },
  CANCELLED: { label: "Cancelled", className: "bg-muted text-muted-foreground ring-border", icon: MinusCircle },
  EXPIRED: { label: "Expired", className: "bg-muted text-muted-foreground ring-border", icon: Hourglass },
};

export function PaymentStatusBadge({ status, className }: { status: PaymentStatus; className?: string }) {
  const s = MAP[status];
  const Icon = s.icon;
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset", s.className, className)}>
      <Icon className="size-3" />
      {s.label}
    </span>
  );
}

import { FlaskConical } from "lucide-react";
import { cn } from "@/lib/utils";

/** Marks anything payment-related as a simulation. */
export function DemoBadge({ className, label = "Demo payment" }: { className?: string; label?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full bg-warning-soft px-2 py-0.5 text-[11px] font-semibold tracking-wide text-warning uppercase ring-1 ring-warning/20 ring-inset",
        className,
      )}
    >
      <FlaskConical className="size-3" />
      {label}
    </span>
  );
}

import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

const TONES = {
  indigo: "bg-indigo-50 text-indigo-600",
  cocoa: "bg-cocoa-soft text-cocoa",
  emerald: "bg-emerald-50 text-emerald-600",
  sky: "bg-sky-50 text-sky-600",
  amber: "bg-amber-50 text-amber-700",
};

export function StatCard({
  label,
  value,
  icon: Icon,
  hint,
  tone = "indigo",
  loading,
  className,
}: {
  label: string;
  value: React.ReactNode;
  icon: LucideIcon | React.ComponentType<{ className?: string }>;
  hint?: React.ReactNode;
  tone?: keyof typeof TONES;
  loading?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("group rounded-2xl border bg-card p-5 shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-lift", className)}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <span className={cn("grid size-9 place-items-center rounded-xl transition-transform group-hover:scale-105", TONES[tone])}>
          <Icon className="size-[18px]" />
        </span>
      </div>
      {loading ? (
        <Skeleton className="mt-3 h-8 w-24" />
      ) : (
        <p className="mt-2 font-heading text-[1.75rem] font-semibold tracking-tight tabular-nums">{value}</p>
      )}
      {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

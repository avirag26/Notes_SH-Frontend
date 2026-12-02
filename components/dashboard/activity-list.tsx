import Link from "next/link";
import { Activity, Heart, Star, UploadCloud, XCircle } from "lucide-react";
import { ChocolateIcon } from "@/components/common/chocolate-icon";
import { EmptyState } from "@/components/common/empty-state";
import { formatINR, timeAgo } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ActivityItem } from "@/types";

const ICONS = {
  upload: { icon: UploadCloud, className: "bg-indigo-50 text-indigo-600" },
  support_received: { icon: ChocolateIcon, className: "bg-cocoa-soft text-cocoa" },
  support_sent: { icon: Heart, className: "bg-rose-50 text-rose-600" },
  payment_failed: { icon: XCircle, className: "bg-muted text-muted-foreground" },
  review_received: { icon: Star, className: "bg-amber-50 text-amber-600" },
};

export function ActivityList({ items }: { items: ActivityItem[] }) {
  if (!items.length) {
    return <EmptyState icon={Activity} title="No activity yet" description="Upload a note or support a creator to see your activity here." className="border-0 bg-transparent py-10" />;
  }
  return (
    <ol className="relative space-y-1">
      {items.map((item) => {
        const meta = ICONS[item.type];
        const Icon = meta.icon;
        const content = (
          <>
            <span className={cn("grid size-9 shrink-0 place-items-center rounded-xl", meta.className)}>
              <Icon className="size-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium leading-snug">{item.title}</p>
              <p className="truncate text-xs text-muted-foreground">{item.description}</p>
            </div>
            <div className="shrink-0 text-right">
              {item.amount && item.type === "support_received" ? <p className="text-sm font-semibold text-success">+{formatINR(item.amount)}</p> : null}
              <p className="text-[11px] whitespace-nowrap text-muted-foreground">{timeAgo(item.date)}</p>
            </div>
          </>
        );
        return (
          <li key={item.id}>
            {item.link ? (
              <Link href={item.link} className="flex items-center gap-3 rounded-xl p-2.5 transition-colors hover:bg-muted/60">
                {content}
              </Link>
            ) : (
              <div className="flex items-center gap-3 p-2.5">{content}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
}

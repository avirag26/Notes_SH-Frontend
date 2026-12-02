import { cn } from "@/lib/utils";
import { fileTypeMeta } from "@/utils/file-types";

export function FileTypeIcon({ type, className, size = "md" }: { type: string; className?: string; size?: "sm" | "md" | "lg" }) {
  const meta = fileTypeMeta(type);
  const Icon = meta.icon;
  const dims = { sm: "size-9 rounded-lg [&_svg]:size-4", md: "size-11 rounded-xl [&_svg]:size-5", lg: "size-14 rounded-2xl [&_svg]:size-7" }[size];
  return (
    <span className={cn("relative grid shrink-0 place-items-center ring-1 ring-inset", meta.tone, dims, className)}>
      <Icon />
      <span className="absolute -bottom-1.5 rounded bg-card px-1 text-[8px] leading-tight font-bold tracking-wide shadow-sm ring-1 ring-border">
        {meta.label}
      </span>
    </span>
  );
}

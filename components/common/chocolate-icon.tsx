import { cn } from "@/lib/utils";

/** A small chocolate-bar glyph (not an emoji, so it renders consistently everywhere). */
export function ChocolateIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("size-4", className)} aria-hidden fill="none">
      <path d="M6 3.5h9.5L18 6v13.5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-15a1 1 0 0 1 1-1Z" fill="currentColor" />
      <path d="M5 9.2h13M5 14.8h13M11.5 3.5v17" stroke="white" strokeOpacity=".35" strokeWidth="1.2" />
      <path d="M15.5 3.5 18 6h-2.5V3.5Z" fill="white" fillOpacity=".5" />
    </svg>
  );
}

import Link from "next/link";
import { cn } from "@/lib/utils";

/** Wordmark: a folded note with a chocolate square. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("size-8", className)} aria-hidden>
      <rect x="2" y="2" width="28" height="28" rx="8" fill="var(--primary)" />
      <path d="M10 9h9l4 4v10a1 1 0 0 1-1 1H10a1 1 0 0 1-1-1V10a1 1 0 0 1 1-1Z" fill="white" />
      <path d="M19 9v3a1 1 0 0 0 1 1h3" fill="none" stroke="var(--primary)" strokeOpacity=".35" strokeWidth="1.2" />
      <rect x="12" y="16" width="7" height="5.5" rx="1.2" fill="var(--cocoa)" />
      <path d="M15.5 16v5.5M12 18.75h7" stroke="white" strokeOpacity=".45" strokeWidth=".8" />
    </svg>
  );
}

export function Logo({ href = "/", className, compact }: { href?: string; className?: string; compact?: boolean }) {
  return (
    <Link href={href} className={cn("flex items-center gap-2.5 font-heading text-[1.05rem] font-semibold tracking-tight", className)}>
      <LogoMark />
      {compact ? null : (
        <span>
          Notes <span className="text-cocoa">&amp;</span> Chocolates
        </span>
      )}
    </Link>
  );
}

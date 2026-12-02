import Link from "next/link";
import { Logo } from "@/components/common/logo";
import { CurrentYear } from "@/components/common/current-year";

const COLUMNS = [
  {
    title: "Platform",
    links: [
      { href: "/explore", label: "Explore notes" },
      { href: "/upload", label: "Upload notes" },
      { href: "/register", label: "Create account" },
    ],
  },
  {
    title: "For you",
    links: [
      { href: "/dashboard", label: "Dashboard" },
      { href: "/chocolates", label: "My chocolates" },
      { href: "/transactions", label: "Transactions" },
    ],
  },
  {
    title: "Learn more",
    links: [
      { href: "/#how-it-works", label: "How it works" },
      { href: "/#chocolates", label: "Buy me a chocolate" },
      { href: "/#community", label: "Community" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t bg-card">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
            A community notes library for students and teachers. Share what you know, and thank the people who help you learn.
          </p>
          <p className="mt-4 inline-block rounded-lg bg-warning-soft px-3 py-2 text-xs text-warning">
            Payments on this platform are simulated. No real money is ever charged or paid out.
          </p>
        </div>
        {COLUMNS.map((col) => (
          <div key={col.title}>
            <p className="text-sm font-semibold">{col.title}</p>
            <ul className="mt-3 space-y-2">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-muted-foreground sm:flex-row sm:px-6">
          <p>© <CurrentYear /> Notes &amp; Chocolates. Built for college communities.</p>
          <p>Knowledge is better when shared.</p>
        </div>
      </div>
    </footer>
  );
}

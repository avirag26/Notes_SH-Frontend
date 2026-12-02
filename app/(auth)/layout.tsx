import { Download, Quote } from "lucide-react";
import { Logo } from "@/components/common/logo";
import { ChocolateIcon } from "@/components/common/chocolate-icon";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_minmax(0,560px)] xl:grid-cols-[1fr_640px]">
      <div className="flex flex-col px-5 py-6 sm:px-10">
        <Logo />
        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-[440px]">{children}</div>
        </div>
        <p className="text-center text-xs text-muted-foreground lg:text-left">
          Payments on Notes &amp; Chocolates are simulated for demonstration. No real money is involved.
        </p>
      </div>

      {/* Decorative panel */}
      <aside className="relative hidden overflow-hidden bg-[oklch(0.24_0.06_272)] text-white lg:block">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_10%,oklch(0.5_0.21_275/0.55),transparent_55%),radial-gradient(circle_at_90%_90%,oklch(0.55_0.11_50/0.45),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(oklch(1_0_0/0.07)_1px,transparent_1px)] [background-size:20px_20px]" />
        <div className="relative flex h-full flex-col justify-between p-12">
          <div className="max-w-md">
            <p className="text-sm font-medium text-white/60">For students &amp; teachers</p>
            <h2 className="mt-3 font-heading text-4xl leading-[1.1] font-semibold text-balance">Knowledge is better when shared.</h2>
            <p className="mt-4 text-white/70">
              Find the notes your seniors wish they had. Share yours, and get a chocolate when they help someone ace an exam.
            </p>
          </div>

          <div className="relative mx-auto w-full max-w-sm">
            <div className="absolute -top-6 -left-6 h-full w-full rotate-[-5deg] rounded-2xl bg-white/10 ring-1 ring-white/15" />
            <div className="relative rounded-2xl bg-white p-5 text-foreground shadow-2xl">
              <div className="flex items-start gap-3">
                <span className="grid size-11 place-items-center rounded-xl bg-rose-50 text-xs font-bold text-rose-600 ring-1 ring-rose-100">PDF</span>
                <div>
                  <p className="font-semibold leading-snug">Thermodynamics - Laws, Cycles &amp; Solved Numericals</p>
                  <p className="text-sm text-muted-foreground">Mechanical Engineering · 2nd Year</p>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between border-t pt-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Download className="size-3.5" /> 184 downloads
                </span>
                <span className="flex items-center gap-1 font-medium text-cocoa">
                  <ChocolateIcon className="size-3.5" /> 21 chocolates
                </span>
              </div>
            </div>
            <div className="absolute -right-4 -bottom-8 flex items-center gap-2 rounded-full bg-cocoa px-3 py-1.5 text-xs font-medium text-white shadow-xl">
              <ChocolateIcon className="size-3.5" /> +3 from a classmate
            </div>
          </div>

          <figure className="max-w-md">
            <Quote className="size-6 text-white/40" />
            <blockquote className="mt-2 text-lg leading-relaxed text-white/85">
              I uploaded my OS notes before finals. A week later, 40 juniors had downloaded them and a few sent chocolates. That felt great.
            </blockquote>
            <figcaption className="mt-3 text-sm text-white/55">A 3rd-year CSE student</figcaption>
          </figure>
        </div>
      </aside>
    </div>
  );
}

"use client";

import Link from "next/link";
import {
  ArrowRight,
  BookOpenCheck,
  Check,
  Compass,
  Download,
  FileSearch,
  GraduationCap,
  HandHeart,
  Presentation,
  Search,
  ShieldCheck,
  Upload,
  Users,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { PublicNavbar } from "@/components/layout/public-navbar";
import { Footer } from "@/components/layout/footer";
import { ChocolateIcon } from "@/components/common/chocolate-icon";
import { DemoBadge } from "@/components/common/demo-badge";
import { NoteGridSkeleton } from "@/components/common/loading-skeleton";
import { NoteCard } from "@/components/notes/note-card";
import { useApi } from "@/hooks/use-api";
import { formatCompact } from "@/lib/format";
import { cn } from "@/lib/utils";
import { dashboardService } from "@/services/dashboard.service";
import { notesService } from "@/services/notes.service";

export default function LandingPage() {
  const community = useApi(() => dashboardService.community(), []);
  const latest = useApi(() => notesService.list({ sort: "supported", limit: 6 }), []);
  const c = community.data;

  return (
    <div className="flex min-h-screen flex-col">
      <PublicNavbar />
      <main className="flex-1">
        {/* 1. HERO */}
        <section className="relative overflow-hidden">
          <div className="bg-dots pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_70%)]" />
          <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-4 pt-14 pb-20 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:pt-20 lg:pb-28">
            <div className="animate-float-up">
              <span className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-xs font-medium text-muted-foreground shadow-soft">
                <span className="size-1.5 rounded-full bg-success" />
                {c ? `${formatCompact(c.notes)} notes shared across ${c.departments} departments` : "A notes library built by your campus"}
              </span>
              <h1 className="mt-6 text-[2.6rem] leading-[1.04] font-semibold text-balance sm:text-6xl">
                Knowledge Is Better When <span className="relative whitespace-nowrap text-primary">Shared.</span>
              </h1>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">
                Discover college notes, share what you know, and appreciate the people who help you learn.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href="/explore" className={buttonVariants({ size: "lg" })}>
                  <Compass /> Explore Notes
                </Link>
                <Link href="/register" className={buttonVariants({ size: "lg", variant: "outline" })}>
                  Join the Community <ArrowRight />
                </Link>
              </div>
              <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
                {["Free to browse", "Verified college emails", "Students & teachers"].map((t) => (
                  <li key={t} className="flex items-center gap-1.5">
                    <Check className="size-4 text-success" /> {t}
                  </li>
                ))}
              </ul>
            </div>

            {/* Product vignette */}
            <div className="relative mx-auto w-full max-w-md lg:max-w-none" aria-hidden>
              <div className="absolute -inset-6 rounded-[2rem] bg-[radial-gradient(circle_at_30%_20%,oklch(0.5_0.21_275/0.16),transparent_60%),radial-gradient(circle_at_80%_80%,oklch(0.55_0.11_50/0.18),transparent_55%)]" />
              <div className="relative rounded-3xl border bg-card p-4 shadow-lift">
                <div className="flex items-center gap-2 rounded-xl bg-muted/70 px-3 py-2.5 text-sm text-muted-foreground">
                  <Search className="size-4" /> data structures 2nd year
                </div>
                <div className="mt-3 space-y-2.5">
                  {[
                    { t: "Data Structures - Trees & Graphs", s: "Computer Science · Sem 3", tag: "PDF", tone: "bg-rose-50 text-rose-600", d: 142, c: 18, who: "Student" },
                    { t: "DAA Unit 2 - Divide & Conquer", s: "Computer Science · Sem 4", tag: "PDF", tone: "bg-rose-50 text-rose-600", d: 96, c: 24, who: "Teacher" },
                    { t: "SQL Practice Set with Solutions", s: "BCA · Sem 3", tag: "TXT", tone: "bg-slate-100 text-slate-600", d: 77, c: 9, who: "Student" },
                  ].map((n, i) => (
                    <div key={n.t} className={cn("flex items-center gap-3 rounded-2xl border p-3", i === 1 && "border-primary/30 bg-accent/50 ring-2 ring-primary/10")}>
                      <span className={cn("grid size-10 place-items-center rounded-xl text-[10px] font-bold", n.tone)}>{n.tag}</span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">{n.t}</p>
                        <p className="text-xs text-muted-foreground">
                          {n.s} · <span className={n.who === "Teacher" ? "text-teacher" : "text-student"}>{n.who}</span>
                        </p>
                      </div>
                      <div className="hidden text-right text-xs text-muted-foreground sm:block">
                        <p className="flex items-center justify-end gap-1">
                          <Download className="size-3" /> {n.d}
                        </p>
                        <p className="flex items-center justify-end gap-1 text-cocoa">
                          <ChocolateIcon className="size-3" /> {n.c}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="absolute -bottom-14 -left-2 w-56 rounded-2xl border bg-card p-3.5 shadow-lift sm:-left-8">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-cocoa">
                  <ChocolateIcon className="size-3.5" /> 3 chocolates received
                </p>
                <p className="mt-1 text-xs text-muted-foreground">&ldquo;Saved my exam prep, thank you!&rdquo;</p>
              </div>
              <div className="absolute -top-5 -right-3 rounded-2xl bg-foreground px-3.5 py-2 text-xs font-medium text-background shadow-lift">
                <span className="text-white/60">Uploaded by</span> Dr. M. Krishnan
              </div>
            </div>
          </div>
        </section>

        {/* 2. HOW IT WORKS */}
        <section id="how-it-works" className="scroll-mt-20 border-y bg-card py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <SectionHeading eyebrow="How it works" title="From your notebook to someone's exam prep in three steps" />
            <ol className="mt-12 grid gap-6 md:grid-cols-3">
              {[
                { icon: Upload, title: "Upload your notes", body: "Drop a PDF, slides, a spreadsheet or a photo of your notes. Tag the subject, course and semester so classmates can find it." },
                { icon: FileSearch, title: "Classmates discover them", body: "Students and teachers search by subject, department, year or semester, then preview and download what they need." },
                { icon: HandHeart, title: "Get a chocolate", body: "If your notes help, people can say thanks with a virtual chocolate. You'll see every one in your creator dashboard." },
              ].map((s, i) => (
                <li key={s.title} className="relative rounded-2xl border bg-background p-6">
                  <span className="font-heading text-5xl font-semibold text-primary/12">0{i + 1}</span>
                  <span className="absolute top-6 right-6 grid size-10 place-items-center rounded-xl bg-secondary text-primary">
                    <s.icon className="size-5" />
                  </span>
                  <h3 className="mt-2 font-sans text-lg font-semibold tracking-normal">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* 3. EXPLORE NOTES */}
        <section className="py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <SectionHeading eyebrow="Explore notes" title="Most appreciated by the community" align="left" />
              <Link href="/explore" className={buttonVariants({ variant: "outline" })}>
                Browse all notes <ArrowRight />
              </Link>
            </div>
            <div className="mt-10">
              {latest.data ? (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {latest.data.items.map((n) => (
                    <NoteCard key={n._id} note={n} />
                  ))}
                </div>
              ) : latest.error ? (
                <p className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">
                  Notes will appear here once the API is running. {latest.error}
                </p>
              ) : (
                <NoteGridSkeleton count={6} className="lg:grid-cols-3" />
              )}
            </div>
          </div>
        </section>

        {/* 4 + 5. FOR STUDENTS / FOR TEACHERS */}
        <section className="border-y bg-card py-20">
          <div className="mx-auto grid max-w-6xl gap-6 px-4 sm:px-6 lg:grid-cols-2">
            <AudienceCard
              icon={GraduationCap}
              tone="student"
              eyebrow="For students"
              title="Study smarter with notes from people who sat the same exams"
              points={[
                "Find notes for your exact course, year and semester",
                "Preview before you download, no sign-up wall to browse",
                "Turn your own notes into a portfolio and earn chocolates",
                "Learn from both senior students and faculty",
              ]}
              cta={{ href: "/register", label: "Join as a student" }}
            />
            <AudienceCard
              icon={Presentation}
              tone="teacher"
              eyebrow="For teachers"
              title="Share course material once, reach every section"
              points={[
                "Publish lecture notes, handouts and question banks",
                "A verified Teacher badge on everything you share",
                "See downloads and appreciation for each resource",
                "Keep drafts private until you're ready to publish",
              ]}
              cta={{ href: "/register", label: "Join as a teacher" }}
            />
          </div>
        </section>

        {/* 6. BUY ME A CHOCOLATE */}
        <section id="chocolates" className="scroll-mt-20 py-20">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2">
            <div>
              <SectionHeading eyebrow="Buy me a chocolate" title="A small thank-you that means a lot" align="left" />
              <p className="mt-4 leading-relaxed text-muted-foreground">
                Like &ldquo;buy me a coffee&rdquo;, but for the classmate whose notes got you through finals. Pick 1, 2, 3, 5 or 10 chocolates (₹10 each), add a
                note, and pay through a UPI-style checkout.
              </p>
              <ul className="mt-6 space-y-3">
                {[
                  { icon: ChocolateIcon, t: "Creators see every chocolate and message in their dashboard" },
                  { icon: ShieldCheck, t: "Each payment is verified once on the server and can never be processed twice" },
                  { icon: BookOpenCheck, t: "All notes stay free. Chocolates are always optional" },
                ].map((x) => (
                  <li key={x.t} className="flex items-start gap-3 text-sm">
                    <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-cocoa-soft text-cocoa">
                      <x.icon className="size-4" />
                    </span>
                    <span className="pt-1.5">{x.t}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex items-center gap-2 text-xs text-muted-foreground">
                <DemoBadge /> This is a demo: payments are simulated and no real money moves.
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-sm" aria-hidden>
              <div className="rounded-3xl border bg-card shadow-lift">
                <div className="rounded-t-3xl bg-cocoa-soft px-6 pt-6 pb-5">
                  <p className="font-heading text-lg font-semibold">Enjoyed these notes?</p>
                  <p className="text-sm text-muted-foreground">Support Priya with a chocolate!</p>
                </div>
                <div className="space-y-4 p-6">
                  <div className="grid grid-cols-3 gap-2">
                    {[1, 2, 3, 5, 10].map((n) => (
                      <div key={n} className={cn("rounded-xl border px-2 py-2 text-center", n === 3 && "border-cocoa bg-cocoa-soft ring-2 ring-cocoa/20")}>
                        <p className="flex items-center justify-center gap-0.5 text-sm font-semibold text-cocoa">
                          <ChocolateIcon className="size-3.5" />×{n}
                        </p>
                        <p className="text-[11px] text-muted-foreground">₹{n * 10}</p>
                      </div>
                    ))}
                    <div className="grid place-items-center rounded-xl border text-sm font-semibold">Custom</div>
                  </div>
                  <div className="flex items-center justify-between rounded-xl bg-muted/70 px-4 py-3">
                    <span className="text-sm text-muted-foreground">3 chocolates</span>
                    <span className="font-heading text-xl font-semibold">₹30</span>
                  </div>
                  <div className="rounded-xl bg-cocoa py-2.5 text-center text-sm font-semibold text-cocoa-foreground">Continue to Payment</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 7. COMMUNITY STATS */}
        <section id="community" className="scroll-mt-20 bg-[oklch(0.24_0.06_272)] py-20 text-white">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-semibold tracking-wide text-white/60 uppercase">Community</p>
              <h2 className="mt-2 text-3xl font-semibold sm:text-4xl">A growing library, built together</h2>
            </div>
            <dl className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-3xl bg-white/10 ring-1 ring-white/10 lg:grid-cols-4">
              {[
                { label: "Notes shared", value: c?.notes, icon: BookOpenCheck },
                { label: "Downloads", value: c?.downloads, icon: Download },
                { label: "Members", value: c?.members, icon: Users, sub: c ? `${c.students} students · ${c.teachers} teachers` : undefined },
                { label: "Chocolates sent", value: c?.chocolates, icon: ChocolateIcon },
              ].map((s) => (
                <div key={s.label} className="bg-[oklch(0.24_0.06_272)] p-6 sm:p-8">
                  <dt className="flex items-center gap-2 text-sm text-white/65">
                    <s.icon className="size-4" /> {s.label}
                  </dt>
                  <dd className="mt-2 font-heading text-4xl font-semibold tabular-nums sm:text-5xl">{s.value === undefined ? "–" : formatCompact(s.value)}</dd>
                  {s.sub ? <p className="mt-1 text-xs text-white/55">{s.sub}</p> : null}
                </div>
              ))}
            </dl>
            <div className="mt-12 flex flex-col items-center gap-3 text-center">
              <p className="text-lg text-white/80">Your notes could be the reason someone passes.</p>
              <Link href="/register" className={cn(buttonVariants({ size: "lg" }), "bg-white text-[oklch(0.24_0.06_272)] hover:bg-white/90")}>
                Start sharing for free <ArrowRight />
              </Link>
            </div>
          </div>
        </section>
      </main>
      {/* 8. FOOTER */}
      <Footer />
    </div>
  );
}

function SectionHeading({ eyebrow, title, align = "center" }: { eyebrow: string; title: string; align?: "center" | "left" }) {
  return (
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center")}>
      <p className="text-sm font-semibold tracking-wide text-primary uppercase">{eyebrow}</p>
      <h2 className="mt-2 text-3xl leading-tight font-semibold text-balance sm:text-4xl">{title}</h2>
    </div>
  );
}

function AudienceCard({
  icon: Icon,
  tone,
  eyebrow,
  title,
  points,
  cta,
}: {
  icon: typeof GraduationCap;
  tone: "student" | "teacher";
  eyebrow: string;
  title: string;
  points: string[];
  cta: { href: string; label: string };
}) {
  return (
    <div className="flex flex-col rounded-3xl border bg-background p-7 sm:p-9">
      <span className={cn("grid size-12 place-items-center rounded-2xl", tone === "student" ? "bg-student-soft text-student" : "bg-teacher-soft text-teacher")}>
        <Icon className="size-6" />
      </span>
      <p className={cn("mt-5 text-sm font-semibold tracking-wide uppercase", tone === "student" ? "text-student" : "text-teacher")}>{eyebrow}</p>
      <h3 className="mt-1 text-2xl leading-snug font-semibold">{title}</h3>
      <ul className="mt-5 flex-1 space-y-2.5">
        {points.map((p) => (
          <li key={p} className="flex items-start gap-2.5 text-sm text-foreground/85">
            <Check className={cn("mt-0.5 size-4 shrink-0", tone === "student" ? "text-student" : "text-teacher")} /> {p}
          </li>
        ))}
      </ul>
      <Link href={cta.href} className={cn(buttonVariants({ variant: "outline" }), "mt-7 self-start")}>
        {cta.label} <ArrowRight />
      </Link>
    </div>
  );
}

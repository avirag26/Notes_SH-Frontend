"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Building2, CalendarDays, Download, FileText, UserX, Users } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { UserAvatar } from "@/components/common/user-avatar";
import { DesignationBadge } from "@/components/common/designation-badge";
import { ChocolateIcon } from "@/components/common/chocolate-icon";
import { EmptyState } from "@/components/common/empty-state";
import { Pagination } from "@/components/common/pagination";
import { NoteGridSkeleton } from "@/components/common/loading-skeleton";
import { NoteCard } from "@/components/notes/note-card";
import { SupportButton } from "@/components/payments/support-button";
import { useApi } from "@/hooks/use-api";
import { useAuth } from "@/hooks/use-auth";
import { formatDate, formatNumber, timeAgo } from "@/lib/format";
import { creatorsService } from "@/services/users.service";

export default function CreatorPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [page, setPage] = useState(1);
  const profile = useApi(() => creatorsService.get(id), [id]);
  const notes = useApi(() => creatorsService.notes(id, { page, limit: 9 }), [id, page]);
  const earnings = useApi(() => creatorsService.earnings(id), [id]);
  // All published notes (for the "which note" picker in the support modal).
  const allNotes = useApi(() => creatorsService.notes(id, { page: 1, limit: 50 }), [id]);

  if (profile.loading && !profile.data) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-56 rounded-3xl" />
        <NoteGridSkeleton count={3} />
      </div>
    );
  }
  if (profile.error || !profile.data) {
    return <EmptyState icon={UserX} title="Creator not found" description={profile.error ?? undefined} action={<Link href="/explore" className={buttonVariants()}>Explore notes</Link>} />;
  }

  const { creator, stats } = profile.data;
  const isSelf = user?._id === creator._id;
  const refresh = () => {
    void profile.refetch();
    void earnings.refetch();
    void notes.refetch();
  };

  return (
    <div className="space-y-8">
      <section className="overflow-hidden rounded-3xl border bg-card shadow-soft">
        <div className="relative h-28 bg-[linear-gradient(120deg,oklch(0.5_0.21_275),oklch(0.55_0.11_50))] sm:h-36">
          <div className="absolute inset-0 bg-[radial-gradient(oklch(1_0_0/0.12)_1px,transparent_1px)] [background-size:16px_16px]" />
        </div>
        <div className="px-5 pb-6 sm:px-8">
          <div className="-mt-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-end gap-4">
              <UserAvatar name={creator.name} src={creator.profileImage} size="xl" className="ring-4 ring-card" />
              <div className="pb-1">
                <h1 className="text-2xl font-semibold">{creator.name}</h1>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                  <DesignationBadge designation={creator.designation} />
                  {creator.position ? <span>{creator.position}</span> : null}
                  {creator.course ? <span>{creator.course} · {creator.academicYear}</span> : null}
                </div>
              </div>
            </div>
            {isSelf ? (
              <Link href="/profile" className={buttonVariants({ variant: "outline" })}>
                Edit profile
              </Link>
            ) : (
              <SupportButton creator={creator} notes={allNotes.data?.items ?? []} size="lg" label="Support creator" onSupported={refresh} />
            )}
          </div>

          {creator.bio ? <p className="mt-5 max-w-2xl leading-relaxed text-foreground/85">{creator.bio}</p> : null}
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
            {creator.department ? (
              <span className="inline-flex items-center gap-1.5">
                <FileText className="size-4" /> {creator.department}
              </span>
            ) : null}
            {creator.college ? (
              <span className="inline-flex items-center gap-1.5">
                <Building2 className="size-4" /> {creator.college}
              </span>
            ) : null}
            {creator.teachingExperience ? <span>{creator.teachingExperience} years teaching</span> : null}
            {creator.createdAt ? (
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="size-4" /> Joined {formatDate(creator.createdAt)}
              </span>
            ) : null}
          </div>

          <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: "Notes shared", value: stats.totalNotes, icon: FileText, cls: "text-primary" },
              { label: "Downloads", value: stats.totalDownloads, icon: Download, cls: "text-sky-600" },
              { label: "Chocolates", value: stats.chocolatesReceived, icon: ChocolateIcon, cls: "text-cocoa" },
              { label: "Supporters", value: stats.supporters, icon: Users, cls: "text-emerald-600" },
            ].map((s) => (
              <div key={s.label} className="rounded-2xl bg-muted/60 px-4 py-3">
                <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <s.icon className={`size-3.5 ${s.cls}`} /> {s.label}
                </dt>
                <dd className="mt-1 font-heading text-2xl font-semibold tabular-nums">{formatNumber(s.value)}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
        <section>
          <h2 className="mb-4 font-sans text-lg font-semibold tracking-normal">Notes by {creator.name}</h2>
          {notes.loading && !notes.data ? (
            <NoteGridSkeleton count={3} className="xl:grid-cols-2 2xl:grid-cols-3" />
          ) : notes.data?.items.length ? (
            <>
              <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
                {notes.data.items.map((n) => (
                  <NoteCard key={n._id} note={n} showSupport={false} />
                ))}
              </div>
              <div className="mt-6">
                <Pagination meta={notes.data.meta} onPageChange={setPage} />
              </div>
            </>
          ) : (
            <EmptyState icon={FileText} title="No public notes yet" description="Check back soon." />
          )}
        </section>

        <aside className="rounded-2xl border bg-card p-5 shadow-soft xl:self-start">
          <h2 className="font-sans text-base font-semibold tracking-normal">Recent supporters</h2>
          {earnings.data?.recentSupporters.length ? (
            <ul className="mt-4 space-y-3">
              {earnings.data.recentSupporters.map((s) => (
                <li key={s._id} className="flex gap-3">
                  <UserAvatar name={s.supporterName} size="sm" src={typeof s.supporter === "object" ? s.supporter.profileImage : undefined} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm">
                      <span className="font-medium">{s.supporterName}</span>{" "}
                      <span className="text-muted-foreground">sent</span>{" "}
                      <span className="font-medium text-cocoa">{s.chocolateQuantity} chocolate{s.chocolateQuantity === 1 ? "" : "s"}</span>
                    </p>
                    {s.message ? <p className="line-clamp-2 text-sm text-foreground/75">&ldquo;{s.message}&rdquo;</p> : null}
                    <p className="text-xs text-muted-foreground">{s.completedAt ? timeAgo(s.completedAt) : ""}</p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-muted-foreground">{earnings.loading ? "Loading…" : "Be the first to send a chocolate!"}</p>
          )}
        </aside>
      </div>
    </div>
  );
}

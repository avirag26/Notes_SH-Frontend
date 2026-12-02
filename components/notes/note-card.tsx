import Link from "next/link";
import { CalendarDays, Download, Star } from "lucide-react";
import { DesignationBadge } from "@/components/common/designation-badge";
import { UserAvatar } from "@/components/common/user-avatar";
import { ChocolateIcon } from "@/components/common/chocolate-icon";
import { SupportButton } from "@/components/payments/support-button";
import { formatCompact, formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { CreatorSummary, Note } from "@/types";
import { FileTypeIcon } from "./file-type-icon";

export function creatorOf(note: Note): CreatorSummary {
  if (typeof note.uploadedBy === "object" && note.uploadedBy) return note.uploadedBy;
  return { _id: String(note.uploadedBy), name: note.creatorName, designation: note.creatorDesignation };
}

export function NoteCard({ note, className, showSupport = true }: { note: Note; className?: string; showSupport?: boolean }) {
  const creator = creatorOf(note);

  return (
    <article
      className={cn(
        "group relative flex flex-col rounded-2xl border bg-card p-5 shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-lift",
        className,
      )}
    >
      {/* Whole-card link sits under interactive children */}
      <Link href={`/notes/${note._id}`} className="absolute inset-0 z-0 rounded-2xl" aria-label={`Open ${note.title}`} />

      <div className="pointer-events-none relative flex items-start gap-3.5">
        <FileTypeIcon type={note.fileType} />
        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-2 font-sans text-[0.95rem] leading-snug font-semibold tracking-normal transition-colors group-hover:text-primary">
            {note.title}
          </h3>
          <p className="mt-1 truncate text-sm text-muted-foreground">{note.subject}</p>
        </div>
      </div>

      <div className="pointer-events-none relative mt-4 flex flex-wrap gap-1.5 text-xs">
        <span className="rounded-full bg-muted px-2 py-0.5 text-muted-foreground">{note.department}</span>
        <span className="rounded-full bg-muted px-2 py-0.5 text-muted-foreground">{note.course}</span>
        <span className="rounded-full bg-muted px-2 py-0.5 text-muted-foreground">
          {note.academicYear}
          {note.semester ? ` · Sem ${note.semester}` : ""}
        </span>
      </div>

      <div className="pointer-events-none relative mt-4 flex items-center gap-4 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1" title="Downloads">
          <Download className="size-3.5" />
          {formatCompact(note.downloadCount)}
        </span>
        <span className="inline-flex items-center gap-1 text-cocoa" title="Chocolates received">
          <ChocolateIcon className="size-3.5" />
          {formatCompact(note.chocolateCount)}
        </span>
        {note.ratingCount ? (
          <span className="inline-flex items-center gap-1 font-medium text-foreground/80" title={`${note.ratingAverage.toFixed(1)} out of 5 from ${note.ratingCount} reviews`}>
            <Star className="size-3.5 fill-amber-400 text-amber-400" />
            {note.ratingAverage.toFixed(1)}
            <span className="font-normal text-muted-foreground">({note.ratingCount})</span>
          </span>
        ) : null}
        <span className="ml-auto inline-flex items-center gap-1" title="Uploaded">
          <CalendarDays className="size-3.5" />
          {formatDate(note.createdAt)}
        </span>
      </div>

      <div className="relative mt-4 flex items-center justify-between gap-3 border-t pt-4">
        <Link href={`/creators/${creator._id}`} className="relative z-10 flex min-w-0 items-center gap-2 rounded-lg hover:opacity-80">
          <UserAvatar name={creator.name} src={creator.profileImage} size="sm" />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{creator.name}</p>
            <DesignationBadge designation={creator.designation} size="xs" />
          </div>
        </Link>
        {showSupport ? (
          <div className="relative z-10 shrink-0">
            <SupportButton creator={creator} notes={[{ _id: note._id, title: note.title }]} size="sm" label="Support" />
          </div>
        ) : null}
      </div>
    </article>
  );
}

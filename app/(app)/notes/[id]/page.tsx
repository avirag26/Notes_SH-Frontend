"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, usePathname, useRouter } from "next/navigation";
import { ArrowLeft, CalendarDays, Download, FileQuestion, HardDrive, Loader2, Lock, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { UserAvatar } from "@/components/common/user-avatar";
import { DesignationBadge } from "@/components/common/designation-badge";
import { ChocolateIcon } from "@/components/common/chocolate-icon";
import { EmptyState } from "@/components/common/empty-state";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { FileTypeIcon } from "@/components/notes/file-type-icon";
import { FilePreview } from "@/components/notes/file-preview";
import { NoteCard, creatorOf } from "@/components/notes/note-card";
import { SupportButton } from "@/components/payments/support-button";
import { ReviewSection } from "@/components/reviews/review-section";
import { StarDisplay } from "@/components/reviews/star-rating";
import { useApi } from "@/hooks/use-api";
import { useAuth } from "@/hooks/use-auth";
import { getErrorMessage } from "@/lib/api";
import { firstName, formatBytes, formatDate, formatNumber } from "@/lib/format";
import { notesService } from "@/services/notes.service";
import { saveBlob } from "@/utils/download";

export default function NoteDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const pathname = usePathname();
  const { user, refreshUser } = useAuth();
  const { data, error, loading, refetch } = useApi(() => notesService.get(id), [id, user?._id]);
  const [downloading, setDownloading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (loading && !data) {
    return (
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-[520px] rounded-2xl" />
        </div>
        <Skeleton className="h-96 rounded-2xl" />
      </div>
    );
  }
  if (error || !data) {
    return (
      <EmptyState
        icon={FileQuestion}
        title="Note not found"
        description={error ?? "This note may have been removed or made private."}
        action={
          <Link href="/explore" className={buttonVariants()}>
            Browse notes
          </Link>
        }
      />
    );
  }

  const { note, related, isOwner } = data;
  const creator = creatorOf(note);

  const download = async () => {
    if (!user) {
      router.push(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }
    setDownloading(true);
    try {
      const blob = await notesService.fetchFile(note._id, "download");
      saveBlob(blob, note.fileName);
      toast.success("Download started");
      void refetch();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDownloading(false);
    }
  };

  const remove = async () => {
    try {
      await notesService.remove(note._id);
      toast.success("Note deleted");
      router.replace("/my-uploads");
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-8">
      <button onClick={() => router.back()} className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Back
      </button>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0 space-y-6">
          <header className="flex items-start gap-4">
            <FileTypeIcon type={note.fileType} size="lg" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground">{note.subject}</span>
                {note.status === "private" ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                    <Lock className="size-3" /> Private
                  </span>
                ) : null}
              </div>
              <h1 className="mt-2 text-2xl leading-tight font-semibold text-balance sm:text-3xl">{note.title}</h1>
              <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <CalendarDays className="size-4" /> {formatDate(note.createdAt)}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Download className="size-4" /> {formatNumber(note.downloadCount)} downloads
                </span>
                <span className="inline-flex items-center gap-1 text-cocoa">
                  <ChocolateIcon /> {formatNumber(note.chocolateCount)} chocolates
                </span>
                <a href="#reviews" className="inline-flex items-center gap-1.5 hover:text-foreground">
                  <StarDisplay value={note.ratingAverage ?? 0} />
                  {note.ratingCount ? `${note.ratingAverage.toFixed(1)} (${formatNumber(note.ratingCount)})` : "No reviews yet"}
                </a>
              </p>
            </div>
          </header>

          <FilePreview note={note} />

          <section className="rounded-2xl border bg-card p-5 shadow-soft sm:p-6">
            <h2 className="font-sans text-base font-semibold tracking-normal">About these notes</h2>
            <p className="mt-2 leading-relaxed whitespace-pre-line text-foreground/85">{note.description || "No description provided."}</p>
            <dl className="mt-5 grid grid-cols-2 gap-4 border-t pt-5 text-sm sm:grid-cols-3">
              {[
                ["Department", note.department],
                ["Course / Class", note.course],
                ["Academic year", note.academicYear],
                ["Semester", note.semester ? `Semester ${note.semester}` : "-"],
                ["File type", note.fileType.toUpperCase()],
                ["File size", formatBytes(note.fileSize)],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="text-xs text-muted-foreground">{k}</dt>
                  <dd className="mt-0.5 font-medium">{v}</dd>
                </div>
              ))}
            </dl>
          </section>

          <ReviewSection noteId={note._id} isOwner={isOwner} onChanged={() => void refetch()} />
        </div>

        <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          <div className="rounded-2xl border bg-card p-5 shadow-soft">
            <Button size="lg" className="w-full" onClick={download} disabled={downloading}>
              {downloading ? <Loader2 className="animate-spin" /> : <Download />}
              {user ? "Download" : "Sign in to download"}
            </Button>
            <p className="mt-2 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
              <HardDrive className="size-3.5" /> {note.fileName} · {formatBytes(note.fileSize)}
            </p>
            {isOwner ? (
              <div className="mt-4 grid grid-cols-2 gap-2 border-t pt-4">
                <Link href={`/notes/${note._id}/edit`} className={buttonVariants({ variant: "outline" })}>
                  <Pencil /> Edit
                </Link>
                <Button variant="destructive" onClick={() => setConfirmDelete(true)}>
                  <Trash2 /> Delete
                </Button>
              </div>
            ) : null}
          </div>

          <div className="overflow-hidden rounded-2xl border bg-card shadow-soft">
            <div className="p-5">
              <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Shared by</p>
              <Link href={`/creators/${creator._id}`} className="mt-3 flex items-center gap-3 hover:opacity-85">
                <UserAvatar name={creator.name} src={creator.profileImage} size="lg" />
                <div className="min-w-0">
                  <p className="truncate font-semibold">{creator.name}</p>
                  <DesignationBadge designation={creator.designation} size="xs" />
                </div>
              </Link>
              <p className="mt-3 text-sm text-muted-foreground">
                {[creator.position, creator.course, creator.department].filter(Boolean).join(" · ")}
              </p>
              {creator.bio ? <p className="mt-2 line-clamp-3 text-sm text-foreground/80">{creator.bio}</p> : null}
            </div>
            <div className="border-t bg-cocoa-soft/60 p-5">
              <p className="font-heading text-lg font-semibold">Enjoyed these notes?</p>
              <p className="mt-0.5 text-sm text-muted-foreground">Say thanks to {firstName(creator.name)} with a virtual chocolate.</p>
              {isOwner ? (
                <p className="mt-3 rounded-lg bg-card px-3 py-2 text-xs text-muted-foreground">This is your note. Others can support you from here.</p>
              ) : (
                <SupportButton
                  creator={creator}
                  notes={[{ _id: note._id, title: note.title }]}
                  size="lg"
                  label="Buy me a chocolate"
                  className="mt-3 w-full"
                  onSupported={() => {
                    void refetch();
                    void refreshUser();
                  }}
                />
              )}
            </div>
          </div>
        </aside>
      </div>

      {related.length ? (
        <section>
          <h2 className="mb-4 font-sans text-lg font-semibold tracking-normal">Related notes</h2>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {related.map((n) => (
              <NoteCard key={n._id} note={n} showSupport={false} />
            ))}
          </div>
        </section>
      ) : null}

      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title="Delete this note?"
        description="The file will be removed and it will no longer appear in search. Past chocolate transactions stay in everyone's history."
        confirmLabel="Delete note"
        destructive
        onConfirm={remove}
      />
    </div>
  );
}

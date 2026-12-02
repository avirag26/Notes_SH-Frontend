"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Loader2, MessageSquareText, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { UserAvatar } from "@/components/common/user-avatar";
import { DesignationBadge } from "@/components/common/designation-badge";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { NativeSelect } from "@/components/common/form-field";
import { useAuth } from "@/hooks/use-auth";
import { useApi } from "@/hooks/use-api";
import { getErrorMessage } from "@/lib/api";
import { formatNumber, timeAgo } from "@/lib/format";
import { notesService } from "@/services/notes.service";
import type { CreatorSummary, Review } from "@/types";
import { StarDisplay, StarInput } from "./star-rating";

type Sort = "newest" | "highest" | "lowest";
const PAGE_SIZE = 5;

/** Ratings summary, the viewer's review form, and the review list for one note. */
export function ReviewSection({ noteId, isOwner, onChanged }: { noteId: string; isOwner: boolean; onChanged?: () => void }) {
  const { user } = useAuth();
  const pathname = usePathname();
  const [sort, setSort] = useState<Sort>("newest");
  const [limit, setLimit] = useState(PAGE_SIZE);
  const { data, loading, refetch } = useApi(() => notesService.reviews(noteId, { page: 1, limit, sort }), [noteId, sort, limit, user?._id]);

  const [editing, setEditing] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const mine = data?.myReview ?? null;

  useEffect(() => {
    setRating(mine?.rating ?? 0);
    setComment(mine?.comment ?? "");
    setEditing(false);
  }, [mine?._id, mine?.updatedAt, mine?.rating, mine?.comment]);

  const save = async () => {
    if (!rating) return toast.error("Choose a star rating first");
    setSaving(true);
    try {
      const res = await notesService.saveReview(noteId, { rating, comment: comment.trim() });
      toast.success(res.message ?? "Review saved");
      setEditing(false);
      await refetch();
      onChanged?.();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    try {
      await notesService.deleteMyReview(noteId);
      toast.success("Review deleted");
      await refetch();
      onChanged?.();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const summary = data?.summary;
  const showForm = user && !isOwner && (!mine || editing);

  return (
    <section id="reviews" className="scroll-mt-24 rounded-2xl border bg-card p-5 shadow-soft sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-sans text-base font-semibold tracking-normal">Ratings &amp; reviews</h2>
        {summary && summary.count > 1 ? (
          <NativeSelect value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="h-9 w-40" aria-label="Sort reviews">
            <option value="newest">Newest</option>
            <option value="highest">Highest rated</option>
            <option value="lowest">Lowest rated</option>
          </NativeSelect>
        ) : null}
      </div>

      {/* Summary */}
      {loading && !data ? (
        <Skeleton className="mt-4 h-28 rounded-xl" />
      ) : summary ? (
        <div className="mt-4 grid gap-6 rounded-xl bg-muted/50 p-4 sm:grid-cols-[160px_1fr] sm:items-center">
          <div className="text-center sm:border-r sm:pr-6">
            <p className="font-heading text-4xl font-semibold tabular-nums">{summary.count ? summary.average.toFixed(1) : "–"}</p>
            <StarDisplay value={summary.average} size="md" className="mt-1" />
            <p className="mt-1 text-xs text-muted-foreground">
              {formatNumber(summary.count)} review{summary.count === 1 ? "" : "s"}
            </p>
          </div>
          <ul className="space-y-1.5" aria-label="Rating distribution">
            {([5, 4, 3, 2, 1] as const).map((star) => {
              const n = summary.distribution[String(star) as "1"] ?? 0;
              const pct = summary.count ? (n / summary.count) * 100 : 0;
              return (
                <li key={star} className="flex items-center gap-2 text-xs">
                  <span className="w-3 text-right font-medium tabular-nums">{star}</span>
                  <span className="h-2 flex-1 overflow-hidden rounded-full bg-border" aria-hidden>
                    <span className="block h-full rounded-full bg-amber-400" style={{ width: `${pct}%` }} />
                  </span>
                  <span className="w-8 text-right text-muted-foreground tabular-nums">{n}</span>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}

      {/* Viewer's review */}
      <div className="mt-5">
        {!user ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed p-4">
            <p className="text-sm text-muted-foreground">Found these notes useful? Sign in to leave a rating.</p>
            <Link href={`/login?next=${encodeURIComponent(pathname)}`} className={buttonVariants({ size: "sm", variant: "outline" })}>
              Sign in to review
            </Link>
          </div>
        ) : isOwner ? (
          <p className="rounded-xl bg-muted/50 px-4 py-3 text-sm text-muted-foreground">This is your note. Reviews from others will appear here.</p>
        ) : showForm ? (
          <div className="space-y-3 rounded-xl border p-4">
            <p className="text-sm font-medium">{mine ? "Edit your review" : "Rate these notes"}</p>
            <StarInput value={rating} onChange={setRating} disabled={saving} />
            <Textarea
              value={comment}
              onChange={(e) => setComment(e.target.value.slice(0, 1000))}
              rows={3}
              placeholder="What was helpful? Anything missing? (optional)"
              className="resize-none bg-card"
              aria-label="Review comment"
              disabled={saving}
            />
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] text-muted-foreground">{comment.length}/1000</span>
              <div className="flex gap-2">
                {mine ? (
                  <Button variant="ghost" size="sm" onClick={() => setEditing(false)} disabled={saving}>
                    Cancel
                  </Button>
                ) : null}
                <Button size="sm" onClick={save} disabled={saving || !rating}>
                  {saving ? <Loader2 className="animate-spin" /> : null}
                  {mine ? "Update review" : "Post review"}
                </Button>
              </div>
            </div>
          </div>
        ) : mine ? (
          <div className="rounded-xl border border-primary/20 bg-accent/40 p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold tracking-wide text-primary uppercase">Your review</p>
                <StarDisplay value={mine.rating} size="md" className="mt-1" />
                {mine.comment ? <p className="mt-2 text-sm leading-relaxed whitespace-pre-line text-foreground/85">{mine.comment}</p> : null}
              </div>
              <div className="flex shrink-0 gap-1">
                <Button variant="ghost" size="icon-sm" onClick={() => setEditing(true)} aria-label="Edit your review">
                  <Pencil />
                </Button>
                <Button variant="ghost" size="icon-sm" className="text-destructive" onClick={() => setConfirmDelete(true)} aria-label="Delete your review">
                  <Trash2 />
                </Button>
              </div>
            </div>
          </div>
        ) : null}
      </div>

      {/* List */}
      {data && data.reviews.some((r) => r._id !== mine?._id) ? (
        <ul className="mt-5 divide-y">
          {/* The viewer's own review is shown in the card above, not repeated here. */}
          {data.reviews
            .filter((r) => r._id !== mine?._id)
            .map((r) => (
              <ReviewItem key={r._id} review={r} />
            ))}
        </ul>
      ) : data && !loading && !mine ? (
        <div className="mt-6 flex flex-col items-center py-6 text-center">
          <MessageSquareText className="size-7 text-muted-foreground/60" />
          <p className="mt-2 text-sm text-muted-foreground">No reviews yet{!isOwner && user ? ". Be the first to share your thoughts!" : "."}</p>
        </div>
      ) : null}

      {data?.meta.hasNextPage ? (
        <div className="mt-4 text-center">
          <Button variant="outline" size="sm" onClick={() => setLimit((l) => l + PAGE_SIZE)} disabled={loading}>
            {loading ? <Loader2 className="animate-spin" /> : null}
            Show more reviews
          </Button>
        </div>
      ) : null}

      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title="Delete your review?"
        description="Your rating and comment will be removed from this note."
        confirmLabel="Delete review"
        destructive
        onConfirm={remove}
      />
    </section>
  );
}

function ReviewItem({ review }: { review: Review }) {
  const author = typeof review.userId === "object" && review.userId ? (review.userId as CreatorSummary) : null;
  const name = author?.name ?? "Former member";
  const edited = new Date(review.updatedAt).getTime() - new Date(review.createdAt).getTime() > 60_000;
  return (
    <li className="flex gap-3 py-4">
      <UserAvatar name={name} src={author?.profileImage} size="sm" />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          {author ? (
            <Link href={`/creators/${author._id}`} className="text-sm font-medium hover:underline">
              {name}
            </Link>
          ) : (
            <span className="text-sm font-medium">{name}</span>
          )}
          {author ? <DesignationBadge designation={author.designation} size="xs" /> : null}
        </div>
        <div className="mt-1 flex items-center gap-2">
          <StarDisplay value={review.rating} size="xs" />
          <span className="text-xs text-muted-foreground">
            {timeAgo(review.updatedAt)}
            {edited ? " · edited" : ""}
          </span>
        </div>
        {review.comment ? <p className="mt-1.5 text-sm leading-relaxed whitespace-pre-line text-foreground/85">{review.comment}</p> : null}
      </div>
    </li>
  );
}

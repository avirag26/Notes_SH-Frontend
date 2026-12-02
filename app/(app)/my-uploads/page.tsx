"use client";

import { useState } from "react";
import Link from "next/link";
import { Download, Eye, FolderOpen, Globe2, Lock, MoreHorizontal, Pencil, Search, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { PageHeader } from "@/components/common/page-header";
import { EmptyState } from "@/components/common/empty-state";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { Pagination } from "@/components/common/pagination";
import { TableSkeleton } from "@/components/common/loading-skeleton";
import { ChocolateIcon } from "@/components/common/chocolate-icon";
import { RequireAuth } from "@/components/layout/require-auth";
import { FileTypeIcon } from "@/components/notes/file-type-icon";
import { useApi } from "@/hooks/use-api";
import { useDebounce } from "@/hooks/use-debounce";
import { useRouter } from "next/navigation";
import { getErrorMessage } from "@/lib/api";
import { formatBytes, formatDate, formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import { notesService } from "@/services/notes.service";
import type { Note } from "@/types";

const TABS = [
  { v: "all", label: "All" },
  { v: "published", label: "Public" },
  { v: "private", label: "Private" },
] as const;

function MyUploads() {
  const router = useRouter();
  const [status, setStatus] = useState<(typeof TABS)[number]["v"]>("all");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [toDelete, setToDelete] = useState<Note | null>(null);
  const debouncedQ = useDebounce(q);
  const { data, loading, error, refetch } = useApi(() => notesService.myUploads({ page, limit: 10, status, q: debouncedQ }), [page, status, debouncedQ]);

  const toggleVisibility = async (note: Note) => {
    const form = new FormData();
    form.append("status", note.status === "private" ? "published" : "private");
    try {
      await notesService.update(note._id, form);
      toast.success(note.status === "private" ? "Note is now public" : "Note is now private");
      void refetch();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="My uploads"
        description="Manage the notes you've shared with the community."
        actions={
          <Link href="/upload" className={buttonVariants()}>
            <Upload /> Upload notes
          </Link>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1 rounded-xl bg-muted p-1" role="tablist">
          {TABS.map((t) => (
            <button
              key={t.v}
              role="tab"
              aria-selected={status === t.v}
              onClick={() => {
                setStatus(t.v);
                setPage(1);
              }}
              className={cn("rounded-lg px-3.5 py-1.5 text-sm font-medium transition", status === t.v ? "bg-card shadow-sm" : "text-muted-foreground hover:text-foreground")}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="relative sm:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            placeholder="Search your notes"
            className="pl-9"
            aria-label="Search your notes"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border bg-card shadow-soft">
        {loading && !data ? (
          <TableSkeleton rows={6} />
        ) : error ? (
          <EmptyState icon={FolderOpen} title="Couldn't load your notes" description={error} className="m-4" />
        ) : !data?.items.length ? (
          <EmptyState
            icon={FolderOpen}
            title={q || status !== "all" ? "No notes match" : "Nothing here yet"}
            description={q || status !== "all" ? "Try another search or tab." : "Upload your first note and start helping classmates."}
            action={
              !q && status === "all" ? (
                <Link href="/upload" className={buttonVariants()}>
                  <Upload /> Upload notes
                </Link>
              ) : undefined
            }
            className="m-4 border-0"
          />
        ) : (
          <ul className="divide-y">
            {data.items.map((note) => (
              <li key={note._id} className="flex items-center gap-4 p-4 transition-colors hover:bg-muted/40 sm:px-5">
                <FileTypeIcon type={note.fileType} size="sm" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <Link href={`/notes/${note._id}`} className="truncate font-medium hover:text-primary hover:underline">
                      {note.title}
                    </Link>
                    {note.status === "private" ? (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                        <Lock className="size-3" /> Private
                      </span>
                    ) : null}
                  </div>
                  <p className="truncate text-xs text-muted-foreground">
                    {note.subject} · {note.course} · {note.academicYear} · {formatBytes(note.fileSize)} · {formatDate(note.createdAt)}
                  </p>
                </div>
                <div className="hidden items-center gap-5 text-sm sm:flex">
                  <span className="inline-flex items-center gap-1 text-muted-foreground" title="Downloads">
                    <Download className="size-4" /> {formatNumber(note.downloadCount)}
                  </span>
                  <span className="inline-flex w-14 items-center gap-1 text-cocoa" title="Chocolates">
                    <ChocolateIcon /> {formatNumber(note.chocolateCount)}
                  </span>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label={`Actions for ${note.title}`} />}>
                    <MoreHorizontal />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-44">
                    <DropdownMenuItem onClick={() => router.push(`/notes/${note._id}`)}>
                      <Eye /> View
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => router.push(`/notes/${note._id}/edit`)}>
                      <Pencil /> Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => toggleVisibility(note)}>
                      {note.status === "private" ? <Globe2 /> : <Lock />}
                      {note.status === "private" ? "Make public" : "Make private"}
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem variant="destructive" onClick={() => setToDelete(note)}>
                      <Trash2 /> Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </li>
            ))}
          </ul>
        )}
      </div>

      <Pagination meta={data?.meta} onPageChange={setPage} />

      <ConfirmDialog
        open={Boolean(toDelete)}
        onOpenChange={(o) => !o && setToDelete(null)}
        title="Delete this note?"
        description={toDelete ? `"${toDelete.title}" and its file will be removed. This can't be undone.` : undefined}
        confirmLabel="Delete note"
        destructive
        onConfirm={async () => {
          if (!toDelete) return;
          try {
            await notesService.remove(toDelete._id);
            toast.success("Note deleted");
            void refetch();
          } catch (err) {
            toast.error(getErrorMessage(err));
          }
        }}
      />
    </div>
  );
}

export default function MyUploadsPage() {
  return (
    <RequireAuth>
      <MyUploads />
    </RequireAuth>
  );
}

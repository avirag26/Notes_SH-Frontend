"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { FileQuestion, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { buttonVariants } from "@/components/ui/button";
import { PageHeader } from "@/components/common/page-header";
import { EmptyState } from "@/components/common/empty-state";
import { PageSkeleton } from "@/components/common/loading-skeleton";
import { RequireAuth } from "@/components/layout/require-auth";
import { NoteForm } from "@/components/notes/note-form";
import { useApi } from "@/hooks/use-api";
import { getErrorMessage } from "@/lib/api";
import { notesService } from "@/services/notes.service";

function EditNote() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data, error, loading } = useApi(() => notesService.get(id), [id]);

  if (loading && !data) return <PageSkeleton />;
  if (error || !data) return <EmptyState icon={FileQuestion} title="Note not found" description={error ?? undefined} />;
  if (!data.isOwner) {
    return (
      <EmptyState
        icon={ShieldAlert}
        title="You can't edit this note"
        description="Only the person who uploaded a note can edit or delete it."
        action={
          <Link href={`/notes/${id}`} className={buttonVariants({ variant: "outline" })}>
            Back to note
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Edit note" description={data.note.title} />
      <NoteForm
        initial={data.note}
        submitLabel="Save changes"
        onSubmit={async (form, onProgress) => {
          try {
            await notesService.update(id, form, onProgress);
            toast.success("Changes saved");
            router.push(`/notes/${id}`);
          } catch (err) {
            toast.error(getErrorMessage(err));
            throw err;
          }
        }}
      />
    </div>
  );
}

export default function EditNotePage() {
  return (
    <RequireAuth>
      <EditNote />
    </RequireAuth>
  );
}

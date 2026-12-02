"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/page-header";
import { RequireAuth } from "@/components/layout/require-auth";
import { NoteForm } from "@/components/notes/note-form";
import { getErrorMessage } from "@/lib/api";
import { notesService } from "@/services/notes.service";

export default function UploadPage() {
  const router = useRouter();
  return (
    <RequireAuth>
      <div className="space-y-6">
        <PageHeader title="Upload notes" description="Share study material with your college community. Every upload makes you a creator." />
        <NoteForm
          submitLabel="Publish note"
          onSubmit={async (form, onProgress) => {
            try {
              const res = await notesService.create(form, onProgress);
              toast.success("Your note is live!", { description: res.data.note.title });
              router.push(`/notes/${res.data.note._id}`);
            } catch (err) {
              toast.error(getErrorMessage(err));
              throw err;
            }
          }}
        />
      </div>
    </RequireAuth>
  );
}

"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Globe2, Loader2, Lock, UploadCloud } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { FormField, NativeSelect } from "@/components/common/form-field";
import { UserAvatar } from "@/components/common/user-avatar";
import { DesignationBadge } from "@/components/common/designation-badge";
import { useAuth } from "@/hooks/use-auth";
import { ApiClientError } from "@/lib/api";
import { ACADEMIC_YEARS, DEPARTMENTS, SEMESTERS } from "@/lib/constants";
import { noteSchema, type NoteValues } from "@/lib/validations";
import { cn } from "@/lib/utils";
import type { Note } from "@/types";
import { UploadDropzone } from "./upload-dropzone";

export function NoteForm({
  initial,
  submitLabel,
  onSubmit,
}: {
  initial?: Note;
  submitLabel: string;
  /** Receives multipart form data and a progress callback; throw ApiClientError to show field errors. */
  onSubmit: (form: FormData, onProgress: (pct: number) => void) => Promise<void>;
}) {
  const { user } = useAuth();
  const isEdit = Boolean(initial);
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string>();
  const [progress, setProgress] = useState<number | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<NoteValues>({
    resolver: zodResolver(noteSchema),
    defaultValues: {
      title: initial?.title ?? "",
      description: initial?.description ?? "",
      subject: initial?.subject ?? "",
      department: initial?.department ?? user?.department ?? "",
      course: initial?.course ?? user?.course ?? "",
      academicYear: initial?.academicYear ?? user?.academicYear ?? "",
      semester: initial?.semester ? String(initial.semester) : "",
      status: initial?.status === "private" ? "private" : "published",
    },
  });
  const status = watch("status");
  const description = watch("description") ?? "";

  const submit = handleSubmit(async (values) => {
    if (!isEdit && !file) {
      setFileError("Please choose a file to upload");
      return;
    }
    const form = new FormData();
    Object.entries(values).forEach(([k, v]) => form.append(k, String(v ?? "")));
    if (file) form.append("file", file);
    setProgress(file ? 0 : null);
    try {
      await onSubmit(form, setProgress);
    } catch (err) {
      setProgress(null);
      if (err instanceof ApiClientError) {
        const fields = err.fieldErrors;
        Object.entries(fields).forEach(([k, m]) => {
          if (k === "file") setFileError(m);
          else setError(k as keyof NoteValues, { message: m });
        });
        if (["INVALID_FILE_TYPE", "LIMIT_FILE_SIZE", "FILE_REQUIRED"].includes(err.code)) setFileError(err.message);
      }
      throw err;
    }
  });

  return (
    <form onSubmit={(e) => submit(e).catch(() => undefined)} className="grid gap-6 lg:grid-cols-[1fr_340px]" noValidate>
      <div className="space-y-6">
        <section className="rounded-2xl border bg-card p-5 shadow-soft sm:p-6">
          <h2 className="font-sans text-base font-semibold tracking-normal">File</h2>
          <p className="mb-4 text-sm text-muted-foreground">{isEdit ? "Optionally replace the attached file." : "Attach the document you want to share."}</p>
          <UploadDropzone
            file={file}
            onFileChange={(f) => {
              setFile(f);
              setFileError(undefined);
            }}
            error={fileError}
            existingFileName={initial?.fileName}
            disabled={isSubmitting}
          />
        </section>

        <section className="space-y-4 rounded-2xl border bg-card p-5 shadow-soft sm:p-6">
          <h2 className="font-sans text-base font-semibold tracking-normal">Details</h2>
          <FormField label="Note title" htmlFor="title" error={errors.title?.message}>
            <Input id="title" placeholder="e.g. Operating Systems - Process Scheduling" aria-invalid={!!errors.title} {...register("title")} />
          </FormField>
          <FormField
            label="Description"
            htmlFor="description"
            error={errors.description?.message}
            hint={`${description.length}/3000 · What's covered, how it's organised, anything readers should know.`}
            optional
          >
            <Textarea id="description" rows={5} className="bg-card" aria-invalid={!!errors.description} {...register("description")} />
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Subject" htmlFor="subject" error={errors.subject?.message}>
              <Input id="subject" placeholder="e.g. Data Structures" aria-invalid={!!errors.subject} {...register("subject")} />
            </FormField>
            <FormField label="Department" htmlFor="department" error={errors.department?.message}>
              <Input id="department" list="note-departments" aria-invalid={!!errors.department} {...register("department")} />
              <datalist id="note-departments">
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d} />
                ))}
              </datalist>
            </FormField>
            <FormField label="Course / Class" htmlFor="course" error={errors.course?.message}>
              <Input id="course" placeholder="e.g. B.Tech CSE" aria-invalid={!!errors.course} {...register("course")} />
            </FormField>
            <FormField label="Academic year" htmlFor="academicYear" error={errors.academicYear?.message}>
              <NativeSelect id="academicYear" invalid={!!errors.academicYear} {...register("academicYear")}>
                <option value="">Select year</option>
                {ACADEMIC_YEARS.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </NativeSelect>
            </FormField>
            <FormField label="Semester" htmlFor="semester" error={errors.semester?.message} optional>
              <NativeSelect id="semester" {...register("semester")}>
                <option value="">Not specific</option>
                {SEMESTERS.map((s) => (
                  <option key={s} value={s}>
                    Semester {s}
                  </option>
                ))}
              </NativeSelect>
            </FormField>
          </div>
        </section>
      </div>

      <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
        <section className="rounded-2xl border bg-card p-5 shadow-soft">
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Uploaded by</p>
          {user ? (
            <div className="mt-3 flex items-center gap-3">
              <UserAvatar name={user.name} src={user.profileImage} />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{user.name}</p>
                <DesignationBadge designation={user.designation} size="xs" />
              </div>
            </div>
          ) : null}
        </section>

        <section className="rounded-2xl border bg-card p-5 shadow-soft">
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Visibility</p>
          <div className="mt-3 grid gap-2">
            {(
              [
                { v: "published", icon: Globe2, title: "Public", desc: "Anyone can discover and download it" },
                { v: "private", icon: Lock, title: "Private", desc: "Only you can see it" },
              ] as const
            ).map((o) => (
              <button
                key={o.v}
                type="button"
                onClick={() => setValue("status", o.v)}
                aria-pressed={status === o.v}
                className={cn(
                  "flex items-start gap-3 rounded-xl border p-3 text-left transition-colors",
                  status === o.v ? "border-primary bg-accent ring-2 ring-primary/15" : "hover:bg-muted/60",
                )}
              >
                <o.icon className={cn("mt-0.5 size-4", status === o.v ? "text-primary" : "text-muted-foreground")} />
                <span>
                  <span className="block text-sm font-medium">{o.title}</span>
                  <span className="block text-xs text-muted-foreground">{o.desc}</span>
                </span>
              </button>
            ))}
          </div>
        </section>

        <div className="space-y-3 rounded-2xl border bg-card p-5 shadow-soft">
          {progress !== null ? (
            <div className="space-y-1.5" aria-live="polite">
              <div className="flex justify-between text-xs">
                <span className="font-medium">{progress < 100 ? "Uploading…" : "Processing…"}</span>
                <span className="tabular-nums text-muted-foreground">{progress}%</span>
              </div>
              <Progress value={progress} />
            </div>
          ) : null}
          <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? <Loader2 className="animate-spin" /> : <UploadCloud />}
            {submitLabel}
          </Button>
          <p className="text-center text-xs text-muted-foreground">Only share material you have the right to share.</p>
        </div>
      </aside>
    </form>
  );
}

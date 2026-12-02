"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { EyeOff, Loader2, Lock } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { getErrorMessage } from "@/lib/api";
import { notesService } from "@/services/notes.service";
import type { Note } from "@/types";
import { FileTypeIcon } from "./file-type-icon";

/**
 * Secure preview: the file is fetched with the user's auth cookie and rendered from a Blob URL,
 * so files are never publicly addressable.
 */
export function FilePreview({ note }: { note: Note }) {
  const { user, loading: authLoading } = useAuth();
  const pathname = usePathname();
  const [url, setUrl] = useState<string | null>(null);
  const [text, setText] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const previewable = note.previewable ?? ["pdf", "txt", "jpg", "png"].includes(note.fileType);

  useEffect(() => {
    if (!user || !previewable) return;
    let objectUrl: string | null = null;
    let cancelled = false;
    setLoading(true);
    setError(null);
    notesService
      .fetchFile(note._id, "preview")
      .then(async (blob) => {
        if (cancelled) return;
        if (note.fileType === "txt") setText(await blob.text());
        else {
          objectUrl = URL.createObjectURL(blob);
          setUrl(objectUrl);
        }
      })
      .catch((err) => !cancelled && setError(getErrorMessage(err)))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [user, note._id, note.fileType, note.updatedAt, previewable]);

  const frame = "overflow-hidden rounded-2xl border bg-muted/40";

  if (authLoading) return <div className={`${frame} grid h-[520px] place-items-center`}><Loader2 className="size-6 animate-spin text-muted-foreground" /></div>;

  if (!user) {
    return (
      <div className={`${frame} relative grid h-[420px] place-items-center p-6 text-center`}>
        <div className="bg-dots absolute inset-0 opacity-60" />
        <div className="relative max-w-xs">
          <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-card text-primary shadow-soft">
            <Lock className="size-5" />
          </span>
          <p className="mt-4 font-semibold">Sign in to preview &amp; download</p>
          <p className="mt-1 text-sm text-muted-foreground">Browsing is free. Files are only available to community members.</p>
          <div className="mt-4 flex justify-center gap-2">
            <Link href={`/login?next=${encodeURIComponent(pathname)}`} className={buttonVariants()}>
              Sign in
            </Link>
            <Link href="/register" className={buttonVariants({ variant: "outline" })}>
              Join free
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!previewable) {
    return (
      <div className={`${frame} grid h-[320px] place-items-center p-6 text-center`}>
        <div>
          <FileTypeIcon type={note.fileType} size="lg" className="mx-auto" />
          <p className="mt-5 font-semibold">Preview isn&apos;t available for {note.fileType.toUpperCase()} files</p>
          <p className="mt-1 text-sm text-muted-foreground">Download the file to open it in your favourite app.</p>
        </div>
      </div>
    );
  }

  if (loading) return <div className={`${frame} grid h-[520px] place-items-center`}><Loader2 className="size-6 animate-spin text-muted-foreground" /></div>;

  if (error) {
    return (
      <div className={`${frame} grid h-[320px] place-items-center p-6 text-center`}>
        <div>
          <EyeOff className="mx-auto size-8 text-muted-foreground" />
          <p className="mt-3 font-medium">Couldn&apos;t load the preview</p>
          <p className="text-sm text-muted-foreground">{error}</p>
        </div>
      </div>
    );
  }

  if (text !== null) {
    return <pre className={`${frame} max-h-[640px] overflow-auto bg-card p-6 font-mono text-[13px] leading-relaxed whitespace-pre-wrap`}>{text}</pre>;
  }
  if (!url) return null;
  if (note.fileType === "pdf") return <iframe src={url} title={`Preview of ${note.title}`} className={`${frame} h-[680px] w-full`} />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={url} alt={note.title} className={`${frame} max-h-[680px] w-full object-contain`} />;
}

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FileUp, RefreshCw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MAX_UPLOAD_BYTES, SUPPORTED_EXTENSIONS } from "@/lib/constants";
import { formatBytes } from "@/lib/format";
import { cn } from "@/lib/utils";
import { extensionOf } from "@/utils/file-types";
import { FileTypeIcon } from "./file-type-icon";

export function validateNoteFile(file: File): string | null {
  const ext = extensionOf(file.name);
  if (!SUPPORTED_EXTENSIONS.includes(ext)) return `".${ext || "?"}" files aren't supported. Use PDF, Word, PowerPoint, Excel, TXT, JPG or PNG.`;
  if (file.size > MAX_UPLOAD_BYTES) return `This file is ${formatBytes(file.size)}. The maximum is 20 MB.`;
  if (file.size === 0) return "This file is empty.";
  return null;
}

/** Drag-and-drop file picker with client-side validation and a local preview. */
export function UploadDropzone({
  file,
  onFileChange,
  error,
  existingFileName,
  disabled,
}: {
  file: File | null;
  onFileChange: (file: File | null) => void;
  error?: string;
  /** When editing: name of the file already attached to the note. */
  existingFileName?: string;
  disabled?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const accept = useCallback(
    (f: File | undefined) => {
      if (!f) return;
      const problem = validateNoteFile(f);
      setLocalError(problem);
      onFileChange(problem ? null : f);
    },
    [onFileChange],
  );

  const shownError = localError ?? error;

  return (
    <div className="space-y-3">
      {file ? (
        <div className="flex items-center gap-3 rounded-2xl border bg-card p-4 shadow-soft">
          <FileTypeIcon type={extensionOf(file.name)} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{file.name}</p>
            <p className="text-xs text-muted-foreground">{formatBytes(file.size)} · ready to upload</p>
          </div>
          <Button type="button" variant="ghost" size="sm" onClick={() => inputRef.current?.click()} disabled={disabled}>
            <RefreshCw /> Replace
          </Button>
          <Button type="button" variant="ghost" size="icon-sm" onClick={() => onFileChange(null)} disabled={disabled} aria-label="Remove file">
            <X />
          </Button>
        </div>
      ) : (
        <button
          type="button"
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            accept(e.dataTransfer.files?.[0]);
          }}
          className={cn(
            "flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-all",
            dragging ? "scale-[1.01] border-primary bg-accent" : "bg-card hover:border-primary/40 hover:bg-accent/40",
            shownError && "border-destructive/50",
          )}
        >
          <span className={cn("grid size-12 place-items-center rounded-2xl bg-secondary text-primary transition-transform", dragging && "scale-110")}>
            <FileUp className="size-6" />
          </span>
          <p className="mt-3 font-medium">
            {dragging ? "Drop it here" : "Drag & drop your file"} <span className="text-muted-foreground">or</span>{" "}
            <span className="text-primary underline-offset-4 hover:underline">browse</span>
          </p>
          <p className="mt-1 text-xs text-muted-foreground">PDF, DOC/DOCX, PPT/PPTX, XLS/XLSX, TXT, JPG, PNG · up to 20 MB</p>
          {existingFileName ? <p className="mt-3 text-xs text-muted-foreground">Current file: <span className="font-medium text-foreground">{existingFileName}</span> (leave empty to keep it)</p> : null}
        </button>
      )}
      <input
        ref={inputRef}
        type="file"
        className="sr-only"
        accept={SUPPORTED_EXTENSIONS.map((e) => `.${e}`).join(",")}
        onChange={(e) => {
          accept(e.target.files?.[0]);
          e.target.value = "";
        }}
        tabIndex={-1}
        aria-hidden
      />
      {shownError ? <p className="text-xs font-medium text-destructive" role="alert">{shownError}</p> : null}
      {file ? <LocalPreview file={file} /> : null}
    </div>
  );
}

/** Preview of the selected (not yet uploaded) file, where the browser supports it. */
function LocalPreview({ file }: { file: File }) {
  const ext = extensionOf(file.name);
  const [url, setUrl] = useState<string | null>(null);
  const [text, setText] = useState<string | null>(null);

  useEffect(() => {
    if (ext === "txt") {
      file.slice(0, 4000).text().then(setText);
      return;
    }
    if (["pdf", "jpg", "jpeg", "png"].includes(ext)) {
      const u = URL.createObjectURL(file);
      setUrl(u);
      return () => URL.revokeObjectURL(u);
    }
  }, [file, ext]);

  if (ext === "txt" && text !== null) {
    return <pre className="max-h-64 overflow-auto rounded-xl border bg-muted/40 p-4 font-mono text-xs whitespace-pre-wrap">{text}</pre>;
  }
  if (!url) return null;
  if (ext === "pdf") return <iframe src={url} title="PDF preview" className="h-80 w-full rounded-xl border bg-muted" />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={url} alt="Selected file preview" className="max-h-80 w-full rounded-xl border bg-muted object-contain" />;
}

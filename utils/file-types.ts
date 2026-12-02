import { FileImage, FileSpreadsheet, FileText, FileType2, Presentation, type LucideIcon } from "lucide-react";

export interface FileTypeMeta {
  label: string;
  icon: LucideIcon;
  /** Tailwind classes for the tinted icon tile. */
  tone: string;
}

const META: Record<string, FileTypeMeta> = {
  pdf: { label: "PDF", icon: FileText, tone: "bg-rose-50 text-rose-600 ring-rose-100" },
  doc: { label: "DOC", icon: FileType2, tone: "bg-sky-50 text-sky-600 ring-sky-100" },
  docx: { label: "DOCX", icon: FileType2, tone: "bg-sky-50 text-sky-600 ring-sky-100" },
  ppt: { label: "PPT", icon: Presentation, tone: "bg-orange-50 text-orange-600 ring-orange-100" },
  pptx: { label: "PPTX", icon: Presentation, tone: "bg-orange-50 text-orange-600 ring-orange-100" },
  xls: { label: "XLS", icon: FileSpreadsheet, tone: "bg-emerald-50 text-emerald-600 ring-emerald-100" },
  xlsx: { label: "XLSX", icon: FileSpreadsheet, tone: "bg-emerald-50 text-emerald-600 ring-emerald-100" },
  txt: { label: "TXT", icon: FileText, tone: "bg-slate-100 text-slate-600 ring-slate-200" },
  jpg: { label: "JPG", icon: FileImage, tone: "bg-violet-50 text-violet-600 ring-violet-100" },
  jpeg: { label: "JPG", icon: FileImage, tone: "bg-violet-50 text-violet-600 ring-violet-100" },
  png: { label: "PNG", icon: FileImage, tone: "bg-violet-50 text-violet-600 ring-violet-100" },
};

export function fileTypeMeta(ext: string): FileTypeMeta {
  return META[ext?.toLowerCase()] ?? { label: (ext || "FILE").toUpperCase(), icon: FileText, tone: "bg-slate-100 text-slate-600 ring-slate-200" };
}

export function extensionOf(name: string): string {
  const i = name.lastIndexOf(".");
  return i >= 0 ? name.slice(i + 1).toLowerCase() : "";
}

export const isPreviewable = (ext: string) => ["pdf", "txt", "jpg", "jpeg", "png"].includes(ext.toLowerCase());

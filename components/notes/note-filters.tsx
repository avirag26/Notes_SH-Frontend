"use client";

import { Search, SlidersHorizontal, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/common/form-field";
import { SEMESTERS, SORT_OPTIONS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { fileTypeMeta } from "@/utils/file-types";
import type { FilterOptions, NoteQuery } from "@/types";

export type FilterState = Required<Pick<NoteQuery, "q" | "subject" | "department" | "course" | "academicYear" | "fileType" | "sort">> & {
  semester: string;
  uploaderType: "all" | "student" | "teacher";
};

export const EMPTY_FILTERS: FilterState = {
  q: "",
  subject: "",
  department: "",
  course: "",
  academicYear: "",
  semester: "",
  fileType: "",
  uploaderType: "all",
  sort: "newest",
};

const UPLOADER_TABS = [
  { value: "all", label: "All notes" },
  { value: "student", label: "Student uploads" },
  { value: "teacher", label: "Teacher uploads" },
] as const;

export function NoteFilters({
  value,
  onChange,
  options,
  showAdvanced,
  onToggleAdvanced,
}: {
  value: FilterState;
  onChange: (next: FilterState) => void;
  options?: FilterOptions;
  showAdvanced: boolean;
  onToggleAdvanced: () => void;
}) {
  const set = <K extends keyof FilterState>(key: K, v: FilterState[K]) => onChange({ ...value, [key]: v });
  const activeCount = (["subject", "department", "course", "academicYear", "semester", "fileType"] as const).filter((k) => value[k]).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={value.q}
            onChange={(e) => set("q", e.target.value)}
            placeholder="Search by note title or subject…"
            className="h-11 rounded-xl pl-10 text-[0.95rem]"
            aria-label="Search notes"
          />
          {value.q ? (
            <button
              type="button"
              onClick={() => set("q", "")}
              className="absolute top-1/2 right-3 grid size-6 -translate-y-1/2 place-items-center rounded-full text-muted-foreground hover:bg-muted"
              aria-label="Clear search"
            >
              <X className="size-3.5" />
            </button>
          ) : null}
        </div>
        <div className="flex gap-2">
          <NativeSelect value={value.sort} onChange={(e) => set("sort", e.target.value as FilterState["sort"])} className="h-11 rounded-xl" aria-label="Sort notes">
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </NativeSelect>
          <Button variant={showAdvanced ? "secondary" : "outline"} className="h-11 rounded-xl" onClick={onToggleAdvanced} aria-expanded={showAdvanced}>
            <SlidersHorizontal />
            Filters
            {activeCount ? <span className="grid size-5 place-items-center rounded-full bg-primary text-[10px] text-primary-foreground">{activeCount}</span> : null}
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Uploader type">
        {UPLOADER_TABS.map((t) => (
          <button
            key={t.value}
            role="tab"
            aria-selected={value.uploaderType === t.value}
            onClick={() => set("uploaderType", t.value)}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
              value.uploaderType === t.value ? "border-foreground bg-foreground text-background" : "bg-card text-muted-foreground hover:text-foreground",
            )}
          >
            {t.label}
          </button>
        ))}
        {activeCount || value.q || value.uploaderType !== "all" ? (
          <Button variant="ghost" size="sm" onClick={() => onChange({ ...EMPTY_FILTERS, sort: value.sort })} className="text-muted-foreground">
            <X /> Clear all
          </Button>
        ) : null}
      </div>

      {showAdvanced ? (
        <div className="grid gap-3 rounded-2xl border bg-card p-4 shadow-soft sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 animate-float-up">
          <FilterSelect label="Department" value={value.department} onChange={(v) => set("department", v)} options={options?.departments} />
          <FilterSelect label="Course / Class" value={value.course} onChange={(v) => set("course", v)} options={options?.courses} />
          <FilterSelect label="Academic year" value={value.academicYear} onChange={(v) => set("academicYear", v)} options={options?.academicYears} />
          <FilterSelect label="Semester" value={value.semester} onChange={(v) => set("semester", v)} options={SEMESTERS.map(String)} format={(s) => `Semester ${s}`} />
          <FilterSelect label="Subject" value={value.subject} onChange={(v) => set("subject", v)} options={options?.subjects} />
          <FilterSelect label="File type" value={value.fileType} onChange={(v) => set("fileType", v)} options={options?.fileTypes} format={(t) => fileTypeMeta(t).label} />
        </div>
      ) : null}
    </div>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options = [],
  format = (s) => s,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options?: string[];
  format?: (s: string) => string;
}) {
  const id = `filter-${label.toLowerCase().replace(/\W+/g, "-")}`;
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="text-xs font-medium text-muted-foreground">
        {label}
      </label>
      <NativeSelect id={id} value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">All</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {format(o)}
          </option>
        ))}
      </NativeSelect>
    </div>
  );
}

"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/common/page-header";
import { EmptyState } from "@/components/common/empty-state";
import { NoteGridSkeleton } from "@/components/common/loading-skeleton";
import { Pagination } from "@/components/common/pagination";
import { NoteCard } from "@/components/notes/note-card";
import { EMPTY_FILTERS, NoteFilters, type FilterState } from "@/components/notes/note-filters";
import { useApi } from "@/hooks/use-api";
import { useDebounce } from "@/hooks/use-debounce";
import { formatNumber } from "@/lib/format";
import { notesService } from "@/services/notes.service";

const KEYS = Object.keys(EMPTY_FILTERS) as (keyof FilterState)[];

function readFilters(params: URLSearchParams): FilterState {
  const f = { ...EMPTY_FILTERS };
  for (const k of KEYS) {
    const v = params.get(k);
    if (v !== null) (f as Record<string, string>)[k] = v;
  }
  return f;
}

function Explore() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [filters, setFilters] = useState<FilterState>(() => readFilters(params));
  const [page, setPage] = useState(() => Number(params.get("page")) || 1);
  const [showAdvanced, setShowAdvanced] = useState(() => KEYS.some((k) => !["q", "sort", "uploaderType"].includes(k) && params.get(k)));
  const debouncedQ = useDebounce(filters.q, 350);

  // Effective query (search text is debounced, everything else applies instantly).
  const query = useMemo(() => ({ ...filters, q: debouncedQ }), [filters, debouncedQ]);
  const queryKey = JSON.stringify(query);

  // Keep the URL in sync so results are shareable and the header search works.
  useEffect(() => {
    const sp = new URLSearchParams();
    for (const k of KEYS) {
      const v = query[k];
      if (v && v !== EMPTY_FILTERS[k]) sp.set(k, String(v));
    }
    if (page > 1) sp.set("page", String(page));
    const qs = sp.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryKey, page]);

  // Header search navigates here with ?q=; pick it up.
  const urlQ = params.get("q") ?? "";
  useEffect(() => {
    if (urlQ !== debouncedQ && urlQ !== filters.q) setFilters((f) => ({ ...f, q: urlQ }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlQ]);

  const options = useApi(() => notesService.filters(), []);
  const notes = useApi(
    () =>
      notesService.list({
        ...query,
        semester: query.semester || undefined,
        page,
        limit: 12,
      }),
    [queryKey, page],
  );

  const updateFilters = (next: FilterState) => {
    setFilters(next);
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Explore notes"
        description={
          notes.data ? `${formatNumber(notes.data.meta.total)} resources shared by students and teachers` : "Find notes shared by students and teachers across departments"
        }
      />

      <NoteFilters value={filters} onChange={updateFilters} options={options.data} showAdvanced={showAdvanced} onToggleAdvanced={() => setShowAdvanced((s) => !s)} />

      {notes.error ? (
        <EmptyState icon={SearchX} title="Couldn't load notes" description={notes.error} action={<Button onClick={() => notes.refetch()}>Try again</Button>} />
      ) : notes.loading && !notes.data ? (
        <NoteGridSkeleton count={9} />
      ) : notes.data?.items.length ? (
        <div className={notes.loading ? "opacity-60 transition-opacity" : "transition-opacity"}>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {notes.data.items.map((n) => (
              <NoteCard key={n._id} note={n} />
            ))}
          </div>
          <div className="mt-8">
            <Pagination
              meta={notes.data.meta}
              onPageChange={(p) => {
                setPage(p);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            />
          </div>
        </div>
      ) : (
        <EmptyState
          icon={SearchX}
          title="No notes match your filters"
          description="Try a different search term or clear some filters."
          action={
            <Button variant="outline" onClick={() => updateFilters({ ...EMPTY_FILTERS, sort: filters.sort })}>
              Clear filters
            </Button>
          }
        />
      )}
    </div>
  );
}

export default function ExplorePage() {
  return (
    <Suspense fallback={<NoteGridSkeleton count={9} />}>
      <Explore />
    </Suspense>
  );
}

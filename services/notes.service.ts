import type { AxiosProgressEvent } from "axios";
import { api, fileApi } from "@/lib/api";
import type { ApiEnvelope, FilterOptions, Note, NoteQuery, Paginated, Review, ReviewList } from "@/types";

function clean(params: object) {
  return Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== "" && v !== null && v !== "all"));
}

export interface NoteDetail {
  note: Note;
  related: Note[];
  isOwner: boolean;
}

export const notesService = {
  async list(query: NoteQuery): Promise<Paginated<Note>> {
    const { data } = await api.get<ApiEnvelope<{ notes: Note[] }>>("/notes", { params: clean(query) });
    return { items: data.data.notes, meta: data.meta! };
  },
  async filters() {
    const { data } = await api.get<ApiEnvelope<FilterOptions>>("/notes/filters");
    return data.data;
  },
  async get(id: string) {
    const { data } = await api.get<ApiEnvelope<NoteDetail>>(`/notes/${id}`);
    return data.data;
  },
  async myUploads(query: { page?: number; limit?: number; status?: string; q?: string }): Promise<Paginated<Note>> {
    const { data } = await api.get<ApiEnvelope<{ notes: Note[] }>>("/notes/my-uploads", { params: clean(query) });
    return { items: data.data.notes, meta: data.meta! };
  },
  async create(form: FormData, onProgress?: (pct: number) => void) {
    const { data } = await fileApi.post<ApiEnvelope<{ note: Note }>>("/notes", form, {
      timeout: 0,
      onUploadProgress: (e: AxiosProgressEvent) => onProgress?.(e.total ? Math.round((e.loaded / e.total) * 100) : 0),
    });
    return data;
  },
  async update(id: string, form: FormData, onProgress?: (pct: number) => void) {
    const { data } = await fileApi.put<ApiEnvelope<{ note: Note }>>(`/notes/${id}`, form, {
      timeout: 0,
      onUploadProgress: (e: AxiosProgressEvent) => onProgress?.(e.total ? Math.round((e.loaded / e.total) * 100) : 0),
    });
    return data;
  },
  async remove(id: string) {
    const { data } = await api.delete<ApiEnvelope<null>>(`/notes/${id}`);
    return data;
  },
  /** Authenticated direct file fetch (file token), returned as a Blob for preview or saving. */
  async fetchFile(id: string, mode: "download" | "preview") {
    const res = await fileApi.get<Blob>(`/notes/${id}/${mode}`, { responseType: "blob", timeout: 0 });
    return res.data;
  },
  async reviews(id: string, params: { page?: number; limit?: number; sort?: "newest" | "highest" | "lowest" }) {
    const { data } = await api.get<ApiEnvelope<ReviewList>>(`/notes/${id}/reviews`, { params });
    return { ...data.data, meta: data.meta! };
  },
  async saveReview(id: string, payload: { rating: number; comment?: string }) {
    const { data } = await api.post<ApiEnvelope<{ review: Review; aggregates: { ratingAverage: number; ratingCount: number }; created: boolean }>>(`/notes/${id}/reviews`, payload);
    return data;
  },
  async deleteMyReview(id: string) {
    const { data } = await api.delete<ApiEnvelope<{ aggregates: { ratingAverage: number; ratingCount: number } }>>(`/notes/${id}/reviews/me`);
    return data;
  },
};

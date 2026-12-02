import { api, fileApi } from "@/lib/api";
import type { ApiEnvelope, CreatorSummary, DashboardStats, Note, Paginated, RecentSupporter, User } from "@/types";

export interface CreatorProfile {
  creator: CreatorSummary;
  stats: { totalNotes: number; totalDownloads: number; chocolatesReceived: number; supporters: number };
}

export interface CreatorEarnings {
  chocolatesReceived: number;
  successfulSupports: number;
  uniqueSupporters: number;
  totalEarnings?: number;
  recentSupporters: RecentSupporter[];
}

export const usersService = {
  async profile() {
    const { data } = await api.get<ApiEnvelope<{ user: User; stats: DashboardStats }>>("/users/profile");
    return data.data;
  },
  async updateProfile(form: FormData) {
    const { data } = await fileApi.put<ApiEnvelope<{ user: User }>>("/users/profile", form);
    return data;
  },
  async removeAvatar() {
    const { data } = await api.delete<ApiEnvelope<{ user: User }>>("/users/profile/avatar");
    return data;
  },
  async changePassword(payload: { currentPassword: string; newPassword: string; confirmPassword: string }) {
    const { data } = await api.put<ApiEnvelope<null>>("/users/change-password", payload);
    return data;
  },
};

export const creatorsService = {
  async get(id: string) {
    const { data } = await api.get<ApiEnvelope<CreatorProfile>>(`/creators/${id}`);
    return data.data;
  },
  async notes(id: string, params: { page?: number; limit?: number }): Promise<Paginated<Note>> {
    const { data } = await api.get<ApiEnvelope<{ notes: Note[] }>>(`/creators/${id}/notes`, { params });
    return { items: data.data.notes, meta: data.meta! };
  },
  async earnings(id: string) {
    const { data } = await api.get<ApiEnvelope<CreatorEarnings>>(`/creators/${id}/earnings`);
    return data.data;
  },
};

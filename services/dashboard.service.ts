import { api } from "@/lib/api";
import type { ActivityItem, ApiEnvelope, CommunityStats, DashboardStats, EarningsData } from "@/types";

export const dashboardService = {
  async overview() {
    const { data } = await api.get<ApiEnvelope<{ stats: DashboardStats; recentActivity: ActivityItem[] }>>("/dashboard/overview");
    return data.data;
  },
  async earnings() {
    const { data } = await api.get<ApiEnvelope<EarningsData>>("/dashboard/earnings");
    return data.data;
  },
  async activity(limit = 20) {
    const { data } = await api.get<ApiEnvelope<{ activity: ActivityItem[] }>>("/dashboard/activity", { params: { limit } });
    return data.data.activity;
  },
  async community() {
    const { data } = await api.get<ApiEnvelope<CommunityStats>>("/dashboard/community");
    return data.data;
  },
};

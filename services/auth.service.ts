import { api } from "@/lib/api";
import type { ApiEnvelope, OtpChallenge, User } from "@/types";

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  designation: "student" | "teacher";
  college: string;
  department: string;
  course?: string;
  academicYear?: string;
  admissionYear?: number;
  position?: string;
  teachingExperience?: number | "";
}

export const authService = {
  async register(payload: RegisterPayload) {
    const { data } = await api.post<ApiEnvelope<OtpChallenge>>("/auth/register", payload);
    return data;
  },
  async verifyOtp(email: string, otp: string) {
    const { data } = await api.post<ApiEnvelope<{ user: User }>>("/auth/verify-otp", { email, otp });
    return data;
  },
  async resendOtp(email: string, purpose: "verify-email" | "reset-password" = "verify-email") {
    const { data } = await api.post<ApiEnvelope<OtpChallenge>>("/auth/resend-otp", { email, purpose });
    return data;
  },
  async login(email: string, password: string) {
    const { data } = await api.post<ApiEnvelope<{ user: User }>>("/auth/login", { email, password });
    return data;
  },
  async logout() {
    await api.post("/auth/logout");
  },
  async me() {
    const { data } = await api.get<ApiEnvelope<{ user: User }>>("/auth/me");
    return data.data.user;
  },
  async forgotPassword(email: string) {
    const { data } = await api.post<ApiEnvelope<OtpChallenge>>("/auth/forgot-password", { email });
    return data;
  },
  async resetPassword(payload: { email: string; otp: string; password: string; confirmPassword: string }) {
    const { data } = await api.post<ApiEnvelope<null>>("/auth/reset-password", payload);
    return data;
  },
};

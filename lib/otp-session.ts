import type { OtpChallenge } from "@/types";

/**
 * Carries the latest OTP challenge between auth pages (sessionStorage only, cleared on use).
 * In development OTP mode the challenge may include `devOtp` so the UI can show it.
 */
const KEY = "cn-otp-challenge";

export function saveChallenge(challenge: Partial<OtpChallenge> & { email: string }) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ ...challenge, savedAt: Date.now() }));
  } catch {
    /* storage unavailable */
  }
}

export function readChallenge(email: string): (Partial<OtpChallenge> & { email: string }) | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed.email === email ? parsed : null;
  } catch {
    return null;
  }
}

export function clearChallenge() {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}

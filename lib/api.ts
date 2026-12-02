import axios, { AxiosError, type AxiosInstance, type AxiosRequestConfig, type InternalAxiosRequestConfig } from "axios";

/** Backend origin, used for direct file transfers and public images (avatars). */
// Inlined at build time via `env` in next.config.ts.
export const API_ORIGIN = (process.env.NEXT_API_URL || "http://localhost:5000").replace(/\/+$/, "");

/** Normalised error thrown by every API call. */
export class ApiClientError extends Error {
  constructor(
    message: string,
    public status: number,
    public code: string,
    public details?: unknown,
  ) {
    super(message);
    this.name = "ApiClientError";
  }

  /** Field-level validation messages, keyed by field name. */
  get fieldErrors(): Record<string, string> {
    if (!Array.isArray(this.details)) return {};
    return Object.fromEntries(
      (this.details as { field?: string; message?: string }[])
        .filter((d) => d.field && d.message)
        .map((d) => [d.field as string, d.message as string]),
    );
  }
}

// Generous timeout: a free-tier backend can take up to ~60 s to wake from sleep.
const TIMEOUT_MS = 75_000;

/**
 * Main client: same-origin `/api`, proxied to the backend by a Next.js rewrite (next.config.ts),
 * so HTTP-only auth cookies are first-party.
 */
export const api = axios.create({ baseURL: "/api", withCredentials: true, timeout: TIMEOUT_MS });

/**
 * File client: talks to the backend directly (bypassing the proxy's request-size limits) using a
 * 5-minute file token fetched through the main client. Used for uploads, downloads and previews.
 */
export const fileApi = axios.create({ baseURL: `${API_ORIGIN}/api`, withCredentials: false, timeout: 0 });

// ---- Silent access-token refresh (single-flight) ------------------------------------------------
let refreshPromise: Promise<boolean> | null = null;

async function refreshSession(): Promise<boolean> {
  refreshPromise ??= api
    .post("/auth/refresh", undefined, { _skipRefresh: true } as AxiosRequestConfig)
    .then(() => true)
    .catch(() => false)
    .finally(() => {
      setTimeout(() => (refreshPromise = null), 0);
    });
  return refreshPromise;
}

// ---- File token cache ---------------------------------------------------------------------------
let fileToken: { value: string; expiresAt: number } | null = null;

async function getFileToken(force = false): Promise<string> {
  if (!force && fileToken && fileToken.expiresAt - Date.now() > 30_000) return fileToken.value;
  const { data } = await api.post<{ data: { token: string; expiresIn: number } }>("/auth/file-token");
  fileToken = { value: data.data.token, expiresAt: Date.now() + data.data.expiresIn * 1000 };
  return fileToken.value;
}

/** Forget the cached file token (call on logout). */
export function clearFileToken() {
  fileToken = null;
}

type RetriableConfig = InternalAxiosRequestConfig & { _retried?: boolean; _skipRefresh?: boolean };

fileApi.interceptors.request.use(async (config) => {
  config.headers.set("Authorization", `Bearer ${await getFileToken()}`);
  return config;
});

async function normaliseError(error: AxiosError<{ error?: { code?: string; message?: string; details?: unknown } }>) {
  const status = error.response?.status ?? 0;
  // Blob responses carry JSON errors as Blobs; decode them.
  let payload: unknown = error.response?.data;
  if (payload instanceof Blob) {
    try {
      payload = JSON.parse(await payload.text());
    } catch {
      payload = undefined;
    }
  }
  const body = payload as { error?: { code?: string; message?: string; details?: unknown } } | undefined;
  const message =
    body?.error?.message ??
    (status === 0 ? "Cannot reach the server. It may be waking up, please try again in a moment." : error.message || "Request failed");
  return new ApiClientError(message, status, body?.error?.code ?? "ERROR", body?.error?.details);
}

function withRetry(client: AxiosInstance, onExpired: () => Promise<boolean>) {
  client.interceptors.response.use(
    (res) => res,
    async (error: AxiosError<{ error?: { code?: string } }>) => {
      const config = error.config as RetriableConfig | undefined;
      const code = error.response?.data instanceof Blob ? undefined : error.response?.data?.error?.code;
      if (config && error.response?.status === 401 && !config._retried && !config._skipRefresh && (code === "TOKEN_EXPIRED" || error.response?.data instanceof Blob)) {
        config._retried = true;
        if (await onExpired()) return client(config);
      }
      return Promise.reject(await normaliseError(error));
    },
  );
}

withRetry(api, refreshSession);
// A rejected file token (expired/revoked) -> refresh the session if needed, fetch a new token, retry once.
withRetry(fileApi, async () => {
  try {
    await getFileToken(true);
    return true;
  } catch {
    return false;
  }
});

/** Resolve a server-relative asset path (e.g. avatars) to an absolute backend URL. */
export function assetUrl(path?: string | null): string | undefined {
  if (!path) return undefined;
  if (/^https?:\/\//.test(path)) return path;
  return `${API_ORIGIN}${path.startsWith("/") ? "" : "/"}${path}`;
}

export function getErrorMessage(err: unknown, fallback = "Something went wrong"): string {
  if (err instanceof ApiClientError) return err.message;
  if (err instanceof Error) return err.message;
  return fallback;
}

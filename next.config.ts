import type { NextConfig } from "next";

/** Backend origin (e.g. https://your-api.onrender.com), from NEXT_API_URL. Read at build time. */
const API_ORIGIN = (process.env.NEXT_API_URL || "http://localhost:5000").trim().replace(/\/+$/, "");

const nextConfig: NextConfig = {
  /** Inlined into the client bundle (no NEXT_PUBLIC_ prefix needed); used by lib/api.ts for direct file transfers. */
  env: {
    NEXT_API_URL: API_ORIGIN,
  },
  /**
   * Proxy /api/* to the backend so the browser only ever talks to this site's own domain.
   * Auth cookies are then first-party (works in Safari/Firefox, which block third-party cookies
   * between e.g. *.vercel.app and *.onrender.com). Large file uploads/downloads skip the proxy
   * and go straight to API_ORIGIN with a short-lived file token (see lib/api.ts).
   */
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${API_ORIGIN}/api/:path*` }];
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

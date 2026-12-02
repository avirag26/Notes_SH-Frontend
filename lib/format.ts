import { format, formatDistanceToNowStrict } from "date-fns";

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const compact = new Intl.NumberFormat("en-IN", { notation: "compact", maximumFractionDigits: 1 });
const plain = new Intl.NumberFormat("en-IN");

export const formatINR = (n: number) => inr.format(n || 0);
export const formatNumber = (n: number) => plain.format(n || 0);
export const formatCompact = (n: number) => (n >= 10000 ? compact.format(n) : plain.format(n || 0));

export function formatBytes(bytes: number): string {
  if (!bytes) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const i = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  return `${(bytes / 1024 ** i).toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

export const formatDate = (d: string | Date) => format(new Date(d), "d MMM yyyy");
export const formatDateTime = (d: string | Date) => format(new Date(d), "d MMM yyyy, h:mm a");
export const timeAgo = (d: string | Date) => `${formatDistanceToNowStrict(new Date(d))} ago`;

export function initials(name: string): string {
  const parts = name
    .replace(/^(dr|prof|mr|ms|mrs)\.?\s+/i, "")
    .trim()
    .split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase() || "?";
}

export const firstName = (name: string) => name.replace(/^(dr|prof)\.?\s+/i, "").split(" ")[0];

export const plural = (n: number, word: string, pluralWord = `${word}s`) => `${formatNumber(n)} ${n === 1 ? word : pluralWord}`;

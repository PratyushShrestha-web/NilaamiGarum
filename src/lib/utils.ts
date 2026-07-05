import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatFakeMoney(amount: number | null | undefined) {
  if (amount == null) return "$0";
  return `$${amount.toLocaleString("en-US")}`;
}

/** Compact "2h 14m" style label for a future Date. Returns "Ended" if past. */
export function formatTimeRemaining(endsAt: Date | string) {
  const end = new Date(endsAt).getTime();
  const diff = end - Date.now();
  if (diff <= 0) return "Ended";

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  if (minutes > 0) return `${minutes}m ${seconds}s`;
  return `${seconds}s`;
}

export function isEndingSoon(endsAt: Date | string, withinMinutes = 60) {
  const diff = new Date(endsAt).getTime() - Date.now();
  return diff > 0 && diff <= withinMinutes * 60 * 1000;
}

export const DURATION_OPTIONS = [
  { label: "1 hour", hours: 1 },
  { label: "6 hours", hours: 6 },
  { label: "12 hours", hours: 12 },
  { label: "24 hours", hours: 24 },
  { label: "3 days", hours: 72 },
  { label: "7 days", hours: 168 },
] as const;

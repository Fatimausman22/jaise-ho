import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format integer paisa (1 PKR = 100 paisa) as "Rs. 2,499".
 * Never uses floating-point arithmetic for monetary math.
 */
export function formatPKR(paisa: number): string {
  const safePaisa = Number.isFinite(paisa) ? Math.round(paisa) : 0;
  const rupees = Math.round(safePaisa / 100);
  return `Rs. ${rupees.toLocaleString("en-PK")}`;
}

export function pkrToPaisa(rupees: number): number {
  return Math.round(rupees * 100);
}

export function paisaToPKR(paisa: number): number {
  return Math.round(paisa / 100);
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function formatDatePK(isoString: string): string {
  try {
    return new Intl.DateTimeFormat("en-PK", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Karachi",
    }).format(new Date(isoString));
  } catch {
    return isoString;
  }
}

export function inchesToCm(inches: number): number {
  return Math.round(inches * 2.54 * 10) / 10;
}

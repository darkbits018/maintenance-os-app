import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function createId(): string {
  return crypto.randomUUID();
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

/** Returns YYYY-MM-DD in local timezone */
export function toLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Day of year (1..365/366) */
export function getDayOfYear(date: Date = new Date()): number {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - start.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

/** Monday = 0 .. Sunday = 6 */
export function getDayOfWeekIndex(date: Date = new Date()): number {
  return (date.getDay() + 6) % 7;
}

/** Monday YYYY-MM-DD for the week containing `date` */
export function getWeekStartDate(date: Date = new Date()): string {
  const copy = new Date(date);
  const dow = getDayOfWeekIndex(copy);
  copy.setDate(copy.getDate() - dow);
  return toLocalDateKey(copy);
}

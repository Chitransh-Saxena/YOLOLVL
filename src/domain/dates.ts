import type { DayKey, ISODate } from './types';

const DAY_MS = 86_400_000;

/** `YYYY-MM-DD` in local time. */
export function dayKey(date: Date | ISODate = new Date()): DayKey {
  const d = typeof date === 'string' ? new Date(date) : date;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function startOfDay(date: Date = new Date()): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

export function isSameDay(a: Date | ISODate, b: Date | ISODate): boolean {
  return dayKey(a) === dayKey(b);
}

export function isToday(date: Date | ISODate): boolean {
  return dayKey(date) === dayKey(new Date());
}

/** Monday-based start of the week containing `date`. */
export function startOfWeek(date: Date = new Date()): Date {
  const d = startOfDay(date);
  const shift = (d.getDay() + 6) % 7; // Monday = 0
  return addDays(d, -shift);
}

export function startOfMonth(date: Date = new Date()): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export function daysSince(from: Date | ISODate, to: Date = new Date()): number {
  const start = typeof from === 'string' ? new Date(from) : from;
  return Math.floor((to.getTime() - start.getTime()) / DAY_MS);
}

/** `3d ago` / `4h ago` / `12m ago` / `Just now` — the activity-feed timestamp. */
export function relativeTime(timestamp: ISODate, now: Date = new Date()): string {
  const diff = now.getTime() - new Date(timestamp).getTime();
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

/** `3:42 PM` — the confirmation stamp under the log sheet. */
export function clockTime(timestamp: ISODate | Date = new Date()): string {
  const d = typeof timestamp === 'string' ? new Date(timestamp) : timestamp;
  return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

/** `Mon`, `Tue`, … used as chart labels. */
export const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

export function weekdayLabel(date: Date): string {
  return WEEKDAY_LABELS[date.getDay()];
}

/** The last `count` day keys ending today, oldest first. */
export function recentDayKeys(count: number, now: Date = new Date()): DayKey[] {
  const out: DayKey[] = [];
  for (let i = count - 1; i >= 0; i--) out.push(dayKey(addDays(now, -i)));
  return out;
}

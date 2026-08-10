import type { ActivityCategory, ActivityId } from './activities';
import { ACTIVITIES, ACTIVITY_IDS, CATEGORY_NAMES } from './activities';
import { STAT_FLOOR, type StatKey, type Stats, cloneStats } from './stats';

/**
 * Stat decay for neglected categories, ported from v1's `DegradationService`.
 *
 * Deliberately gentle: a 3-day grace period, −1 point per completed 3-day block,
 * capped at −5 points per application, and hard-floored at 0.
 * (v1's −0.01/−0.05 on its 1.0-based scale; see the scale note in `stats.ts`.)
 */

export const GRACE_DAYS = 3;
export const DECAY_PER_PERIOD = -1;
export const MAX_DECAY_PER_APPLICATION = -5;

/** `other` activities never cause decay — only workout and study do. */
export const CATEGORY_STATS: Record<ActivityCategory, StatKey[]> = {
  workout: ['STR', 'AGI', 'END'],
  study: ['INT', 'FOC'],
  other: [],
};

/** ISO timestamp per activity id, recording the last time each was logged. */
export type LastActivityDates = Partial<Record<ActivityId, string>>;

const DAY_MS = 86_400_000;

/** Whole elapsed 24h periods between two instants. */
export function daysBetween(from: Date, to: Date): number {
  return Math.floor((to.getTime() - from.getTime()) / DAY_MS);
}

/**
 * Weekday-only elapsed days, used when relaxed weekend mode is on: each calendar
 * date strictly after `from` up to and including `to` counts only if it is Mon–Fri.
 */
export function weekdaysBetween(from: Date, to: Date): number {
  const cursor = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  const end = new Date(to.getFullYear(), to.getMonth(), to.getDate());
  let count = 0;
  while (cursor < end) {
    cursor.setDate(cursor.getDate() + 1);
    const day = cursor.getDay(); // 0 = Sunday
    if (day >= 1 && day <= 5) count += 1;
  }
  return count;
}

export function elapsedDays(from: Date, to: Date, relaxedWeekendMode: boolean): number {
  return relaxedWeekendMode ? weekdaysBetween(from, to) : daysBetween(from, to);
}

/** Most recent log time across every activity in a category, or null. */
export function lastActivityForCategory(
  lastActivityDates: LastActivityDates,
  category: ActivityCategory
): Date | null {
  let latest: Date | null = null;
  for (const id of ACTIVITY_IDS) {
    if (ACTIVITIES[id].category !== category) continue;
    const iso = lastActivityDates[id];
    if (!iso) continue;
    const d = new Date(iso);
    if (!latest || d > latest) latest = d;
  }
  return latest;
}

/** Decay amount (≤ 0) for one category. Never decays a category never logged. */
export function decayForCategory(
  lastActivity: Date | null,
  now: Date,
  relaxedWeekendMode: boolean
): number {
  if (!lastActivity) return 0;
  const days = elapsedDays(lastActivity, now, relaxedWeekendMode);
  if (days < GRACE_DAYS) return 0;
  const periods = Math.floor(days / GRACE_DAYS);
  const total = DECAY_PER_PERIOD * periods;
  return Math.max(MAX_DECAY_PER_APPLICATION, total);
}

/** Per-stat decay across all categories. Empty when nothing is due. */
export function calculateDecay(
  lastActivityDates: LastActivityDates,
  now: Date,
  relaxedWeekendMode: boolean
): Partial<Record<StatKey, number>> {
  const out: Partial<Record<StatKey, number>> = {};
  for (const category of ['workout', 'study'] as const) {
    const amount = decayForCategory(
      lastActivityForCategory(lastActivityDates, category),
      now,
      relaxedWeekendMode
    );
    if (amount < 0) {
      for (const stat of CATEGORY_STATS[category]) {
        out[stat] = (out[stat] ?? 0) + amount;
      }
    }
  }
  return out;
}

/** Applies decay with the 1.0 floor enforced. */
export function applyDecay(stats: Stats, decay: Partial<Record<StatKey, number>>): Stats {
  const next = cloneStats(stats);
  for (const [stat, amount] of Object.entries(decay) as [StatKey, number][]) {
    next[stat] = Math.max(STAT_FLOOR, next[stat] + amount);
  }
  return next;
}

export type DecaySeverity = 'low' | 'medium' | 'high' | 'critical';

export type DecayWarning = {
  category: ActivityCategory;
  categoryName: string;
  daysSinceLastActivity: number;
  affectedStats: StatKey[];
  /** True once decay is actually being applied (past the grace period). */
  isActive: boolean;
  severity: DecaySeverity;
  message: string;
};

/** Warnings start one day before decay does, so the player gets a heads-up. */
export function decayWarnings(
  lastActivityDates: LastActivityDates,
  now: Date,
  relaxedWeekendMode: boolean
): DecayWarning[] {
  const warnings: DecayWarning[] = [];

  for (const category of ['workout', 'study'] as const) {
    const last = lastActivityForCategory(lastActivityDates, category);
    if (!last) continue;

    const days = elapsedDays(last, now, relaxedWeekendMode);
    if (days < GRACE_DAYS - 1) continue;

    const isActive = days >= GRACE_DAYS;
    const categoryName = CATEGORY_NAMES[category];
    const severity: DecaySeverity =
      days >= GRACE_DAYS + 7
        ? 'critical'
        : days >= GRACE_DAYS + 3
          ? 'high'
          : isActive
            ? 'medium'
            : 'low';

    warnings.push({
      category,
      categoryName,
      daysSinceLastActivity: days,
      affectedStats: CATEGORY_STATS[category],
      isActive,
      severity,
      message: isActive
        ? `${categoryName}: ${days} days without activity — stats degrading.`
        : `${categoryName}: ${days} days without activity — degradation starts tomorrow.`,
    });
  }

  return warnings;
}

/** When decay will next bite for a category, or null if it never logged. */
export function nextDecayDate(
  lastActivityDates: LastActivityDates,
  category: ActivityCategory,
  relaxedWeekendMode: boolean
): Date | null {
  const last = lastActivityForCategory(lastActivityDates, category);
  if (!last) return null;

  if (!relaxedWeekendMode) {
    const d = new Date(last);
    d.setDate(d.getDate() + GRACE_DAYS);
    return d;
  }

  const cursor = new Date(last);
  let weekdays = 0;
  while (weekdays < GRACE_DAYS) {
    cursor.setDate(cursor.getDate() + 1);
    const day = cursor.getDay();
    if (day >= 1 && day <= 5) weekdays += 1;
  }
  return cursor;
}

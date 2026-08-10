/**
 * Derivations the quest/habit surfaces share: which stats a habit speaks for,
 * and what its log history adds up to. Kept out of the screens so the detail
 * sheet, the library and the create form all read the same numbers.
 */

import { affectedStats, primaryStat, type ActivityId } from '@/domain/activities';
import { addDays, dayKey, recentDayKeys } from '@/domain/dates';
import type { StatKey } from '@/domain/stats';
import type { ActivityLog, DayKey, Habit, Unit } from '@/domain/types';

export type StatPair = { primary: StatKey; bonus: StatKey | null };

/** Custom habits pick their own stats; everything else inherits the activity's table. */
export function statPairFor(habit: {
  activityId: ActivityId;
  primaryStat?: StatKey;
  secondaryStat?: StatKey | null;
}): StatPair {
  if (habit.primaryStat) return { primary: habit.primaryStat, bonus: habit.secondaryStat ?? null };
  const primary = primaryStat(habit.activityId);
  return { primary, bonus: affectedStats(habit.activityId).find((s) => s !== primary) ?? null };
}

/**
 * The create form has no activity picker, so the primary stat implies the
 * mechanic — which is what decides the habit's degradation category.
 */
export const ACTIVITY_FOR_STAT: Record<StatKey, ActivityId> = {
  STR: 'workoutWeights',
  AGI: 'workoutCardio',
  END: 'workoutCardio',
  INT: 'studySerious',
  FOC: 'meditation',
  CHR: 'socializing',
};

/** Minutes of the underlying activity one unit represents, per measure. */
export const MINUTES_PER_UNIT: Record<Unit, number> = {
  min: 1,
  reps: 1.5,
  pages: 1.5,
  sets: 5,
  sessions: 30,
  km: 7,
};

/** Logs store minutes, not units — invert the habit's rate to get back to units. */
export function unitsInLog(habit: Pick<Habit, 'minutesPerUnit'>, log: ActivityLog): number {
  return habit.minutesPerUnit > 0 ? log.durationMinutes / habit.minutesPerUnit : 1;
}

export type HabitInsights = {
  /** Logs for this habit, newest first (store order). */
  entries: ActivityLog[];
  total: number;
  /** Logs in the trailing 7 days — the `↗ +N wk` delta. */
  lastWeek: number;
  /** Longest run of consecutive days with at least one log. */
  longestStreak: number;
  /** Largest single log, in the habit's own unit. */
  best: number;
  /** Units logged per day for the trailing window, oldest first. */
  series: number[];
  /** Stat points this habit has granted, all time. */
  statTotals: Partial<Record<StatKey, number>>;
  exp: number;
};

export function habitInsights(logs: ActivityLog[], habit: Habit, days = 30): HabitInsights {
  const entries = logs.filter((l) => l.habitId === habit.id);

  const perDay = new Map<DayKey, number>();
  const statTotals: Partial<Record<StatKey, number>> = {};
  let best = 0;
  let exp = 0;

  for (const log of entries) {
    const key = dayKey(log.timestamp);
    const units = unitsInLog(habit, log);
    perDay.set(key, (perDay.get(key) ?? 0) + units);
    if (units > best) best = units;
    exp += log.expGained;
    for (const [stat, gain] of Object.entries(log.statGains) as [StatKey, number][]) {
      statTotals[stat] = (statTotals[stat] ?? 0) + gain;
    }
  }

  const window = recentDayKeys(days);
  const week = new Set(recentDayKeys(7));

  return {
    entries,
    total: entries.length,
    lastWeek: entries.reduce((n, l) => (week.has(dayKey(l.timestamp)) ? n + 1 : n), 0),
    longestStreak: longestRun([...perDay.keys()]),
    best,
    series: window.map((key) => perDay.get(key) ?? 0),
    statTotals,
    exp,
  };
}

function longestRun(keys: DayKey[]): number {
  const sorted = [...keys].sort();
  let longest = 0;
  let run = 0;
  let previous: DayKey | null = null;

  for (const key of sorted) {
    run = previous !== null && dayKey(addDays(parseDayKey(previous), 1)) === key ? run + 1 : 1;
    if (run > longest) longest = run;
    previous = key;
  }
  return longest;
}

/** `new Date('2026-08-10')` parses as UTC and can slip a day; build it locally. */
function parseDayKey(key: DayKey): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

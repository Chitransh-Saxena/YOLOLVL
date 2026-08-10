/**
 * Pure derivations behind the Progress screen.
 *
 * Everything here is a reduction over the store's raw arrays — no React, no
 * hooks — so the screen file stays layout and the maths stays readable. The
 * screen wraps each call in `useMemo` keyed on the slice it reads.
 */
import { ACTIVITIES, formatDuration, primaryStat } from '@/domain/activities';
import { WEEKDAY_LABELS, addDays, dayKey, startOfWeek } from '@/domain/dates';
import {
  GRACE_DAYS,
  elapsedDays,
  lastActivityForCategory,
  type LastActivityDates,
} from '@/domain/degradation';
import { formatExp } from '@/domain/progression';
import { STAT_KEYS, type StatKey, type Stats } from '@/domain/stats';
import type { ActivityLog, DayKey, Habit, Quest } from '@/domain/types';

const DAY_MS = 86_400_000;

export const RANGES = [7, 30, 90] as const;
export type RangeDays = (typeof RANGES)[number];

export function rangeLabel(days: RangeDays): string {
  return `${days} days`;
}

/** `YYYY-MM-DD` → local midnight. `new Date(key)` would read it as UTC. */
export function parseDayKey(key: DayKey): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** `Apr 22` — the stamp under a personal record. */
export function shortDate(date: Date): string {
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

// ─────────────────────────────────────────────────────────────
// Per-day rollup — every other derivation reads this map
// ─────────────────────────────────────────────────────────────

export type DayTotals = {
  exp: number;
  minutes: number;
  sessions: number;
  gains: Partial<Record<StatKey, number>>;
};

export function totalsByDay(logs: ActivityLog[]): Map<DayKey, DayTotals> {
  const out = new Map<DayKey, DayTotals>();
  for (const log of logs) {
    const key = dayKey(log.timestamp);
    let day = out.get(key);
    if (!day) {
      day = { exp: 0, minutes: 0, sessions: 0, gains: {} };
      out.set(key, day);
    }
    day.exp += log.expGained;
    day.minutes += log.durationMinutes;
    day.sessions += 1;
    for (const [stat, gain] of Object.entries(log.statGains) as [StatKey, number][]) {
      day.gains[stat] = (day.gains[stat] ?? 0) + gain;
    }
  }
  return out;
}

export type QuestDayTotals = { total: number; completed: number };

export function questsByDay(quests: Quest[]): Map<DayKey, QuestDayTotals> {
  const out = new Map<DayKey, QuestDayTotals>();
  for (const quest of quests) {
    const day = out.get(quest.date) ?? { total: 0, completed: 0 };
    day.total += 1;
    if (quest.completed) day.completed += 1;
    out.set(quest.date, day);
  }
  return out;
}

export function sumExp(totals: Map<DayKey, DayTotals>, days: DayKey[]): number {
  return days.reduce((sum, key) => sum + (totals.get(key)?.exp ?? 0), 0);
}

export function sumSessions(totals: Map<DayKey, DayTotals>, days: DayKey[]): number {
  return days.reduce((sum, key) => sum + (totals.get(key)?.sessions ?? 0), 0);
}

export function sumMinutes(totals: Map<DayKey, DayTotals>, days: DayKey[]): number {
  return days.reduce((sum, key) => sum + (totals.get(key)?.minutes ?? 0), 0);
}

/** Change against the equally long window before this one; null when there is no prior data. */
export function percentChange(current: number, previous: number): number | null {
  if (previous <= 0) return null;
  return Math.round(((current - previous) / previous) * 100);
}

// ─────────────────────────────────────────────────────────────
// Bar buckets
// ─────────────────────────────────────────────────────────────

export type Granularity = 'day' | 'week';
export type Bucket = { key: string; label: string; days: DayKey[] };

/** Daily bars read cleanly up to a fortnight; past that they collapse into weeks. */
export function granularityFor(days: RangeDays): Granularity {
  return days <= 14 ? 'day' : 'week';
}

export function buildBuckets(days: DayKey[], granularity: Granularity): Bucket[] {
  if (granularity === 'day') {
    return days.map((key) => ({
      key,
      label: WEEKDAY_LABELS[parseDayKey(key).getDay()].charAt(0),
      days: [key],
    }));
  }

  // Chunked from the newest day backwards so the final bar always ends today and
  // only the oldest bucket can be a partial week.
  const out: Bucket[] = [];
  for (let end = days.length; end > 0; end -= 7) {
    const slice = days.slice(Math.max(0, end - 7), end);
    const start = parseDayKey(slice[0]);
    out.unshift({
      key: slice[0],
      label: start.toLocaleDateString('en-US', { month: 'numeric', day: 'numeric' }),
      days: slice,
    });
  }
  return out;
}

export function bucketExp(buckets: Bucket[], totals: Map<DayKey, DayTotals>): number[] {
  return buckets.map((b) => sumExp(totals, b.days));
}

/** Bar captions collide past ~8 columns, so thin them out — anchored on the newest. */
export function thinLabels(buckets: Bucket[], max = 8): string[] {
  const step = Math.max(1, Math.ceil(buckets.length / max));
  return buckets.map((b, i) => ((buckets.length - 1 - i) % step === 0 ? b.label : ''));
}

// ─────────────────────────────────────────────────────────────
// Stat trajectory
// ─────────────────────────────────────────────────────────────

/**
 * Historical stat values, reconstructed by walking the log backwards from the
 * player's live stats: each earlier day is the next day's value minus the gains
 * logged on it. Points spent on the Character screen and applied decay are not
 * in the log, so deep history is an approximation — this chart is about the
 * shape of the climb, not an audit trail.
 */
export function statTrajectory(
  totals: Map<DayKey, DayTotals>,
  current: Stats,
  days: DayKey[]
): Record<StatKey, number[]> {
  const out = {} as Record<StatKey, number[]>;
  for (const stat of STAT_KEYS) out[stat] = new Array<number>(days.length).fill(0);

  const cursor: Stats = { ...current };
  for (let i = days.length - 1; i >= 0; i--) {
    for (const stat of STAT_KEYS) out[stat][i] = Math.max(0, cursor[stat]);
    const gains = totals.get(days[i])?.gains;
    if (!gains) continue;
    for (const stat of STAT_KEYS) cursor[stat] -= gains[stat] ?? 0;
  }
  return out;
}

// ─────────────────────────────────────────────────────────────
// Streaks & grace
// ─────────────────────────────────────────────────────────────

export type Streaks = { current: number; longest: number; activeDays: number };

export function streaks(activeDays: Set<DayKey>, now: Date): Streaks {
  const sorted = [...activeDays].sort();

  let longest = 0;
  let run = 0;
  let previous: Date | null = null;
  for (const key of sorted) {
    const date = parseDayKey(key);
    const consecutive =
      previous !== null && Math.round((date.getTime() - previous.getTime()) / DAY_MS) === 1;
    run = consecutive ? run + 1 : 1;
    if (run > longest) longest = run;
    previous = date;
  }

  // Today is still in progress, so an unlogged today must not break the streak —
  // counting starts at yesterday until something lands.
  let current = 0;
  for (let back = activeDays.has(dayKey(now)) ? 0 : 1; ; back++) {
    if (!activeDays.has(dayKey(addDays(now, -back)))) break;
    current += 1;
  }

  return { current, longest, activeDays: activeDays.size };
}

/** Days of grace left before decay bites, or null when no decaying category was ever logged. */
export function graceBanked(
  dates: LastActivityDates,
  now: Date,
  relaxedWeekendMode: boolean
): number | null {
  let banked: number | null = null;
  for (const category of ['workout', 'study'] as const) {
    const last = lastActivityForCategory(dates, category);
    if (!last) continue;
    const left = Math.max(0, GRACE_DAYS - elapsedDays(last, now, relaxedWeekendMode));
    banked = banked === null ? left : Math.min(banked, left);
  }
  return banked;
}

// ─────────────────────────────────────────────────────────────
// Consistency heatmap
// ─────────────────────────────────────────────────────────────

export type HeatmapData = {
  /** `cells[week][weekday]`, 0–1. 0 renders as an empty square. */
  cells: number[][];
  activeDays: number;
  from: Date;
};

/**
 * A day's score is the share of that day's quests cleared; days with no quests
 * on record fall back to "something was logged". Any activity keeps a floor of
 * 0.34 so a busy day never reads as empty just because a quest was missed.
 */
export function heatmapCells(
  totals: Map<DayKey, DayTotals>,
  questDays: Map<DayKey, QuestDayTotals>,
  weeks: number,
  now: Date
): HeatmapData {
  const from = addDays(startOfWeek(now), -(weeks - 1) * 7);
  const cells: number[][] = [];
  let activeDays = 0;

  for (let w = 0; w < weeks; w++) {
    const column: number[] = [];
    for (let d = 0; d < 7; d++) {
      const date = addDays(from, w * 7 + d);
      if (date > now) {
        column.push(0);
        continue;
      }
      const key = dayKey(date);
      const logged = (totals.get(key)?.sessions ?? 0) > 0;
      const quests = questDays.get(key);
      const ratio = quests && quests.total > 0 ? quests.completed / quests.total : 0;
      const score = Math.max(ratio, logged ? 0.34 : 0);
      if (score > 0) activeDays += 1;
      column.push(score);
    }
    cells.push(column);
  }

  return { cells, activeDays, from };
}

// ─────────────────────────────────────────────────────────────
// Per-activity breakdown
// ─────────────────────────────────────────────────────────────

export type BreakdownRow = {
  id: string;
  icon: string;
  name: string;
  stat: StatKey;
  sessions: number;
  minutes: number;
  exp: number;
  lastAt: string;
  /** Sessions per bar bucket, feeding the row's sparkline. */
  perBucket: number[];
};

/** `logs` must already be filtered to the visible range. */
export function activityBreakdown(
  logs: ActivityLog[],
  habits: Habit[],
  buckets: Bucket[]
): BreakdownRow[] {
  const byId = new Map(habits.map((h) => [h.id, h]));
  const bucketOf = new Map<DayKey, number>();
  buckets.forEach((b, i) => b.days.forEach((d) => bucketOf.set(d, i)));

  const rows = new Map<string, BreakdownRow>();
  for (const log of logs) {
    const habit = log.habitId ? byId.get(log.habitId) : undefined;
    const def = ACTIVITIES[log.activityId];
    const id = habit?.id ?? log.activityId;

    let row = rows.get(id);
    if (!row) {
      row = {
        id,
        icon: habit?.icon ?? def.icon,
        name: habit?.name ?? def.name,
        stat: habit?.primaryStat ?? primaryStat(log.activityId),
        sessions: 0,
        minutes: 0,
        exp: 0,
        lastAt: log.timestamp,
        perBucket: new Array<number>(buckets.length).fill(0),
      };
      rows.set(id, row);
    }

    row.sessions += 1;
    row.minutes += log.durationMinutes;
    row.exp += log.expGained;
    if (log.timestamp > row.lastAt) row.lastAt = log.timestamp;

    const index = bucketOf.get(dayKey(log.timestamp));
    if (index !== undefined) row.perBucket[index] += 1;
  }

  return [...rows.values()].sort((a, b) => b.sessions - a.sessions || b.minutes - a.minutes);
}

// ─────────────────────────────────────────────────────────────
// Personal records
// ─────────────────────────────────────────────────────────────

export type PersonalRecord = {
  id: string;
  icon: string;
  stat: StatKey;
  value: string;
  unit: string;
  name: string;
  date: string;
};

/** Lifetime bests. Records with nothing behind them are dropped, not zeroed. */
export function personalRecords(
  logs: ActivityLog[],
  totals: Map<DayKey, DayTotals>
): PersonalRecord[] {
  const out: PersonalRecord[] = [];

  let bestDay: { key: DayKey; totals: DayTotals } | null = null;
  let busiestDay: { key: DayKey; totals: DayTotals } | null = null;
  for (const [key, day] of totals) {
    if (!bestDay || day.exp > bestDay.totals.exp) bestDay = { key, totals: day };
    if (!busiestDay || day.sessions > busiestDay.totals.sessions) busiestDay = { key, totals: day };
  }

  const weekExp = new Map<DayKey, number>();
  for (const [key, day] of totals) {
    const week = dayKey(startOfWeek(parseDayKey(key)));
    weekExp.set(week, (weekExp.get(week) ?? 0) + day.exp);
  }
  let bestWeek: { key: DayKey; exp: number } | null = null;
  for (const [key, exp] of weekExp) {
    if (!bestWeek || exp > bestWeek.exp) bestWeek = { key, exp };
  }

  let longest: ActivityLog | null = null;
  for (const log of logs) {
    if (!longest || log.durationMinutes > longest.durationMinutes) longest = log;
  }

  if (bestDay && bestDay.totals.exp > 0) {
    out.push({
      id: 'best-day',
      icon: '✦',
      stat: 'FOC',
      value: formatExp(bestDay.totals.exp),
      unit: 'XP',
      name: 'Best daily haul',
      date: shortDate(parseDayKey(bestDay.key)),
    });
  }

  if (longest && longest.durationMinutes > 0) {
    const def = ACTIVITIES[longest.activityId];
    out.push({
      id: 'longest-session',
      icon: def.icon,
      stat: primaryStat(longest.activityId),
      value: String(longest.durationMinutes),
      unit: 'min',
      name: `${def.name} · single session`,
      date: shortDate(new Date(longest.timestamp)),
    });
  }

  if (bestWeek && bestWeek.exp > 0) {
    out.push({
      id: 'best-week',
      icon: '◈',
      stat: 'END',
      value: formatExp(bestWeek.exp),
      unit: 'XP',
      name: 'Best week',
      date: `week of ${shortDate(parseDayKey(bestWeek.key))}`,
    });
  }

  if (busiestDay && busiestDay.totals.sessions > 0) {
    out.push({
      id: 'busiest-day',
      icon: '⚔',
      stat: 'STR',
      value: String(busiestDay.totals.sessions),
      unit: busiestDay.totals.sessions === 1 ? 'log' : 'logs',
      name: `Most logs in a day · ${formatDuration(Math.round(busiestDay.totals.minutes))}`,
      date: shortDate(parseDayKey(busiestDay.key)),
    });
  }

  return out;
}

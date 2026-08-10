import { addDays, dayKey, recentDayKeys, startOfWeek } from '@/domain/dates';
import { STAT_KEYS, type StatKey, type Stats } from '@/domain/stats';
import type { ActivityLog, DayKey } from '@/domain/types';

/** Days shown in a stat card's sparkline, and the window its delta covers. */
export const TREND_DAYS = 7;

/** Columns in the activity heatmap. */
export const HEATMAP_WEEKS = 12;

export type StatTrend = {
  key: StatKey;
  /** Live value from the store. */
  value: number;
  /** Points gained across the trailing window. */
  delta: number;
  /** Value at the end of each day in the window, oldest first. */
  series: number[];
};

/**
 * Rebuilds each stat's recent trajectory by walking the log backwards from the
 * live value — the store keeps no historical snapshots, so history has to be
 * derived. Decay and allocated points aren't in the log, so they collapse onto
 * the newest day; the endpoint stays exact, which is what the card reads out.
 */
export function statTrends(
  stats: Stats,
  logs: ActivityLog[],
  days = TREND_DAYS,
  now = new Date()
): StatTrend[] {
  const window = recentDayKeys(days, now);
  const slot = new Map(window.map((key, i) => [key, i]));
  const gains: Partial<Record<StatKey, number>>[] = window.map(() => ({}));

  for (const log of logs) {
    const i = slot.get(dayKey(log.timestamp));
    if (i === undefined) continue;
    for (const key of STAT_KEYS) {
      const gain = log.statGains[key];
      if (gain) gains[i][key] = (gains[i][key] ?? 0) + gain;
    }
  }

  return STAT_KEYS.map((key) => {
    const series = new Array<number>(days);
    series[days - 1] = stats[key];
    for (let i = days - 1; i > 0; i--) {
      series[i - 1] = Math.max(0, series[i] - (gains[i][key] ?? 0));
    }
    return {
      key,
      value: stats[key],
      delta: gains.reduce((sum, day) => sum + (day[key] ?? 0), 0),
      series,
    };
  });
}

export type Heatmap = {
  /** `[week][weekday]` EXP totals, week 0 oldest, weekday 0 Monday. */
  grid: number[][];
  /** Busiest day in the window, used to normalise intensity. */
  peak: number;
  activeDays: number;
};

/**
 * EXP earned per day over the trailing weeks, bucketed the way the grid draws it.
 * EXP rather than minutes because fixed activities (quit-a-habit) log zero
 * minutes but are still a day the player showed up.
 */
export function activityHeatmap(
  logs: ActivityLog[],
  weeks = HEATMAP_WEEKS,
  now = new Date()
): Heatmap {
  const totals = new Map<DayKey, number>();
  for (const log of logs) {
    const key = dayKey(log.timestamp);
    totals.set(key, (totals.get(key) ?? 0) + log.expGained);
  }

  const start = addDays(startOfWeek(now), -(weeks - 1) * 7);
  const grid: number[][] = [];
  let peak = 0;
  let activeDays = 0;

  for (let w = 0; w < weeks; w++) {
    const column: number[] = [];
    for (let d = 0; d < 7; d++) {
      const value = totals.get(dayKey(addDays(start, w * 7 + d))) ?? 0;
      if (value > peak) peak = value;
      if (value > 0) activeDays += 1;
      column.push(value);
    }
    grid.push(column);
  }

  return { grid, peak, activeDays };
}

/** 0–1 cell intensity, floored so any logged day still reads as filled. */
export function heatmapIntensity(heat: Heatmap): (week: number, weekday: number) => number {
  return (week, weekday) => {
    const value = heat.grid[week]?.[weekday] ?? 0;
    if (value <= 0 || heat.peak <= 0) return 0;
    return Math.max(0.25, value / heat.peak);
  };
}

/** `+4` / `−2` / `+0` — a stat delta, never blank so the card keeps its rhythm. */
export function formatDelta(delta: number): string {
  const rounded = Math.round(delta);
  if (rounded === 0) return '+0';
  return rounded > 0 ? `+${rounded}` : `−${Math.abs(rounded)}`;
}

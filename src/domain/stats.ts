/**
 * The six tracked attributes.
 *
 * v1 (Flutter) persisted these as `strength`, `agility`, … . This rebuild starts
 * from a fresh store, so the short codes the new design speaks are canonical and
 * the long names are display-only.
 *
 * ## Scale
 *
 * v1 stored stats as doubles on a 1.00–5.00 scale and granted 0.06 per hour of
 * weights. The new design shows whole numbers (STR 32, AGI 18, …), so this build
 * stores **points**, where `1 point = 0.01 on v1's scale`:
 *
 *     points = (v1_raw_value - 1) * 100
 *
 * Every v1 rate is preserved exactly under that mapping — an hour of weights is
 * v1's +0.06 and this build's +6.00 points — and the floor of v1's 1.0 becomes 0.
 * Fractions are kept in storage and rounded only for display, so short sessions
 * still accrue.
 */
export const STAT_KEYS = ['STR', 'AGI', 'END', 'INT', 'FOC', 'CHR'] as const;
export type StatKey = (typeof STAT_KEYS)[number];

export type Stats = Record<StatKey, number>;

export const STAT_NAMES: Record<StatKey, string> = {
  STR: 'Strength',
  AGI: 'Agility',
  END: 'Endurance',
  INT: 'Intellect',
  FOC: 'Focus',
  CHR: 'Charisma',
};

/** Degradation can never push a stat below this. v1's 1.0, rebased. */
export const STAT_FLOOR = 0;

/** Multiplier between v1's raw scale and this build's points. */
export const POINTS_PER_RAW_UNIT = 100;

export function createBaseStats(value = STAT_FLOOR): Stats {
  return { STR: value, AGI: value, END: value, INT: value, FOC: value, CHR: value };
}

export function cloneStats(stats: Stats): Stats {
  return { ...stats };
}

/** Adds a partial gain map onto a stat block. No upper bound, matching v1. */
export function addStatGains(stats: Stats, gains: Partial<Stats>): Stats {
  const next = cloneStats(stats);
  for (const key of STAT_KEYS) {
    const gain = gains[key];
    if (gain !== undefined) next[key] = next[key] + gain;
  }
  return next;
}

/** Repairs NaN/Infinity/below-floor values. Mirrors v1's `StatsService.validateStats`. */
export function validateStats(stats: Partial<Stats>, minValue = STAT_FLOOR): Stats {
  const out = createBaseStats(minValue);
  for (const key of STAT_KEYS) {
    const v = stats[key];
    if (v === undefined) continue;
    out[key] = !Number.isFinite(v) || v < minValue ? minValue : v;
  }
  return out;
}

export function totalStatPoints(stats: Stats): number {
  return STAT_KEYS.reduce((sum, key) => sum + stats[key], 0);
}

export function averageStat(stats: Stats): number {
  return totalStatPoints(stats) / STAT_KEYS.length;
}

export function highestStat(stats: Stats): { key: StatKey; value: number } {
  let best: StatKey = STAT_KEYS[0];
  for (const key of STAT_KEYS) if (stats[key] > stats[best]) best = key;
  return { key: best, value: stats[best] };
}

export function lowestStat(stats: Stats): { key: StatKey; value: number } {
  let worst: StatKey = STAT_KEYS[0];
  for (const key of STAT_KEYS) if (stats[key] < stats[worst]) worst = key;
  return { key: worst, value: stats[worst] };
}

/** Whole-number stat as shown in chips and the character sheet. */
export function formatStat(value: number): string {
  return String(Math.round(value));
}

/** `+6` / `+0.5` — a gain, trimmed to the smallest readable precision. */
export function formatGain(gain: number | undefined | null): string {
  if (gain === null || gain === undefined || gain === 0) return '';
  const sign = gain > 0 ? '+' : '−';
  const abs = Math.abs(gain);
  const body = abs >= 1 ? String(Math.round(abs)) : abs.toFixed(1);
  return `${sign}${body}`;
}

import type { StatKey } from './stats';

/**
 * The ten built-in activity types, carried over verbatim from v1.
 * The id strings match v1's Dart enum member names so the mechanics spec,
 * this code, and any exported backup all speak the same vocabulary.
 */
export const ACTIVITY_IDS = [
  'workoutWeights',
  'workoutCardio',
  'workoutYoga',
  'studySerious',
  'studyCasual',
  'meditation',
  'socializing',
  'quitBadHabit',
  'sleepTracking',
  'dietHealthy',
] as const;

export type ActivityId = (typeof ACTIVITY_IDS)[number];

/** Degradation is driven by these three buckets. `other` never degrades. */
export type ActivityCategory = 'workout' | 'study' | 'other';

export const CATEGORY_NAMES: Record<ActivityCategory, string> = {
  workout: 'Workout',
  study: 'Study',
  other: 'Other',
};

export type ActivityDef = {
  id: ActivityId;
  name: string;
  category: ActivityCategory;
  /** Glyph shown in quest cards and the log sheet. */
  icon: string;
  /**
   * Stat points gained **per hour**. `quitBadHabit` is the exception — see `isFixed`.
   * These are v1's rates × 100; see the scale note in `stats.ts`.
   */
  gainsPerHour: Partial<Record<StatKey, number>>;
  /**
   * Fixed activities ignore duration entirely: flat stat gain and flat EXP.
   * Only `quitBadHabit` is fixed (3 FOC points, 60 EXP for any duration).
   */
  isFixed?: boolean;
  fixedExp?: number;
  /** One-line flavour used by the System when this activity is suggested. */
  blurb: string;
};

export const ACTIVITIES: Record<ActivityId, ActivityDef> = {
  workoutWeights: {
    id: 'workoutWeights',
    name: 'Workout — Weights',
    category: 'workout',
    icon: '⚔',
    gainsPerHour: { STR: 6, END: 4 },
    blurb: 'Iron answers only to repetition.',
  },
  workoutCardio: {
    id: 'workoutCardio',
    name: 'Workout — Cardio',
    category: 'workout',
    icon: '🏃',
    gainsPerHour: { AGI: 6, END: 4 },
    blurb: 'Distance is the tax on stillness.',
  },
  workoutYoga: {
    id: 'workoutYoga',
    name: 'Workout — Yoga / Flexibility',
    category: 'workout',
    icon: '🧘',
    gainsPerHour: { AGI: 5, FOC: 3 },
    blurb: 'Bend, and you will not break.',
  },
  studySerious: {
    id: 'studySerious',
    name: 'Study — Serious',
    category: 'study',
    icon: '📖',
    gainsPerHour: { INT: 6, FOC: 4 },
    blurb: 'Depth is earned in silence.',
  },
  studyCasual: {
    id: 'studyCasual',
    name: 'Study — Casual',
    category: 'study',
    icon: '📚',
    gainsPerHour: { INT: 4, CHR: 3 },
    blurb: 'Curiosity counts. Lightly.',
  },
  meditation: {
    id: 'meditation',
    name: 'Meditation / Mindfulness',
    category: 'other',
    icon: '◈',
    gainsPerHour: { FOC: 5 },
    blurb: 'Stillness sharpens the blade.',
  },
  socializing: {
    id: 'socializing',
    name: 'Socializing',
    category: 'other',
    icon: '✧',
    gainsPerHour: { CHR: 5, FOC: 2 },
    blurb: 'Presence is a practiced art.',
  },
  quitBadHabit: {
    id: 'quitBadHabit',
    name: 'Quit Bad Habit',
    category: 'other',
    icon: '⛨',
    gainsPerHour: { FOC: 3 },
    isFixed: true,
    fixedExp: 60,
    blurb: 'The day you refuse is the day you grow.',
  },
  sleepTracking: {
    id: 'sleepTracking',
    name: 'Sleep',
    category: 'other',
    icon: '☾',
    gainsPerHour: { END: 2 },
    blurb: 'Recovery is not idleness.',
  },
  dietHealthy: {
    id: 'dietHealthy',
    name: 'Diet / Healthy Eating',
    category: 'other',
    icon: '❖',
    gainsPerHour: { END: 3 },
    blurb: 'You are built from what you accept.',
  },
};

export const ACTIVITY_LIST: ActivityDef[] = ACTIVITY_IDS.map((id) => ACTIVITIES[id]);

export function isActivityId(value: string): value is ActivityId {
  return (ACTIVITY_IDS as readonly string[]).includes(value);
}

export function activitiesInCategory(category: ActivityCategory): ActivityDef[] {
  return ACTIVITY_LIST.filter((a) => a.category === category);
}

/**
 * Stat gains for one logged session.
 * Rates are per hour; `quitBadHabit` is flat regardless of duration.
 */
export function calculateStatGains(
  activityId: ActivityId,
  durationMinutes: number
): Partial<Record<StatKey, number>> {
  if (durationMinutes < 0) throw new Error('Duration cannot be negative');
  const def = ACTIVITIES[activityId];
  const hours = durationMinutes / 60;
  const out: Partial<Record<StatKey, number>> = {};
  for (const [stat, rate] of Object.entries(def.gainsPerHour) as [StatKey, number][]) {
    out[stat] = def.isFixed ? rate : rate * hours;
  }
  return out;
}

/** 1 EXP per minute, except fixed activities which grant a flat amount. */
export function calculateExpGain(activityId: ActivityId, durationMinutes: number): number {
  if (durationMinutes < 0) throw new Error('Duration cannot be negative');
  const def = ACTIVITIES[activityId];
  return def.isFixed ? (def.fixedExp ?? 0) : durationMinutes;
}

/** The stat that gains most from an hour of this activity. */
export function primaryStat(activityId: ActivityId): StatKey {
  const gains = calculateStatGains(activityId, 60);
  let best: StatKey | null = null;
  let bestValue = 0;
  for (const [stat, gain] of Object.entries(gains) as [StatKey, number][]) {
    if (gain > bestValue) {
      bestValue = gain;
      best = stat;
    }
  }
  // Every activity defines at least one gain, so `best` is always set.
  return best ?? 'FOC';
}

export function affectedStats(activityId: ActivityId): StatKey[] {
  return Object.keys(ACTIVITIES[activityId].gainsPerHour) as StatKey[];
}

/** `45m`, `2h`, `1h 30m` — the duration format used across the history views. */
export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

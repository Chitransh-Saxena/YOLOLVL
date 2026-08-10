import type { ActivityId } from './activities';
import { createBaseStats } from './stats';
import type { ArchetypeId, Entitlement, Habit, Player, Settings, Unit } from './types';

/** Every day of the week. */
const DAILY = [0, 1, 2, 3, 4, 5, 6];
const WEEKDAYS = [1, 2, 3, 4, 5];

export type HabitSeed = {
  id: string;
  name: string;
  icon: string;
  flavor: string;
  activityId: ActivityId;
  unit: Unit;
  defaultTarget: number;
  minutesPerUnit: number;
  tier: Habit['tier'];
  schedule: number[];
  /** Seeded into a new player's roster rather than only offered in the library. */
  starter?: boolean;
};

/**
 * The habit library. Each entry names one of the ten underlying activities in
 * the System's voice; the mechanics all route back through `activityId`.
 */
export const HABIT_LIBRARY: HabitSeed[] = [
  {
    id: 'forge-of-iron',
    name: 'Forge of Iron',
    icon: '⚔',
    flavor: 'The hollow demands you grow stronger. Refusal weakens you.',
    activityId: 'workoutWeights',
    unit: 'reps',
    defaultTarget: 30,
    minutesPerUnit: 2,
    tier: 'T2',
    schedule: [1, 3, 5],
    starter: true,
  },
  {
    id: 'the-long-path',
    name: 'The Long Path',
    icon: '∞',
    flavor: 'The body forgets what the mind neglects. Move.',
    activityId: 'workoutCardio',
    unit: 'km',
    defaultTarget: 5,
    minutesPerUnit: 7,
    tier: 'T3',
    schedule: [2, 4, 6],
    starter: true,
  },
  {
    id: 'cold-steel',
    name: 'Cold Steel',
    icon: '🜂',
    flavor: 'Resistance forged into form. Move with intention.',
    activityId: 'workoutWeights',
    unit: 'reps',
    defaultTarget: 40,
    minutesPerUnit: 1.5,
    tier: 'T2',
    schedule: [2, 4],
  },
  {
    id: 'lightning-drill',
    name: 'Lightning Drill',
    icon: '⚡',
    flavor: 'Speed is a decision made before the moment.',
    activityId: 'workoutCardio',
    unit: 'min',
    defaultTarget: 15,
    minutesPerUnit: 1,
    tier: 'T1',
    schedule: [1, 3, 5],
  },
  {
    id: 'apex-run',
    name: 'Apex Run',
    icon: '➶',
    flavor: 'The summit does not lower itself.',
    activityId: 'workoutCardio',
    unit: 'km',
    defaultTarget: 10,
    minutesPerUnit: 6,
    tier: 'T3',
    schedule: [6],
  },
  {
    id: 'unbent-reed',
    name: 'Unbent Reed',
    icon: '❋',
    flavor: 'Bend, and you will not break.',
    activityId: 'workoutYoga',
    unit: 'min',
    defaultTarget: 20,
    minutesPerUnit: 1,
    tier: 'T1',
    schedule: DAILY,
  },
  {
    id: 'minds-edge',
    name: "Mind's Edge",
    icon: '📖',
    flavor: 'Knowledge unread is power surrendered. Reclaim it.',
    activityId: 'studySerious',
    unit: 'min',
    defaultTarget: 30,
    minutesPerUnit: 1,
    tier: 'T2',
    schedule: WEEKDAYS,
    starter: true,
  },
  {
    id: 'vessel-of-words',
    name: 'Vessel of Words',
    icon: '📚',
    flavor: 'Curiosity counts. Lightly.',
    activityId: 'studyCasual',
    unit: 'pages',
    defaultTarget: 20,
    minutesPerUnit: 1.5,
    tier: 'T1',
    schedule: DAILY,
  },
  {
    id: 'silent-hour',
    name: 'Silent Hour',
    icon: '◐',
    flavor: 'Stillness sharpens the blade. Sit.',
    activityId: 'meditation',
    unit: 'min',
    defaultTarget: 20,
    minutesPerUnit: 1,
    tier: 'T1',
    schedule: DAILY,
    starter: true,
  },
  {
    id: 'open-hand',
    name: 'Open Hand',
    icon: '✧',
    flavor: 'Presence is a practiced art.',
    activityId: 'socializing',
    unit: 'min',
    defaultTarget: 45,
    minutesPerUnit: 1,
    tier: 'T2',
    schedule: [5, 6, 0],
  },
  {
    id: 'mirror-trial',
    name: 'Mirror Trial',
    icon: '◇',
    flavor: 'Face the room. It is only a room.',
    activityId: 'socializing',
    unit: 'sessions',
    defaultTarget: 1,
    minutesPerUnit: 30,
    tier: 'T3',
    schedule: [3, 6],
  },
  {
    id: 'iron-will',
    name: 'Iron Will',
    icon: '⛨',
    flavor: 'The day you refuse is the day you grow.',
    activityId: 'quitBadHabit',
    unit: 'sessions',
    defaultTarget: 1,
    minutesPerUnit: 0,
    tier: 'T2',
    schedule: DAILY,
    starter: true,
  },
  {
    id: 'hollow-rest',
    name: 'Hollow Rest',
    icon: '☾',
    flavor: 'Recovery is not idleness.',
    activityId: 'sleepTracking',
    unit: 'min',
    defaultTarget: 480,
    minutesPerUnit: 1,
    tier: 'T1',
    schedule: DAILY,
  },
  {
    id: 'clean-fuel',
    name: 'Clean Fuel',
    icon: '❖',
    flavor: 'You are built from what you accept.',
    activityId: 'dietHealthy',
    unit: 'sessions',
    defaultTarget: 3,
    minutesPerUnit: 20,
    tier: 'T1',
    schedule: DAILY,
  },
];

export function habitFromSeed(seed: HabitSeed, now = new Date()): Habit {
  return {
    id: seed.id,
    name: seed.name,
    icon: seed.icon,
    flavor: seed.flavor,
    activityId: seed.activityId,
    unit: seed.unit,
    defaultTarget: seed.defaultTarget,
    minutesPerUnit: seed.minutesPerUnit,
    tier: seed.tier,
    schedule: seed.schedule,
    isCustom: false,
    archived: false,
    createdAt: now.toISOString(),
  };
}

export function starterHabits(now = new Date()): Habit[] {
  return HABIT_LIBRARY.filter((h) => h.starter).map((h) => habitFromSeed(h, now));
}

// ─────────────────────────────────────────────────────────────
// Archetypes — chosen during onboarding.
// ─────────────────────────────────────────────────────────────

export type ArchetypeDef = {
  id: ArchetypeId;
  name: string;
  tagline: string;
  /** Small bonus applied to starting stats, in points. */
  bonus: Partial<Record<'STR' | 'AGI' | 'END' | 'INT' | 'FOC' | 'CHR', number>>;
  color: string;
  icon: string;
};

export const ARCHETYPES: ArchetypeDef[] = [
  {
    id: 'monarch',
    name: 'Monarch',
    tagline: 'Power taken, never given.',
    bonus: { STR: 3, END: 2 },
    color: '#FF4B4B',
    icon: '♛',
  },
  {
    id: 'sage',
    name: 'Sage',
    tagline: 'The mind is the first weapon.',
    bonus: { INT: 3, FOC: 2 },
    color: '#FFB84B',
    icon: '◈',
  },
  {
    id: 'ranger',
    name: 'Ranger',
    tagline: 'Move first. Move last.',
    bonus: { AGI: 3, END: 2 },
    color: '#4BD9FF',
    icon: '➶',
  },
  {
    id: 'sentinel',
    name: 'Sentinel',
    tagline: 'What endures, wins.',
    bonus: { END: 3, FOC: 2 },
    color: '#4BFF7E',
    icon: '⛨',
  },
];

export function archetypeById(id: ArchetypeId): ArchetypeDef {
  return ARCHETYPES.find((a) => a.id === id) ?? ARCHETYPES[0];
}

// ─────────────────────────────────────────────────────────────
// Fresh state
// ─────────────────────────────────────────────────────────────

export const DEFAULT_SETTINGS: Settings = {
  notificationsEnabled: true,
  dailyReminderHour: 20,
  dailyReminderMinute: 0,
  degradationWarningsEnabled: true,
  levelUpAnimationsEnabled: true,
  hapticFeedbackEnabled: true,
  relaxedWeekendMode: false,
  enabledActivities: [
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
  ],
  endOfDayReminderEnabled: true,
  endOfDayHour: 21,
};

export const DEFAULT_ENTITLEMENT: Entitlement = { plan: 'free' };

/** The 66-day arc the Home screen counts against. */
export const JOURNEY_LENGTH_DAYS = 66;

export function createPlayer(name = 'Hunter', now = new Date()): Player {
  const iso = now.toISOString();
  return {
    id: `player_${now.getTime()}`,
    name,
    level: 1,
    currentExp: 0,
    stats: createBaseStats(),
    unallocatedPoints: 0,
    createdAt: iso,
    lastActive: iso,
    hasCompletedOnboarding: false,
    lastActivityDates: {},
    archetype: 'monarch',
    sigilColor: '#B341FF',
    coins: 0,
    journeyStart: iso,
    journeyLengthDays: JOURNEY_LENGTH_DAYS,
  };
}

import type { ActivityId } from './activities';
import type { UnlockedAchievement } from './achievements';
import type { LastActivityDates } from './degradation';
import type { StatKey, Stats } from './stats';

/** ISO-8601 instant. Stored as a string so the whole state is JSON-serialisable. */
export type ISODate = string;

/** `YYYY-MM-DD` in local time — the key quests and reflections are bucketed by. */
export type DayKey = string;

// ─────────────────────────────────────────────────────────────
// Player
// ─────────────────────────────────────────────────────────────

export type Player = {
  id: string;
  name: string;
  level: number;
  currentExp: number;
  stats: Stats;
  /** Points earned at level-up and not yet spent on the Character screen. */
  unallocatedPoints: number;
  createdAt: ISODate;
  lastActive: ISODate;
  hasCompletedOnboarding: boolean;
  lastActivityDates: LastActivityDates;
  /** Chosen during onboarding; tints the avatar sigil and the System's voice. */
  archetype: ArchetypeId;
  /** Cosmetic sigil colour, unlockable on the Character screen. */
  sigilColor: string;
  /** In-app currency shown in the header. Earned by completing quests. */
  coins: number;
  /** The 66-day arc the Home screen counts against. */
  journeyStart: ISODate;
  journeyLengthDays: number;
};

export const ARCHETYPE_IDS = ['monarch', 'sage', 'ranger', 'sentinel'] as const;
export type ArchetypeId = (typeof ARCHETYPE_IDS)[number];

// ─────────────────────────────────────────────────────────────
// Activity log
// ─────────────────────────────────────────────────────────────

export type ActivityLog = {
  id: string;
  activityId: ActivityId;
  /** The habit this was logged against, when it came from a quest. */
  habitId?: string;
  /** The quest this advanced, so deleting the log can roll that progress back. */
  questId?: string;
  /** Amount in the habit's own unit (reps, pages, km …), when logged via a quest. */
  units?: number;
  durationMinutes: number;
  timestamp: ISODate;
  statGains: Partial<Record<StatKey, number>>;
  expGained: number;
  notes?: string;
};

// ─────────────────────────────────────────────────────────────
// Habits & quests
//
// A Habit is a thing the player has chosen to track. A Quest is one day's
// instance of a habit, with a target. Logging progress on a quest writes an
// ActivityLog against the habit's underlying activity, so all v1 mechanics
// (EXP, stat gains, degradation timers) keep working unchanged.
// ─────────────────────────────────────────────────────────────

export type QuestTier = 'T1' | 'T2' | 'T3';

export const UNITS = ['min', 'reps', 'pages', 'sets', 'sessions', 'km'] as const;
export type Unit = (typeof UNITS)[number];

export type Habit = {
  id: string;
  /** Display name, e.g. "Forge of Iron". */
  name: string;
  icon: string;
  /** Italic flavour line shown on the quest card. */
  flavor: string;
  /** The mechanic this feeds — determines stat gains and EXP. */
  activityId: ActivityId;
  unit: Unit;
  defaultTarget: number;
  /**
   * How many minutes of the underlying activity one unit represents.
   * `min`-based habits use 1; rep- or page-based habits scale up.
   */
  minutesPerUnit: number;
  tier: QuestTier;
  /** Which days of the week this habit is scheduled (0 = Sunday). */
  schedule: number[];
  isCustom: boolean;
  archived: boolean;
  createdAt: ISODate;
  /**
   * Custom habits pick their own stats and XP rate on the create form instead of
   * inheriting the underlying activity's table. `activityId` still decides which
   * degradation category the habit feeds.
   */
  primaryStat?: StatKey;
  secondaryStat?: StatKey | null;
  /** XP granted per completed log, custom habits only. */
  baseXp?: number;
};

/** The create form's segmented tier control. */
export const TIER_OPTIONS = [
  { id: 'micro', tier: 'T1' as QuestTier, label: 'Micro', sub: 'low effort' },
  { id: 'std', tier: 'T2' as QuestTier, label: 'Standard', sub: 'daily set' },
  { id: 'heavy', tier: 'T3' as QuestTier, label: 'Heavy', sub: 'commit' },
] as const;

export type Quest = {
  id: string;
  habitId: string;
  date: DayKey;
  target: number;
  actual: number;
  completed: boolean;
  completedAt?: ISODate;
};

// ─────────────────────────────────────────────────────────────
// The System (coach) & reflections
// ─────────────────────────────────────────────────────────────

export type CoachRole = 'system' | 'player';

export type CoachMessage = {
  id: string;
  role: CoachRole;
  text: string;
  timestamp: ISODate;
  /** Set while a System reply is streaming in. */
  pending?: boolean;
  /** Set when the reply failed, so the UI can offer a retry. */
  error?: string;
};

export type Reflection = {
  date: DayKey;
  /** 1–5 self-rating of the day. */
  rating: number;
  note: string;
  /** Quest ids completed that day, snapshotted at reflection time. */
  completedQuestIds: string[];
  createdAt: ISODate;
};

// ─────────────────────────────────────────────────────────────
// Settings
// ─────────────────────────────────────────────────────────────

export type Settings = {
  notificationsEnabled: boolean;
  dailyReminderHour: number;
  dailyReminderMinute: number;
  degradationWarningsEnabled: boolean;
  levelUpAnimationsEnabled: boolean;
  hapticFeedbackEnabled: boolean;
  /** Degradation counts weekdays only. */
  relaxedWeekendMode: boolean;
  /** Which built-in activities appear in the log sheet. */
  enabledActivities: ActivityId[];
  endOfDayReminderEnabled: boolean;
  endOfDayHour: number;
  lastBackupDate?: ISODate;
};

// ─────────────────────────────────────────────────────────────
// Entitlement (paywall)
// ─────────────────────────────────────────────────────────────

export type PlanId = 'free' | 'monthly' | 'annual' | 'lifetime';

export type Entitlement = {
  plan: PlanId;
  /** Null for `free` and `lifetime`. */
  renewsAt?: ISODate;
  purchasedAt?: ISODate;
};

// ─────────────────────────────────────────────────────────────
// Results returned by the engine
// ─────────────────────────────────────────────────────────────

export type LogResult = {
  ok: boolean;
  error?: string;
  log?: ActivityLog;
  leveledUp: boolean;
  levelsGained: number;
  newLevel: number;
  statGains: Partial<Record<StatKey, number>>;
  expGained: number;
  unlockedAchievements: UnlockedAchievement[];
  questCompleted?: Quest;
};

export type GainPreview = {
  activityId: ActivityId;
  durationMinutes: number;
  statGains: Partial<Record<StatKey, number>>;
  expGained: number;
  isValid: boolean;
  error?: string;
};

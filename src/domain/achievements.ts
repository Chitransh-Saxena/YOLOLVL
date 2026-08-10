import { ACTIVITIES, type ActivityId } from './activities';
import type { ActivityLog } from './types';

/**
 * The twelve achievements carried over from v1.
 *
 * v1 shipped this engine but never called it from any screen, so nothing ever
 * unlocked. Here it runs after every log — see `checkUnlocks`.
 */

export const ACHIEVEMENT_IDS = [
  'firstActivity',
  'streak7Days',
  'streak30Days',
  'level5Reached',
  'level10Reached',
  'level25Reached',
  'totalActivities50',
  'totalActivities100',
  'totalActivities500',
  'workoutWarrior',
  'studyScholar',
  'wellRounded',
] as const;

export type AchievementId = (typeof ACHIEVEMENT_IDS)[number];

/** 1 = common … 5 = legendary. Drives the card's border and glow. */
export type Rarity = 1 | 2 | 3 | 4 | 5;

export const RARITY_NAMES: Record<Rarity, string> = {
  1: 'Common',
  2: 'Uncommon',
  3: 'Rare',
  4: 'Epic',
  5: 'Legendary',
};

export const RARITY_COLORS: Record<Rarity, string> = {
  1: '#6B6B7A',
  2: '#4BD9FF',
  3: '#B341FF',
  4: '#FF6FD8',
  5: '#FFB84B',
};

export type AchievementDef = {
  id: AchievementId;
  title: string;
  description: string;
  target: number;
  icon: string;
  color: string;
  rarity: Rarity;
  unlockMessage: string;
};

export const ACHIEVEMENTS: Record<AchievementId, AchievementDef> = {
  firstActivity: {
    id: 'firstActivity',
    title: 'First Steps',
    description: 'Log your first activity',
    target: 1,
    icon: '▶',
    color: '#4CAF50',
    rarity: 1,
    unlockMessage: 'Congratulations on logging your first activity!',
  },
  streak7Days: {
    id: 'streak7Days',
    title: 'Week Warrior',
    description: 'Maintain a 7-day activity streak',
    target: 7,
    icon: '🔥',
    color: '#FF9800',
    rarity: 2,
    unlockMessage: "Amazing! You've maintained a 7-day streak!",
  },
  streak30Days: {
    id: 'streak30Days',
    title: 'Monthly Master',
    description: 'Maintain a 30-day activity streak',
    target: 30,
    icon: '🌟',
    color: '#FF5722',
    rarity: 4,
    unlockMessage: 'Incredible! 30 days of consistency!',
  },
  level5Reached: {
    id: 'level5Reached',
    title: 'Rising Star',
    description: 'Reach Level 5',
    target: 5,
    icon: '★',
    color: '#2196F3',
    rarity: 2,
    unlockMessage: "You've reached Level 5! Keep growing!",
  },
  level10Reached: {
    id: 'level10Reached',
    title: 'Dedicated Leveler',
    description: 'Reach Level 10',
    target: 10,
    icon: '☆',
    color: '#3F51B5',
    rarity: 3,
    unlockMessage: "Level 10 achieved! You're getting stronger!",
  },
  level25Reached: {
    id: 'level25Reached',
    title: 'Elite Hunter',
    description: 'Reach Level 25',
    target: 25,
    icon: '✵',
    color: '#9C27B0',
    rarity: 4,
    unlockMessage: "Level 25! You're becoming elite!",
  },
  totalActivities50: {
    id: 'totalActivities50',
    title: 'Active Lifestyle',
    description: 'Log 50 total activities',
    target: 50,
    icon: '↗',
    color: '#009688',
    rarity: 2,
    unlockMessage: "50 activities logged! You're building great habits!",
  },
  totalActivities100: {
    id: 'totalActivities100',
    title: 'Consistency King',
    description: 'Log 100 total activities',
    target: 100,
    icon: '📈',
    color: '#607D8B',
    rarity: 3,
    unlockMessage: '100 activities! Your consistency is paying off!',
  },
  totalActivities500: {
    id: 'totalActivities500',
    title: 'Legendary Grinder',
    description: 'Log 500 total activities',
    target: 500,
    icon: '⧗',
    color: '#FFD700',
    rarity: 5,
    unlockMessage: "500 activities! You're a true legend!",
  },
  workoutWarrior: {
    id: 'workoutWarrior',
    title: 'Workout Warrior',
    description: 'Log 25 workout activities',
    target: 25,
    icon: '⚔',
    color: '#E74C3C',
    rarity: 3,
    unlockMessage: 'Workout Warrior unlocked! Your fitness journey is strong!',
  },
  studyScholar: {
    id: 'studyScholar',
    title: 'Study Scholar',
    description: 'Log 25 study activities',
    target: 25,
    icon: '📖',
    color: '#3498DB',
    rarity: 3,
    unlockMessage: 'Study Scholar achieved! Knowledge is power!',
  },
  wellRounded: {
    id: 'wellRounded',
    title: 'Well Rounded',
    description: 'Log at least 5 activities of each type',
    target: 5,
    icon: '⚖',
    color: '#1ABC9C',
    rarity: 4,
    unlockMessage: "Well Rounded! You're developing in all areas!",
  },
};

export const ACHIEVEMENT_LIST: AchievementDef[] = ACHIEVEMENT_IDS.map((id) => ACHIEVEMENTS[id]);

export type UnlockedAchievement = {
  id: AchievementId;
  unlockedAt: string;
  /** The metric value at unlock time, for display on the card. */
  value: number;
};

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

/**
 * Consecutive days with at least one activity, counting back from today.
 * A streak survives if the most recent activity was today *or* yesterday.
 */
export function currentStreak(logs: ActivityLog[], now = new Date()): number {
  if (logs.length === 0) return 0;

  const days = new Set(logs.map((l) => startOfDay(new Date(l.timestamp)).getTime()));
  const today = startOfDay(now).getTime();
  const yesterday = today - 86_400_000;

  if (!days.has(today) && !days.has(yesterday)) return 0;

  let streak = 0;
  let cursor = days.has(today) ? today : yesterday;
  while (days.has(cursor)) {
    streak += 1;
    cursor -= 86_400_000;
  }
  return streak;
}

export type AchievementMetrics = {
  level: number;
  logs: ActivityLog[];
};

/** Current progress value for one achievement's metric. */
export function metricValue(id: AchievementId, { level, logs }: AchievementMetrics): number {
  switch (id) {
    case 'firstActivity':
      return logs.length > 0 ? 1 : 0;
    case 'streak7Days':
    case 'streak30Days':
      return currentStreak(logs);
    case 'level5Reached':
    case 'level10Reached':
    case 'level25Reached':
      return level;
    case 'totalActivities50':
    case 'totalActivities100':
    case 'totalActivities500':
      return logs.length;
    case 'workoutWarrior':
      return logs.filter((l) => ACTIVITIES[l.activityId]?.category === 'workout').length;
    case 'studyScholar':
      return logs.filter((l) => ACTIVITIES[l.activityId]?.category === 'study').length;
    case 'wellRounded': {
      // Minimum count across the activity types that appear at least once.
      const counts = new Map<ActivityId, number>();
      for (const l of logs) counts.set(l.activityId, (counts.get(l.activityId) ?? 0) + 1);
      if (counts.size === 0) return 0;
      return Math.min(...counts.values());
    }
  }
}

export type AchievementProgress = {
  def: AchievementDef;
  currentValue: number;
  progress: number;
  isUnlocked: boolean;
  unlockedAt?: string;
};

export function achievementProgress(
  metrics: AchievementMetrics,
  unlocked: UnlockedAchievement[]
): AchievementProgress[] {
  const byId = new Map(unlocked.map((u) => [u.id, u]));
  return ACHIEVEMENT_LIST.map((def) => {
    const record = byId.get(def.id);
    const currentValue = record ? record.value : metricValue(def.id, metrics);
    return {
      def,
      currentValue,
      progress: record ? 1 : Math.min(1, Math.max(0, currentValue / def.target)),
      isUnlocked: Boolean(record),
      unlockedAt: record?.unlockedAt,
    };
  });
}

/** Achievements that just crossed their target. Caller persists the result. */
export function checkUnlocks(
  metrics: AchievementMetrics,
  unlocked: UnlockedAchievement[],
  now = new Date()
): UnlockedAchievement[] {
  const already = new Set(unlocked.map((u) => u.id));
  const newly: UnlockedAchievement[] = [];

  for (const def of ACHIEVEMENT_LIST) {
    if (already.has(def.id)) continue;
    const value = metricValue(def.id, metrics);
    if (value >= def.target) {
      newly.push({ id: def.id, unlockedAt: now.toISOString(), value });
    }
  }

  return newly;
}

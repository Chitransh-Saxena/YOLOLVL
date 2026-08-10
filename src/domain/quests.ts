import { ACTIVITIES, calculateExpGain, calculateStatGains } from './activities';
import { dayKey } from './dates';
import type { StatKey } from './stats';
import type { DayKey, Habit, Quest, Unit } from './types';

/** Minutes of the underlying activity that `units` of this habit represent. */
export function unitsToMinutes(habit: Habit, units: number): number {
  const def = ACTIVITIES[habit.activityId];
  // Fixed activities ignore duration entirely, so any positive log counts once.
  if (def.isFixed) return units > 0 ? 1 : 0;
  return Math.max(0, Math.round(units * habit.minutesPerUnit));
}

/** What completing this quest's full target would grant. */
export function questRewards(
  habit: Habit,
  target: number
): { statGains: Partial<Record<StatKey, number>>; exp: number } {
  const minutes = unitsToMinutes(habit, target);
  return {
    statGains: calculateStatGains(habit.activityId, minutes),
    exp: calculateExpGain(habit.activityId, minutes),
  };
}

/** Coins awarded for finishing a quest, scaled by tier. */
export function questCoinReward(habit: Habit): number {
  return habit.tier === 'T3' ? 5 : habit.tier === 'T2' ? 3 : 2;
}

export function questId(habitId: string, date: DayKey): string {
  return `${date}:${habitId}`;
}

/** Habits scheduled for the weekday of `date`. */
export function habitsScheduledOn(habits: Habit[], date: Date): Habit[] {
  const weekday = date.getDay();
  return habits.filter((h) => !h.archived && h.schedule.includes(weekday));
}

/**
 * Quests for `date`, creating any that don't exist yet.
 * Returns the full quest list (existing + newly created) so callers can persist
 * it in one write.
 */
export function ensureQuestsForDate(
  quests: Quest[],
  habits: Habit[],
  date: Date = new Date()
): { quests: Quest[]; created: Quest[] } {
  const key = dayKey(date);
  const existing = new Set(quests.filter((q) => q.date === key).map((q) => q.habitId));

  const created: Quest[] = habitsScheduledOn(habits, date)
    .filter((h) => !existing.has(h.id))
    .map((h) => ({
      id: questId(h.id, key),
      habitId: h.id,
      date: key,
      target: h.defaultTarget,
      actual: 0,
      completed: false,
    }));

  return { quests: created.length ? [...quests, ...created] : quests, created };
}

export function questsForDate(quests: Quest[], date: Date | DayKey = new Date()): Quest[] {
  const key = typeof date === 'string' ? date : dayKey(date);
  return quests.filter((q) => q.date === key);
}

export function completedCount(quests: Quest[]): number {
  return quests.filter((q) => q.completed).length;
}

/** `min` and `km` are already unitless plurals; the rest drop the `s` at one. */
const INVARIANT_UNITS = new Set<Unit>(['min', 'km']);

export function unitLabel(unit: Unit, count: number): string {
  if (count === 1 && !INVARIANT_UNITS.has(unit)) return unit.replace(/s$/, '');
  return unit;
}

/** `1 day` / `3 days` — the generic count-plus-noun formatter. */
export function plural(count: number, singular: string, pluralForm = `${singular}s`): string {
  return count === 1 ? singular : pluralForm;
}

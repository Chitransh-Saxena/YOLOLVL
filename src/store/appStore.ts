import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { ACTIVITIES, calculateExpGain, calculateStatGains, type ActivityId } from '@/domain/activities';
import { checkUnlocks, type UnlockedAchievement } from '@/domain/achievements';
import { dayKey } from '@/domain/dates';
import {
  ARCHETYPES,
  DEFAULT_ENTITLEMENT,
  DEFAULT_SETTINGS,
  HABIT_LIBRARY,
  createPlayer,
  habitFromSeed,
  starterHabits,
} from '@/domain/defaults';
import { applyDecay, calculateDecay, decayWarnings } from '@/domain/degradation';
import { addExp, subtractExp } from '@/domain/progression';
import { ensureQuestsForDate, questCoinReward, unitsToMinutes } from '@/domain/quests';
import { STAT_KEYS, addStatGains, type StatKey } from '@/domain/stats';
import type {
  ActivityLog,
  ArchetypeId,
  CoachMessage,
  DayKey,
  Entitlement,
  GainPreview,
  Habit,
  LogResult,
  PlanId,
  Player,
  Quest,
  Reflection,
  Settings,
} from '@/domain/types';

/** Bump when the persisted shape changes in a way old data can't satisfy. */
const STORE_VERSION = 1;
const STORAGE_KEY = 'yololvl.state.v1';

/** Sits on the store until the level-up cinematic has been shown. */
export type PendingLevelUp = {
  fromLevel: number;
  toLevel: number;
  levelsGained: number;
  pointsAwarded: number;
};

/** Points granted per level, spendable on the Character screen. */
export const POINTS_PER_LEVEL = 3;

export type AppState = {
  player: Player;
  logs: ActivityLog[];
  habits: Habit[];
  quests: Quest[];
  achievements: UnlockedAchievement[];
  coachMessages: CoachMessage[];
  reflections: Reflection[];
  settings: Settings;
  entitlement: Entitlement;

  // Transient — never persisted.
  hydrated: boolean;
  pendingLevelUp: PendingLevelUp | null;
  recentUnlocks: UnlockedAchievement[];
  lastDecayCheck: string | null;
};

export type AppActions = {
  // lifecycle
  markHydrated: () => void;
  bootstrap: () => void;
  resetAll: () => void;

  // onboarding
  completeOnboarding: (input: {
    name: string;
    archetype: ArchetypeId;
    startingStats: Partial<Record<StatKey, number>>;
    habitIds: string[];
  }) => void;
  skipOnboarding: () => void;

  // logging
  previewGains: (activityId: ActivityId, durationMinutes: number) => GainPreview;
  logActivity: (input: {
    activityId: ActivityId;
    durationMinutes: number;
    notes?: string;
    habitId?: string;
    questId?: string;
    units?: number;
  }) => LogResult;
  logQuestProgress: (questId: string, units: number, note?: string) => LogResult;
  deleteLog: (logId: string) => void;

  // quests & habits
  ensureTodaysQuests: () => void;
  addHabitFromLibrary: (seedId: string) => void;
  createCustomHabit: (habit: Omit<Habit, 'id' | 'createdAt' | 'isCustom' | 'archived'>) => Habit;
  updateHabit: (habitId: string, patch: Partial<Habit>) => void;
  removeHabit: (habitId: string) => void;

  // character
  allocatePoint: (stat: StatKey) => void;
  setSigilColor: (color: string) => void;
  renamePlayer: (name: string) => void;

  // system / coach
  appendCoachMessage: (message: CoachMessage) => void;
  updateCoachMessage: (id: string, patch: Partial<CoachMessage>) => void;
  clearCoachThread: () => void;

  // reflection
  saveReflection: (reflection: Reflection) => void;

  // settings & entitlement
  updateSettings: (patch: Partial<Settings>) => void;
  setEntitlement: (plan: PlanId) => void;

  // degradation
  applyPendingDecay: () => { applied: Partial<Record<StatKey, number>>; warnings: ReturnType<typeof decayWarnings> };

  // cinematics
  consumeLevelUp: () => void;
  consumeUnlocks: () => void;

  // backup
  exportState: () => string;
  importState: (json: string) => { ok: boolean; error?: string };
};

export type AppStore = AppState & AppActions;

function freshState(): AppState {
  return {
    player: createPlayer(),
    logs: [],
    habits: [],
    quests: [],
    achievements: [],
    coachMessages: [],
    reflections: [],
    settings: DEFAULT_SETTINGS,
    entitlement: DEFAULT_ENTITLEMENT,
    hydrated: false,
    pendingLevelUp: null,
    recentUnlocks: [],
    lastDecayCheck: null,
  };
}

function makeId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      ...freshState(),

      // ─────────────────────────────────────────────────────────
      // Lifecycle
      // ─────────────────────────────────────────────────────────

      markHydrated: () => set({ hydrated: true }),

      bootstrap: () => {
        const { player } = get();
        if (!player.hasCompletedOnboarding) return;
        get().applyPendingDecay();
        get().ensureTodaysQuests();
        set((s) => ({ player: { ...s.player, lastActive: new Date().toISOString() } }));
      },

      resetAll: () => set({ ...freshState(), hydrated: true }),

      // ─────────────────────────────────────────────────────────
      // Onboarding
      // ─────────────────────────────────────────────────────────

      completeOnboarding: ({ name, archetype, startingStats, habitIds }) =>
        set((s) => {
          const now = new Date();
          const arch = ARCHETYPES.find((a) => a.id === archetype) ?? ARCHETYPES[0];

          const stats = { ...s.player.stats };
          for (const key of STAT_KEYS) {
            stats[key] = (startingStats[key] ?? 0) + (arch.bonus[key] ?? 0);
          }

          const chosen = habitIds.length
            ? HABIT_LIBRARY.filter((h) => habitIds.includes(h.id)).map((h) => habitFromSeed(h, now))
            : starterHabits(now);

          const player: Player = {
            ...s.player,
            name: name.trim() || 'Hunter',
            archetype,
            sigilColor: arch.color,
            stats,
            hasCompletedOnboarding: true,
            journeyStart: now.toISOString(),
            lastActive: now.toISOString(),
          };

          const { quests } = ensureQuestsForDate(s.quests, chosen, now);

          return { player, habits: chosen, quests };
        }),

      skipOnboarding: () =>
        set((s) => {
          const now = new Date();
          const habits = starterHabits(now);
          const { quests } = ensureQuestsForDate(s.quests, habits, now);
          return {
            player: {
              ...s.player,
              hasCompletedOnboarding: true,
              journeyStart: now.toISOString(),
            },
            habits,
            quests,
          };
        }),

      // ─────────────────────────────────────────────────────────
      // Logging
      // ─────────────────────────────────────────────────────────

      previewGains: (activityId, durationMinutes) => {
        if (durationMinutes <= 0 && !ACTIVITIES[activityId].isFixed) {
          return {
            activityId,
            durationMinutes: 0,
            statGains: {},
            expGained: 0,
            isValid: false,
            error: 'Duration must be greater than 0 minutes',
          };
        }
        if (durationMinutes > 1440) {
          return {
            activityId,
            durationMinutes,
            statGains: {},
            expGained: 0,
            isValid: false,
            error: 'Duration cannot exceed 24 hours (1440 minutes)',
          };
        }
        return {
          activityId,
          durationMinutes,
          statGains: calculateStatGains(activityId, durationMinutes),
          expGained: calculateExpGain(activityId, durationMinutes),
          isValid: true,
        };
      },

      logActivity: ({ activityId, durationMinutes, notes, habitId, questId, units }) => {
        const state = get();
        const def = ACTIVITIES[activityId];

        if (durationMinutes <= 0 && !def.isFixed) {
          return emptyResult(state.player.level, 'Duration must be greater than 0 minutes');
        }
        if (durationMinutes > 1440) {
          return emptyResult(state.player.level, 'Duration cannot exceed 24 hours (1440 minutes)');
        }

        const now = new Date();
        const habit = habitId ? state.habits.find((h) => h.id === habitId) : undefined;

        // Custom habits carry their own stat mapping and XP rate.
        const statGains =
          habit?.isCustom && habit.primaryStat
            ? customGains(habit, units ?? durationMinutes)
            : calculateStatGains(activityId, durationMinutes);
        const expGained =
          habit?.isCustom && habit.baseXp !== undefined
            ? habit.baseXp
            : calculateExpGain(activityId, durationMinutes);

        const log: ActivityLog = {
          id: makeId('log'),
          activityId,
          habitId,
          questId,
          units,
          durationMinutes,
          timestamp: now.toISOString(),
          statGains,
          expGained,
          notes: notes?.trim() || undefined,
        };

        const fromLevel = state.player.level;
        const levelResult = addExp(state.player.level, state.player.currentExp, expGained);
        const pointsAwarded = levelResult.levelsGained * POINTS_PER_LEVEL;

        // Advance the quest, if this log came from one.
        let questCompleted: Quest | undefined;
        let coinsEarned = 0;
        const quests = questId
          ? state.quests.map((q) => {
              if (q.id !== questId) return q;
              const actual = q.actual + (units ?? durationMinutes);
              const completed = actual >= q.target;
              const justCompleted = completed && !q.completed;
              const next: Quest = {
                ...q,
                actual,
                completed,
                completedAt: justCompleted ? now.toISOString() : q.completedAt,
              };
              if (justCompleted) {
                questCompleted = next;
                if (habit) coinsEarned = questCoinReward(habit);
              }
              return next;
            })
          : state.quests;

        const logs = [log, ...state.logs];

        const player: Player = {
          ...state.player,
          level: levelResult.newLevel,
          currentExp: levelResult.remainingExp,
          stats: addStatGains(state.player.stats, statGains),
          unallocatedPoints: state.player.unallocatedPoints + pointsAwarded,
          coins: state.player.coins + coinsEarned,
          lastActive: now.toISOString(),
          lastActivityDates: { ...state.player.lastActivityDates, [activityId]: now.toISOString() },
        };

        const unlocked = checkUnlocks({ level: player.level, logs }, state.achievements, now);

        set({
          logs,
          quests,
          player,
          achievements: unlocked.length ? [...state.achievements, ...unlocked] : state.achievements,
          recentUnlocks: unlocked.length ? [...state.recentUnlocks, ...unlocked] : state.recentUnlocks,
          pendingLevelUp: levelResult.leveledUp
            ? {
                fromLevel,
                toLevel: levelResult.newLevel,
                levelsGained: levelResult.levelsGained,
                pointsAwarded,
              }
            : state.pendingLevelUp,
        });

        return {
          ok: true,
          log,
          leveledUp: levelResult.leveledUp,
          levelsGained: levelResult.levelsGained,
          newLevel: levelResult.newLevel,
          statGains,
          expGained,
          unlockedAchievements: unlocked,
          questCompleted,
        };
      },

      logQuestProgress: (questId, units, note) => {
        const state = get();
        const quest = state.quests.find((q) => q.id === questId);
        if (!quest) return emptyResult(state.player.level, 'Quest not found');

        const habit = state.habits.find((h) => h.id === quest.habitId);
        if (!habit) return emptyResult(state.player.level, 'Habit not found');

        return get().logActivity({
          activityId: habit.activityId,
          durationMinutes: unitsToMinutes(habit, units),
          notes: note,
          habitId: habit.id,
          questId,
          units,
        });
      },

      deleteLog: (logId) =>
        set((s) => {
          const log = s.logs.find((l) => l.id === logId);
          if (!log) return s;

          // Undo everything the log granted, so deleting from history cannot be
          // used to farm levels: stats, EXP (stepping back down levels), and the
          // quest progress it contributed.
          const stats = { ...s.player.stats };
          for (const [stat, gain] of Object.entries(log.statGains) as [StatKey, number][]) {
            stats[stat] = Math.max(0, stats[stat] - gain);
          }

          const { level, currentExp } = subtractExp(s.player.level, s.player.currentExp, log.expGained);

          const quests = log.questId
            ? s.quests.map((q) => {
                if (q.id !== log.questId) return q;
                const actual = Math.max(0, q.actual - (log.units ?? log.durationMinutes));
                return {
                  ...q,
                  actual,
                  completed: actual >= q.target,
                  completedAt: actual >= q.target ? q.completedAt : undefined,
                };
              })
            : s.quests;

          return {
            logs: s.logs.filter((l) => l.id !== logId),
            quests,
            player: { ...s.player, stats, level, currentExp },
          };
        }),

      // ─────────────────────────────────────────────────────────
      // Quests & habits
      // ─────────────────────────────────────────────────────────

      ensureTodaysQuests: () =>
        set((s) => {
          const { quests } = ensureQuestsForDate(s.quests, s.habits, new Date());
          return quests === s.quests ? s : { quests };
        }),

      addHabitFromLibrary: (seedId) =>
        set((s) => {
          if (s.habits.some((h) => h.id === seedId)) return s;
          const seed = HABIT_LIBRARY.find((h) => h.id === seedId);
          if (!seed) return s;
          const habits = [...s.habits, habitFromSeed(seed)];
          const { quests } = ensureQuestsForDate(s.quests, habits, new Date());
          return { habits, quests };
        }),

      createCustomHabit: (input) => {
        const habit: Habit = {
          ...input,
          id: makeId('habit'),
          isCustom: true,
          archived: false,
          createdAt: new Date().toISOString(),
        };
        set((s) => {
          const habits = [...s.habits, habit];
          const { quests } = ensureQuestsForDate(s.quests, habits, new Date());
          return { habits, quests };
        });
        return habit;
      },

      updateHabit: (habitId, patch) =>
        set((s) => ({
          habits: s.habits.map((h) => (h.id === habitId ? { ...h, ...patch } : h)),
        })),

      removeHabit: (habitId) =>
        set((s) => ({
          habits: s.habits.filter((h) => h.id !== habitId),
          quests: s.quests.filter((q) => q.habitId !== habitId || q.actual > 0),
        })),

      // ─────────────────────────────────────────────────────────
      // Character
      // ─────────────────────────────────────────────────────────

      allocatePoint: (stat) =>
        set((s) => {
          if (s.player.unallocatedPoints <= 0) return s;
          return {
            player: {
              ...s.player,
              unallocatedPoints: s.player.unallocatedPoints - 1,
              stats: { ...s.player.stats, [stat]: s.player.stats[stat] + 1 },
            },
          };
        }),

      setSigilColor: (color) => set((s) => ({ player: { ...s.player, sigilColor: color } })),

      renamePlayer: (name) =>
        set((s) => ({ player: { ...s.player, name: name.trim() || s.player.name } })),

      // ─────────────────────────────────────────────────────────
      // Coach
      // ─────────────────────────────────────────────────────────

      appendCoachMessage: (message) => set((s) => ({ coachMessages: [...s.coachMessages, message] })),

      updateCoachMessage: (id, patch) =>
        set((s) => ({
          coachMessages: s.coachMessages.map((m) => (m.id === id ? { ...m, ...patch } : m)),
        })),

      clearCoachThread: () => set({ coachMessages: [] }),

      // ─────────────────────────────────────────────────────────
      // Reflection
      // ─────────────────────────────────────────────────────────

      saveReflection: (reflection) =>
        set((s) => ({
          reflections: [
            ...s.reflections.filter((r) => r.date !== reflection.date),
            reflection,
          ].sort((a, b) => a.date.localeCompare(b.date)),
        })),

      // ─────────────────────────────────────────────────────────
      // Settings & entitlement
      // ─────────────────────────────────────────────────────────

      updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),

      setEntitlement: (plan) =>
        set(() => ({
          entitlement: {
            plan,
            purchasedAt: new Date().toISOString(),
            renewsAt:
              plan === 'monthly'
                ? new Date(Date.now() + 30 * 86_400_000).toISOString()
                : plan === 'annual'
                  ? new Date(Date.now() + 365 * 86_400_000).toISOString()
                  : undefined,
          },
        })),

      // ─────────────────────────────────────────────────────────
      // Degradation
      // ─────────────────────────────────────────────────────────

      applyPendingDecay: () => {
        const state = get();
        const now = new Date();
        const today = dayKey(now);

        const warnings = decayWarnings(
          state.player.lastActivityDates,
          now,
          state.settings.relaxedWeekendMode
        );

        // Once per day at most — v1 re-applied on every resume, which double-charged.
        if (state.lastDecayCheck === today) return { applied: {}, warnings };

        const applied = calculateDecay(
          state.player.lastActivityDates,
          now,
          state.settings.relaxedWeekendMode
        );

        set({
          lastDecayCheck: today,
          player: Object.keys(applied).length
            ? { ...state.player, stats: applyDecay(state.player.stats, applied) }
            : state.player,
        });

        return { applied, warnings };
      },

      // ─────────────────────────────────────────────────────────
      // Cinematics
      // ─────────────────────────────────────────────────────────

      consumeLevelUp: () => set({ pendingLevelUp: null }),
      consumeUnlocks: () => set({ recentUnlocks: [] }),

      // ─────────────────────────────────────────────────────────
      // Backup
      // ─────────────────────────────────────────────────────────

      exportState: () => {
        const s = get();
        return JSON.stringify(
          {
            version: STORE_VERSION,
            exportedAt: new Date().toISOString(),
            app: 'yololvl',
            data: {
              player: s.player,
              logs: s.logs,
              habits: s.habits,
              quests: s.quests,
              achievements: s.achievements,
              reflections: s.reflections,
              coachMessages: s.coachMessages,
              settings: s.settings,
              entitlement: s.entitlement,
            },
          },
          null,
          2
        );
      },

      importState: (json) => {
        try {
          const parsed = JSON.parse(json) as {
            app?: string;
            version?: number;
            data?: Partial<AppState>;
          };
          if (parsed.app !== 'yololvl' || !parsed.data) {
            return { ok: false, error: 'Not a YoLvL backup file.' };
          }
          const d = parsed.data;
          if (!d.player || !Array.isArray(d.logs)) {
            return { ok: false, error: 'Backup is missing required data.' };
          }
          set({
            player: { ...createPlayer(), ...d.player },
            logs: d.logs ?? [],
            habits: d.habits ?? [],
            quests: d.quests ?? [],
            achievements: d.achievements ?? [],
            reflections: d.reflections ?? [],
            coachMessages: d.coachMessages ?? [],
            settings: { ...DEFAULT_SETTINGS, ...(d.settings ?? {}) },
            entitlement: d.entitlement ?? DEFAULT_ENTITLEMENT,
            lastDecayCheck: null,
          });
          return { ok: true };
        } catch (e) {
          return { ok: false, error: e instanceof Error ? e.message : 'Could not read backup.' };
        }
      },
    }),
    {
      name: STORAGE_KEY,
      version: STORE_VERSION,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({
        player: s.player,
        logs: s.logs,
        habits: s.habits,
        quests: s.quests,
        achievements: s.achievements,
        coachMessages: s.coachMessages,
        reflections: s.reflections,
        settings: s.settings,
        entitlement: s.entitlement,
        lastDecayCheck: s.lastDecayCheck,
      }),
      onRehydrateStorage: () => (state) => {
        state?.markHydrated();
      },
    }
  )
);

function emptyResult(level: number, error: string): LogResult {
  return {
    ok: false,
    error,
    leveledUp: false,
    levelsGained: 0,
    newLevel: level,
    statGains: {},
    expGained: 0,
    unlockedAchievements: [],
  };
}

/** Custom habits split their base XP between the picked primary/secondary stats. */
function customGains(habit: Habit, units: number): Partial<Record<StatKey, number>> {
  const out: Partial<Record<StatKey, number>> = {};
  const scale = Math.max(0, units) / Math.max(1, habit.defaultTarget);
  if (habit.primaryStat) out[habit.primaryStat] = 6 * scale;
  if (habit.secondaryStat) out[habit.secondaryStat] = 3 * scale;
  return out;
}

// ─────────────────────────────────────────────────────────────
// Selectors — kept out of components so re-renders stay narrow.
// ─────────────────────────────────────────────────────────────

export const selectTodaysQuests = (s: AppStore): Quest[] => {
  const today = dayKey();
  return s.quests.filter((q) => q.date === today);
};

export const selectHabitById = (id: string) => (s: AppStore) => s.habits.find((h) => h.id === id);

export const selectQuestById = (id: string) => (s: AppStore) => s.quests.find((q) => q.id === id);

export const selectLogsForDay = (day: DayKey) => (s: AppStore) =>
  s.logs.filter((l) => dayKey(l.timestamp) === day);

export const selectTodaysExp = (s: AppStore): number => {
  const today = dayKey();
  return s.logs.reduce((sum, l) => (dayKey(l.timestamp) === today ? sum + l.expGained : sum), 0);
};

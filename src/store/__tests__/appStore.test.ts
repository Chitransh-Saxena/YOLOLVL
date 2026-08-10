/**
 * End-to-end checks on the store: logging an activity must move stats, EXP,
 * quests, coins and achievements together, and deleting it must put all of that
 * back exactly.
 */
import { dayKey } from '@/domain/dates';
import { expThreshold } from '@/domain/progression';
import { useAppStore } from '../appStore';

// The persist middleware talks to AsyncStorage, which has no node implementation.
jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(async () => null),
    setItem: jest.fn(async () => undefined),
    removeItem: jest.fn(async () => undefined),
  },
}));

const store = () => useAppStore.getState();

beforeEach(() => {
  store().resetAll();
});

describe('onboarding', () => {
  it('seeds starter habits and today’s quests when skipped', () => {
    store().skipOnboarding();

    const s = store();
    expect(s.player.hasCompletedOnboarding).toBe(true);
    expect(s.habits.length).toBeGreaterThan(0);
    expect(s.quests.filter((q) => q.date === dayKey()).length).toBeGreaterThan(0);
  });

  it('applies the archetype bonus on top of the assessment stats', () => {
    store().completeOnboarding({
      name: 'Tester',
      archetype: 'sage', // +3 INT, +2 FOC
      startingStats: { INT: 5, FOC: 1 },
      habitIds: [],
    });

    const s = store();
    expect(s.player.name).toBe('Tester');
    expect(s.player.stats.INT).toBe(8);
    expect(s.player.stats.FOC).toBe(3);
    expect(s.player.stats.STR).toBe(0);
  });
});

describe('logActivity', () => {
  beforeEach(() => store().skipOnboarding());

  it('grants stats and EXP and records the log', () => {
    const result = store().logActivity({ activityId: 'workoutWeights', durationMinutes: 60 });

    expect(result.ok).toBe(true);
    expect(result.statGains).toEqual({ STR: 6, END: 4 });
    expect(result.expGained).toBe(60);

    const s = store();
    expect(s.player.stats.STR).toBe(6);
    expect(s.player.stats.END).toBe(4);
    expect(s.player.currentExp).toBe(60);
    expect(s.logs).toHaveLength(1);
  });

  it('stamps the degradation timer for that activity', () => {
    store().logActivity({ activityId: 'studySerious', durationMinutes: 30 });
    expect(store().player.lastActivityDates.studySerious).toBeDefined();
  });

  it('rejects a zero duration for time-based activities', () => {
    const result = store().logActivity({ activityId: 'meditation', durationMinutes: 0 });
    expect(result.ok).toBe(false);
    expect(result.error).toMatch(/greater than 0/);
    expect(store().logs).toHaveLength(0);
  });

  it('rejects more than 24 hours', () => {
    const result = store().logActivity({ activityId: 'meditation', durationMinutes: 1441 });
    expect(result.ok).toBe(false);
    expect(result.error).toMatch(/24 hours/);
  });

  it('allows a zero duration for the fixed daily check-in', () => {
    const result = store().logActivity({ activityId: 'quitBadHabit', durationMinutes: 0 });
    expect(result.ok).toBe(true);
    expect(result.expGained).toBe(60);
    expect(store().player.stats.FOC).toBe(3);
  });

  it('levels up and stages the cinematic', () => {
    const result = store().logActivity({ activityId: 'workoutCardio', durationMinutes: 1000 });
    expect(result.leveledUp).toBe(true);
    expect(result.newLevel).toBe(2);

    const s = store();
    expect(s.player.level).toBe(2);
    expect(s.player.currentExp).toBe(0);
    expect(s.pendingLevelUp).toMatchObject({ fromLevel: 1, toLevel: 2, levelsGained: 1 });
    expect(s.player.unallocatedPoints).toBeGreaterThan(0);
  });

  it('unlocks the first-activity achievement', () => {
    const result = store().logActivity({ activityId: 'meditation', durationMinutes: 10 });
    expect(result.unlockedAchievements.map((a) => a.id)).toContain('firstActivity');
    expect(store().achievements.map((a) => a.id)).toContain('firstActivity');
  });
});

describe('quests', () => {
  beforeEach(() => store().skipOnboarding());

  const firstQuest = () => store().quests.find((q) => q.date === dayKey())!;

  it('advances a quest and awards coins on completion', () => {
    const quest = firstQuest();
    const before = store().player.coins;

    const result = store().logQuestProgress(quest.id, quest.target);

    expect(result.ok).toBe(true);
    expect(result.questCompleted?.id).toBe(quest.id);

    const after = store().quests.find((q) => q.id === quest.id)!;
    expect(after.completed).toBe(true);
    expect(after.actual).toBe(quest.target);
    expect(store().player.coins).toBeGreaterThan(before);
  });

  it('accumulates partial progress without completing', () => {
    const quest = firstQuest();
    store().logQuestProgress(quest.id, Math.max(1, Math.floor(quest.target / 2)));

    const after = store().quests.find((q) => q.id === quest.id)!;
    expect(after.completed).toBe(false);
    expect(after.actual).toBeGreaterThan(0);
  });

  it('reports a missing quest instead of throwing', () => {
    const result = store().logQuestProgress('nope', 5);
    expect(result.ok).toBe(false);
    expect(result.error).toBeDefined();
  });

  it('does not duplicate quests when ensure runs twice', () => {
    const before = store().quests.length;
    store().ensureTodaysQuests();
    store().ensureTodaysQuests();
    expect(store().quests).toHaveLength(before);
  });
});

describe('deleteLog', () => {
  beforeEach(() => store().skipOnboarding());

  it('restores stats, EXP and quest progress exactly', () => {
    const quest = store().quests.find((q) => q.date === dayKey())!;
    const before = {
      stats: { ...store().player.stats },
      exp: store().player.currentExp,
      level: store().player.level,
    };

    const result = store().logQuestProgress(quest.id, quest.target);
    expect(store().player.currentExp).not.toBe(before.exp);

    store().deleteLog(result.log!.id);

    const s = store();
    expect(s.player.stats).toEqual(before.stats);
    expect(s.player.currentExp).toBeCloseTo(before.exp, 6);
    expect(s.player.level).toBe(before.level);
    expect(s.quests.find((q) => q.id === quest.id)!.actual).toBe(0);
    expect(s.quests.find((q) => q.id === quest.id)!.completed).toBe(false);
    expect(s.logs).toHaveLength(0);
  });

  it('steps back down a level when the deleted log caused it', () => {
    store().logActivity({ activityId: 'workoutCardio', durationMinutes: 1000 });
    const logId = store().logs[0].id;
    expect(store().player.level).toBe(2);

    store().deleteLog(logId);

    expect(store().player.level).toBe(1);
    expect(store().player.currentExp).toBe(0);
  });
});

describe('habits', () => {
  beforeEach(() => store().skipOnboarding());

  it('adds a library habit once', () => {
    const before = store().habits.length;
    store().addHabitFromLibrary('cold-steel');
    store().addHabitFromLibrary('cold-steel');
    expect(store().habits).toHaveLength(before + 1);
  });

  it('creates a custom habit that logs against its own stats', () => {
    const habit = store().createCustomHabit({
      name: 'Cold Forge',
      icon: '🜂',
      flavor: 'Test.',
      activityId: 'workoutWeights',
      unit: 'reps',
      defaultTarget: 40,
      minutesPerUnit: 1,
      tier: 'T2',
      schedule: [0, 1, 2, 3, 4, 5, 6],
      primaryStat: 'STR',
      secondaryStat: 'END',
      baseXp: 35,
    });

    expect(habit.isCustom).toBe(true);

    const quest = store().quests.find((q) => q.habitId === habit.id)!;
    const result = store().logQuestProgress(quest.id, 40);

    expect(result.expGained).toBe(35);
    expect(result.statGains.STR).toBeCloseTo(6, 6);
    expect(result.statGains.END).toBeCloseTo(3, 6);
  });
});

describe('degradation', () => {
  beforeEach(() => store().skipOnboarding());

  it('applies at most once per calendar day', () => {
    const stale = new Date();
    stale.setDate(stale.getDate() - 5);

    useAppStore.setState((s) => ({
      player: {
        ...s.player,
        stats: { ...s.player.stats, STR: 10, AGI: 10, END: 10 },
        lastActivityDates: { workoutWeights: stale.toISOString() },
      },
      lastDecayCheck: null,
    }));

    store().applyPendingDecay();
    expect(store().player.stats.STR).toBe(9);

    store().applyPendingDecay();
    expect(store().player.stats.STR).toBe(9);
  });

  it('never drops a stat below the floor', () => {
    const stale = new Date();
    stale.setDate(stale.getDate() - 30);

    useAppStore.setState((s) => ({
      player: { ...s.player, lastActivityDates: { studySerious: stale.toISOString() } },
      lastDecayCheck: null,
    }));

    store().applyPendingDecay();
    expect(store().player.stats.INT).toBe(0);
    expect(store().player.stats.FOC).toBe(0);
  });
});

describe('allocation', () => {
  it('spends points and stops at zero', () => {
    store().skipOnboarding();
    useAppStore.setState((s) => ({ player: { ...s.player, unallocatedPoints: 2 } }));

    store().allocatePoint('STR');
    store().allocatePoint('STR');
    store().allocatePoint('STR');

    expect(store().player.stats.STR).toBe(2);
    expect(store().player.unallocatedPoints).toBe(0);
  });
});

describe('backup', () => {
  it('round-trips through export and import', () => {
    store().skipOnboarding();
    store().logActivity({ activityId: 'workoutWeights', durationMinutes: 45 });
    store().renamePlayer('Jin');

    const json = store().exportState();
    store().resetAll();
    expect(store().logs).toHaveLength(0);

    const result = store().importState(json);
    expect(result.ok).toBe(true);
    expect(store().player.name).toBe('Jin');
    expect(store().logs).toHaveLength(1);
    expect(store().player.stats.STR).toBeCloseTo(4.5, 6);
  });

  it('rejects a file that is not a YoLvL backup', () => {
    expect(store().importState('{"app":"other"}').ok).toBe(false);
    expect(store().importState('not json').ok).toBe(false);
  });
});

describe('progression thresholds', () => {
  it('needs the documented EXP to clear level 1', () => {
    store().skipOnboarding();
    store().logActivity({ activityId: 'workoutCardio', durationMinutes: 999 });
    expect(store().player.level).toBe(1);

    store().logActivity({ activityId: 'workoutCardio', durationMinutes: 1 });
    expect(store().player.level).toBe(2);
    expect(store().player.currentExp).toBe(0);
    expect(expThreshold(2)).toBeCloseTo(1200, 6);
  });
});

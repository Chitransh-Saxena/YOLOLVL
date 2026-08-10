/**
 * The game engine, checked against the values v1's Dart test suite asserted.
 *
 * v1 stats sat on a 1.00–5.00 scale; this build stores points (v1 × 100), so
 * every expectation below is v1's number × 100. See `stats.ts`.
 */
import { calculateExpGain, calculateStatGains, primaryStat } from '../activities';
import { checkUnlocks, currentStreak, metricValue } from '../achievements';
import {
  DECAY_PER_PERIOD,
  GRACE_DAYS,
  MAX_DECAY_PER_APPLICATION,
  applyDecay,
  calculateDecay,
  decayWarnings,
  weekdaysBetween,
} from '../degradation';
import { addExp, expThreshold, resolveLevelUps, subtractExp, tierForLevel } from '../progression';
import { createBaseStats, validateStats } from '../stats';
import type { ActivityLog } from '../types';

const day = (n: number) => new Date(2026, 0, 1 + n, 12, 0, 0);

describe('stat gains', () => {
  it('scales weights by duration', () => {
    expect(calculateStatGains('workoutWeights', 30)).toEqual({ STR: 3, END: 2 });
    expect(calculateStatGains('workoutWeights', 60)).toEqual({ STR: 6, END: 4 });
    expect(calculateStatGains('workoutWeights', 90)).toEqual({ STR: 9, END: 6 });
    expect(calculateStatGains('workoutWeights', 120)).toEqual({ STR: 12, END: 8 });
  });

  it('scales serious study by duration', () => {
    expect(calculateStatGains('studySerious', 30)).toEqual({ INT: 3, FOC: 2 });
  });

  it('grants quitBadHabit a flat amount for any duration', () => {
    for (const minutes of [0, 30, 60, 120]) {
      expect(calculateStatGains('quitBadHabit', minutes)).toEqual({ FOC: 3 });
      expect(calculateExpGain('quitBadHabit', minutes)).toBe(60);
    }
  });

  it('gives zero for a zero-length session but keeps the stat keys', () => {
    expect(calculateStatGains('workoutCardio', 0)).toEqual({ AGI: 0, END: 0 });
  });

  it('rejects negative durations', () => {
    expect(() => calculateStatGains('meditation', -1)).toThrow();
    expect(() => calculateExpGain('meditation', -1)).toThrow();
  });

  it('awards 1 EXP per minute for everything else', () => {
    expect(calculateExpGain('workoutWeights', 90)).toBe(90);
    expect(calculateExpGain('meditation', 20)).toBe(20);
  });

  it('maps each activity to the stat it feeds most', () => {
    expect(primaryStat('workoutWeights')).toBe('STR');
    expect(primaryStat('workoutCardio')).toBe('AGI');
    expect(primaryStat('workoutYoga')).toBe('AGI');
    expect(primaryStat('studySerious')).toBe('INT');
    expect(primaryStat('studyCasual')).toBe('INT');
    expect(primaryStat('meditation')).toBe('FOC');
    expect(primaryStat('socializing')).toBe('CHR');
    expect(primaryStat('quitBadHabit')).toBe('FOC');
    expect(primaryStat('sleepTracking')).toBe('END');
    expect(primaryStat('dietHealthy')).toBe('END');
  });
});

describe('level thresholds', () => {
  it('follows 1000 * 1.2^(level-1)', () => {
    expect(expThreshold(1)).toBe(1000);
    expect(expThreshold(2)).toBeCloseTo(1200, 6);
    expect(expThreshold(3)).toBeCloseTo(1440, 6);
    expect(expThreshold(4)).toBeCloseTo(1728, 6);
    expect(expThreshold(5)).toBeCloseTo(2073.6, 6);
    expect(expThreshold(10)).toBeCloseTo(5159.78, 1);
  });

  it('rejects a level below 1', () => {
    expect(() => expThreshold(0)).toThrow();
    expect(() => expThreshold(-3)).toThrow();
  });
});

describe('level ups', () => {
  it('does not level below the threshold', () => {
    expect(resolveLevelUps(1, 500)).toEqual({
      leveledUp: false,
      newLevel: 1,
      remainingExp: 500,
      levelsGained: 0,
    });
  });

  it('levels at exactly the threshold', () => {
    expect(resolveLevelUps(1, 1000)).toEqual({
      leveledUp: true,
      newLevel: 2,
      remainingExp: 0,
      levelsGained: 1,
    });
  });

  it('carries the excess over', () => {
    expect(resolveLevelUps(1, 1150)).toEqual({
      leveledUp: true,
      newLevel: 2,
      remainingExp: 150,
      levelsGained: 1,
    });
  });

  it('chains multiple levels in one grant', () => {
    const r = resolveLevelUps(1, 2500);
    expect(r.newLevel).toBe(3);
    expect(r.levelsGained).toBe(2);
    expect(r.remainingExp).toBeCloseTo(300, 6);
  });

  it('adds EXP on top of a partial level', () => {
    const r = addExp(1, 800, 300);
    expect(r.newLevel).toBe(2);
    expect(r.remainingExp).toBeCloseTo(100, 6);
  });

  it('rejects negative EXP', () => {
    expect(() => addExp(1, 0, -5)).toThrow();
  });
});

describe('subtractExp', () => {
  it('is the inverse of addExp', () => {
    const added = addExp(3, 400, 5000);
    const back = subtractExp(added.newLevel, added.remainingExp, 5000);
    expect(back.level).toBe(3);
    expect(back.currentExp).toBeCloseTo(400, 6);
  });

  it('floors at level 1 with no negative EXP', () => {
    expect(subtractExp(1, 10, 999)).toEqual({ level: 1, currentExp: 0 });
  });
});

describe('tiers', () => {
  it('names the rank for a level', () => {
    expect(tierForLevel(1).name).toBe('Awakened');
    expect(tierForLevel(4).name).toBe('Awakened');
    expect(tierForLevel(5).name).toBe('Ascendant');
    expect(tierForLevel(14).name).toBe('Adept');
    expect(tierForLevel(99).name).toBe('Monarch');
  });
});

describe('degradation', () => {
  const workoutOnly = (daysAgo: number) => ({
    workoutWeights: day(-daysAgo).toISOString(),
  });

  it('does nothing inside the grace period', () => {
    for (let d = 0; d < GRACE_DAYS; d++) {
      expect(calculateDecay(workoutOnly(d), day(0), false)).toEqual({});
    }
  });

  it('applies one step per completed 3-day block', () => {
    expect(calculateDecay(workoutOnly(3), day(0), false)).toEqual({ STR: -1, AGI: -1, END: -1 });
    expect(calculateDecay(workoutOnly(5), day(0), false)).toEqual({ STR: -1, AGI: -1, END: -1 });
    expect(calculateDecay(workoutOnly(6), day(0), false)).toEqual({ STR: -2, AGI: -2, END: -2 });
    expect(calculateDecay(workoutOnly(9), day(0), false)).toEqual({ STR: -3, AGI: -3, END: -3 });
  });

  it('caps the decay per application', () => {
    for (const d of [15, 20, 100]) {
      expect(calculateDecay(workoutOnly(d), day(0), false)).toEqual({
        STR: MAX_DECAY_PER_APPLICATION,
        AGI: MAX_DECAY_PER_APPLICATION,
        END: MAX_DECAY_PER_APPLICATION,
      });
    }
  });

  it('never decays a category that was never logged', () => {
    expect(calculateDecay({}, day(0), false)).toEqual({});
  });

  it('leaves charisma alone and only touches study stats for study', () => {
    const decay = calculateDecay({ studySerious: day(-4).toISOString() }, day(0), false);
    expect(decay).toEqual({ INT: -1, FOC: -1 });
    expect(decay.CHR).toBeUndefined();
  });

  it('never pushes a stat below the floor', () => {
    const stats = { ...createBaseStats(0), STR: 0.5, AGI: 4, END: 10 };
    const decayed = applyDecay(stats, { STR: -1, AGI: -1, END: -1 });
    expect(decayed.STR).toBe(0);
    expect(decayed.AGI).toBe(3);
    expect(decayed.END).toBe(9);
  });

  it('uses the documented per-period step', () => {
    expect(DECAY_PER_PERIOD).toBe(-1);
  });

  it('counts weekdays only in relaxed mode', () => {
    // Fri 2026-01-02 → Mon 2026-01-05 is one weekend, so only 1 weekday elapses.
    expect(weekdaysBetween(new Date(2026, 0, 2), new Date(2026, 0, 5))).toBe(1);
    expect(weekdaysBetween(new Date(2026, 0, 5), new Date(2026, 0, 9))).toBe(4);
  });

  it('warns one day before decay begins', () => {
    const early = decayWarnings(workoutOnly(2), day(0), false);
    expect(early).toHaveLength(1);
    expect(early[0].isActive).toBe(false);
    expect(early[0].severity).toBe('low');

    const active = decayWarnings(workoutOnly(4), day(0), false);
    expect(active[0].isActive).toBe(true);
    expect(active[0].severity).toBe('medium');

    expect(decayWarnings(workoutOnly(7), day(0), false)[0].severity).toBe('high');
    expect(decayWarnings(workoutOnly(11), day(0), false)[0].severity).toBe('critical');
  });

  it('does not warn inside the first two days', () => {
    expect(decayWarnings(workoutOnly(1), day(0), false)).toEqual([]);
  });
});

describe('stat validation', () => {
  it('repairs NaN, Infinity and sub-floor values', () => {
    const repaired = validateStats({ STR: Number.NaN, AGI: Number.POSITIVE_INFINITY, END: -4, INT: 12 });
    expect(repaired.STR).toBe(0);
    expect(repaired.AGI).toBe(0);
    expect(repaired.END).toBe(0);
    expect(repaired.INT).toBe(12);
  });
});

describe('achievements', () => {
  const log = (daysAgo: number, activityId: ActivityLog['activityId'] = 'workoutWeights'): ActivityLog => ({
    id: `l${daysAgo}${activityId}`,
    activityId,
    durationMinutes: 60,
    timestamp: day(-daysAgo).toISOString(),
    statGains: {},
    expGained: 60,
  });

  it('counts a streak back from today', () => {
    expect(currentStreak([log(0), log(1), log(2)], day(0))).toBe(3);
  });

  it('survives a gap of one day', () => {
    expect(currentStreak([log(1), log(2)], day(0))).toBe(2);
  });

  it('breaks after two missed days', () => {
    expect(currentStreak([log(2), log(3)], day(0))).toBe(0);
  });

  it('is zero with no logs', () => {
    expect(currentStreak([], day(0))).toBe(0);
  });

  it('measures wellRounded as the minimum across logged types', () => {
    const logs = [log(0, 'workoutWeights'), log(1, 'workoutWeights'), log(2, 'meditation')];
    expect(metricValue('wellRounded', { level: 1, logs })).toBe(1);
  });

  it('unlocks first steps on the very first log', () => {
    const unlocked = checkUnlocks({ level: 1, logs: [log(0)] }, [], day(0));
    expect(unlocked.map((u) => u.id)).toContain('firstActivity');
  });

  it('does not unlock the same achievement twice', () => {
    const first = checkUnlocks({ level: 1, logs: [log(0)] }, [], day(0));
    const second = checkUnlocks({ level: 1, logs: [log(0)] }, first, day(0));
    expect(second.map((u) => u.id)).not.toContain('firstActivity');
  });

  it('unlocks level milestones from the level metric', () => {
    const unlocked = checkUnlocks({ level: 5, logs: [] }, [], day(0));
    expect(unlocked.map((u) => u.id)).toContain('level5Reached');
    expect(unlocked.map((u) => u.id)).not.toContain('level10Reached');
  });
});

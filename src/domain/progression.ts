/**
 * Level and EXP rules, ported from v1's `EXPService`.
 *
 * The threshold is the EXP needed to *leave* the current level (not cumulative),
 * and excess EXP rolls over into the next level.
 */

export const BASE_THRESHOLD = 1000;
export const THRESHOLD_GROWTH = 1.2;

/** EXP required to advance out of `level`. */
export function expThreshold(level: number): number {
  if (level <= 0) throw new Error('Level must be greater than 0');
  return BASE_THRESHOLD * Math.pow(THRESHOLD_GROWTH, level - 1);
}

export type LevelUpResult = {
  leveledUp: boolean;
  newLevel: number;
  /** EXP carried into `newLevel`. */
  remainingExp: number;
  levelsGained: number;
};

/**
 * Resolves any number of pending level-ups. Triggers at exactly the threshold.
 * The 100-level safety cap matches v1 and guards against absurd single grants.
 */
export function resolveLevelUps(level: number, currentExp: number): LevelUpResult {
  if (currentExp < expThreshold(level)) {
    return { leveledUp: false, newLevel: level, remainingExp: currentExp, levelsGained: 0 };
  }

  let newLevel = level;
  let remaining = currentExp;
  let gained = 0;

  while (remaining >= expThreshold(newLevel)) {
    remaining -= expThreshold(newLevel);
    newLevel += 1;
    gained += 1;
    if (gained > 100) break;
  }

  return { leveledUp: true, newLevel, remainingExp: remaining, levelsGained: gained };
}

export function addExp(level: number, currentExp: number, expToAdd: number): LevelUpResult {
  if (expToAdd < 0) throw new Error('EXP to add cannot be negative');
  return resolveLevelUps(level, currentExp + expToAdd);
}

/**
 * The exact inverse of `resolveLevelUps`, used when a logged activity is deleted:
 * steps back down through levels, re-borrowing each threshold, and floors at 1/0.
 */
export function subtractExp(
  level: number,
  currentExp: number,
  expToRemove: number
): { level: number; currentExp: number } {
  if (expToRemove < 0) throw new Error('EXP to remove cannot be negative');

  let lvl = level;
  let exp = currentExp - expToRemove;

  while (exp < 0 && lvl > 1) {
    lvl -= 1;
    exp += expThreshold(lvl);
  }

  return { level: lvl, currentExp: Math.max(0, exp) };
}

/** 0–1 fraction of the way through the current level. */
export function expProgress(level: number, currentExp: number): number {
  const threshold = expThreshold(level);
  return Math.min(1, Math.max(0, currentExp / threshold));
}

export function expToNextLevel(level: number, currentExp: number): number {
  const threshold = expThreshold(level);
  return Math.min(threshold, Math.max(0, threshold - currentExp));
}

/**
 * The rank ladder shown as "TIER" on the Character screen.
 * v1 had no tiers; the new design does, so levels map onto named ranks.
 */
export const TIERS = [
  { minLevel: 1, name: 'Awakened', short: 'E' },
  { minLevel: 5, name: 'Ascendant', short: 'D' },
  { minLevel: 10, name: 'Adept', short: 'C' },
  { minLevel: 20, name: 'Elite', short: 'B' },
  { minLevel: 35, name: 'Master', short: 'A' },
  { minLevel: 50, name: 'Monarch', short: 'S' },
] as const;

export type Tier = (typeof TIERS)[number];

export function tierForLevel(level: number): Tier {
  let current: Tier = TIERS[0];
  for (const t of TIERS) if (level >= t.minLevel) current = t;
  return current;
}

/**
 * Avatar sigil complexity, 1–6. Drives how many rings/ornaments the hero emblem
 * draws, so the character visibly gains detail as the player levels.
 */
export function avatarTierForLevel(level: number): number {
  return TIERS.reduce((acc, t, i) => (level >= t.minLevel ? i + 1 : acc), 1);
}

/** `4,218` — thousands-separated EXP readout. */
export function formatExp(exp: number): string {
  return Math.floor(exp).toLocaleString('en-US');
}

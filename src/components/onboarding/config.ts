/**
 * The content the onboarding flow calibrates against.
 *
 * The goal paths and the six assessment questions are the only fixed content in
 * the flow; everything else (archetypes, habits, stats) comes from `@/domain`.
 */

import type { StatKey } from '@/domain/stats';

/** One tile in the goals grid. Each path proposes real habits from `HABIT_LIBRARY`. */
export type Goal = {
  id: string;
  name: string;
  stats: StatKey[];
  habitIds: string[];
};

export const GOALS: Goal[] = [
  {
    id: 'strength',
    name: 'Fitness & Strength',
    stats: ['STR', 'AGI', 'END'],
    habitIds: ['forge-of-iron', 'the-long-path'],
  },
  {
    id: 'knowledge',
    name: 'Knowledge & Mastery',
    stats: ['INT'],
    habitIds: ['minds-edge', 'vessel-of-words'],
  },
  {
    id: 'focus',
    name: 'Discipline & Focus',
    stats: ['FOC'],
    habitIds: ['silent-hour', 'iron-will'],
  },
  {
    id: 'charisma',
    name: 'Charisma & Presence',
    stats: ['CHR'],
    habitIds: ['open-hand'],
  },
  {
    id: 'health',
    name: 'Health & Recovery',
    stats: ['END'],
    habitIds: ['unbent-reed', 'hollow-rest'],
  },
  // The custom path seeds nothing — the store falls back to the default five and
  // the player builds their own roster on the Habits screen.
  { id: 'custom', name: 'Custom Path', stats: [], habitIds: [] },
];

export const MAX_GOALS = 3;

export const DEFAULT_GOALS = ['strength', 'focus'];

/** Every habit the picked paths propose, in library order, without duplicates. */
export function habitsForGoals(goalIds: string[]): string[] {
  const out: string[] = [];
  for (const goal of GOALS) {
    if (!goalIds.includes(goal.id)) continue;
    for (const id of goal.habitIds) if (!out.includes(id)) out.push(id);
  }
  return out;
}

// ─────────────────────────────────────────────────────────────
// Assessment
// ─────────────────────────────────────────────────────────────

export type AssessmentQuestion = {
  stat: StatKey;
  /** The line break is deliberate — the mockup sets this headline in two lines. */
  prompt: string;
  options: string[];
};

/** One question per stat, in `STAT_KEYS` order. Adapted from v1's questionnaire. */
export const QUESTIONS: AssessmentQuestion[] = [
  { stat: 'STR', prompt: 'How many push-ups\nin one set?', options: ['0 – 5', '6 – 15', '16 – 30', '31+'] },
  {
    stat: 'AGI',
    prompt: 'How does your body\nmove today?',
    options: ['Stiff most days', 'Getting by', 'Loose and quick', 'Athletic'],
  },
  { stat: 'END', prompt: 'Workouts in a\nnormal week?', options: ['None', '1 – 2', '3 – 4', '5+'] },
  {
    stat: 'INT',
    prompt: 'Hours a week spent\nlearning seriously?',
    options: ['0 – 1', '2 – 5', '6 – 12', '13+'],
  },
  {
    stat: 'FOC',
    prompt: 'Longest stretch of\nuninterrupted work?',
    options: ['Under 15 min', '15 – 45 min', '45 – 90 min', '90+ min'],
  },
  {
    stat: 'CHR',
    prompt: 'How often do you\nstart the conversation?',
    options: ['Rarely', 'Sometimes', 'Most days', 'Every day'],
  },
];

/** Option index → answer, keyed by stat. Absent means "not answered yet". */
export type Answers = Partial<Record<StatKey, number>>;

/**
 * Answer index → starting stat points.
 *
 * v1 asked the same questions on a 1–10 scale and mapped them onto its 1.0–5.0
 * stat scale, which is 0–400 points in this build — more than a month of honest
 * logging. A top answer is worth 12 points instead: about two hours of the
 * matching activity, enough to feel calibrated without skipping the climb.
 */
export const ANSWER_POINTS = [0, 4, 8, 12];

/** The `startingStats` payload for `completeOnboarding`. Archetype bonuses are the store's job. */
export function startingStatsFromAnswers(answers: Answers): Partial<Record<StatKey, number>> {
  const out: Partial<Record<StatKey, number>> = {};
  for (const q of QUESTIONS) {
    const pick = answers[q.stat];
    out[q.stat] = pick === undefined ? 0 : ANSWER_POINTS[pick];
  }
  return out;
}

/** The six aura swatches from the mockup — one per archetype, plus violet and pink. */
export const AURA_COLORS = ['#B341FF', '#FF4B4B', '#4BD9FF', '#4BFF7E', '#FFB84B', '#FF6FD8'];

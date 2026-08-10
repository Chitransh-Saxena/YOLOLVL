/**
 * The System's reply engine.
 *
 * Two paths share one entry point. When `EXPO_PUBLIC_ANTHROPIC_API_KEY` is set the
 * reply comes from the Messages API; otherwise a local deterministic responder answers
 * from the same context object. The local path is the default — the app ships without a
 * key — so every canned reply below has to stand on its own with real player data.
 *
 * The Anthropic TypeScript SDK is deliberately not used: it is not a dependency of this
 * app and the brief forbids adding one, so the API path is a single raw `fetch` against
 * `POST /v1/messages`.
 */
import { Platform } from 'react-native';

import { ACTIVITIES, formatDuration } from '@/domain/activities';
import { dayKey, daysSince } from '@/domain/dates';
import { decayWarnings } from '@/domain/degradation';
import { expThreshold, tierForLevel } from '@/domain/progression';
import { questsForDate } from '@/domain/quests';
import { STAT_KEYS, type StatKey } from '@/domain/stats';
import type { ActivityLog, CoachRole, QuestTier, Unit } from '@/domain/types';
import type { AppState } from '@/store/appStore';

// ─────────────────────────────────────────────────────────────
// Context
// ─────────────────────────────────────────────────────────────

export type CoachQuest = {
  id: string;
  name: string;
  tier: QuestTier;
  unit: Unit;
  target: number;
  actual: number;
  completed: boolean;
  /** Stats the underlying activity feeds, strongest first. */
  grants: { stat: StatKey; perHour: number }[];
  exp: number;
  flavor: string;
};

export type CoachContext = {
  name: string;
  level: number;
  tier: string;
  exp: number;
  expThreshold: number;
  /** 1-based day of the 66-day arc. */
  day: number;
  journeyLength: number;
  stats: Record<StatKey, number>;
  /** Points gained per stat across the trailing 30 days of logs. */
  trend30d: Record<StatKey, number>;
  quests: CoachQuest[];
  streak: number;
  minutesToday: number;
  minutesThisWeek: number;
  sessionsThisWeek: number;
  /** Whole days since the last logged activity; null when nothing is logged yet. */
  daysSinceLastLog: number | null;
  warnings: string[];
  unallocatedPoints: number;
  coins: number;
  /** Completed turns only — pending and failed transmissions are excluded. */
  history: { role: CoachRole; text: string }[];
};

const TREND_WINDOW_DAYS = 30;
const HISTORY_TURNS = 12;

export function buildCoachContext(state: AppState, now: Date = new Date()): CoachContext {
  const { player, logs, habits, quests, settings, coachMessages } = state;

  const trendCutoff = now.getTime() - TREND_WINDOW_DAYS * 86_400_000;
  const trend30d = STAT_KEYS.reduce(
    (acc, key) => ({ ...acc, [key]: 0 }),
    {} as Record<StatKey, number>
  );
  for (const log of logs) {
    if (new Date(log.timestamp).getTime() < trendCutoff) continue;
    for (const key of STAT_KEYS) trend30d[key] += log.statGains[key] ?? 0;
  }

  const today = dayKey(now);
  const weekCutoff = now.getTime() - 7 * 86_400_000;
  let minutesToday = 0;
  let minutesThisWeek = 0;
  let sessionsThisWeek = 0;
  for (const log of logs) {
    if (dayKey(log.timestamp) === today) minutesToday += log.durationMinutes;
    if (new Date(log.timestamp).getTime() >= weekCutoff) {
      minutesThisWeek += log.durationMinutes;
      sessionsThisWeek += 1;
    }
  }

  const todaysQuests: CoachQuest[] = questsForDate(quests, now).map((q) => {
    const habit = habits.find((h) => h.id === q.habitId);
    const def = habit ? ACTIVITIES[habit.activityId] : undefined;
    const grants = def
      ? (Object.entries(def.gainsPerHour) as [StatKey, number][])
          .sort((a, b) => b[1] - a[1])
          .map(([stat, perHour]) => ({ stat, perHour }))
      : [];
    return {
      id: q.id,
      name: habit?.name ?? 'Unknown quest',
      tier: habit?.tier ?? 'T2',
      unit: habit?.unit ?? 'min',
      target: q.target,
      actual: q.actual,
      completed: q.completed,
      grants,
      exp: habit ? Math.round(q.target * habit.minutesPerUnit) : 0,
      flavor: habit?.flavor ?? '',
    };
  });

  return {
    name: player.name,
    level: player.level,
    tier: tierForLevel(player.level).name,
    exp: player.currentExp,
    expThreshold: expThreshold(player.level),
    day: Math.max(1, daysSince(player.journeyStart, now) + 1),
    journeyLength: player.journeyLengthDays,
    stats: { ...player.stats },
    trend30d,
    quests: todaysQuests,
    streak: computeStreak(logs, now),
    minutesToday,
    minutesThisWeek,
    sessionsThisWeek,
    daysSinceLastLog: logs.length ? daysSince(latestTimestamp(logs), now) : null,
    warnings: decayWarnings(player.lastActivityDates, now, settings.relaxedWeekendMode).map(
      (w) => w.message
    ),
    unallocatedPoints: player.unallocatedPoints,
    coins: player.coins,
    history: coachMessages
      .filter((m) => !m.pending && !m.error && m.text.trim().length > 0)
      .slice(-HISTORY_TURNS)
      .map((m) => ({ role: m.role, text: m.text })),
  };
}

/** Consecutive logged days ending today. Today stays optional until the day is over. */
function computeStreak(logs: ActivityLog[], now: Date): number {
  const days = new Set(logs.map((l) => dayKey(l.timestamp)));
  const cursor = new Date(now);
  if (!days.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (days.has(dayKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function latestTimestamp(logs: ActivityLog[]): string {
  return logs.reduce((latest, l) => (l.timestamp > latest ? l.timestamp : latest), logs[0].timestamp);
}

// ─────────────────────────────────────────────────────────────
// Public surface
// ─────────────────────────────────────────────────────────────

/** The horizontal rail under the thread. Order is the design's. */
export const QUICK_REPLIES = ['Why this quest?', 'Suggest something easier', 'Show my pattern'] as const;

export class CoachError extends Error {
  readonly retryable: boolean;

  constructor(message: string, retryable = true) {
    super(message);
    this.name = 'CoachError';
    this.retryable = retryable;
  }
}

export function coachErrorMessage(error: unknown): string {
  if (error instanceof CoachError) return error.message;
  if (error instanceof Error && error.message) return error.message;
  return 'Transmission failed.';
}

export function coachMessageId(): string {
  return `cm_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

/** True when a key is configured and replies will come from the Messages API. */
export function isLinked(): boolean {
  return apiKey().length > 0;
}

/**
 * One reply from the System. Resolves with the text; rejects with a `CoachError` the UI
 * can hang a retry off. Never rejects on the local path.
 */
export async function generateReply(context: CoachContext, userText: string): Promise<string> {
  const body = userText.trim();
  if (!body) return localReply(context, '');
  if (!isLinked()) {
    // The local responder is instant; a beat of latency keeps the typing indicator honest.
    await new Promise((resolve) => setTimeout(resolve, 520));
    return localReply(context, body);
  }
  return requestReply(context, body);
}

/** The System's first transmission of a fresh thread. */
export function openingTransmission(context: CoachContext): string {
  const remaining = context.quests.filter((q) => !q.completed);
  if (!context.quests.length) {
    return `Day ${context.day} begins. No quests are scheduled. Add a habit and the board will fill.`;
  }
  const noun = remaining.length === 1 ? 'quest awaits' : 'quests await';
  const count = remaining.length ? `${countWord(remaining.length)} ${noun}` : 'The board is clear';
  return `Day ${context.day} begins. ${count}. The hollow does not wait for resolve.`;
}

// ─────────────────────────────────────────────────────────────
// Messages API
// ─────────────────────────────────────────────────────────────

const API_URL = 'https://api.anthropic.com/v1/messages';
const API_VERSION = '2023-06-01';
const MODEL = 'claude-opus-5';
/** Routes a safety-classifier refusal to Anthropic's recommended fallback model. */
const FALLBACK_BETA = 'server-side-fallback-2026-07-01';
const REQUEST_TIMEOUT_MS = 30_000;

const SYSTEM_PERSONA = `You are THE SYSTEM: the interface that governs this player's progression in a real-life levelling app.

Voice: terse, second person, slightly severe. Never bubbly, never congratulatory for its own sake, no emoji, no exclamation marks. You speak like a game system that has taken an interest in one person. Say "I" only about actions you have actually taken.

Length: one to four short lines by default. When the answer is numeric, emit a data block instead: a first line starting with "> ", a blank line, the rows, a blank line, then a single closing line of judgement. Pad the label column with spaces so every value starts at the same column — the block is rendered in a monospace font and the alignment is the point.

Answer only from the STATE block below. Never invent a number that is not in it. If the state does not hold the answer, say so in one line rather than guessing.`;

function apiKey(): string {
  return (process.env.EXPO_PUBLIC_ANTHROPIC_API_KEY ?? '').trim();
}

type MessagesResponse = {
  content?: { type: string; text?: string }[];
  stop_reason?: string;
  error?: { type?: string; message?: string };
};

async function requestReply(context: CoachContext, userText: string): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'content-type': 'application/json',
        'x-api-key': apiKey(),
        'anthropic-version': API_VERSION,
        'anthropic-beta': FALLBACK_BETA,
        // Expo web runs in a real browser, where the API rejects direct calls unless the
        // caller opts in. Native RN is not a browser origin and must not send this.
        ...(Platform.OS === 'web'
          ? { 'anthropic-dangerous-direct-browser-access': 'true' }
          : null),
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 4096,
        // Replies are a few lines; low effort keeps the round trip short on a phone.
        output_config: { effort: 'low' },
        fallbacks: 'default',
        system: `${SYSTEM_PERSONA}\n\nSTATE\n${JSON.stringify(promptState(context))}`,
        messages: apiMessages(context.history, userText),
      }),
    });

    const data = (await response.json().catch(() => null)) as MessagesResponse | null;

    if (!response.ok) {
      throw new CoachError(
        data?.error?.message ?? `The System refused the link (${response.status}).`,
        response.status === 429 || response.status >= 500
      );
    }
    if (data?.stop_reason === 'refusal') {
      throw new CoachError('The System declined to answer that.', false);
    }

    const text = (data?.content ?? [])
      .filter((block) => block.type === 'text')
      .map((block) => block.text ?? '')
      .join('')
      .trim();

    if (!text) throw new CoachError('The System returned an empty transmission.');
    return text;
  } catch (error) {
    if (error instanceof CoachError) throw error;
    if (error instanceof Error && error.name === 'AbortError') {
      throw new CoachError('The System did not answer in time.');
    }
    throw new CoachError('The link to the System is down.');
  } finally {
    clearTimeout(timer);
  }
}

/** Alternating turns for the API. The caller's text is already the last player turn. */
function apiMessages(
  history: CoachContext['history'],
  userText: string
): { role: 'user' | 'assistant'; content: string }[] {
  const turns = [...history];
  const last = turns[turns.length - 1];
  if (last && last.role === 'player' && last.text === userText) turns.pop();

  // The first turn must be a user turn.
  while (turns.length && turns[0].role === 'system') turns.shift();

  return [
    ...turns.map((t) => ({ role: t.role === 'player' ? ('user' as const) : ('assistant' as const), content: t.text })),
    { role: 'user' as const, content: userText },
  ];
}

/** The compact state the prompt reasons over. Kept small — it rides on every request. */
function promptState(c: CoachContext) {
  return {
    player: {
      name: c.name,
      level: c.level,
      tier: c.tier,
      day: `${c.day} of ${c.journeyLength}`,
      exp: `${Math.round(c.exp)} / ${Math.round(c.expThreshold)}`,
      streak_days: c.streak,
      coins: c.coins,
      unspent_points: c.unallocatedPoints,
    },
    stats: STAT_KEYS.reduce<Record<string, number>>((acc, k) => {
      acc[k] = Math.round(c.stats[k]);
      return acc;
    }, {}),
    trend_30d: STAT_KEYS.reduce<Record<string, number>>((acc, k) => {
      acc[k] = Math.round(c.trend30d[k]);
      return acc;
    }, {}),
    quests_today: c.quests.map((q) => ({
      name: q.name,
      tier: q.tier,
      progress: `${q.actual} / ${q.target} ${q.unit}`,
      done: q.completed,
      grants: q.grants.map((g) => `+${g.perHour} ${g.stat}/hr`),
      exp: q.exp,
    })),
    activity: {
      minutes_today: c.minutesToday,
      minutes_7d: c.minutesThisWeek,
      sessions_7d: c.sessionsThisWeek,
      days_since_last_log: c.daysSinceLastLog,
    },
    decay_warnings: c.warnings,
  };
}

// ─────────────────────────────────────────────────────────────
// Local deterministic responder
// ─────────────────────────────────────────────────────────────

/** Column starts, in characters, for the monospace blocks the design specifies. */
const TREND_GLYPH_COL = 10;
const QUEST_VALUE_COL = 21;
const FIELD_VALUE_COL = 15;

type Intent = 'easier' | 'why' | 'pattern' | 'status' | 'greeting' | 'help' | 'unknown';

function detectIntent(text: string): Intent {
  const t = text.toLowerCase();
  if (/easier|lighter|too (hard|much)|reduce|scale back|tired|exhaust|no sleep|sleep|sick|rest day|skip/.test(t))
    return 'easier';
  if (/pattern|trend|last month|30 day|how am i|how'?m i|am i doing|progress|compare|stats?\b/.test(t))
    return 'pattern';
  if (/\bwhy\b|reason|purpose|point of|explain|what does .* do/.test(t)) return 'why';
  if (/today|next|status|brief|what should i|quest|remaining|left/.test(t)) return 'status';
  if (/^(hi|hey|hello|yo|sup|greetings)\b/.test(t)) return 'greeting';
  if (/help|what can you|commands?/.test(t)) return 'help';
  return 'unknown';
}

function localReply(context: CoachContext, userText: string): string {
  switch (detectIntent(userText)) {
    case 'easier':
      return recalibration(context);
    case 'pattern':
      return trajectory(context);
    case 'why':
      return questRationale(context);
    case 'status':
    case 'greeting':
      return briefing(context);
    case 'help':
      return capabilities(context);
    default:
      return `${briefing(context)}\n\nAsk about a quest, your pattern, or your load. I answer plainly.`;
  }
}

/** "Show my pattern" — the 30-day trajectory block. */
function trajectory(c: CoachContext): string {
  const head = '> Analyzing 30-day trajectory…';

  const ranked = STAT_KEYS.map((stat) => ({ stat, delta: Math.round(c.trend30d[stat]) })).sort(
    (a, b) => b.delta - a.delta
  );
  const moved = ranked.filter((r) => r.delta > 0);

  if (!moved.length) {
    return [
      head,
      '',
      'No stat has moved in 30 days.',
      '',
      'The record begins the moment you act. Log one quest.',
    ].join('\n');
  }

  const weakest = ranked[ranked.length - 1];
  const rows = ranked
    .slice(0, 4)
    .map((r) =>
      pad(`${r.stat}: +${r.delta}`, TREND_GLYPH_COL) +
      (r.delta >= 5 ? '▲' : '─') +
      '  ' +
      verdict(r, weakest)
    );

  const close =
    weakest.delta < 5
      ? `${nameOf(weakest.stat)} dulls without practice. Queue it before it costs you points.`
      : 'Every attribute is moving. Hold the rhythm.';

  return [head, '', ...rows, '', close].join('\n');
}

function verdict(row: { stat: StatKey; delta: number }, weakest: { stat: StatKey; delta: number }): string {
  if (row.stat === weakest.stat && row.delta < 5) return 'attention drift detected';
  if (row.delta >= 12) return 'ahead of pace';
  if (row.delta >= 5) return 'steady';
  if (row.delta > 0) return 'recovering';
  return 'no movement';
}

/** "Suggest something easier" — today's board at a survivable load. */
function recalibration(c: CoachContext): string {
  const head = '> Acknowledged. Recalibrating.';
  const open = c.quests.filter((q) => !q.completed);

  if (!c.quests.length) {
    return [head, '', 'No quests are active today.', '', 'There is nothing to lighten. Rest is already yours.'].join('\n');
  }
  if (!open.length) {
    return [head, '', 'Every quest today is cleared.', '', 'The load is already zero. Recover tonight.'].join('\n');
  }

  const ordered = [...open].sort((a, b) => tierWeight(b.tier) - tierWeight(a.tier));
  const rows = ordered.map((q, i) => {
    if (i === 0) {
      const half = Math.max(1, Math.round(q.target / 2));
      return pad(q.name, QUEST_VALUE_COL) + `${q.target} → ${half} ${q.unit}`;
    }
    if (i === 1) return pad(q.name, QUEST_VALUE_COL) + 'defer to tomorrow';
    return pad(q.name, QUEST_VALUE_COL) + 'unchanged';
  });

  return [head, '', ...rows, '', 'Recover tonight. The path does not run from you.'].join('\n');
}

/** "Why this quest?" — the mechanics behind the first quest still open today. */
function questRationale(c: CoachContext): string {
  const quest = c.quests.find((q) => !q.completed) ?? c.quests[0];
  if (!quest) {
    return 'No quest is assigned today. Add a habit and I will explain what it costs you.';
  }

  const grants = quest.grants.length
    ? quest.grants.map((g) => `+${g.perHour} ${g.stat}`).join('  ')
    : 'nothing measurable';
  const primary = quest.grants[0]?.stat;
  const delta = primary ? Math.round(c.trend30d[primary]) : 0;

  const rows = [
    pad('Tier', FIELD_VALUE_COL) + quest.tier,
    pad('Target', FIELD_VALUE_COL) + `${quest.actual} / ${quest.target} ${quest.unit}`,
    pad('Grants', FIELD_VALUE_COL) + `${grants} per hour`,
    pad('Reward', FIELD_VALUE_COL) + `${quest.exp} EXP`,
  ];

  const close = primary
    ? delta > 0
      ? `${nameOf(primary)} has moved +${delta} in 30 days. This quest is why.`
      : `${nameOf(primary)} has not moved in 30 days. Neglect it and decay takes the difference.`
    : 'Complete it and the board clears.';

  const flavor = quest.flavor ? [`"${quest.flavor}"`, ''] : [];

  return [`> Query: ${quest.name}.`, '', ...rows, '', ...flavor, close].join('\n');
}

/** The default readout: where the player stands right now. */
function briefing(c: CoachContext): string {
  const cleared = c.quests.filter((q) => q.completed).length;
  const rows = [
    pad('Quests', FIELD_VALUE_COL) + `${cleared} / ${c.quests.length} cleared`,
    pad('Streak', FIELD_VALUE_COL) + `${c.streak} ${c.streak === 1 ? 'day' : 'days'}`,
    pad('Today', FIELD_VALUE_COL) + (c.minutesToday ? formatDuration(c.minutesToday) : 'nothing logged'),
    pad('EXP', FIELD_VALUE_COL) + `${Math.round(c.exp)} / ${Math.round(c.expThreshold)}`,
  ];

  const remaining = c.quests.length - cleared;
  const close = c.warnings.length
    ? c.warnings[0]
    : remaining > 0
      ? `${countWord(remaining)} ${remaining === 1 ? 'quest remains' : 'quests remain'}. The hollow does not wait for resolve.`
      : 'The board is clear. Hold the line tomorrow.';

  return [`> Day ${c.day}. Level ${c.level} · ${c.tier}.`, '', ...rows, '', close].join('\n');
}

function capabilities(c: CoachContext): string {
  return [
    '> Interface online.',
    '',
    pad('Why this quest?', QUEST_VALUE_COL) + 'mechanics and cost',
    pad('Show my pattern', QUEST_VALUE_COL) + '30-day trajectory',
    pad('Suggest easier', QUEST_VALUE_COL) + 'reduced load',
    '',
    `Speak plainly, ${c.name}. I read your logs, not your intent.`,
  ].join('\n');
}

// ─────────────────────────────────────────────────────────────
// Formatting helpers
// ─────────────────────────────────────────────────────────────

/** Pads to a fixed column so values align in the monospace bubble. */
function pad(label: string, width: number): string {
  return label.length >= width ? `${label} ` : label + ' '.repeat(width - label.length);
}

function tierWeight(tier: QuestTier): number {
  return tier === 'T3' ? 3 : tier === 'T2' ? 2 : 1;
}

const STAT_LONG: Record<StatKey, string> = {
  STR: 'Strength',
  AGI: 'Agility',
  END: 'Endurance',
  INT: 'The mind',
  FOC: 'Focus',
  CHR: 'Presence',
};

function nameOf(stat: StatKey): string {
  return STAT_LONG[stat];
}

const COUNT_WORDS = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];

function countWord(n: number): string {
  return COUNT_WORDS[n] ?? String(n);
}

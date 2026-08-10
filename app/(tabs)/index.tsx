import { Redirect, useFocusEffect, useIsFocused, useRouter } from 'expo-router';
import { useCallback, useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import {
  AvatarHero,
  CoinChip,
  IconButton,
  QuestCard,
  Screen,
  SectionHeading,
  SectionLabel,
  SmallButton,
  StatChip,
  StreakChip,
  SystemMessage,
  Txt,
  XpBar,
  type QuestReward,
} from '@/components/ui';
import { currentStreak } from '@/domain/achievements';
import { dayKey, daysSince } from '@/domain/dates';
import {
  avatarTierForLevel,
  expProgress,
  expThreshold,
  formatExp,
  tierForLevel,
} from '@/domain/progression';
import { questRewards, questsForDate } from '@/domain/quests';
import { STAT_KEYS, STAT_NAMES, formatStat, type StatKey } from '@/domain/stats';
import type { Habit, Quest } from '@/domain/types';
import { useAppStore } from '@/store/appStore';
import { boxShadow } from '@/theme/effects';
import { text } from '@/theme/tokens';

type QuestRow = { quest: Quest; habit: Habit; rewards: QuestReward[] };

export default function Home() {
  const router = useRouter();
  const isFocused = useIsFocused();

  const level = useAppStore((s) => s.player.level);
  const currentExp = useAppStore((s) => s.player.currentExp);
  const stats = useAppStore((s) => s.player.stats);
  const coins = useAppStore((s) => s.player.coins);
  const sigilColor = useAppStore((s) => s.player.sigilColor);
  const journeyStart = useAppStore((s) => s.player.journeyStart);
  const journeyLengthDays = useAppStore((s) => s.player.journeyLengthDays);
  const logs = useAppStore((s) => s.logs);
  const habits = useAppStore((s) => s.habits);
  const quests = useAppStore((s) => s.quests);
  const pendingLevelUp = useAppStore((s) => s.pendingLevelUp);
  const ensureTodaysQuests = useAppStore((s) => s.ensureTodaysQuests);

  // A day can turn over while the app is backgrounded, so re-check on every focus.
  useFocusEffect(
    useCallback(() => {
      ensureTodaysQuests();
    }, [ensureTodaysQuests])
  );

  const streak = useMemo(() => currentStreak(logs), [logs]);

  // `today` is a dep so the board still turns over if the app sits open past midnight.
  const today = dayKey();
  const rows = useMemo<QuestRow[]>(() => {
    const byId = new Map(habits.map((h) => [h.id, h]));
    return questsForDate(quests, today).flatMap((quest) => {
      const habit = byId.get(quest.habitId);
      return habit ? [{ quest, habit, rewards: rewardsFor(habit, quest.target) }] : [];
    });
  }, [quests, habits, today]);

  const topStat = useMemo(
    () => STAT_KEYS.reduce((best, key) => (stats[key] > stats[best] ? key : best), STAT_KEYS[0]),
    [stats]
  );

  const completed = rows.filter((r) => r.quest.completed).length;
  const remaining = rows.length - completed;
  const day = Math.max(1, daysSince(journeyStart) + 1);
  const tier = tierForLevel(level);
  const threshold = expThreshold(level);

  // No logs at all is the day-one state: one highlighted quest and a different greeting.
  const firstDay = logs.length === 0;
  const greeting = greetingFor({
    firstDay,
    day,
    journeyLengthDays,
    total: rows.length,
    remaining,
    hasHabits: habits.length > 0,
  });

  if (isFocused && pendingLevelUp) return <Redirect href="/level-up" />;

  return (
    <Screen glow particles={14} contentStyle={styles.content} testID="home-screen">
      <View style={styles.header}>
        <IconButton
          onPress={() => router.push('/settings')}
          accessibilityLabel="Open menu"
          testID="home-menu"
          style={styles.menuButton}
        >
          <MenuGlyph />
        </IconButton>

        <View style={styles.headerCenter}>
          <View testID="home-streak" accessible accessibilityLabel={`${streak} day streak`}>
            <StreakChip days={streak} />
          </View>
          <View testID="home-coins" accessible accessibilityLabel={`${coins} coins`}>
            <CoinChip amount={coins} />
          </View>
        </View>

        <IconButton
          onPress={() => router.push('/settings')}
          accessibilityLabel="Open settings"
          testID="home-settings"
          style={styles.gearButton}
        >
          <GearGlyph />
        </IconButton>
      </View>

      <View testID="home-greeting" style={styles.greeting}>
        <SystemMessage>{`> ${greeting}`}</SystemMessage>
      </View>

      <View style={styles.hero}>
        <View style={styles.vignette} pointerEvents="none" />
        <AvatarHero size={260} tier={avatarTierForLevel(level)} color={sigilColor} />
      </View>

      <View style={styles.levelRow}>
        <View style={styles.levelLeft}>
          <SectionLabel style={styles.levelLabel}>LEVEL</SectionLabel>
          <Txt family="mono" weight="extrabold" size={32} lineHeight={32} color={text.t1} tabular testID="home-level">
            {level}
          </Txt>
        </View>
        <Txt
          family="mono"
          weight="semibold"
          size={11}
          tracking={1.2}
          color={text.t2}
          tabular
          style={styles.xpReadout}
          testID="home-xp"
        >
          {formatExp(currentExp)} / {formatExp(threshold)} XP
        </Txt>
      </View>

      <XpBar value={expProgress(level, currentExp)} style={styles.xpBar} />

      <Txt family="geist" size={12} tracking={0.3} color={text.t3} style={styles.journeyLine}>
        {tier.name} Tier · Day {day} / {journeyLengthDays}
      </Txt>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.statRail}
        contentContainerStyle={styles.statRailContent}
        testID="home-stat-rail"
      >
        {STAT_KEYS.map((key) => (
          <Pressable
            key={key}
            onPress={() => router.push('/(tabs)/character')}
            accessibilityRole="button"
            accessibilityLabel={`${STAT_NAMES[key]} ${formatStat(stats[key])}, open character sheet`}
            testID={`home-stat-${key}`}
            style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
          >
            <StatChip stat={key} value={formatStat(stats[key])} big active={key === topStat} />
          </Pressable>
        ))}
      </ScrollView>

      <SectionHeading
        label="TODAY'S QUESTS"
        trailing={`${completed} OF ${rows.length}`}
        style={styles.questsHeading}
      />

      <View style={styles.questList}>
        {rows.length === 0 ? (
          <SystemMessage
            cursor={false}
            action={
              <SmallButton
                variant="outline"
                onPress={() => router.push('/habits')}
                testID="home-open-library"
                style={styles.emptyAction}
              >
                Open Habit Library →
              </SmallButton>
            }
          >
            {habits.length === 0
              ? '> No quests bound. Choose the habits you will be held to.'
              : '> Nothing is scheduled today. Rest, or bind another habit.'}
          </SystemMessage>
        ) : (
          rows.map(({ quest, habit, rewards }, i) => (
            <QuestCard
              key={quest.id}
              icon={habit.icon}
              title={habit.name}
              desc={habit.flavor}
              target={quest.target}
              actual={quest.actual}
              unit={habit.unit}
              tier={habit.tier}
              rewards={rewards}
              completed={quest.completed}
              highlight={firstDay && i === 0}
              testID={`home-quest-${habit.id}`}
              onPress={() => router.push({ pathname: '/quest/[id]', params: { id: quest.id } })}
              onLog={() => router.push({ pathname: '/log/[questId]', params: { questId: quest.id } })}
            />
          ))
        )}
      </View>
    </Screen>
  );
}

/** The System's daily line. Real day count, real quests left. */
function greetingFor({
  firstDay,
  day,
  journeyLengthDays,
  total,
  remaining,
  hasHabits,
}: {
  firstDay: boolean;
  day: number;
  journeyLengthDays: number;
  total: number;
  remaining: number;
  hasHabits: boolean;
}): string {
  if (!hasHabits) return 'The path is unmarked. Bind your first habit.';
  if (firstDay) return `Day ${day} begins. The path opens.`;
  if (total === 0) return `Day ${day} of ${journeyLengthDays}. Nothing is scheduled today.`;
  if (remaining === 0) return `Day ${day} of ${journeyLengthDays}. Every quest is cleared.`;
  if (remaining === 1) return `Day ${day} of ${journeyLengthDays}. One quest remains.`;
  return `Day ${day} of ${journeyLengthDays}. ${countWord(remaining)} quests remain.`;
}

const WORDS = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];

function countWord(n: number): string {
  return WORDS[n] ?? String(n);
}

/** What clearing the quest's full target is worth, as reward chips. */
function rewardsFor(habit: Habit, target: number): QuestReward[] {
  const { statGains } = questRewards(habit, target);
  return (Object.entries(statGains) as [StatKey, number][])
    .map(([stat, gain]) => ({ stat, xp: Math.round(gain) }))
    .filter((r) => r.xp > 0)
    .sort((a, b) => b.xp - a.xp);
}

function MenuGlyph({ color = text.t2, size = 22 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M4 7h16M4 12h16M4 17h16" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

function GearGlyph({ color = text.t2, size = 22 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={12} r={3} stroke={color} strokeWidth={1.6} />
      <Path
        d="M19 12a7 7 0 0 0-.2-1.7l2-1.5-2-3.4-2.4.9a7 7 0 0 0-3-1.7L13 2h-2l-.4 2.6a7 7 0 0 0-3 1.7L5.2 5.4l-2 3.4 2 1.5A7 7 0 0 0 5 12c0 .6.1 1.1.2 1.7l-2 1.5 2 3.4 2.4-.9a7 7 0 0 0 3 1.7L11 22h2l.4-2.6a7 7 0 0 0 3-1.7l2.4.9 2-3.4-2-1.5c.1-.6.2-1.1.2-1.7z"
        stroke={color}
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 8,
    paddingBottom: 4,
  },
  menuButton: {
    marginLeft: -8,
  },
  gearButton: {
    marginRight: -8,
  },
  headerCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  greeting: {
    marginTop: 12,
  },
  hero: {
    marginTop: 24,
    alignItems: 'center',
  },
  // The frosted disc the sigil floats inside — 280 wide, offset 20 below the top.
  vignette: {
    position: 'absolute',
    top: 20,
    alignSelf: 'center',
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: 'rgba(28,28,40,0.6)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    ...boxShadow('0px 24px 48px rgba(0,0,0,0.4)'),
  },
  levelRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  levelLeft: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  levelLabel: {
    marginBottom: 3,
  },
  xpReadout: {
    marginBottom: 3,
  },
  xpBar: {
    marginTop: 8,
  },
  journeyLine: {
    marginTop: 8,
  },
  statRail: {
    marginTop: 24,
    marginRight: -20,
  },
  statRailContent: {
    gap: 8,
    paddingTop: 4,
    paddingBottom: 8,
    paddingRight: 20,
  },
  questsHeading: {
    marginTop: 24,
  },
  questList: {
    marginTop: 12,
    gap: 12,
  },
  emptyAction: {
    marginTop: 12,
    alignSelf: 'flex-start',
  },
});

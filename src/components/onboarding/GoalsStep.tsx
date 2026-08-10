import { LinearGradient } from 'expo-linear-gradient';
import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { PrimaryButton, SectionHeading, StatIcon, Txt } from '@/components/ui';
import { HABIT_LIBRARY } from '@/domain/defaults';
import { unitLabel } from '@/domain/quests';
import { focusRing } from '@/theme/effects';
import { STAT_META, accent, alpha, border, radius, surface, text } from '@/theme/tokens';
import { GOALS, MAX_GOALS, habitsForGoals } from './config';
import { CheckBadge, useSelectionScale } from './parts';

const PAD = 20;
const GUTTER = 10;

export type GoalsStepProps = {
  goals: string[];
  habitIds: string[];
  onToggleGoal: (id: string) => void;
  onToggleHabit: (id: string) => void;
  onContinue: () => void;
};

/** Step 2 — the paths the player is here to walk, and the quests they seed. */
export function GoalsStep({ goals, habitIds, onToggleGoal, onToggleHabit, onContinue }: GoalsStepProps) {
  const { width } = useWindowDimensions();
  const tile = (width - PAD * 2 - GUTTER) / 2;

  const proposed = useMemo(() => {
    const ids = habitsForGoals(goals);
    return HABIT_LIBRARY.filter((h) => ids.includes(h.id));
  }, [goals]);

  return (
    <ScrollView
      testID="onboarding-step-goals"
      style={styles.scroll}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Txt size={30} weight="bold" tracking={-0.6} lineHeight={35}>
        {'What are you\nhere to build?'}
      </Txt>
      <Txt size={14} color={text.t2} style={styles.sub}>
        Pick up to {MAX_GOALS}. The System will calibrate.
      </Txt>

      <View style={styles.grid}>
        {GOALS.map((goal) => (
          <GoalTile
            key={goal.id}
            goal={goal}
            size={tile}
            picked={goals.includes(goal.id)}
            onPress={() => onToggleGoal(goal.id)}
          />
        ))}
      </View>

      <SectionHeading
        label="Starter quests"
        trailing={`${habitIds.length} TRACKED`}
        style={styles.heading}
      />

      {proposed.length === 0 ? (
        <Txt size={13} color={text.t3} lineHeight={20}>
          No path picked yet. Continue without one and the System seeds its default five.
        </Txt>
      ) : (
        <View style={styles.habits}>
          {proposed.map((habit) => {
            const tracked = habitIds.includes(habit.id);
            return (
              <Pressable
                key={habit.id}
                testID={`starter-habit-${habit.id}`}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: tracked }}
                accessibilityLabel={`${habit.name}, ${habit.defaultTarget} ${habit.unit} daily`}
                onPress={() => onToggleHabit(habit.id)}
                style={({ pressed }) => [
                  styles.habitRow,
                  {
                    borderColor: tracked ? alpha(accent.base, 0.45) : border.base,
                    opacity: pressed ? 0.75 : 1,
                  },
                ]}
              >
                <Txt size={16} style={styles.habitIcon}>
                  {habit.icon}
                </Txt>
                <View style={styles.habitBody}>
                  <Txt size={14} weight="semibold">
                    {habit.name}
                  </Txt>
                  <Txt family="mono" size={10} color={text.t3} tracking={0.4} tabular>
                    {`${habit.defaultTarget} ${unitLabel(habit.unit, habit.defaultTarget).toUpperCase()} · ${habit.tier}`}
                  </Txt>
                </View>
                {tracked ? <CheckBadge size={20} /> : <View style={styles.habitEmpty} />}
              </Pressable>
            );
          })}
        </View>
      )}

      <View style={styles.footer}>
        <Txt family="mono" size={11} color={text.t3} tracking={0.6} tabular>
          {goals.length} / {MAX_GOALS} SELECTED
        </Txt>
        <PrimaryButton full={false} height={48} onPress={onContinue} testID="goals-continue">
          Continue →
        </PrimaryButton>
      </View>
    </ScrollView>
  );
}

function GoalTile({
  goal,
  size,
  picked,
  onPress,
}: {
  goal: (typeof GOALS)[number];
  size: number;
  picked: boolean;
  onPress: () => void;
}) {
  const scale = useSelectionScale(picked);
  const glow = goal.stats[0] ? STAT_META[goal.stats[0]].color : accent.base;

  return (
    <Pressable
      testID={`goal-${goal.id}`}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: picked }}
      accessibilityLabel={goal.name}
      onPress={onPress}
      style={{ width: size, height: size }}
    >
      <Animated.View
        style={[
          styles.tile,
          { borderColor: picked ? alpha(accent.base, 0.7) : border.base },
          picked && focusRing(),
          scale,
        ]}
      >
        {/* radial-gradient(circle at 100% 100%, `${statColor}22`) */}
        <LinearGradient
          colors={['transparent', alpha(glow, 0.13)]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          pointerEvents="none"
          style={StyleSheet.absoluteFill}
        />

        <View style={styles.tileIcons}>
          {goal.stats.map((stat) => (
            <View key={stat} style={[styles.tileIcon, { backgroundColor: alpha(STAT_META[stat].color, 0.13) }]}>
              <StatIcon stat={stat} size={11} />
            </View>
          ))}
          {goal.stats.length === 0 && (
            <View style={[styles.tileIcon, styles.tileIconNeutral]}>
              <Txt size={12} color={accent.soft}>
                ✦
              </Txt>
            </View>
          )}
        </View>

        <Txt size={15} weight="semibold" lineHeight={20} style={styles.tileName}>
          {goal.name}
        </Txt>

        {picked && (
          <View style={styles.tileCheck}>
            <CheckBadge />
          </View>
        )}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: PAD,
    paddingTop: 18,
    paddingBottom: 30,
  },
  sub: {
    marginTop: 6,
    marginBottom: 24,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: GUTTER,
  },
  tile: {
    flex: 1,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    backgroundColor: alpha(surface.card, 0.6),
    padding: 14,
    overflow: 'hidden',
  },
  tileIcons: {
    flexDirection: 'row',
    gap: 4,
  },
  tileIcon: {
    width: 18,
    height: 18,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileIconNeutral: {
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  tileName: {
    position: 'absolute',
    left: 14,
    right: 14,
    bottom: 12,
  },
  tileCheck: {
    position: 'absolute',
    top: 12,
    right: 12,
  },
  heading: {
    marginTop: 28,
    marginBottom: 12,
  },
  habits: {
    gap: 8,
  },
  habitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: radius.md,
    borderWidth: 1,
    backgroundColor: surface.card,
  },
  habitIcon: {
    width: 22,
    textAlign: 'center',
  },
  habitBody: {
    flex: 1,
    gap: 3,
  },
  habitEmpty: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: border.base,
  },
  footer: {
    marginTop: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});

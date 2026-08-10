import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { alpha, border, radius, status, surface, text } from '@/theme/tokens';
import { focusRing } from '@/theme/effects';
import type { StatKey } from '@/domain/stats';
import type { QuestTier } from '@/domain/types';
import { RewardChip, TierBadge } from './chips';
import { SmallButton } from './Button';
import { Txt } from './Txt';
import { XpBar } from './XpBar';

export type QuestReward = { stat: StatKey; xp: number };

export type QuestCardProps = {
  icon?: string;
  title: string;
  desc: string;
  target: number;
  actual: number;
  unit?: string;
  rewards?: QuestReward[];
  tier?: QuestTier;
  completed?: boolean;
  /** Violet border + focus ring — used for the day-one first quest. */
  highlight?: boolean;
  onPress?: () => void;
  onLog?: () => void;
  testID?: string;
};

/** The most-touched component in the app, ported from primitives.jsx `QuestCard`. */
export function QuestCard({
  icon = '⚔',
  title,
  desc,
  target,
  actual,
  unit,
  rewards = [],
  tier = 'T2',
  completed = false,
  highlight = false,
  onPress,
  onLog,
  testID,
}: QuestCardProps) {
  const pct = target > 0 ? Math.min(1, actual / target) : 0;

  return (
    // The card body and the Log action are siblings rather than nested: a
    // pressable inside a pressable renders as <button> inside <button> on web.
    <View
      style={[
        styles.card,
        {
          borderColor: highlight ? border.active : border.base,
          opacity: completed ? 0.7 : 1,
        },
        highlight && focusRing(),
      ]}
    >
      {completed && <View style={styles.completedWash} pointerEvents="none" />}

      <Pressable
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={`${title}, ${actual} of ${target}${unit ? ` ${unit}` : ''}${completed ? ', complete' : ''}`}
        onPress={onPress}
        style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
      >
        <View style={styles.header}>
          <View style={styles.iconBox}>
            <Txt size={14}>{icon}</Txt>
          </View>
          <Txt family="geist" weight="semibold" size={17} tracking={-0.1} color={text.t1} style={styles.title}>
            {title}
          </Txt>
          <TierBadge tier={tier} />
          {completed && (
            <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
              <Path
                d="M4 12l5 5L20 6"
                stroke={status.success}
                strokeWidth={2.4}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
          )}
        </View>

        <Txt family="geist" size={13} color={text.t2} lineHeight={20} italic style={styles.desc}>
          “{desc}”
        </Txt>

        <View style={styles.progressRow}>
          <XpBar
            value={pct}
            height={4}
            glow={false}
            color={completed ? status.success : undefined}
            style={styles.bar}
          />
          <Txt family="mono" weight="semibold" size={12} color={text.t1} tabular>
            {formatAmount(actual)}
            <Txt family="mono" weight="semibold" size={12} color={text.t3} tabular>
              {' '}
              / {formatAmount(target)}
            </Txt>
          </Txt>
        </View>
      </Pressable>

      <View style={styles.footer}>
        <View style={styles.rewards}>
          {rewards.map((r) => (
            <RewardChip key={r.stat} stat={r.stat} xp={r.xp} />
          ))}
        </View>
        {!completed && onLog && (
          <SmallButton variant="outline" onPress={onLog} testID={`${testID ?? 'quest'}-log`}>
            Log →
          </SmallButton>
        )}
      </View>
    </View>
  );
}

/** Trims trailing zeros so 5 shows as `5` and 2.5 as `2.5`. */
function formatAmount(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(1);
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.md,
    backgroundColor: surface.card,
    borderWidth: 1,
    padding: 16,
    position: 'relative',
    overflow: 'hidden',
  },
  completedWash: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: alpha(status.success, 0.04),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  iconBox: {
    width: 28,
    height: 28,
    borderRadius: radius.sm,
    backgroundColor: surface.bg,
    borderWidth: 1,
    borderColor: border.base,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    flex: 1,
  },
  desc: {
    marginBottom: 12,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  bar: {
    flex: 1,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  rewards: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    flex: 1,
  },
});

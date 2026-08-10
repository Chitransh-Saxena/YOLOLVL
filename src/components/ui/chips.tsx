import { StyleSheet, View, type ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { STAT_META, accent, alpha, border, radius, status, surface, text } from '@/theme/tokens';
import { StatIcon } from './StatIcon';
import { Txt } from './Txt';

// ─────────────────────────────────────────────────────────────
// StatChip — the bread-and-butter pill: icon + label + value.
// ─────────────────────────────────────────────────────────────
export function StatChip({
  stat,
  value,
  active = false,
  big = false,
  style,
}: {
  stat: keyof typeof STAT_META;
  value: string | number;
  active?: boolean;
  big?: boolean;
  style?: ViewStyle;
}) {
  const m = STAT_META[stat];
  return (
    <View
      style={[
        styles.statChip,
        {
          height: big ? 36 : 32,
          backgroundColor: active ? alpha(m.color, 0.12) : surface.card,
          borderColor: active ? alpha(m.color, 0.33) : 'transparent',
        },
        style,
      ]}
    >
      <StatIcon stat={stat} size={14} />
      <Txt family="geist" weight="semibold" size={11} tracking={1.2} color={m.color}>
        {m.label}
      </Txt>
      <Txt family="mono" weight="semibold" size={big ? 16 : 14} color={text.t1} tabular style={styles.statChipValue}>
        {value}
      </Txt>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────
// RewardChip — small "+12 STR" reward pill.
// ─────────────────────────────────────────────────────────────
export function RewardChip({ stat, xp }: { stat: keyof typeof STAT_META; xp: string | number }) {
  const m = STAT_META[stat];
  return (
    <View
      style={[
        styles.rewardChip,
        { backgroundColor: alpha(m.color, 0.08), borderColor: alpha(m.color, 0.2) },
      ]}
    >
      <Txt family="mono" weight="semibold" size={11} tracking={0.2} color={m.color}>
        +{xp} {m.label}
      </Txt>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────
// TierBadge — T1 / T2 / T3 caption pill.
// ─────────────────────────────────────────────────────────────
export function TierBadge({ tier = 'T2', color = text.t3 }: { tier?: string; color?: string }) {
  return (
    <View style={[styles.tierBadge, { borderColor: color === text.t3 ? border.base : alpha(color, 0.4) }]}>
      <Txt family="mono" weight="semibold" size={10} tracking={0.6} color={color}>
        {tier}
      </Txt>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────
// StreakChip — flame + streak count. Warms at 7 days, gilds at 30.
// ─────────────────────────────────────────────────────────────
export function StreakChip({ days = 0, style }: { days?: number; style?: ViewStyle }) {
  const warm = days >= 7;
  const gold = days >= 30;
  return (
    <View
      style={[
        styles.streakChip,
        {
          backgroundColor: warm ? 'rgba(255,184,75,0.06)' : surface.card,
          borderColor: gold ? 'rgba(255,184,75,0.55)' : border.base,
        },
        style,
      ]}
    >
      <Svg width={13} height={14} viewBox="0 0 24 24" fill="none">
        <Path
          d="M12 22c4.5 0 8-3 8-7.5 0-3-1.7-4.5-3.5-6-1-1-1.5-2.5-1.5-4-2 1-3 3-3 5-1-1-2-2.5-2-4-3 2-6 6-6 9.5C4 19 7.5 22 12 22z"
          fill={status.warning}
        />
        <Path
          d="M12 22c2.5 0 4.5-1.7 4.5-4.2 0-1.7-1-2.5-2-3.5-.6-.6-.9-1.4-.9-2.3-1.1.6-1.7 1.7-1.7 2.8-.6-.6-1.1-1.4-1.1-2.3-1.7 1.1-3.4 3.4-3.4 5.3C7.4 20.3 9.5 22 12 22z"
          fill="#FF6B6B"
        />
      </Svg>
      <Txt family="mono" weight="semibold" size={13} color={text.t1} tabular>
        {days}
      </Txt>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────
// CoinChip — the header currency pill ("🪙 12").
// ─────────────────────────────────────────────────────────────
export function CoinChip({ amount = 0 }: { amount?: number }) {
  return (
    <View style={styles.coinChip}>
      <View style={styles.coin} />
      <Txt family="mono" weight="semibold" size={13} color={text.t1} tabular>
        {amount}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  statChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    borderRadius: radius.pill,
    borderWidth: 1,
    flexShrink: 0,
  },
  statChipValue: {
    marginLeft: 2,
  },
  rewardChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    height: 22,
    paddingHorizontal: 8,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  tierBadge: {
    justifyContent: 'center',
    alignItems: 'center',
    height: 18,
    paddingHorizontal: 6,
    borderRadius: radius.xs,
    borderWidth: 1,
  },
  streakChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    height: 28,
    paddingHorizontal: 10,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  coinChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 28,
    paddingHorizontal: 10,
    borderRadius: radius.pill,
    backgroundColor: surface.card,
    borderWidth: 1,
    borderColor: border.base,
  },
  coin: {
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: status.warning,
    borderWidth: 1,
    borderColor: alpha(accent.base, 0),
  },
});

import { Pressable, StyleSheet, View } from 'react-native';
import { StatIcon, StatSparkline, Txt } from '@/components/ui';
import { formatStat } from '@/domain/stats';
import { STAT_META, accent, alpha, border, radius, status, surface, text } from '@/theme/tokens';
import { TREND_DAYS, formatDelta, type StatTrend } from './derive';
import { AccentPlus } from './glyphs';

export function StatCard({
  trend,
  width,
  canAllocate,
  onAllocate,
}: {
  trend: StatTrend;
  width: number;
  canAllocate: boolean;
  onAllocate: () => void;
}) {
  const meta = STAT_META[trend.key];
  const rounded = Math.round(trend.delta);
  const deltaColor = rounded > 0 ? status.success : rounded < 0 ? status.danger : text.t3;
  const delta = formatDelta(trend.delta);

  return (
    <View testID={`stat-card-${trend.key}`} style={[styles.card, { width }]}>
      {/* Oversized glyph bleeding out of the corner — pure texture, not a control. */}
      <View style={styles.watermark} pointerEvents="none">
        <StatIcon stat={trend.key} size={70} color={meta.color} />
      </View>

      <View style={styles.labelRow}>
        <StatIcon stat={trend.key} size={16} />
        <Txt family="geist" weight="medium" size={11} tracking={1.2} uppercase color={meta.color}>
          {meta.label}
        </Txt>
      </View>

      <View style={styles.valueRow}>
        <View style={styles.valueGroup}>
          <Txt family="mono" weight="bold" size={28} lineHeight={28} color={text.t1} tabular>
            {formatStat(trend.value)}
          </Txt>
          <Txt family="mono" weight="semibold" size={11} color={deltaColor} tabular>
            {delta}
          </Txt>
        </View>
        {canAllocate && (
          <Pressable
            testID={`stat-allocate-${trend.key}`}
            accessibilityRole="button"
            accessibilityLabel={`Allocate one point to ${meta.name}`}
            onPress={onAllocate}
            hitSlop={8}
            style={({ pressed }) => [styles.allocate, { opacity: pressed ? 0.6 : 1 }]}
          >
            <AccentPlus size={14} />
          </Pressable>
        )}
      </View>

      <View style={styles.spark}>
        <StatSparkline data={trend.series} color={meta.color} width={width - 28} height={28} />
      </View>

      <Txt family="mono" size={10} tracking={0.6} color={text.t3}>
        {TREND_DAYS}D · {rounded === 0 ? 'flat' : `${delta} this week`}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.md,
    backgroundColor: surface.card,
    borderWidth: 1,
    borderColor: border.base,
    padding: 14,
    overflow: 'hidden',
  },
  watermark: {
    position: 'absolute',
    top: -10,
    right: -10,
    opacity: 0.06,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  valueGroup: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  allocate: {
    width: 26,
    height: 26,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: alpha(accent.base, 0.15),
    borderWidth: 1,
    borderColor: alpha(accent.base, 0.35),
  },
  spark: {
    marginTop: 10,
    marginBottom: 2,
  },
});

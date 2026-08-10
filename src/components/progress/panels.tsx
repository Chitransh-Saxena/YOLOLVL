import { Pressable, StyleSheet, View, type ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { SectionLabel, StatSparkline, Txt } from '@/components/ui';
import { formatDuration } from '@/domain/activities';
import { relativeTime } from '@/domain/dates';
import { formatExp } from '@/domain/progression';
import { boxShadow } from '@/theme/effects';
import { STAT_META, accent, alpha, border, radius, status, surface, text } from '@/theme/tokens';
import { RANGES, rangeLabel, type BreakdownRow, type PersonalRecord, type RangeDays } from './analytics';

// ─────────────────────────────────────────────────────────────
// PanelHeading — `SECTION LABEL ············ trailing caption`
// ─────────────────────────────────────────────────────────────
export function PanelHeading({ label, trailing }: { label: string; trailing?: string }) {
  return (
    <View style={styles.panelHeading}>
      <SectionLabel>{label}</SectionLabel>
      {trailing ? (
        <Txt family="mono" size={10} tracking={0.6} color={text.t3}>
          {trailing}
        </Txt>
      ) : null}
    </View>
  );
}

// ─────────────────────────────────────────────────────────────
// RangeSelector — the header's "30 days ⌄" dropdown.
// ─────────────────────────────────────────────────────────────
export function RangeSelector({
  value,
  open,
  onToggle,
  onChange,
}: {
  value: RangeDays;
  open: boolean;
  onToggle: () => void;
  onChange: (days: RangeDays) => void;
}) {
  return (
    <View style={styles.rangeWrap}>
      <Pressable
        testID="progress-range-toggle"
        accessibilityRole="button"
        accessibilityLabel={`Change range, currently ${rangeLabel(value)}`}
        accessibilityState={{ expanded: open }}
        onPress={onToggle}
        style={({ pressed }) => [styles.rangeButton, { opacity: pressed ? 0.7 : 1 }]}
      >
        <Txt family="geist" weight="medium" size={12} color={text.t2}>
          {rangeLabel(value)}
        </Txt>
        <Svg width={10} height={10} viewBox="0 0 12 12" fill="none">
          <Path
            d={open ? 'M3 7.5L6 4l3 3.5' : 'M3 4.5L6 8l3-3.5'}
            stroke={text.t2}
            strokeWidth={1.6}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      </Pressable>

      {open && (
        <View style={[styles.rangeMenu, boxShadow('0px 12px 28px rgba(0,0,0,0.55)')]}>
          {RANGES.map((days) => {
            const selected = days === value;
            return (
              <Pressable
                key={days}
                testID={`progress-range-${days}`}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                accessibilityLabel={`Show last ${days} days`}
                onPress={() => onChange(days)}
                style={({ pressed }) => [
                  styles.rangeOption,
                  {
                    backgroundColor: selected ? alpha(accent.base, 0.12) : 'transparent',
                    opacity: pressed ? 0.7 : 1,
                  },
                ]}
              >
                <Txt
                  family="geist"
                  weight={selected ? 'semibold' : 'medium'}
                  size={12}
                  color={selected ? accent.soft : text.t2}
                >
                  {rangeLabel(days)}
                </Txt>
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
}

// ─────────────────────────────────────────────────────────────
// DeltaBadge — "▲ 22% vs last week".
// ─────────────────────────────────────────────────────────────
export function DeltaBadge({ percent, caption }: { percent: number | null; caption: string }) {
  if (percent === null) {
    return (
      <Txt family="mono" size={12} color={text.t3}>
        {caption}
      </Txt>
    );
  }

  const up = percent >= 0;
  const color = up ? status.success : status.danger;
  return (
    <View style={styles.delta}>
      <Svg width={10} height={10} viewBox="0 0 12 12" fill="none">
        <Path
          d={up ? 'M3 8l3-4 3 4' : 'M3 4l3 4 3-4'}
          stroke={color}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
      <Txt family="mono" weight="semibold" size={12} color={color} tabular>
        {Math.abs(percent)}% {caption}
      </Txt>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────
// StatTile — the 2×2 headline grid (streaks, grace, active days).
// ─────────────────────────────────────────────────────────────
export function StatTile({
  label,
  value,
  sub,
  highlight = false,
  testID,
}: {
  label: string;
  value: string;
  sub: string;
  highlight?: boolean;
  testID?: string;
}) {
  return (
    <View
      testID={testID}
      accessibilityLabel={`${label}: ${value} ${sub}`}
      style={[
        styles.tile,
        { borderColor: highlight ? alpha(accent.base, 0.4) : border.base },
      ]}
    >
      {highlight && <View style={styles.tileBloom} pointerEvents="none" />}
      <SectionLabel color={highlight ? accent.soft : text.t3}>{label}</SectionLabel>
      <View style={styles.tileValueRow}>
        <Txt family="mono" weight="bold" size={28} color={text.t1} tabular lineHeight={28}>
          {value}
        </Txt>
        <Txt family="mono" size={11} color={text.t3}>
          {sub}
        </Txt>
      </View>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────
// RecordCard — a personal best, under a faint laurel.
// ─────────────────────────────────────────────────────────────
export function RecordCard({ record }: { record: PersonalRecord }) {
  const meta = STAT_META[record.stat];
  return (
    <View
      testID={`progress-record-${record.id}`}
      accessibilityLabel={`${record.name}: ${record.value} ${record.unit}, ${record.date}`}
      style={styles.record}
    >
      <Svg width={80} height={80} viewBox="0 0 80 80" style={styles.laurel}>
        <Path
          d="M40 10 c-15 0 -25 12 -25 28 c0 16 10 28 25 28 c15 0 25 -12 25 -28 c0 -16 -10 -28 -25 -28 z M20 38 q-6 -4 -8 -12 M60 38 q6 -4 8 -12 M22 50 q-6 4 -8 12 M58 50 q6 4 8 12"
          fill="none"
          stroke={meta.color}
          strokeWidth={1.5}
          opacity={0.05}
        />
      </Svg>
      <View style={styles.recordTop}>
        <Txt size={13}>{record.icon}</Txt>
        <SectionLabel color={meta.color}>{meta.label}</SectionLabel>
      </View>
      <View style={styles.tileValueRow}>
        <Txt family="mono" weight="bold" size={26} color={text.t1} tabular lineHeight={26}>
          {record.value}
        </Txt>
        <Txt family="mono" size={11} color={text.t3}>
          {record.unit}
        </Txt>
      </View>
      <Txt family="geist" size={12} color={text.t2} lineHeight={16} style={styles.recordName}>
        {record.name}
      </Txt>
      <Txt family="mono" size={10} tracking={0.4} color={text.t3} style={styles.recordDate}>
        {record.date}
      </Txt>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────
// ActivityRow — one habit/activity in the breakdown, expandable.
// ─────────────────────────────────────────────────────────────
export function ActivityRow({
  row,
  expanded,
  onToggle,
}: {
  row: BreakdownRow;
  expanded: boolean;
  onToggle: () => void;
}) {
  const meta = STAT_META[row.stat];
  return (
    <Pressable
      testID={`progress-activity-${row.id}`}
      accessibilityRole="button"
      accessibilityState={{ expanded }}
      accessibilityLabel={`${row.name}, ${row.sessions} logs. Show details`}
      onPress={onToggle}
      style={({ pressed }) => [styles.activityRow, { opacity: pressed ? 0.75 : 1 }]}
    >
      <View style={styles.activityHead}>
        <View style={styles.activityIcon}>
          <Txt size={16}>{row.icon}</Txt>
        </View>
        <View style={styles.activityBody}>
          <Txt family="geist" weight="semibold" size={14} color={text.t1} numberOfLines={1}>
            {row.name}
          </Txt>
          <View style={styles.activityMeta}>
            <View style={[styles.dot, { backgroundColor: meta.color }]} />
            <Txt family="mono" size={10} tracking={0.8} color={meta.color}>
              {meta.label}
            </Txt>
            <Txt family="mono" size={11} color={text.t3}>
              · {row.sessions} {row.sessions === 1 ? 'log' : 'logs'}
            </Txt>
          </View>
        </View>
        <StatSparkline data={row.perBucket} color={meta.color} width={70} height={26} />
      </View>

      {expanded && (
        <View style={styles.activityDetail}>
          <DetailStat label="TIME" value={formatDuration(Math.round(row.minutes))} />
          <DetailStat label="XP" value={formatExp(row.exp)} />
          <DetailStat label="LAST" value={relativeTime(row.lastAt)} />
        </View>
      )}
    </Pressable>
  );
}

function DetailStat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detailStat}>
      <Txt family="geist" weight="medium" size={9} tracking={1.2} uppercase color={text.t4}>
        {label}
      </Txt>
      <Txt family="mono" weight="semibold" size={13} color={text.t2} tabular>
        {value}
      </Txt>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────
// EmptyPanel — every chart's explicit "nothing here yet" state.
// ─────────────────────────────────────────────────────────────
export function EmptyPanel({
  title,
  hint,
  height = 96,
  action,
  testID,
}: {
  title: string;
  hint: string;
  height?: number;
  action?: React.ReactNode;
  testID?: string;
}) {
  return (
    <View testID={testID} accessibilityLabel={`${title}. ${hint}`} style={[styles.empty, { minHeight: height }]}>
      <Txt family="mono" weight="semibold" size={11} tracking={1.4} uppercase color={text.t3} center>
        {title}
      </Txt>
      <Txt family="geist" size={12} color={text.t4} center lineHeight={17} style={styles.emptyHint}>
        {hint}
      </Txt>
      {action}
    </View>
  );
}

// ─────────────────────────────────────────────────────────────
// HeatmapLegend — "112 active days" + LESS ▢▢▢▢ MORE.
// ─────────────────────────────────────────────────────────────
export function HeatmapLegend({ activeDays }: { activeDays: number }) {
  return (
    <View style={styles.legend}>
      <Txt family="mono" size={11} color={text.t2}>
        <Txt family="mono" weight="semibold" size={11} color={status.success} tabular>
          {activeDays}
        </Txt>
        {` active ${activeDays === 1 ? 'day' : 'days'}`}
      </Txt>
      <View style={styles.legendScale}>
        <Txt family="mono" size={10} color={text.t3}>
          LESS
        </Txt>
        {[0, 0.25, 0.55, 0.95].map((a) => (
          <View
            key={a}
            style={[
              styles.legendSwatch,
              a === 0
                ? { backgroundColor: surface.card, borderWidth: 1, borderColor: border.base }
                : { backgroundColor: alpha(accent.base, a) },
            ]}
          />
        ))}
        <Txt family="mono" size={10} color={text.t3} style={styles.legendMore}>
          MORE
        </Txt>
      </View>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────
// StatLegendToggle — a StatChip that switches its line on and off.
// ─────────────────────────────────────────────────────────────
export function StatLegendToggle({
  active,
  onPress,
  label,
  children,
  style,
}: {
  active: boolean;
  onPress: () => void;
  label: string;
  children: React.ReactNode;
  style?: ViewStyle;
}) {
  return (
    <Pressable
      testID={`progress-legend-${label}`}
      accessibilityRole="switch"
      accessibilityState={{ checked: active }}
      accessibilityLabel={`Toggle ${label} trajectory`}
      onPress={onPress}
      style={({ pressed }) => [{ opacity: pressed ? 0.6 : active ? 1 : 0.4 }, style]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  panelHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rangeWrap: {
    position: 'relative',
    zIndex: 20,
  },
  rangeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 32,
    paddingHorizontal: 12,
    borderRadius: radius.sm,
    backgroundColor: surface.elev,
    borderWidth: 1,
    borderColor: border.base,
  },
  rangeMenu: {
    position: 'absolute',
    top: 38,
    right: 0,
    minWidth: 112,
    paddingVertical: 4,
    borderRadius: radius.sm,
    backgroundColor: surface.elev,
    borderWidth: 1,
    borderColor: border.base,
  },
  rangeOption: {
    height: 32,
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  delta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  tile: {
    // Two per row. At phone widths four tiles leave ~85px each, which breaks
    // labels like "CURRENT STREAK" mid-word.
    flexGrow: 1,
    flexBasis: '46%',
    minWidth: 150,
    padding: 14,
    borderRadius: radius.md,
    backgroundColor: surface.card,
    borderWidth: 1,
    overflow: 'hidden',
  },
  tileBloom: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: alpha(accent.base, 0.07),
  },
  tileValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
    marginTop: 8,
  },
  record: {
    flex: 1,
    padding: 14,
    borderRadius: radius.md,
    backgroundColor: surface.card,
    borderWidth: 1,
    borderColor: border.base,
    overflow: 'hidden',
  },
  laurel: {
    position: 'absolute',
    top: -8,
    right: -8,
  },
  recordTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  recordName: {
    marginTop: 6,
  },
  recordDate: {
    marginTop: 3,
  },
  activityRow: {
    padding: 14,
    borderRadius: radius.md,
    backgroundColor: surface.card,
    borderWidth: 1,
    borderColor: border.base,
  },
  activityHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  activityIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.lg - 6,
    backgroundColor: surface.inset,
    borderWidth: 1,
    borderColor: border.base,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activityBody: {
    flex: 1,
  },
  activityMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 3,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: radius.pill,
  },
  activityDetail: {
    flexDirection: 'row',
    gap: 20,
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: border.base,
  },
  detailStat: {
    gap: 3,
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    padding: 16,
    borderRadius: radius.md,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: border.base,
    backgroundColor: surface.inset,
  },
  emptyHint: {
    maxWidth: 260,
  },
  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  legendScale: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  legendSwatch: {
    width: 10,
    height: 10,
    borderRadius: 2,
  },
  legendMore: {
    marginLeft: 4,
  },
});

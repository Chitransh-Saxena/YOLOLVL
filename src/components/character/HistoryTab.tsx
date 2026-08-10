import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Heatmap, RewardChip, SectionLabel, SmallButton, Txt } from '@/components/ui';
import { ACTIVITIES, formatDuration } from '@/domain/activities';
import { relativeTime } from '@/domain/dates';
import type { StatKey } from '@/domain/stats';
import type { ActivityLog, Habit } from '@/domain/types';
import { plural } from '@/domain/quests';
import { accent, alpha, border, radius, surface, text } from '@/theme/tokens';
import { HEATMAP_WEEKS, activityHeatmap, heatmapIntensity } from './derive';

/** Newest logs listed under the heatmap. */
const FEED_LIMIT = 12;

const LEGEND = [0, 0.25, 0.6, 1];

export function HistoryTab({
  logs,
  habits,
  width,
  onOpenQuests,
  onOpenHistory,
}: {
  logs: ActivityLog[];
  habits: Habit[];
  /** Content width the heatmap has to fit inside. */
  width: number;
  onOpenQuests: () => void;
  /** Opens the full, filterable history screen. */
  onOpenHistory: () => void;
}) {
  const heat = useMemo(() => activityHeatmap(logs, HEATMAP_WEEKS), [logs]);
  const intensityAt = useMemo(() => heatmapIntensity(heat), [heat]);

  // Grow the GitHub-style grid into the card, but never past a comfortable tap size.
  const step = Math.min(19, Math.floor((width - 28) / HEATMAP_WEEKS));
  const feed = logs.slice(0, FEED_LIMIT);

  return (
    <View>
      <View style={styles.sectionRow}>
        <SectionLabel>{`ACTIVITY · LAST ${HEATMAP_WEEKS} WEEKS`}</SectionLabel>
        <Txt family="mono" size={10} tracking={0.6} color={text.t3} tabular>
          {heat.activeDays} ACTIVE {plural(heat.activeDays, 'DAY')}
        </Txt>
      </View>

      <View testID="character-heatmap" style={styles.panel}>
        <View style={styles.heatmapWrap}>
          <Heatmap weeks={HEATMAP_WEEKS} intensityAt={intensityAt} cell={step - 3} gap={3} />
        </View>
        <View style={styles.legendRow}>
          <Txt family="mono" size={10} tracking={0.6} color={text.t3}>
            LESS
          </Txt>
          <View style={styles.legendSwatches}>
            {LEGEND.map((v) => (
              <View
                key={v}
                style={[
                  styles.swatch,
                  v === 0
                    ? { backgroundColor: surface.card, borderWidth: 1, borderColor: border.base }
                    : { backgroundColor: alpha(accent.base, v < 0.34 ? 0.25 : v < 0.67 ? 0.55 : 0.95) },
                ]}
              />
            ))}
          </View>
          <Txt family="mono" size={10} tracking={0.6} color={text.t3}>
            MORE
          </Txt>
        </View>
      </View>

      <View style={styles.feedHeader}>
        <SectionLabel>RECENT ACTIVITY</SectionLabel>
        {logs.length > feed.length && (
          <SmallButton onPress={onOpenHistory} testID="character-view-all-history">
            View all →
          </SmallButton>
        )}
      </View>

      {feed.length === 0 ? (
        <View style={[styles.panel, styles.empty]}>
          <Txt family="geist" weight="semibold" size={14} color={text.t1} center>
            Nothing logged yet
          </Txt>
          <Txt family="geist" size={12} color={text.t3} center lineHeight={18}>
            Every quest you complete lands here, and the grid above fills in.
          </Txt>
          <SmallButton variant="outline" onPress={onOpenQuests} testID="character-open-quests">
            Open quests
          </SmallButton>
        </View>
      ) : (
        <View style={styles.feed}>
          {feed.map((log, i) => (
            <LogRow key={log.id} log={log} habits={habits} index={i} />
          ))}
          {logs.length > feed.length && (
            <View style={styles.feedFooter}>
              <Txt family="mono" size={10} tracking={0.6} color={text.t3} center tabular>
                SHOWING {feed.length} OF {logs.length}
              </Txt>
            </View>
          )}
        </View>
      )}
    </View>
  );
}

function LogRow({ log, habits, index }: { log: ActivityLog; habits: Habit[]; index: number }) {
  const activity = ACTIVITIES[log.activityId];
  const habit = log.habitId ? habits.find((h) => h.id === log.habitId) : undefined;

  const gains = (Object.entries(log.statGains) as [StatKey, number][])
    .map(([stat, gain]) => [stat, Math.round(gain)] as const)
    .filter(([, gain]) => gain >= 1)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2);

  return (
    <View testID={`character-log-${index}`} style={[styles.row, index > 0 && styles.rowDivider]}>
      <View style={styles.tile}>
        <Txt family="geist" size={16} color={accent.soft}>
          {habit?.icon ?? activity.icon}
        </Txt>
      </View>

      <View style={styles.rowBody}>
        <Txt family="geist" weight="semibold" size={14} color={text.t1} numberOfLines={1}>
          {habit?.name ?? activity.name}
        </Txt>
        {gains.length > 0 ? (
          <View style={styles.gains}>
            {gains.map(([stat, gain]) => (
              <RewardChip key={stat} stat={stat} xp={gain} />
            ))}
          </View>
        ) : (
          <Txt family="mono" size={11} color={text.t3} tabular>
            +{Math.round(log.expGained)} EXP
          </Txt>
        )}
      </View>

      <View style={styles.rowMeta}>
        <Txt family="mono" weight="semibold" size={11} color={text.t2} tabular>
          {activity.isFixed ? 'DONE' : formatDuration(log.durationMinutes)}
        </Txt>
        <Txt family="mono" size={10} color={text.t3}>
          {relativeTime(log.timestamp)}
        </Txt>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  panel: {
    borderRadius: radius.md,
    backgroundColor: surface.card,
    borderWidth: 1,
    borderColor: border.base,
    padding: 14,
  },
  heatmapWrap: {
    alignItems: 'center',
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  legendSwatches: {
    flexDirection: 'row',
    gap: 3,
  },
  swatch: {
    width: 11,
    height: 11,
    borderRadius: 2,
  },
  feedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 24,
    marginBottom: 10,
  },
  feedLabel: {
    marginTop: 20,
    marginBottom: 10,
  },
  empty: {
    alignItems: 'center',
    gap: 10,
    paddingVertical: 22,
  },
  feed: {
    borderRadius: radius.md,
    backgroundColor: surface.card,
    borderWidth: 1,
    borderColor: border.base,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  rowDivider: {
    borderTopWidth: 1,
    borderTopColor: border.base,
  },
  tile: {
    width: 36,
    height: 36,
    borderRadius: radius.sm + 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: alpha(accent.base, 0.12),
    borderWidth: 1,
    borderColor: alpha(accent.base, 0.3),
  },
  rowBody: {
    flex: 1,
    gap: 5,
  },
  gains: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  rowMeta: {
    alignItems: 'flex-end',
    gap: 3,
  },
  feedFooter: {
    borderTopWidth: 1,
    borderTopColor: border.base,
    paddingVertical: 10,
  },
});

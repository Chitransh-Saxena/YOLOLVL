import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';

import {
  BarChart,
  Card,
  Heatmap,
  MultiLineChart,
  Screen,
  ScreenHeader,
  SmallButton,
  StatChip,
  Txt,
  type Series,
} from '@/components/ui';
import {
  ActivityRow,
  DeltaBadge,
  EmptyPanel,
  HeatmapLegend,
  PanelHeading,
  RangeSelector,
  RecordCard,
  StatLegendToggle,
  StatTile,
} from '@/components/progress/panels';
import {
  RANGES,
  activityBreakdown,
  bucketExp,
  buildBuckets,
  graceBanked,
  granularityFor,
  heatmapCells,
  percentChange,
  personalRecords,
  questsByDay,
  statTrajectory,
  streaks,
  sumExp,
  sumSessions,
  sumMinutes,
  thinLabels,
  totalsByDay,
  type RangeDays,
} from '@/components/progress/analytics';
import { formatDuration } from '@/domain/activities';
import { dayKey, recentDayKeys } from '@/domain/dates';
import { formatExp } from '@/domain/progression';
import { STAT_KEYS, formatStat, type StatKey } from '@/domain/stats';
import { plural } from '@/domain/quests';
import { useAppStore } from '@/store/appStore';
import { STAT_META, layout, text } from '@/theme/tokens';

const HEATMAP_WEEKS = 12;

export default function Progress() {
  const router = useRouter();
  const { width } = useWindowDimensions();

  const logs = useAppStore((s) => s.logs);
  const quests = useAppStore((s) => s.quests);
  const habits = useAppStore((s) => s.habits);
  const stats = useAppStore((s) => s.player.stats);
  const lastActivityDates = useAppStore((s) => s.player.lastActivityDates);
  const relaxedWeekendMode = useAppStore((s) => s.settings.relaxedWeekendMode);

  const [range, setRange] = useState<RangeDays>(RANGES[1]);
  const [rangeOpen, setRangeOpen] = useState(false);
  const [hiddenStats, setHiddenStats] = useState<StatKey[]>([]);
  const [expanded, setExpanded] = useState<string | null>(null);

  const chartWidth = width - layout.screenPadding * 2 - 28;
  const now = useMemo(() => new Date(), []);

  const totals = useMemo(() => totalsByDay(logs), [logs]);
  const questDays = useMemo(() => questsByDay(quests), [quests]);

  const days = useMemo(() => recentDayKeys(range, now), [range, now]);
  const previousDays = useMemo(
    () => recentDayKeys(range * 2, now).slice(0, range),
    [range, now]
  );

  const buckets = useMemo(() => buildBuckets(days, granularityFor(range)), [days, range]);
  const expBars = useMemo(() => bucketExp(buckets, totals), [buckets, totals]);
  const barLabels = useMemo(() => thinLabels(buckets), [buckets]);

  const expThisRange = useMemo(() => sumExp(totals, days), [totals, days]);
  const expPrevious = useMemo(() => sumExp(totals, previousDays), [totals, previousDays]);
  const sessions = useMemo(() => sumSessions(totals, days), [totals, days]);
  const minutes = useMemo(() => sumMinutes(totals, days), [totals, days]);

  const trajectory = useMemo(() => statTrajectory(totals, stats, days), [totals, stats, days]);

  const heat = useMemo(
    () => heatmapCells(totals, questDays, HEATMAP_WEEKS, now),
    [totals, questDays, now]
  );

  const rangeLogs = useMemo(() => {
    const visible = new Set(days);
    return logs.filter((l) => visible.has(dayKey(l.timestamp)));
  }, [logs, days]);

  const breakdown = useMemo(
    () => activityBreakdown(rangeLogs, habits, buckets),
    [rangeLogs, habits, buckets]
  );

  const activeDays = useMemo(
    () => new Set([...totals.keys()].filter((k) => (totals.get(k)?.sessions ?? 0) > 0)),
    [totals]
  );
  const streak = useMemo(() => streaks(activeDays, now), [activeDays, now]);
  const grace = useMemo(
    () => graceBanked(lastActivityDates, now, relaxedWeekendMode),
    [lastActivityDates, now, relaxedWeekendMode]
  );

  const records = useMemo(() => personalRecords(logs, totals), [logs, totals]);

  const series = useMemo<Series[]>(
    () =>
      STAT_KEYS.map((key) => ({
        key,
        color: STAT_META[key].color,
        data: trajectory[key],
      })),
    [trajectory]
  );

  const visibleStats = useMemo(
    () => STAT_KEYS.filter((k) => !hiddenStats.includes(k)),
    [hiddenStats]
  );

  const hasLogs = logs.length > 0;

  return (
    <Screen glow particles={10} testID="progress-screen" contentStyle={styles.content}>
      <ScreenHeader
        title="Progress"
        onBack={() => router.push('/(tabs)')}
        right={
          <RangeSelector
            value={range}
            open={rangeOpen}
            onToggle={() => setRangeOpen((o) => !o)}
            onChange={(days) => {
              setRange(days);
              setRangeOpen(false);
            }}
          />
        }
      />

      {/* EXP over the range */}
      <View style={styles.section}>
        <PanelHeading label={`Last ${range} days · XP gained`} />
        <Card style={styles.panel}>
          <View style={styles.expHeadline}>
            <Txt family="mono" weight="extrabold" size={34} color={text.t1} tabular lineHeight={36}>
              {formatExp(expThisRange)}
            </Txt>
            <DeltaBadge
              percent={percentChange(expThisRange, expPrevious)}
              caption={`vs previous ${range}d`}
            />
          </View>

          {hasLogs ? (
            <BarChart data={expBars} labels={barLabels} width={chartWidth} height={120} />
          ) : (
            <EmptyPanel
              testID="progress-exp-empty"
              title="No XP yet"
              hint="Log a quest from Home and this chart starts filling in."
              action={
                <SmallButton variant="outline" onPress={() => router.push('/(tabs)')} testID="progress-empty-cta">
                  Go to today
                </SmallButton>
              }
            />
          )}
        </Card>
      </View>

      {/* Headline tiles */}
      <View style={styles.tiles}>
        <StatTile
          testID="progress-tile-streak"
          label="Current streak"
          value={String(streak.current)}
          sub={streak.current === 1 ? 'day' : 'days'}
          highlight={streak.current > 0}
        />
        <StatTile
          testID="progress-tile-longest"
          label="Longest"
          value={String(streak.longest)}
          sub={plural(streak.longest, 'day')}
        />
        <StatTile
          testID="progress-tile-sessions"
          label="Sessions"
          value={String(sessions)}
          sub={`${range}d`}
        />
        <StatTile
          testID="progress-tile-time"
          label="Time invested"
          value={minutes >= 60 ? String(Math.round(minutes / 60)) : String(minutes)}
          sub={minutes >= 60 ? plural(Math.round(minutes / 60), 'hour') : 'min'}
        />
      </View>

      {/* Stat trajectory */}
      <View style={styles.section}>
        <PanelHeading label="Stat trajectory" trailing={`LAST ${range} DAYS`} />
        <Card style={styles.panel}>
          {hasLogs ? (
            <>
              <MultiLineChart
                series={series}
                width={chartWidth}
                height={140}
                activeKeys={visibleStats}
              />
              <View style={styles.legend}>
                {STAT_KEYS.map((key) => (
                  <StatLegendToggle
                    key={key}
                    label={key}
                    active={!hiddenStats.includes(key)}
                    onPress={() =>
                      setHiddenStats((current) =>
                        current.includes(key)
                          ? current.filter((s) => s !== key)
                          : [...current, key]
                      )
                    }
                  >
                    <StatChip stat={key} value={formatStat(stats[key])} active={!hiddenStats.includes(key)} />
                  </StatLegendToggle>
                ))}
              </View>
            </>
          ) : (
            <EmptyPanel
              testID="progress-trajectory-empty"
              title="Nothing to chart"
              hint="Your six attributes plot here once you have logged activity."
              height={140}
            />
          )}
        </Card>
      </View>

      {/* Consistency heatmap */}
      <View style={styles.section}>
        <PanelHeading label="Completion heatmap" trailing={`${HEATMAP_WEEKS} WEEKS`} />
        <Card style={styles.panel}>
          <View style={styles.heatmap}>
            <Heatmap
              weeks={HEATMAP_WEEKS}
              intensityAt={(week, weekday) => heat.cells[week]?.[weekday] ?? 0}
              cell={Math.max(9, Math.floor((chartWidth - HEATMAP_WEEKS * 3) / HEATMAP_WEEKS))}
            />
          </View>
          <HeatmapLegend activeDays={heat.activeDays} />
        </Card>
      </View>

      {/* Grace remaining */}
      {grace !== null && (
        <View style={styles.section}>
          <PanelHeading label="Decay grace" />
          <Card style={styles.panel}>
            <Txt family="mono" weight="bold" size={28} color={grace > 0 ? text.t1 : STAT_META.STR.color} tabular>
              {grace}
            </Txt>
            <Txt family="geist" size={12} color={text.t2} lineHeight={18} style={styles.graceHint}>
              {grace > 0
                ? `${grace} ${grace === 1 ? 'day' : 'days'} before workout or study stats begin to slip.`
                : 'Stats are degrading. Log a workout or a study session to stop the decline.'}
            </Txt>
          </Card>
        </View>
      )}

      {/* Per-habit breakdown */}
      <View style={styles.section}>
        <PanelHeading label="Top habits" trailing={`${range}D`} />
        {breakdown.length > 0 ? (
          <Card style={styles.list} padded={false}>
            {breakdown.map((row) => (
              <ActivityRow
                key={row.id}
                row={row}
                expanded={expanded === row.id}
                onToggle={() => setExpanded((current) => (current === row.id ? null : row.id))}
              />
            ))}
          </Card>
        ) : (
          <Card style={styles.panel}>
            <EmptyPanel
              testID="progress-habits-empty"
              title="No activity in range"
              hint={`Nothing logged in the last ${range} days.`}
            />
          </Card>
        )}
      </View>

      {/* Personal records */}
      {records.length > 0 && (
        <View style={styles.section}>
          <PanelHeading label="Personal records" />
          <View style={styles.records}>
            {records.map((record) => (
              <RecordCard key={record.id} record={record} />
            ))}
          </View>
        </View>
      )}

      {/* Total time, as a closing line */}
      {hasLogs && (
        <Txt family="mono" size={11} color={text.t4} center style={styles.footer}>
          {formatDuration(minutes)} invested over {sessions} {sessions === 1 ? 'session' : 'sessions'}
        </Txt>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: layout.screenPadding,
  },
  section: {
    marginTop: 24,
  },
  panel: {
    marginTop: 10,
  },
  list: {
    marginTop: 10,
    overflow: 'hidden',
  },
  expHeadline: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  tiles: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 20,
  },
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 14,
  },
  heatmap: {
    alignItems: 'center',
  },
  graceHint: {
    marginTop: 6,
  },
  records: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 10,
  },
  footer: {
    marginTop: 24,
  },
});

import { useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import {
  Card,
  PrimaryButton,
  RewardChip,
  Screen,
  ScreenHeader,
  SectionLabel,
  SmallButton,
  Txt,
} from '@/components/ui';
import {
  ACTIVITIES,
  ACTIVITY_IDS,
  formatDuration,
  type ActivityId,
} from '@/domain/activities';
import { addDays, dayKey, startOfDay, startOfMonth, startOfWeek } from '@/domain/dates';
import { plural } from '@/domain/quests';
import { STAT_KEYS, type StatKey } from '@/domain/stats';
import type { ActivityLog } from '@/domain/types';
import { useAppStore } from '@/store/appStore';
import { alpha, border, layout, radius, status, surface, text } from '@/theme/tokens';

/** v1's date-range filter chips, carried over. */
const RANGES = [
  { id: 'all', label: 'All time' },
  { id: 'today', label: 'Today' },
  { id: 'week', label: 'This week' },
  { id: 'month', label: 'This month' },
  { id: 'last30', label: 'Last 30 days' },
] as const;

type RangeId = (typeof RANGES)[number]['id'];

const PAGE_SIZE = 20;

function rangeStart(range: RangeId, now: Date): Date | null {
  switch (range) {
    case 'all':
      return null;
    case 'today':
      return startOfDay(now);
    case 'week':
      return startOfWeek(now);
    case 'month':
      return startOfMonth(now);
    case 'last30':
      return addDays(startOfDay(now), -29);
  }
}

/** `Today` / `Yesterday` / `Mon, Aug 10` — v1's day headers. */
function dayHeading(key: string, now: Date): string {
  if (key === dayKey(now)) return 'Today';
  if (key === dayKey(addDays(now, -1))) return 'Yesterday';
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export default function History() {
  const router = useRouter();

  const logs = useAppStore((s) => s.logs);
  const habits = useAppStore((s) => s.habits);
  const deleteLog = useAppStore((s) => s.deleteLog);

  const [range, setRange] = useState<RangeId>('all');
  const [typeFilter, setTypeFilter] = useState<ActivityId | 'all'>('all');
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [pendingDelete, setPendingDelete] = useState<ActivityLog | null>(null);

  const now = useMemo(() => new Date(), []);

  const filtered = useMemo(() => {
    const from = rangeStart(range, now);
    return logs.filter((log) => {
      if (typeFilter !== 'all' && log.activityId !== typeFilter) return false;
      if (from && new Date(log.timestamp) < from) return false;
      return true;
    });
  }, [logs, range, typeFilter, now]);

  const page = filtered.slice(0, visible);

  /** Group the visible page under day headings, preserving newest-first order. */
  const groups = useMemo(() => {
    const out: { key: string; heading: string; logs: ActivityLog[] }[] = [];
    for (const log of page) {
      const key = dayKey(log.timestamp);
      const last = out[out.length - 1];
      if (last?.key === key) last.logs.push(log);
      else out.push({ key, heading: dayHeading(key, now), logs: [log] });
    }
    return out;
  }, [page, now]);

  const habitName = useCallback(
    (log: ActivityLog) =>
      (log.habitId && habits.find((h) => h.id === log.habitId)?.name) ?? ACTIVITIES[log.activityId].name,
    [habits]
  );

  const confirmDelete = useCallback(() => {
    if (pendingDelete) deleteLog(pendingDelete.id);
    setPendingDelete(null);
  }, [pendingDelete, deleteLog]);

  const usedTypes = useMemo(() => {
    const seen = new Set(logs.map((l) => l.activityId));
    return ACTIVITY_IDS.filter((id) => seen.has(id));
  }, [logs]);

  const filtersActive = range !== 'all' || typeFilter !== 'all';

  return (
    <Screen
      glow
      particles={6}
      tabBarPadding={false}
      contentStyle={styles.content}
      testID="history-screen"
      scrollProps={{
        onScroll: ({ nativeEvent }) => {
          const { layoutMeasurement, contentOffset, contentSize } = nativeEvent;
          const nearBottom =
            layoutMeasurement.height + contentOffset.y >= contentSize.height - 200;
          if (nearBottom && visible < filtered.length) {
            setVisible((v) => v + PAGE_SIZE);
          }
        },
        scrollEventThrottle: 16,
      }}
    >
      <ScreenHeader
        title="History"
        onBack={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)/character'))}
        right={
          filtersActive ? (
            <SmallButton
              testID="history-clear-filters"
              onPress={() => {
                setRange('all');
                setTypeFilter('all');
                setVisible(PAGE_SIZE);
              }}
            >
              Clear
            </SmallButton>
          ) : undefined
        }
      />

      {/* Range chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipRail}
        style={styles.rail}
      >
        {RANGES.map((r) => {
          const active = range === r.id;
          return (
            <Chip
              key={r.id}
              testID={`history-range-${r.id}`}
              label={r.label}
              active={active}
              onPress={() => {
                setRange(r.id);
                setVisible(PAGE_SIZE);
              }}
            />
          );
        })}
      </ScrollView>

      {/* Activity-type chips, only for types actually logged */}
      {usedTypes.length > 1 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRail}
          style={styles.rail}
        >
          <Chip
            testID="history-type-all"
            label="All activities"
            active={typeFilter === 'all'}
            onPress={() => {
              setTypeFilter('all');
              setVisible(PAGE_SIZE);
            }}
          />
          {usedTypes.map((id) => (
            <Chip
              key={id}
              testID={`history-type-${id}`}
              label={ACTIVITIES[id].name}
              active={typeFilter === id}
              onPress={() => {
                setTypeFilter(id);
                setVisible(PAGE_SIZE);
              }}
            />
          ))}
        </ScrollView>
      )}

      <Txt family="mono" size={11} tracking={0.8} color={text.t3} style={styles.count} tabular>
        {filtered.length} {plural(filtered.length, 'entry', 'entries')}
      </Txt>

      {groups.length === 0 ? (
        <Card style={styles.empty}>
          <Txt family="mono" weight="semibold" size={11} tracking={1.4} uppercase color={text.t3} center>
            {filtersActive ? 'Nothing in range' : 'No activity yet'}
          </Txt>
          <Txt family="geist" size={13} color={text.t3} center lineHeight={19} style={styles.emptyHint}>
            {filtersActive
              ? 'Try a wider range or a different activity.'
              : 'Log a quest from Home and it will appear here.'}
          </Txt>
        </Card>
      ) : (
        groups.map((group) => (
          <View key={group.key} style={styles.group}>
            <SectionLabel>{group.heading}</SectionLabel>
            <View style={styles.groupBody}>
              {group.logs.map((log) => (
                <LogRow
                  key={log.id}
                  log={log}
                  name={habitName(log)}
                  onDelete={() => setPendingDelete(log)}
                />
              ))}
            </View>
          </View>
        ))
      )}

      {visible < filtered.length && (
        <Txt family="mono" size={11} color={text.t4} center style={styles.more}>
          {filtered.length - visible} more…
        </Txt>
      )}

      <ConfirmDelete
        log={pendingDelete}
        name={pendingDelete ? habitName(pendingDelete) : ''}
        onCancel={() => setPendingDelete(null)}
        onConfirm={confirmDelete}
      />
    </Screen>
  );
}

function Chip({
  label,
  active,
  onPress,
  testID,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
  testID: string;
}) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="radio"
      accessibilityState={{ selected: active }}
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: active ? surface.card : 'transparent',
          borderColor: active ? border.base : alpha(border.base, 0.6),
          opacity: pressed ? 0.7 : 1,
        },
      ]}
    >
      <Txt family="geist" weight={active ? 'semibold' : 'medium'} size={13} color={active ? text.t1 : text.t3}>
        {label}
      </Txt>
    </Pressable>
  );
}

function LogRow({ log, name, onDelete }: { log: ActivityLog; name: string; onDelete: () => void }) {
  const def = ACTIVITIES[log.activityId];
  const gains = STAT_KEYS.filter((k) => (log.statGains[k] ?? 0) > 0);
  const time = new Date(log.timestamp).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });

  return (
    <View style={styles.row}>
      <View style={styles.rowHead}>
        <View style={styles.icon}>
          <Txt size={15}>{def.icon}</Txt>
        </View>
        <View style={styles.rowTitle}>
          <Txt family="geist" weight="semibold" size={15} color={text.t1}>
            {name}
          </Txt>
          <Txt family="mono" size={11} color={text.t3} style={styles.rowTime}>
            {time} · {formatDuration(log.durationMinutes)}
          </Txt>
        </View>
        <Pressable
          testID={`history-delete-${log.id}`}
          accessibilityRole="button"
          accessibilityLabel={`Delete ${name} logged at ${time}`}
          hitSlop={10}
          onPress={onDelete}
          style={({ pressed }) => [styles.delete, { opacity: pressed ? 0.5 : 1 }]}
        >
          <Txt family="mono" size={16} color={text.t3}>
            ⋯
          </Txt>
        </Pressable>
      </View>

      <View style={styles.chips}>
        <View style={styles.expChip}>
          <Txt family="mono" weight="semibold" size={11} color={text.t2} tabular>
            +{Math.round(log.expGained)} XP
          </Txt>
        </View>
        {gains.map((stat) => (
          <RewardChip key={stat} stat={stat as StatKey} xp={Math.round(log.statGains[stat] ?? 0)} />
        ))}
      </View>

      {log.notes ? (
        <Txt family="geist" size={13} italic color={text.t2} lineHeight={19} style={styles.notes}>
          {log.notes}
        </Txt>
      ) : null}
    </View>
  );
}

function ConfirmDelete({
  log,
  name,
  onCancel,
  onConfirm,
}: {
  log: ActivityLog | null;
  name: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <Modal visible={log !== null} transparent animationType="fade" onRequestClose={onCancel}>
      <Pressable
        testID="history-delete-backdrop"
        accessibilityRole="button"
        accessibilityLabel="Dismiss"
        onPress={onCancel}
        style={styles.scrim}
      />
      <View style={styles.dialogWrap} pointerEvents="box-none">
        <View style={styles.dialog} testID="history-delete-dialog">
          <SectionLabel>Delete activity</SectionLabel>
          <Txt family="geist" size={14} color={text.t2} lineHeight={21}>
            {name} will be removed and the stats and XP it granted taken back. This cannot be undone.
          </Txt>
          <View style={styles.dialogActions}>
            <SmallButton onPress={onCancel} testID="history-delete-cancel">
              Cancel
            </SmallButton>
            <PrimaryButton
              full={false}
              height={44}
              color={status.danger}
              onPress={onConfirm}
              testID="history-delete-confirm"
            >
              Delete
            </PrimaryButton>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: layout.screenPadding,
    paddingBottom: 40,
  },
  rail: {
    marginTop: 14,
    marginHorizontal: -layout.screenPadding,
  },
  chipRail: {
    gap: 8,
    paddingHorizontal: layout.screenPadding,
  },
  chip: {
    height: 34,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  count: {
    marginTop: 18,
  },
  group: {
    marginTop: 20,
  },
  groupBody: {
    marginTop: 10,
    gap: 10,
  },
  row: {
    padding: 14,
    borderRadius: radius.md,
    backgroundColor: surface.card,
    borderWidth: 1,
    borderColor: border.base,
  },
  rowHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  icon: {
    width: 32,
    height: 32,
    borderRadius: radius.sm,
    backgroundColor: surface.bg,
    borderWidth: 1,
    borderColor: border.base,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTitle: {
    flex: 1,
  },
  rowTime: {
    marginTop: 2,
  },
  delete: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 12,
  },
  expChip: {
    height: 22,
    paddingHorizontal: 8,
    borderRadius: radius.pill,
    backgroundColor: surface.bg,
    borderWidth: 1,
    borderColor: border.base,
    justifyContent: 'center',
  },
  notes: {
    marginTop: 10,
  },
  empty: {
    marginTop: 24,
    paddingVertical: 28,
  },
  emptyHint: {
    marginTop: 6,
  },
  more: {
    marginTop: 20,
  },
  scrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  dialogWrap: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  dialog: {
    gap: 12,
    padding: 20,
    borderRadius: radius.lg,
    backgroundColor: surface.card,
    borderWidth: 1,
    borderColor: border.base,
  },
  dialogActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 8,
    marginTop: 4,
  },
});

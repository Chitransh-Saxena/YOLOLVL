import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { statPairFor } from '@/components/quests/habitMeta';
import {
  BackChevron,
  PrimaryButton,
  Screen,
  SectionLabel,
  SmallButton,
  StatIcon,
  TierBadge,
  Txt,
} from '@/components/ui';
import { HABIT_LIBRARY } from '@/domain/defaults';
import type { StatKey } from '@/domain/stats';
import type { QuestTier } from '@/domain/types';
import { plural } from '@/domain/quests';
import { useAppStore } from '@/store/appStore';
import { boxShadow } from '@/theme/effects';
import {
  STAT_META,
  STAT_KEYS,
  accent,
  alpha,
  border,
  font,
  radius,
  status,
  surface,
  text,
} from '@/theme/tokens';

const FILTERS = ['All', ...STAT_KEYS, 'T1', 'T2', 'T3'] as const;
type Filter = (typeof FILTERS)[number];

type Row = {
  id: string;
  name: string;
  icon: string;
  tier: QuestTier;
  stat: StatKey;
  added: boolean;
  /** Custom habits are the player's own — they can never be "added" again. */
  custom: boolean;
};

export default function HabitLibraryScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('All');
  const [alphabetical, setAlphabetical] = useState(false);

  const habits = useAppStore((s) => s.habits);
  const addHabitFromLibrary = useAppStore((s) => s.addHabitFromLibrary);
  const removeHabit = useAppStore((s) => s.removeHabit);

  const rows = useMemo<Row[]>(() => {
    const owned = new Set(habits.filter((h) => !h.archived).map((h) => h.id));
    const seeds = HABIT_LIBRARY.map((seed) => ({
      id: seed.id,
      name: seed.name,
      icon: seed.icon,
      tier: seed.tier,
      stat: statPairFor(seed).primary,
      added: owned.has(seed.id),
      custom: false,
    }));
    // Habits the player invented live here too, so the create form has a home.
    const custom = habits
      .filter((h) => h.isCustom && !h.archived)
      .map((h) => ({
        id: h.id,
        name: h.name,
        icon: h.icon,
        tier: h.tier,
        stat: statPairFor(h).primary,
        added: true,
        custom: true,
      }));
    return [...seeds, ...custom];
  }, [habits]);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const matched = rows.filter((row) => {
      if (needle && !row.name.toLowerCase().includes(needle)) return false;
      if (filter === 'All') return true;
      if (filter === 'T1' || filter === 'T2' || filter === 'T3') return row.tier === filter;
      return row.stat === filter;
    });
    return alphabetical ? [...matched].sort((a, b) => a.name.localeCompare(b.name)) : matched;
  }, [rows, query, filter, alphabetical]);

  const deckCount = habits.filter((h) => !h.archived).length;
  const cellWidth = (width - 40 - 10) / 2;

  const add = (id: string) => {
    if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    addHabitFromLibrary(id);
  };

  // Removing is confirmed: today's quest for the habit disappears with it.
  const [pendingRemove, setPendingRemove] = useState<Row | null>(null);

  const confirmRemove = () => {
    if (pendingRemove) removeHabit(pendingRemove.id);
    setPendingRemove(null);
  };

  return (
    <Screen scroll={false} tabBarPadding={false} testID="habit-library">
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Pressable
            testID="habits-back"
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
            style={({ pressed }) => [styles.headerButton, { opacity: pressed ? 0.7 : 1 }]}
          >
            <BackChevron size={16} />
          </Pressable>

          <Txt family="geist" weight="bold" size={24} tracking={-0.3} color={text.t1} style={styles.headerTitle}>
            Habit Library
          </Txt>

          <Pressable
            testID="habits-sort"
            accessibilityRole="button"
            accessibilityLabel={alphabetical ? 'Sort by default order' : 'Sort habits A to Z'}
            accessibilityState={{ selected: alphabetical }}
            onPress={() => setAlphabetical((v) => !v)}
            style={({ pressed }) => [
              styles.headerButton,
              alphabetical && styles.headerButtonActive,
              { opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
              <Path
                d="M4 6h16M7 12h10M10 18h4"
                stroke={alphabetical ? accent.base : text.t2}
                strokeWidth={1.8}
                strokeLinecap="round"
              />
            </Svg>
          </Pressable>
        </View>

        <View style={styles.search}>
          <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
            <Circle cx={11} cy={11} r={7} stroke={text.t3} strokeWidth={1.8} />
            <Path d="M21 21l-4-4" stroke={text.t3} strokeWidth={1.8} strokeLinecap="round" />
          </Svg>
          <TextInput
            testID="habits-search"
            accessibilityLabel="Search habits"
            value={query}
            onChangeText={setQuery}
            placeholder="Search habits..."
            placeholderTextColor={text.t3}
            autoCorrect={false}
            returnKeyType="search"
            style={styles.searchInput}
          />
          {query.length > 0 ? (
            <Pressable
              testID="habits-search-clear"
              accessibilityRole="button"
              accessibilityLabel="Clear search"
              onPress={() => setQuery('')}
              hitSlop={8}
            >
              <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
                <Path d="M6 6l12 12M18 6L6 18" stroke={text.t3} strokeWidth={1.8} strokeLinecap="round" />
              </Svg>
            </Pressable>
          ) : (
            <View style={styles.kbdHint}>
              <Txt family="mono" size={10} color={text.t3} tracking={0.6}>
                ⌘ K
              </Txt>
            </View>
          )}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.rail}
          contentContainerStyle={styles.railContent}
        >
          {FILTERS.map((f) => {
            const stat = isStat(f) ? f : null;
            const meta = stat ? STAT_META[stat] : null;
            const active = f === filter;
            return (
              <Pressable
                key={f}
                testID={`habits-filter-${f}`}
                accessibilityRole="button"
                accessibilityLabel={`Filter by ${f}`}
                accessibilityState={{ selected: active }}
                onPress={() => setFilter(f)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active
                      ? meta
                        ? alpha(meta.color, 0.12)
                        : surface.card
                      : 'transparent',
                    borderColor: active ? (meta ? alpha(meta.color, 0.4) : text.t4) : border.base,
                  },
                ]}
              >
                {stat && meta && <StatIcon stat={stat} size={12} color={active ? meta.color : text.t3} />}
                <Txt
                  family="geist"
                  weight="semibold"
                  size={12}
                  color={active ? (meta ? meta.color : text.t1) : text.t3}
                >
                  {f}
                </Txt>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.counter}>
          <SectionLabel>{`${visible.length} ${plural(visible.length, 'habit')}`}</SectionLabel>
          <Txt family="mono" size={11} color={accent.base} testID="habits-deck-count">
            {deckCount} IN YOUR DECK
          </Txt>
        </View>

        {visible.length === 0 ? (
          <View style={styles.empty}>
            <Txt family="geist" size={14} color={text.t2} center>
              Nothing matches that.
            </Txt>
            <Txt family="geist" size={13} color={text.t3} center style={styles.emptySub}>
              Try another filter, or forge your own habit.
            </Txt>
          </View>
        ) : (
          <View style={styles.grid}>
            {visible.map((row) => (
              <HabitTile
                key={row.id}
                row={row}
                width={cellWidth}
                onOpen={() => router.push({ pathname: '/quest/[id]', params: { id: row.id } })}
                onAdd={() => add(row.id)}
                onRemove={() => setPendingRemove(row)}
              />
            ))}
          </View>
        )}
      </ScrollView>

      <Pressable
        testID="habits-create-fab"
        accessibilityRole="button"
        accessibilityLabel="Create a custom habit"
        onPress={() => router.push('/habits/create')}
        style={({ pressed }) => [
          styles.fab,
          { opacity: pressed ? 0.85 : 1 },
          boxShadow(`0px 8px 24px ${alpha(accent.base, 0.5)}, 0px 0px 0px 4px ${alpha(accent.base, 0.15)}`),
        ]}
      >
        <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
          <Path d="M12 5v14M5 12h14" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" />
        </Svg>
      </Pressable>

      <Modal
        visible={pendingRemove !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setPendingRemove(null)}
      >
        <Pressable
          testID="habit-remove-backdrop"
          accessibilityRole="button"
          accessibilityLabel="Dismiss"
          onPress={() => setPendingRemove(null)}
          style={styles.removeScrim}
        />
        <View style={styles.removeWrap} pointerEvents="box-none">
          <View style={styles.removeDialog} testID="habit-remove-dialog">
            <SectionLabel>Remove from deck</SectionLabel>
            <Txt family="geist" size={14} color={text.t2} lineHeight={21}>
              {pendingRemove?.name} stops appearing as a daily quest. Activity you have already
              logged against it is kept.
            </Txt>
            <View style={styles.removeActions}>
              <SmallButton onPress={() => setPendingRemove(null)} testID="habit-remove-cancel">
                Cancel
              </SmallButton>
              <PrimaryButton
                full={false}
                height={44}
                color={status.danger}
                onPress={confirmRemove}
                testID="habit-remove-confirm"
              >
                Remove
              </PrimaryButton>
            </View>
          </View>
        </View>
      </Modal>
    </Screen>
  );
}

function HabitTile({
  row,
  width,
  onOpen,
  onAdd,
  onRemove,
}: {
  row: Row;
  width: number;
  onOpen: () => void;
  onAdd: () => void;
  onRemove: () => void;
}) {
  const meta = STAT_META[row.stat];

  return (
    // Body and action are siblings: a pressable inside a pressable renders as
    // <button> inside <button> on web.
    <View
      style={[
        styles.tile,
        {
          width,
          borderColor: row.added ? alpha(meta.color, 0.33) : border.base,
          borderTopColor: meta.color,
        },
      ]}
    >
      <Pressable
        testID={`habit-card-${row.id}`}
        accessibilityRole="button"
        accessibilityLabel={`${row.name}, ${meta.name}, tier ${row.tier}${row.added ? ', in your deck' : ''}`}
        disabled={!row.added}
        onPress={onOpen}
        style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
      >
      <View style={styles.tileTop}>
        <View style={styles.tileIcon}>
          <Txt size={16}>{row.icon}</Txt>
        </View>
        <TierBadge tier={row.tier} />
      </View>

      <Txt family="geist" weight="semibold" size={14} color={text.t1} lineHeight={18} style={styles.tileName}>
        {row.name}
      </Txt>
      <Txt family="mono" size={10} color={meta.color} tracking={0.8} style={styles.tileStat}>
        {row.custom ? `${meta.label} · CUSTOM` : meta.label}
      </Txt>

      </Pressable>

      <Pressable
        testID={`habit-add-${row.id}`}
        accessibilityRole="button"
        accessibilityLabel={
          row.added ? `Remove ${row.name} from your deck` : `Add ${row.name} to your deck`
        }
        onPress={row.added ? onRemove : onAdd}
        style={({ pressed }) => [
          styles.tileAction,
          row.added ? styles.tileActionAdded : styles.tileActionOpen,
          { opacity: pressed ? 0.7 : 1 },
        ]}
      >
        {row.added ? (
          <>
            <Svg width={12} height={12} viewBox="0 0 24 24" fill="none">
              <Path
                d="M4 12l5 5L20 6"
                stroke={status.success}
                strokeWidth={2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
            <Txt family="geist" weight="semibold" size={12} color={status.success}>
              Added
            </Txt>
          </>
        ) : (
          <Txt family="geist" weight="semibold" size={12} color={accent.soft}>
            + Add
          </Txt>
        )}
      </Pressable>
    </View>
  );
}

function isStat(value: Filter): value is StatKey {
  return (STAT_KEYS as readonly string[]).includes(value);
}

const styles = StyleSheet.create({
  removeScrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  removeWrap: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  removeDialog: {
    gap: 12,
    padding: 20,
    borderRadius: radius.lg,
    backgroundColor: surface.card,
    borderWidth: 1,
    borderColor: border.base,
  },
  removeActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 8,
    marginTop: 4,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 120,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerButton: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    backgroundColor: surface.elev,
    borderWidth: 1,
    borderColor: border.base,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerButtonActive: {
    borderColor: alpha(accent.base, 0.5),
    backgroundColor: alpha(accent.base, 0.1),
  },
  headerTitle: {
    flex: 1,
  },
  search: {
    marginTop: 16,
    height: 44,
    paddingHorizontal: 14,
    borderRadius: radius.md,
    backgroundColor: 'rgba(28,28,40,0.6)',
    borderWidth: 1,
    borderColor: border.base,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchInput: {
    flex: 1,
    height: '100%',
    fontFamily: font.geist.regular,
    fontSize: 14,
    color: text.t1,
    // RN web draws a focus ring the mockup does not have.
    ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null),
  },
  kbdHint: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radius.xs,
    borderWidth: 1,
    borderColor: border.base,
  },
  rail: {
    marginTop: 14,
    marginRight: -20,
  },
  railContent: {
    gap: 6,
    paddingRight: 20,
  },
  chip: {
    height: 30,
    paddingHorizontal: 12,
    borderRadius: radius.pill,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  counter: {
    marginTop: 18,
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  grid: {
    marginTop: 12,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  tile: {
    minHeight: 140,
    padding: 14,
    borderRadius: radius.md,
    backgroundColor: surface.card,
    borderWidth: 1,
    borderTopWidth: 2,
  },
  tileTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tileIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: surface.bg,
    borderWidth: 1,
    borderColor: border.base,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileName: {
    marginTop: 12,
  },
  tileStat: {
    marginTop: 4,
  },
  tileAction: {
    marginTop: 10,
    height: 28,
    paddingHorizontal: 10,
    borderRadius: radius.sm,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
  },
  tileActionAdded: {
    backgroundColor: alpha(status.success, 0.1),
    borderColor: alpha(status.success, 0.4),
  },
  tileActionOpen: {
    backgroundColor: alpha(accent.base, 0.08),
    borderColor: alpha(accent.base, 0.4),
  },
  empty: {
    marginTop: 48,
    alignItems: 'center',
  },
  emptySub: {
    marginTop: 6,
  },
  fab: {
    position: 'absolute',
    right: 20,
    // Absolute children sit inside the parent's padding box, which already
    // carries the safe-area inset from `Screen`.
    bottom: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: accent.base,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

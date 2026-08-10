import { BlurView } from 'expo-blur';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { habitInsights, statPairFor } from '@/components/quests/habitMeta';
import { PrimaryButton, SectionLabel, StatChip, StatIcon, StatSparkline, TierBadge, Txt } from '@/components/ui';
import { dayKey } from '@/domain/dates';
import type { StatKey } from '@/domain/stats';
import type { Habit, Quest } from '@/domain/types';
import { useAppStore } from '@/store/appStore';
import { boxShadow, glassSurface } from '@/theme/effects';
import { STAT_META, accent, alpha, border, radius, surface, text } from '@/theme/tokens';

/** The sheet covers 78% of the viewport, as in the mockup. */
const SHEET_RATIO = 0.78;

export default function QuestDetailScreen() {
  const router = useRouter();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ id: string | string[] }>();

  const routeId = safeDecode(Array.isArray(params.id) ? (params.id[0] ?? '') : (params.id ?? ''));

  const quests = useAppStore((s) => s.quests);
  const habits = useAppStore((s) => s.habits);
  const logs = useAppStore((s) => s.logs);

  // The route carries a quest id (`YYYY-MM-DD:habitId`), but the library and the
  // character sheet link straight to a habit — resolve either shape.
  const { quest, habit } = useMemo(() => resolve(routeId, quests, habits), [routeId, quests, habits]);
  const insights = useMemo(() => (habit ? habitInsights(logs, habit) : null), [logs, habit]);

  const close = () => (router.canGoBack() ? router.back() : router.replace('/(tabs)'));

  const sheetHeight = Math.round(height * SHEET_RATIO);
  const chartWidth = width - 40 - 28;

  const pair = habit ? statPairFor(habit) : null;
  const heroColor = pair ? STAT_META[pair.primary].color : accent.base;

  const impact = useMemo(() => {
    if (!insights) return [];
    const rows = (Object.entries(insights.statTotals) as [StatKey, number][])
      .filter(([, v]) => v >= 0.5)
      .sort((a, b) => b[1] - a[1]);
    const top = rows[0]?.[1] ?? 1;
    return rows.map(([stat, value]) => ({ stat, value, pct: value / top }));
  }, [insights]);

  return (
    <View style={styles.root} testID="quest-detail">
      <Pressable
        testID="quest-detail-scrim"
        accessibilityRole="button"
        accessibilityLabel="Close quest detail"
        onPress={close}
        style={styles.scrim}
      />

      <View style={[styles.sheet, { height: sheetHeight }]} testID="quest-detail-sheet">
        {Platform.OS === 'web' ? (
          <View style={[StyleSheet.absoluteFill, styles.webGlass]} />
        ) : (
          <BlurView intensity={28} tint="dark" style={StyleSheet.absoluteFill} />
        )}
        <View style={[StyleSheet.absoluteFill, styles.sheetTint]} pointerEvents="none" />
        <View style={styles.sheetHairline} pointerEvents="none" />

        <Pressable
          testID="quest-detail-grabber"
          accessibilityRole="button"
          accessibilityLabel="Dismiss"
          onPress={close}
          style={styles.grabberHit}
        >
          <View style={styles.grabber} />
        </Pressable>

        {!habit || !insights || !pair ? (
          <View style={styles.missing}>
            <Txt family="geist" weight="bold" size={20} color={text.t1}>
              Quest not found
            </Txt>
            <Txt family="geist" size={13} color={text.t3} center style={styles.missingBody}>
              This quest is no longer in your deck.
            </Txt>
            <PrimaryButton testID="quest-detail-close" onPress={close} style={styles.missingCta}>
              Close
            </PrimaryButton>
          </View>
        ) : (
          <>
            <ScrollView
              style={styles.scroll}
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.hero}>
                <View
                  style={[
                    styles.heroTile,
                    {
                      backgroundColor: alpha(heroColor, 0.06),
                      borderColor: alpha(heroColor, 0.25),
                    },
                    boxShadow(`0px 0px 26px ${alpha(heroColor, 0.18)}`),
                  ]}
                >
                  <Txt size={32}>{habit.icon}</Txt>
                </View>

                <Txt
                  testID="quest-detail-title"
                  family="geist"
                  weight="bold"
                  size={28}
                  tracking={-0.5}
                  color={text.t1}
                  center
                  style={styles.heroTitle}
                >
                  {habit.name}
                </Txt>

                <View style={styles.metaRow}>
                  <TierBadge tier={habit.tier} />
                  <Txt family="mono" size={11} color={text.t3} tracking={0.6}>
                    ·
                  </Txt>
                  <StatChip stat={pair.primary} value="primary" />
                  {pair.bonus && <StatChip stat={pair.bonus} value="bonus" />}
                </View>

                <Txt family="geist" size={14} color={text.t2} lineHeight={22} italic center style={styles.flavor}>
                  “{habit.flavor}”
                </Txt>
              </View>

              <View style={styles.statsStrip}>
                <StatCell
                  testID="quest-detail-total-logs"
                  label="TOTAL LOGS"
                  value={String(insights.total)}
                  sub={insights.lastWeek > 0 ? `↗ +${insights.lastWeek} wk` : '0 this wk'}
                />
                <StatCell
                  testID="quest-detail-longest"
                  label="LONGEST"
                  value={String(insights.longestStreak)}
                  sub="day chain"
                />
                <StatCell
                  testID="quest-detail-best"
                  label="BEST"
                  value={formatAmount(insights.best)}
                  sub={`${habit.unit} · log`}
                />
              </View>

              <View style={styles.block}>
                <View style={styles.blockHead}>
                  <SectionLabel>HISTORY · 30 DAYS</SectionLabel>
                  <Txt family="mono" size={10} color={text.t3}>
                    {habit.unit}/day
                  </Txt>
                </View>
                <View style={styles.panel}>
                  {insights.total > 0 ? (
                    <StatSparkline data={insights.series} color={heroColor} width={chartWidth} height={80} />
                  ) : (
                    <View style={[styles.emptyChart, { width: chartWidth }]}>
                      <Txt family="geist" size={13} color={text.t3} center>
                        No history yet.
                      </Txt>
                    </View>
                  )}
                </View>
              </View>

              <View style={styles.block}>
                <SectionLabel>STAT IMPACT</SectionLabel>
                <View style={[styles.panel, styles.panelSpaced]}>
                  {impact.length > 0 ? (
                    impact.map((row) => <ImpactRow key={row.stat} {...row} />)
                  ) : (
                    <Txt family="geist" size={13} color={text.t3}>
                      Log this quest to start building stats.
                    </Txt>
                  )}
                </View>
              </View>

              <View style={styles.tail} />
            </ScrollView>

            <View style={[styles.actions, { paddingBottom: 24 + insets.bottom }]}>
              <Pressable
                testID="quest-detail-edit"
                accessibilityRole="button"
                accessibilityLabel={`Edit ${habit.name}`}
                onPress={() => router.push({ pathname: '/habits/create', params: { habitId: habit.id } })}
                style={({ pressed }) => [styles.editButton, { opacity: pressed ? 0.7 : 1 }]}
              >
                <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
                  <Path
                    d="M12 20h9M4 19l4-1L20 6l-3-3L5 15l-1 4z"
                    stroke={text.t2}
                    strokeWidth={1.8}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </Svg>
                <Txt family="geist" weight="semibold" size={14} color={text.t2}>
                  Edit
                </Txt>
              </Pressable>

              <View style={styles.cta}>
                <PrimaryButton
                  testID="quest-detail-log"
                  onPress={() =>
                    router.replace({
                      pathname: '/log/[questId]',
                      params: { questId: quest?.id ?? habit.id },
                    })
                  }
                >
                  Log activity
                </PrimaryButton>
              </View>
            </View>
          </>
        )}
      </View>
    </View>
  );
}

function StatCell({
  label,
  value,
  sub,
  testID,
}: {
  label: string;
  value: string;
  sub: string;
  testID: string;
}) {
  return (
    <View style={styles.statCell}>
      <SectionLabel>{label}</SectionLabel>
      <Txt
        testID={testID}
        family="mono"
        weight="bold"
        size={24}
        color={text.t1}
        lineHeight={26}
        tabular
        center
        style={styles.statValue}
      >
        {value}
      </Txt>
      <Txt family="mono" size={10} color={text.t3} center style={styles.statSub}>
        {sub}
      </Txt>
    </View>
  );
}

/** One `STR ▓▓▓▓ +2,205 PTS` row. Stat gains are points, not EXP — see domain/stats. */
function ImpactRow({ stat, value, pct }: { stat: StatKey; value: number; pct: number }) {
  const meta = STAT_META[stat];
  return (
    <View style={styles.impactRow} testID={`quest-impact-${stat}`}>
      <View style={styles.impactHead}>
        <StatIcon stat={stat} size={14} />
        <SectionLabel color={meta.color}>{meta.label}</SectionLabel>
        <View style={styles.spacer} />
        <Txt family="mono" weight="semibold" size={13} color={text.t1} tabular>
          +{Math.round(value).toLocaleString('en-US')} PTS
        </Txt>
      </View>
      <View style={styles.impactTrack}>
        <View style={[styles.impactFill, { width: `${Math.max(2, pct * 100)}%`, backgroundColor: meta.color }]} />
      </View>
    </View>
  );
}

function resolve(
  routeId: string,
  quests: Quest[],
  habits: Habit[]
): { quest: Quest | undefined; habit: Habit | undefined } {
  const direct = quests.find((q) => q.id === routeId);
  const habitId = direct?.habitId ?? (routeId.includes(':') ? routeId.slice(routeId.indexOf(':') + 1) : routeId);
  const habit = habits.find((h) => h.id === habitId);
  if (direct) return { quest: direct, habit };

  const today = dayKey();
  const forHabit = quests.filter((q) => q.habitId === habitId);
  const quest = forHabit.find((q) => q.date === today) ?? forHabit.sort((a, b) => b.date.localeCompare(a.date))[0];
  return { quest, habit };
}

/** Route params arrive percent-encoded; a malformed one must not crash the sheet. */
function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function formatAmount(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(1);
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: 'transparent',
    justifyContent: 'flex-end',
  },
  scrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.7)',
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden',
    ...boxShadow('0px -8px 40px rgba(0,0,0,0.5)'),
  },
  webGlass: {
    backgroundColor: 'rgba(20,20,28,0.92)',
    // `backdrop-filter` is web-only and RN's style typing does not know it.
    ...(Platform.OS === 'web' ? ({ backdropFilter: `blur(${glassSurface.blurIntensity}px)` } as object) : null),
  },
  sheetTint: {
    backgroundColor: Platform.OS === 'web' ? 'transparent' : 'rgba(20,20,28,0.92)',
  },
  sheetHairline: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  grabberHit: {
    alignItems: 'center',
    paddingTop: 12,
    paddingBottom: 4,
  },
  grabber: {
    width: 40,
    height: 4,
    borderRadius: radius.pill,
    backgroundColor: text.t4,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  hero: {
    alignItems: 'center',
  },
  heroTile: {
    width: 76,
    height: 76,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTitle: {
    marginTop: 14,
    marginBottom: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  flavor: {
    marginTop: 20,
    maxWidth: 320,
  },
  statsStrip: {
    marginTop: 24,
    flexDirection: 'row',
    gap: 8,
    padding: 14,
    borderRadius: radius.md,
    backgroundColor: surface.card,
    borderWidth: 1,
    borderColor: border.base,
  },
  statCell: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    marginTop: 4,
  },
  statSub: {
    marginTop: 3,
  },
  block: {
    marginTop: 20,
  },
  blockHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  panel: {
    marginTop: 10,
    padding: 14,
    borderRadius: radius.md,
    backgroundColor: surface.card,
    borderWidth: 1,
    borderColor: border.base,
  },
  panelSpaced: {
    paddingVertical: 8,
  },
  emptyChart: {
    height: 80,
    alignItems: 'center',
    justifyContent: 'center',
  },
  impactRow: {
    paddingVertical: 6,
  },
  impactHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  spacer: {
    flex: 1,
  },
  impactTrack: {
    height: 4,
    borderRadius: radius.pill,
    backgroundColor: surface.bg,
    overflow: 'hidden',
  },
  impactFill: {
    height: '100%',
    borderRadius: radius.pill,
  },
  tail: {
    height: 20,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    paddingTop: 14,
    paddingHorizontal: 20,
    borderTopWidth: 1,
    borderTopColor: border.base,
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 56,
    paddingHorizontal: 18,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: border.base,
  },
  cta: {
    flex: 1,
  },
  missing: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  missingBody: {
    marginTop: 8,
  },
  missingCta: {
    marginTop: 24,
  },
});

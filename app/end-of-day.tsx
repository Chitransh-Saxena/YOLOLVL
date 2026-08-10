import { useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Rect } from 'react-native-svg';

import {
  ParticleField,
  PrimaryButton,
  RewardChip,
  SectionLabel,
  SystemMessage,
  Txt,
} from '@/components/ui';
import { dayKey, daysSince } from '@/domain/dates';
import { formatExp } from '@/domain/progression';
import { STAT_KEYS, type StatKey } from '@/domain/stats';
import { useAppStore } from '@/store/appStore';
import { accent, alpha, border, radius, status, surface, text } from '@/theme/tokens';

/** The three moods the design offers, mapped onto the 1–5 rating the store stores. */
const MOODS = [
  { id: 'strong', label: 'Strong', color: status.success, rating: 5 },
  { id: 'steady', label: 'Steady', color: accent.base, rating: 3 },
  { id: 'weak', label: 'Weak', color: text.t3, rating: 1 },
] as const;

type MoodId = (typeof MOODS)[number]['id'];

function moodForRating(rating: number): MoodId {
  return rating >= 4 ? 'strong' : rating <= 2 ? 'weak' : 'steady';
}

export default function EndOfDay() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const logs = useAppStore((s) => s.logs);
  const quests = useAppStore((s) => s.quests);
  const habits = useAppStore((s) => s.habits);
  const reflections = useAppStore((s) => s.reflections);
  const journeyStart = useAppStore((s) => s.player.journeyStart);
  const saveReflection = useAppStore((s) => s.saveReflection);

  const today = dayKey();
  const existing = useMemo(() => reflections.find((r) => r.date === today), [reflections, today]);

  const [mood, setMood] = useState<MoodId>(existing ? moodForRating(existing.rating) : 'steady');
  const [note, setNote] = useState(existing?.note ?? '');

  const todaysLogs = useMemo(
    () => logs.filter((l) => dayKey(l.timestamp) === today),
    [logs, today]
  );

  const todaysQuests = useMemo(() => quests.filter((q) => q.date === today), [quests, today]);
  const done = todaysQuests.filter((q) => q.completed);
  const missed = todaysQuests.filter((q) => !q.completed);

  const exp = useMemo(() => todaysLogs.reduce((sum, l) => sum + l.expGained, 0), [todaysLogs]);

  const gains = useMemo(() => {
    const totals: Partial<Record<StatKey, number>> = {};
    for (const log of todaysLogs) {
      for (const key of STAT_KEYS) {
        const gain = log.statGains[key];
        if (gain) totals[key] = (totals[key] ?? 0) + gain;
      }
    }
    return STAT_KEYS.filter((k) => (totals[k] ?? 0) > 0)
      .sort((a, b) => (totals[b] ?? 0) - (totals[a] ?? 0))
      .slice(0, 3)
      .map((k) => ({ stat: k, amount: Math.round(totals[k] ?? 0) }));
  }, [todaysLogs]);

  const habitName = useCallback(
    (habitId: string) => habits.find((h) => h.id === habitId)?.name ?? 'Quest',
    [habits]
  );

  const day = daysSince(journeyStart) + 1;

  const dismiss = useCallback(() => {
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)');
  }, [router]);

  const seal = useCallback(() => {
    saveReflection({
      date: today,
      rating: MOODS.find((m) => m.id === mood)?.rating ?? 3,
      note: note.trim(),
      completedQuestIds: done.map((q) => q.id),
      createdAt: new Date().toISOString(),
    });
    dismiss();
  }, [saveReflection, today, mood, note, done, dismiss]);

  return (
    <View style={styles.root} testID="end-of-day">
      <View style={styles.backdrop} pointerEvents="none">
        <ParticleField density={20} color={alpha(accent.soft, 0.4)} />
      </View>
      <Pressable
        style={styles.scrim}
        accessibilityRole="button"
        accessibilityLabel="Dismiss reflection"
        testID="end-of-day-dismiss"
        onPress={dismiss}
      />

      <View style={[styles.sheet, { paddingBottom: 30 + insets.bottom }]}>
        <View style={styles.grabber} />

        <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          <SectionLabel>End of day</SectionLabel>
          <Txt family="geist" weight="bold" size={22} tracking={-0.3} color={text.t1} style={styles.title}>
            How did today shape you?
          </Txt>

          <SystemMessage style={styles.system}>{`> Day ${day} concludes. Reflect.`}</SystemMessage>

          {/* Today's haul */}
          <View style={styles.haul}>
            <View>
              <SectionLabel>Today’s haul</SectionLabel>
              <View style={styles.haulValue}>
                <Txt family="mono" weight="bold" size={24} color={text.t1} tabular>
                  {formatExp(exp)}
                </Txt>
                <Txt family="mono" size={11} color={text.t3}>
                  XP · {done.length} {done.length === 1 ? 'quest' : 'quests'}
                </Txt>
              </View>
            </View>
            <View style={styles.haulChips}>
              {gains.length > 0 ? (
                gains.map((g) => <RewardChip key={g.stat} stat={g.stat} xp={g.amount} />)
              ) : (
                <Txt family="mono" size={11} color={text.t4}>
                  nothing logged
                </Txt>
              )}
            </View>
          </View>

          {/* Quest roll-call */}
          {todaysQuests.length > 0 && (
            <View style={styles.rollCall}>
              {done.map((q) => (
                <View key={q.id} style={styles.questLine}>
                  <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
                    <Path
                      d="M4 12l5 5L20 6"
                      stroke={status.success}
                      strokeWidth={2.6}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </Svg>
                  <Txt family="geist" size={13} color={text.t2} style={styles.questName}>
                    {habitName(q.habitId)}
                  </Txt>
                  <Txt family="mono" size={11} color={text.t3} tabular>
                    {q.actual}/{q.target}
                  </Txt>
                </View>
              ))}
              {missed.map((q) => (
                <View key={q.id} style={styles.questLine}>
                  <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
                    <Rect x={5} y={5} width={14} height={14} rx={4} stroke={text.t4} strokeWidth={2} />
                  </Svg>
                  <Txt family="geist" size={13} color={text.t4} style={styles.questName}>
                    {habitName(q.habitId)}
                  </Txt>
                  <Txt family="mono" size={11} color={text.t4} tabular>
                    {q.actual}/{q.target}
                  </Txt>
                </View>
              ))}
            </View>
          )}

          {/* Reflection note */}
          <TextInput
            testID="end-of-day-note"
            accessibilityLabel="Write your reflection"
            style={styles.note}
            value={note}
            onChangeText={setNote}
            placeholder="Tonight I held the line on focus, slipped on movement…"
            placeholderTextColor={text.t4}
            multiline
            textAlignVertical="top"
          />

          {/* Mood */}
          <SectionLabel style={styles.moodLabel}>How did the day feel?</SectionLabel>
          <View style={styles.moods}>
            {MOODS.map((m) => {
              const active = mood === m.id;
              return (
                <Pressable
                  key={m.id}
                  testID={`end-of-day-mood-${m.id}`}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={`Day felt ${m.label}`}
                  onPress={() => setMood(m.id)}
                  style={({ pressed }) => [
                    styles.mood,
                    {
                      backgroundColor: active ? alpha(m.color, 0.1) : surface.bg,
                      borderColor: active ? alpha(m.color, 0.53) : border.base,
                      opacity: pressed ? 0.8 : 1,
                    },
                  ]}
                >
                  <Txt
                    family="geist"
                    weight="semibold"
                    size={14}
                    color={active ? m.color : text.t2}
                  >
                    {m.label}
                  </Txt>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.cta}>
            <PrimaryButton testID="end-of-day-seal" onPress={seal}>
              {existing ? 'Update reflection' : 'Seal the day'}
            </PrimaryButton>
          </View>
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: surface.bg,
    opacity: 0.3,
  },
  scrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  sheet: {
    maxHeight: '92%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    backgroundColor: 'rgba(20,20,28,0.98)',
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: 'rgba(255,255,255,0.06)',
    paddingHorizontal: 20,
    paddingTop: 14,
  },
  grabber: {
    width: 40,
    height: 4,
    borderRadius: radius.pill,
    backgroundColor: text.t4,
    alignSelf: 'center',
    marginBottom: 16,
  },
  title: {
    marginTop: 6,
    marginBottom: 14,
  },
  system: {
    marginBottom: 16,
  },
  haul: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    padding: 14,
    borderRadius: radius.md,
    backgroundColor: surface.card,
    borderWidth: 1,
    borderColor: border.base,
    marginBottom: 16,
  },
  haulValue: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
    marginTop: 4,
  },
  haulChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    gap: 6,
    flexShrink: 1,
  },
  rollCall: {
    gap: 8,
    marginBottom: 16,
  },
  questLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  questName: {
    flex: 1,
  },
  note: {
    minHeight: 110,
    padding: 14,
    borderRadius: radius.md,
    backgroundColor: '#0F0F18',
    borderWidth: 1,
    borderColor: border.base,
    fontFamily: 'Geist_400Regular',
    fontSize: 14,
    lineHeight: 21,
    color: text.t1,
  },
  moodLabel: {
    marginTop: 16,
    marginBottom: 8,
  },
  moods: {
    flexDirection: 'row',
    gap: 8,
  },
  mood: {
    flex: 1,
    height: 44,
    borderRadius: radius.sm + 2,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cta: {
    marginTop: 16,
  },
});

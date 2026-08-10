import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { CloseGlyph, PlusGlyph, PrimaryButton, RewardChip, SectionLabel, Txt } from '@/components/ui';
import { clockTime } from '@/domain/dates';
import type { StatKey } from '@/domain/stats';
import type { LogResult } from '@/domain/types';
import { unitLabel } from '@/domain/quests';
import { useAppStore } from '@/store/appStore';
import { boxShadow } from '@/theme/effects';
import { accent, alpha, border, font, radius, status, surface, text } from '@/theme/tokens';

/** The root Stack paints every screen with the app background; this one must show through. */
const TRANSPARENT = { contentStyle: { backgroundColor: 'transparent' } } as const;

/** How long the gain readout stays up before the sheet closes itself. */
const CONFIRM_MS = 1400;

export default function LogSheet() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { questId } = useLocalSearchParams<{ questId: string }>();

  const quest = useAppStore((s) => s.quests.find((q) => q.id === questId));
  const habit = useAppStore((s) => s.habits.find((h) => h.id === quest?.habitId));
  const logQuestProgress = useAppStore((s) => s.logQuestProgress);

  const target = quest?.target ?? 0;
  const remaining = quest ? Math.max(0, quest.target - quest.actual) : 0;

  const [amount, setAmount] = useState(() => String(remaining > 0 ? trim(remaining) : trim(target)));
  const [note, setNote] = useState('');
  const [result, setResult] = useState<LogResult | null>(null);

  const value = Number.parseFloat(amount);
  const valid = Number.isFinite(value) && value > 0;
  const step = target >= 100 ? 15 : target >= 30 ? 5 : 1;
  const done = result?.ok === true;

  const quickSets = useMemo(
    () => ([0.5, 1, 1.5] as const).map((f) => ({ label: `${f * 100}%`, value: trim(target * f) })),
    [target]
  );

  const dismiss = () => (router.canGoBack() ? router.back() : router.replace('/(tabs)'));

  // The gain readout gets a beat on screen; the cinematic owns the level-up moment.
  useEffect(() => {
    if (!result?.ok) return;
    const t = setTimeout(() => {
      if (result.leveledUp) router.replace('/level-up');
      else if (router.canGoBack()) router.back();
      else router.replace('/(tabs)');
    }, CONFIRM_MS);
    return () => clearTimeout(t);
  }, [result, router]);

  const submit = () => {
    if (!quest || !valid || done) return;
    setResult(logQuestProgress(quest.id, value, note));
  };

  const gains = result?.ok
    ? (Object.entries(result.statGains) as [StatKey, number][])
        .filter(([, gain]) => gain > 0)
        .sort((a, b) => b[1] - a[1])
    : [];

  return (
    <View style={styles.root} testID="log-sheet-screen">
      <Stack.Screen options={TRANSPARENT} />

      <Pressable
        style={styles.scrim}
        onPress={dismiss}
        accessibilityRole="button"
        accessibilityLabel="Dismiss"
        testID="log-scrim"
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.sheetWrap}
      >
        <View style={[styles.sheet, { paddingBottom: 28 + insets.bottom }]} testID="log-sheet">
          <View style={styles.grabber} />

          <View style={styles.headerRow}>
            <View style={styles.headerText}>
              <SectionLabel>QUEST</SectionLabel>
              <Txt family="geist" weight="bold" size={20} color={text.t1} style={styles.title} testID="log-title">
                {habit?.name ?? 'Unknown quest'}
              </Txt>
            </View>
            <Pressable
              onPress={dismiss}
              accessibilityRole="button"
              accessibilityLabel="Close"
              testID="log-close"
              style={({ pressed }) => [styles.closeButton, { opacity: pressed ? 0.6 : 1 }]}
            >
              <CloseGlyph size={16} />
            </Pressable>
          </View>

          {!quest || !habit ? (
            <Txt family="geist" size={13} color={text.t3} center style={styles.missing}>
              This quest is no longer on today&apos;s board.
            </Txt>
          ) : (
            <>
              <View style={styles.amountBlock}>
                <SectionLabel style={styles.amountLabel}>{unitLabel(habit.unit, quest.target).toUpperCase()} LOGGED</SectionLabel>
                <View style={styles.amountRow}>
                  <StepButton
                    sign="minus"
                    disabled={done || !valid || value <= step}
                    onPress={() => setAmount(String(trim(Math.max(step, (valid ? value : step) - step))))}
                    testID="log-minus"
                  />
                  <View style={styles.amountValue}>
                    <TextInput
                      value={amount}
                      onChangeText={(next) => setAmount(next.replace(/[^0-9.]/g, ''))}
                      keyboardType="decimal-pad"
                      selectTextOnFocus
                      editable={!done}
                      accessibilityLabel={`Amount to log, in ${habit.unit}`}
                      testID="log-amount"
                      style={[styles.amountInput, { width: inputWidth(amount) }]}
                      placeholder="0"
                      placeholderTextColor={text.t4}
                      maxLength={5}
                    />
                    <Txt family="mono" weight="semibold" size={32} color={text.t4} tabular style={styles.denominator}>
                      / {trim(target)}
                    </Txt>
                  </View>
                  <StepButton
                    sign="plus"
                    disabled={done}
                    onPress={() => setAmount(String(trim((valid ? value : 0) + step)))}
                    testID="log-plus"
                  />
                </View>
              </View>

              {result?.ok ? (
                <View style={styles.gainRow} testID="log-result">
                  {gains.map(([stat, gain]) => (
                    <RewardChip key={stat} stat={stat} xp={gainLabel(gain)} />
                  ))}
                  <View style={styles.expChip}>
                    <Txt family="mono" weight="semibold" size={11} tracking={0.2} color={accent.soft}>
                      +{Math.round(result.expGained)} XP
                    </Txt>
                  </View>
                  {result.questCompleted && (
                    <View style={styles.doneChip}>
                      <Txt family="mono" weight="semibold" size={11} tracking={0.2} color={status.success}>
                        QUEST CLEAR
                      </Txt>
                    </View>
                  )}
                </View>
              ) : (
                <>
                  <View style={styles.quickRow}>
                    {quickSets.map((q) => {
                      const active = valid && value === q.value;
                      return (
                        <Pressable
                          key={q.label}
                          onPress={() => setAmount(String(q.value))}
                          accessibilityRole="button"
                          accessibilityState={{ selected: active }}
                          accessibilityLabel={`Set ${q.label} of target, ${q.value} ${habit.unit}`}
                          testID={`log-quick-${q.label.replace('%', '')}`}
                          style={({ pressed }) => [
                            styles.quickPill,
                            {
                              borderColor: active ? border.active : border.base,
                              backgroundColor: active ? alpha(accent.base, 0.1) : 'transparent',
                              opacity: pressed ? 0.7 : 1,
                            },
                          ]}
                        >
                          <Txt family="geist" weight="semibold" size={13} color={active ? accent.soft : text.t2}>
                            {q.label}{' '}
                            <Txt family="mono" weight="semibold" size={13} color={text.t3} tabular>
                              {q.value}
                            </Txt>
                          </Txt>
                        </Pressable>
                      );
                    })}
                  </View>

                  <View style={styles.noteField}>
                    <PlusGlyph size={16} />
                    <TextInput
                      value={note}
                      onChangeText={setNote}
                      placeholder="Add a note"
                      placeholderTextColor={text.t3}
                      accessibilityLabel="Add a note"
                      testID="log-note"
                      style={styles.noteInput}
                      maxLength={200}
                    />
                  </View>

                  <PrimaryButton
                    onPress={submit}
                    disabled={!valid}
                    style={styles.submit}
                    testID="log-submit"
                  >
                    Log
                  </PrimaryButton>
                </>
              )}

              <Txt family="geist" size={12} color={result?.error ? status.danger : text.t3} center style={styles.footer} testID="log-footer">
                {result?.error
                  ? result.error
                  : result?.ok
                    ? `Logged at ${clockTime()}`
                    : `${trim(quest.actual)} of ${trim(quest.target)} ${unitLabel(habit.unit, quest.target)} logged today`}
              </Txt>
            </>
          )}
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

function StepButton({
  sign,
  onPress,
  disabled,
  testID,
}: {
  sign: 'minus' | 'plus';
  onPress: () => void;
  disabled?: boolean;
  testID: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={sign === 'minus' ? 'Decrease amount' : 'Increase amount'}
      testID={testID}
      hitSlop={6}
      style={({ pressed }) => [styles.step, { opacity: disabled ? 0.35 : pressed ? 0.6 : 1 }]}
    >
      <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
        <Path
          d={sign === 'minus' ? 'M5 12h14' : 'M12 5v14M5 12h14'}
          stroke={text.t2}
          strokeWidth={1.8}
          strokeLinecap="round"
        />
      </Svg>
    </Pressable>
  );
}

/** 5 → `5`, 2.5 → `2.5`. Quest targets can be fractional (km, sessions). */
function trim(n: number): number {
  return Math.round(n * 10) / 10;
}

/** Short logs earn fractions of a point, so don't round them away to `+0`. */
function gainLabel(gain: number): string {
  return gain >= 1 ? String(Math.round(gain)) : gain.toFixed(1);
}

/** JetBrains Mono advances at 0.6em, so 64px glyphs are ~38px wide. */
function inputWidth(value: string): number {
  return Math.max(1, Math.min(5, value.length)) * 38;
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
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
  sheetWrap: {
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: 'rgba(28,28,40,0.96)',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    paddingHorizontal: 20,
    paddingTop: 20,
    ...boxShadow('0px -8px 40px rgba(0,0,0,0.4)'),
  },
  grabber: {
    width: 40,
    height: 4,
    borderRadius: radius.pill,
    backgroundColor: text.t4,
    alignSelf: 'center',
    marginBottom: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  headerText: {
    flex: 1,
  },
  title: {
    marginTop: 2,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: surface.bg,
    borderWidth: 1,
    borderColor: border.base,
  },
  missing: {
    marginTop: 24,
    marginBottom: 8,
  },
  amountBlock: {
    marginTop: 24,
  },
  amountLabel: {
    textAlign: 'center',
    marginBottom: 8,
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  amountValue: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  step: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: surface.bg,
    borderWidth: 1,
    borderColor: border.base,
  },
  amountInput: {
    fontFamily: font.mono.extrabold,
    fontSize: 64,
    lineHeight: 68,
    letterSpacing: -2,
    color: text.t1,
    textAlign: 'right',
    padding: 0,
    includeFontPadding: false,
    fontVariant: ['tabular-nums'],
  },
  denominator: {
    marginLeft: 6,
  },
  quickRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 18,
  },
  quickPill: {
    flex: 1,
    height: 40,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noteField: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 14,
    padding: 12,
    borderRadius: radius.sm,
    backgroundColor: '#0F0F18',
    borderWidth: 1,
    borderColor: border.base,
  },
  noteInput: {
    flex: 1,
    fontFamily: font.geist.regular,
    fontSize: 13,
    color: text.t1,
    padding: 0,
    includeFontPadding: false,
  },
  submit: {
    marginTop: 16,
  },
  gainRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 6,
    marginTop: 20,
    minHeight: 96,
    alignItems: 'center',
  },
  expChip: {
    height: 22,
    justifyContent: 'center',
    paddingHorizontal: 8,
    borderRadius: radius.pill,
    backgroundColor: alpha(accent.base, 0.08),
    borderWidth: 1,
    borderColor: alpha(accent.base, 0.2),
  },
  doneChip: {
    height: 22,
    justifyContent: 'center',
    paddingHorizontal: 8,
    borderRadius: radius.pill,
    backgroundColor: alpha(status.success, 0.08),
    borderWidth: 1,
    borderColor: alpha(status.success, 0.25),
  },
  footer: {
    marginTop: 10,
  },
});

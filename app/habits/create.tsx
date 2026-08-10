import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
  type GestureResponderEvent,
  type LayoutChangeEvent,
} from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { ACTIVITY_FOR_STAT, MINUTES_PER_UNIT, statPairFor } from '@/components/quests/habitMeta';
import {
  CloseGlyph,
  PrimaryButton,
  QuestCard,
  SectionLabel,
  StatChip,
  Txt,
  type QuestReward,
} from '@/components/ui';
import { ACTIVITIES } from '@/domain/activities';
import { STAT_KEYS, type StatKey } from '@/domain/stats';
import { TIER_OPTIONS, UNITS, type QuestTier, type Unit } from '@/domain/types';
import { useAppStore } from '@/store/appStore';
import { accent, alpha, border, font, motion, radius, status, surface, text } from '@/theme/tokens';

const ICONS = ['🜂', '⚔', '🜁', '▲', '∞', '◐', '◇', '📖', '✦', '◈', '⟁', '◧'];
const DAILY = [0, 1, 2, 3, 4, 5, 6];

const XP_MIN = 10;
const XP_MAX = 100;

/** Custom habits split their base XP 6/3 across the picked stats — see `customGains`. */
const PRIMARY_POINTS = 6;
const SECONDARY_POINTS = 3;

type TierId = (typeof TIER_OPTIONS)[number]['id'];

export default function CreateHabitScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ habitId?: string | string[] }>();
  const habitId = Array.isArray(params.habitId) ? params.habitId[0] : params.habitId;

  const habits = useAppStore((s) => s.habits);
  const createCustomHabit = useAppStore((s) => s.createCustomHabit);
  const updateHabit = useAppStore((s) => s.updateHabit);

  const editing = habitId ? habits.find((h) => h.id === habitId) : undefined;
  // Library habits inherit stats and XP from their activity, so those controls
  // would be lying if we showed them here.
  const locked = Boolean(editing && !editing.isCustom);

  const seedPair = editing ? statPairFor(editing) : null;

  const [name, setName] = useState(editing?.name ?? '');
  const [icon, setIcon] = useState(editing?.icon ?? ICONS[0]);
  const [tierId, setTierId] = useState<TierId>(
    TIER_OPTIONS.find((t) => t.tier === editing?.tier)?.id ?? 'std'
  );
  const [primary, setPrimary] = useState<StatKey>(seedPair?.primary ?? 'STR');
  const [secondary, setSecondary] = useState<StatKey | null>(seedPair?.bonus ?? null);
  const [target, setTarget] = useState(String(editing?.defaultTarget ?? 20));
  const [unit, setUnit] = useState<Unit>(editing?.unit ?? 'reps');
  const [unitOpen, setUnitOpen] = useState(false);
  const [baseXp, setBaseXp] = useState(editing?.baseXp ?? 35);

  const tier: QuestTier = TIER_OPTIONS.find((t) => t.id === tierId)?.tier ?? 'T2';
  const targetValue = Number(target.replace(',', '.'));
  const validTarget = Number.isFinite(targetValue) && targetValue > 0;
  const validName = name.trim().length > 0;
  const valid = validName && validTarget;

  const activityId = editing?.activityId ?? ACTIVITY_FOR_STAT[primary];
  const flavor = editing?.flavor ?? ACTIVITIES[activityId].blurb;

  const rewards = useMemo<QuestReward[]>(() => {
    const list: QuestReward[] = [{ stat: primary, xp: PRIMARY_POINTS }];
    if (secondary) list.push({ stat: secondary, xp: SECONDARY_POINTS });
    return list;
  }, [primary, secondary]);

  const submit = () => {
    if (!valid) return;
    const shared = {
      name: name.trim(),
      icon,
      unit,
      defaultTarget: targetValue,
      minutesPerUnit: MINUTES_PER_UNIT[unit],
      tier,
    };

    if (editing) {
      updateHabit(editing.id, locked ? shared : { ...shared, primaryStat: primary, secondaryStat: secondary, baseXp });
    } else {
      createCustomHabit({
        ...shared,
        flavor,
        activityId,
        schedule: DAILY,
        primaryStat: primary,
        secondaryStat: secondary,
        baseXp,
      });
    }
    close();
  };

  const close = () => (router.canGoBack() ? router.back() : router.replace('/habits'));

  return (
    <View style={styles.root} testID="habit-create">
      <View style={[styles.header, { paddingTop: 12 + insets.top }]}>
        <Pressable
          testID="habit-create-close"
          accessibilityRole="button"
          accessibilityLabel="Close"
          onPress={close}
          style={({ pressed }) => [styles.closeButton, { opacity: pressed ? 0.7 : 1 }]}
        >
          <CloseGlyph size={16} />
        </Pressable>
        <Txt family="geist" weight="bold" size={16} color={text.t1} center style={styles.headerTitle}>
          {editing ? 'Edit Habit' : 'Create Habit'}
        </Txt>
        <View style={styles.closeButtonSpacer} />
      </View>

      <KeyboardAvoidingView
        style={styles.fill}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={insets.top + 56}
      >
        <ScrollView
          contentContainerStyle={styles.form}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Field label="NAME">
            <TextInput
              testID="habit-name"
              accessibilityLabel="Habit name"
              value={name}
              onChangeText={setName}
              placeholder="Cold Steel"
              placeholderTextColor={text.t4}
              autoCorrect={false}
              style={styles.input}
            />
            {!validName && name.length > 0 && <Hint>Give the habit a name.</Hint>}
          </Field>

          <Field label="ICON">
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.iconRail}>
              {ICONS.map((glyph) => {
                const active = glyph === icon;
                return (
                  <Pressable
                    key={glyph}
                    testID={`habit-icon-${glyph}`}
                    accessibilityRole="button"
                    accessibilityLabel={`Icon ${glyph}`}
                    accessibilityState={{ selected: active }}
                    onPress={() => setIcon(glyph)}
                    style={[styles.iconTile, active ? styles.iconTileActive : styles.iconTileIdle]}
                  >
                    <Txt size={18}>{glyph}</Txt>
                  </Pressable>
                );
              })}
            </ScrollView>
          </Field>

          <Field label="TIER" sub="Bigger tiers, bigger XP — and harder to chain.">
            <View style={styles.segmented}>
              {TIER_OPTIONS.map((option) => {
                const active = option.id === tierId;
                return (
                  <Pressable
                    key={option.id}
                    testID={`habit-tier-${option.id}`}
                    accessibilityRole="button"
                    accessibilityLabel={`${option.label} tier`}
                    accessibilityState={{ selected: active }}
                    onPress={() => setTierId(option.id)}
                    style={[styles.segment, active && styles.segmentActive]}
                  >
                    <Txt family="geist" weight="semibold" size={13} color={active ? text.t1 : text.t3}>
                      {option.label}
                    </Txt>
                    <Txt family="mono" size={9} color={text.t3} tracking={0.6} style={styles.segmentSub}>
                      {option.sub}
                    </Txt>
                  </Pressable>
                );
              })}
            </View>
          </Field>

          {locked ? (
            <Field label="STATS">
              <Txt family="geist" size={12} color={text.t3} lineHeight={18}>
                {editing?.name} is a library habit — its stats and XP come from{' '}
                {ACTIVITIES[activityId].name}.
              </Txt>
            </Field>
          ) : (
            <>
              <Field label="PRIMARY STAT">
                <View style={styles.chipWrap}>
                  {STAT_KEYS.map((stat) => (
                    <Pressable
                      key={stat}
                      testID={`habit-primary-${stat}`}
                      accessibilityRole="button"
                      accessibilityLabel={`Primary stat ${stat}`}
                      accessibilityState={{ selected: stat === primary }}
                      onPress={() => {
                        setPrimary(stat);
                        if (secondary === stat) setSecondary(null);
                      }}
                    >
                      <StatChip stat={stat} value="" active={stat === primary} />
                    </Pressable>
                  ))}
                </View>
              </Field>

              <Field label="SECONDARY STAT" sub="Optional · earns bonus XP">
                <View style={styles.chipWrap}>
                  <Pressable
                    testID="habit-secondary-none"
                    accessibilityRole="button"
                    accessibilityLabel="No secondary stat"
                    accessibilityState={{ selected: secondary === null }}
                    onPress={() => setSecondary(null)}
                    style={[styles.noneChip, secondary === null && styles.noneChipActive]}
                  >
                    <Txt
                      family="geist"
                      weight="semibold"
                      size={12}
                      color={secondary === null ? text.t1 : text.t3}
                    >
                      None
                    </Txt>
                  </Pressable>
                  {STAT_KEYS.filter((stat) => stat !== primary).map((stat) => (
                    <Pressable
                      key={stat}
                      testID={`habit-secondary-${stat}`}
                      accessibilityRole="button"
                      accessibilityLabel={`Secondary stat ${stat}`}
                      accessibilityState={{ selected: stat === secondary }}
                      onPress={() => setSecondary(stat)}
                    >
                      <StatChip stat={stat} value="" active={stat === secondary} />
                    </Pressable>
                  ))}
                </View>
              </Field>
            </>
          )}

          <Field label="TARGET">
            <View style={styles.targetRow}>
              <TextInput
                testID="habit-target"
                accessibilityLabel="Daily target"
                value={target}
                onChangeText={setTarget}
                keyboardType="numeric"
                inputMode="numeric"
                placeholder="20"
                placeholderTextColor={text.t4}
                style={[styles.input, styles.targetInput]}
              />
              <Pressable
                testID="habit-unit"
                accessibilityRole="button"
                accessibilityLabel={`Unit: ${unit}`}
                accessibilityState={{ expanded: unitOpen }}
                onPress={() => setUnitOpen((v) => !v)}
                style={({ pressed }) => [styles.unitButton, { opacity: pressed ? 0.7 : 1 }]}
              >
                <Txt family="geist" weight="semibold" size={13} color={text.t1}>
                  {unit}
                </Txt>
                <Svg width={10} height={10} viewBox="0 0 12 12" fill="none">
                  <Path
                    d={unitOpen ? 'M3 7.5L6 4l3 3.5' : 'M3 4.5L6 8l3-3.5'}
                    stroke={text.t1}
                    strokeWidth={1.8}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </Svg>
              </Pressable>
            </View>
            {!validTarget && target.length > 0 && <Hint>Target must be greater than 0.</Hint>}
            {unitOpen && (
              <View style={styles.unitMenu}>
                {UNITS.map((option) => (
                  <Pressable
                    key={option}
                    testID={`habit-unit-${option}`}
                    accessibilityRole="button"
                    accessibilityLabel={`Measure in ${option}`}
                    accessibilityState={{ selected: option === unit }}
                    onPress={() => {
                      setUnit(option);
                      setUnitOpen(false);
                    }}
                    style={({ pressed }) => [styles.unitOption, { opacity: pressed ? 0.7 : 1 }]}
                  >
                    <Txt
                      family="geist"
                      weight={option === unit ? 'semibold' : 'regular'}
                      size={13}
                      color={option === unit ? accent.soft : text.t2}
                    >
                      {option}
                    </Txt>
                    <Txt family="mono" size={10} color={text.t3}>
                      {MINUTES_PER_UNIT[option]} min each
                    </Txt>
                  </Pressable>
                ))}
              </View>
            )}
          </Field>

          {!locked && (
            <Field
              label="BASE XP"
              right={
                <Txt family="mono" weight="semibold" size={13} color={accent.soft} tabular testID="habit-basexp-value">
                  {baseXp} XP / log
                </Txt>
              }
            >
              <XpSlider value={baseXp} onChange={setBaseXp} />
            </Field>
          )}

          <SectionLabel style={styles.previewLabel}>PREVIEW</SectionLabel>
          <View style={styles.preview}>
            <QuestCard
              testID="habit-preview"
              icon={icon}
              title={name.trim() || 'Unnamed habit'}
              desc={flavor}
              target={validTarget ? targetValue : 0}
              actual={0}
              unit={unit}
              tier={tier}
              rewards={locked ? [] : rewards}
            />
          </View>
        </ScrollView>

        <View style={[styles.ctaBar, { paddingBottom: 20 + insets.bottom }]}>
          {!valid && (
            <Txt family="geist" size={12} color={text.t3} center style={styles.ctaHint}>
              Name it and set a target above 0 to continue.
            </Txt>
          )}
          <PrimaryButton testID="habit-submit" disabled={!valid} onPress={submit}>
            {editing ? 'Save changes' : 'Add to My Habits'}
          </PrimaryButton>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────
// Base XP slider — no slider dependency exists, so the track is a
// responder surface and the thumb rides a Reanimated shared value.
// ─────────────────────────────────────────────────────────────
function XpSlider({ value, onChange }: { value: number; onChange: (next: number) => void }) {
  const [width, setWidth] = useState(0);
  const progress = useSharedValue((value - XP_MIN) / (XP_MAX - XP_MIN));

  useEffect(() => {
    progress.value = withTiming((value - XP_MIN) / (XP_MAX - XP_MIN), { duration: motion.fast });
  }, [value, progress]);

  const fill = useAnimatedStyle(() => ({ width: `${progress.value * 100}%` }));
  const thumb = useAnimatedStyle(() => ({ left: `${progress.value * 100}%` }));

  const seek = (event: GestureResponderEvent) => {
    if (width <= 0) return;
    const ratio = Math.min(1, Math.max(0, event.nativeEvent.locationX / width));
    onChange(Math.round(XP_MIN + ratio * (XP_MAX - XP_MIN)));
  };

  const measure = (event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width);

  return (
    <View style={styles.sliderBlock}>
      <View
        testID="habit-basexp-track"
        accessibilityRole="adjustable"
        accessibilityLabel="Base XP per log"
        accessibilityValue={{ min: XP_MIN, max: XP_MAX, now: value }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(event) =>
          onChange(
            Math.min(XP_MAX, Math.max(XP_MIN, value + (event.nativeEvent.actionName === 'increment' ? 5 : -5)))
          )
        }
        onLayout={measure}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        onResponderGrant={seek}
        onResponderMove={seek}
        style={styles.sliderHit}
      >
        <View style={styles.sliderTrack}>
          <Animated.View style={[styles.sliderFill, fill]} />
        </View>
        <Animated.View style={[styles.sliderThumb, thumb]} pointerEvents="none" />
      </View>
      <View style={styles.sliderScale}>
        {[XP_MIN, 50, XP_MAX].map((mark) => (
          <Txt key={mark} family="mono" size={10} color={text.t3} tracking={0.6} tabular>
            {mark}
          </Txt>
        ))}
      </View>
    </View>
  );
}

function Field({
  label,
  sub,
  right,
  children,
}: {
  label: string;
  sub?: string;
  right?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.field}>
      <View style={styles.fieldHead}>
        <SectionLabel>{label}</SectionLabel>
        {right}
      </View>
      {sub && (
        <Txt family="geist" size={11} color={text.t3} style={styles.fieldSub}>
          {sub}
        </Txt>
      )}
      {children}
    </View>
  );
}

function Hint({ children }: { children: string }) {
  return (
    <Txt family="geist" size={11} color={status.danger} style={styles.hint}>
      {children}
    </Txt>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: surface.bg,
  },
  fill: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: border.base,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: radius.lg - 6,
    backgroundColor: surface.elev,
    borderWidth: 1,
    borderColor: border.base,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButtonSpacer: {
    width: 32,
  },
  headerTitle: {
    flex: 1,
  },
  form: {
    paddingHorizontal: 20,
    paddingTop: 2,
    paddingBottom: 30,
  },
  field: {
    marginTop: 18,
  },
  fieldHead: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  fieldSub: {
    marginBottom: 8,
  },
  input: {
    width: '100%',
    height: 44,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: surface.elev,
    borderWidth: 1,
    borderColor: border.base,
    fontFamily: font.geist.regular,
    fontSize: 14,
    color: text.t1,
    // RN web draws a focus ring the mockup does not have.
    ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null),
  },
  hint: {
    marginTop: 6,
  },
  iconRail: {
    gap: 8,
    paddingRight: 20,
  },
  iconTile: {
    width: 44,
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconTileActive: {
    backgroundColor: alpha(accent.base, 0.12),
    borderColor: border.active,
  },
  iconTileIdle: {
    backgroundColor: surface.elev,
    borderColor: border.base,
  },
  segmented: {
    flexDirection: 'row',
    gap: 4,
    padding: 4,
    backgroundColor: surface.elev,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: border.base,
  },
  segment: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: 'transparent',
    alignItems: 'center',
  },
  segmentActive: {
    backgroundColor: surface.card,
    borderColor: border.base,
  },
  segmentSub: {
    marginTop: 2,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  noneChip: {
    height: 32,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
    backgroundColor: surface.card,
    borderWidth: 1,
    borderColor: border.base,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noneChipActive: {
    borderColor: text.t4,
  },
  targetRow: {
    flexDirection: 'row',
    gap: 8,
  },
  targetInput: {
    flex: 1,
    fontFamily: font.mono.bold,
    fontSize: 18,
  },
  unitButton: {
    height: 44,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: surface.elev,
    borderWidth: 1,
    borderColor: border.base,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  unitMenu: {
    marginTop: 8,
    borderRadius: 10,
    backgroundColor: surface.elev,
    borderWidth: 1,
    borderColor: border.base,
    overflow: 'hidden',
  },
  unitOption: {
    height: 40,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sliderBlock: {
    paddingVertical: 8,
  },
  sliderHit: {
    justifyContent: 'center',
    height: 24,
  },
  sliderTrack: {
    height: 4,
    borderRadius: radius.pill,
    backgroundColor: border.base,
    overflow: 'hidden',
  },
  sliderFill: {
    height: '100%',
    borderRadius: radius.pill,
    backgroundColor: accent.base,
  },
  sliderThumb: {
    position: 'absolute',
    top: 3,
    marginLeft: -9,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: text.t1,
    boxShadow: '0px 2px 6px rgba(0,0,0,0.5)',
  },
  sliderScale: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  previewLabel: {
    marginTop: 24,
  },
  preview: {
    marginTop: 10,
  },
  ctaBar: {
    paddingTop: 12,
    paddingHorizontal: 20,
    borderTopWidth: 1,
    borderTopColor: border.base,
    backgroundColor: surface.bg,
  },
  ctaHint: {
    marginBottom: 10,
  },
});

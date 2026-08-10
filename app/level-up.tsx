import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Platform, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';

import {
  AvatarHero,
  ParticleField,
  PrimaryButton,
  SectionLabel,
  StatIcon,
  Txt,
} from '@/components/ui';
import { tierForLevel, avatarTierForLevel } from '@/domain/progression';
import { STAT_KEYS, STAT_NAMES, formatStat, type StatKey } from '@/domain/stats';
import { useAppStore } from '@/store/appStore';
import { STAT_META, accent, alpha, border, radius, status, surface, text } from '@/theme/tokens';

/**
 * The level-up cinematic. Reads `pendingLevelUp`, plays the ascension, then hands
 * the awarded points to the allocation panel. Dismissing clears the pending flag,
 * so this route is only ever meaningful once per level gain.
 */
export default function LevelUp() {
  const router = useRouter();
  const { width } = useWindowDimensions();

  const pending = useAppStore((s) => s.pendingLevelUp);
  const consumeLevelUp = useAppStore((s) => s.consumeLevelUp);
  const allocatePoint = useAppStore((s) => s.allocatePoint);
  const stats = useAppStore((s) => s.player.stats);
  const sigilColor = useAppStore((s) => s.player.sigilColor);
  const animationsEnabled = useAppStore((s) => s.settings.levelUpAnimationsEnabled);

  const [showAlloc, setShowAlloc] = useState(!animationsEnabled);

  const dismiss = useCallback(() => {
    consumeLevelUp();
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)');
  }, [consumeLevelUp, router]);

  // Deep-linked or already consumed: there is nothing to celebrate.
  useEffect(() => {
    if (!pending) {
      if (router.canGoBack()) router.back();
      else router.replace('/(tabs)');
    }
  }, [pending, router]);

  useEffect(() => {
    if (pending && Platform.OS !== 'web') {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  }, [pending]);

  if (!pending) return <View style={styles.root} />;

  const tier = tierForLevel(pending.toLevel);
  const previousTier = tierForLevel(pending.fromLevel);
  const ascended = tier.name !== previousTier.name;
  const avatarSize = showAlloc ? Math.min(240, width * 0.62) : Math.min(320, width * 0.82);

  return (
    <View style={styles.root} testID="level-up">
      <RadialFlash color={sigilColor} animate={animationsEnabled} />
      <ParticleField density={animationsEnabled ? 40 : 12} color={alpha(accent.soft, 0.7)} />

      <View style={[styles.stage, { paddingTop: showAlloc ? 48 : 70 }]}>
        <Txt
          family="mono"
          weight="extrabold"
          size={42}
          tracking={2}
          color="#fff"
          style={styles.headline}
        >
          LEVEL UP
        </Txt>

        <Txt family="mono" weight="semibold" size={18} tracking={0.8} color={accent.soft} style={styles.level}>
          Level {pending.toLevel}
        </Txt>

        {ascended && (
          <View style={styles.tierPill}>
            <Txt family="mono" size={10} tracking={1.8} color={accent.soft} uppercase>
              {tier.name} tier reached
            </Txt>
          </View>
        )}

        {pending.levelsGained > 1 && (
          <Txt family="mono" size={11} tracking={1.2} color={text.t2} style={styles.multi}>
            +{pending.levelsGained} LEVELS
          </Txt>
        )}

        <View style={[styles.avatar, { marginTop: showAlloc ? 14 : 30 }]}>
          <AvatarHero
            size={avatarSize}
            tier={avatarTierForLevel(pending.toLevel)}
            color={sigilColor}
            particles={false}
          />
        </View>

        {!showAlloc && (
          <Txt
            family="mono"
            size={12}
            lineHeight={19}
            tracking={0.4}
            color={accent.soft}
            italic
            center
            style={styles.systemLine}
          >
            “The System recognizes your discipline.{'\n'}The path widens.”
          </Txt>
        )}
      </View>

      {showAlloc ? (
        <AllocationPanel
          points={pending.pointsAwarded}
          stats={stats}
          onAllocate={allocatePoint}
          onDone={dismiss}
        />
      ) : (
        <View style={styles.cta}>
          <PrimaryButton
            testID="level-up-continue"
            onPress={() => (pending.pointsAwarded > 0 ? setShowAlloc(true) : dismiss())}
          >
            {pending.pointsAwarded > 0 ? 'Allocate points' : 'Continue'}
          </PrimaryButton>
        </View>
      )}
    </View>
  );
}

/** The `yl-radial-explode` keyframe: a violet shockwave behind the sigil. */
function RadialFlash({ color, animate }: { color: string; animate: boolean }) {
  const t = useSharedValue(0);

  useEffect(() => {
    if (!animate) return;
    t.value = withRepeat(withTiming(1, { duration: 2400, easing: Easing.out(Easing.quad) }), -1, false);
  }, [t, animate]);

  const style = useAnimatedStyle(() => ({
    opacity: animate ? (t.value < 0.4 ? t.value * 2.25 : (1 - t.value) * 1.5) : 0.55,
    transform: [{ scale: animate ? 0.6 + t.value * 1.6 : 1.1 }],
  }));

  return (
    <Animated.View style={[styles.flash, style]} pointerEvents="none">
      <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
        <Defs>
          <RadialGradient id="flash" cx="50%" cy="45%" r="50%">
            <Stop offset="0" stopColor={color} stopOpacity={0.4} />
            <Stop offset="0.3" stopColor={accent.pink} stopOpacity={0.15} />
            <Stop offset="0.65" stopColor={color} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Circle cx={50} cy={45} r={50} fill="url(#flash)" />
      </Svg>
    </Animated.View>
  );
}

function AllocationPanel({
  points,
  stats,
  onAllocate,
  onDone,
}: {
  points: number;
  stats: Record<StatKey, number>;
  onAllocate: (stat: StatKey) => void;
  onDone: () => void;
}) {
  // Held locally so ± can be undone before committing to the store.
  const [draft, setDraft] = useState<Record<StatKey, number>>(() =>
    Object.fromEntries(STAT_KEYS.map((k) => [k, 0])) as Record<StatKey, number>
  );

  const used = useMemo(() => STAT_KEYS.reduce((sum, k) => sum + draft[k], 0), [draft]);
  const remaining = points - used;

  const commit = useCallback(() => {
    for (const key of STAT_KEYS) {
      for (let i = 0; i < draft[key]; i++) onAllocate(key);
    }
    onDone();
  }, [draft, onAllocate, onDone]);

  return (
    <View style={styles.panel} testID="level-up-allocation">
      <View style={styles.grabber} />

      <View style={styles.panelHead}>
        <View>
          <SectionLabel>Unallocated</SectionLabel>
          <Txt family="geist" weight="bold" size={18} color={text.t1} style={styles.panelTitle}>
            +{points} Stat {points === 1 ? 'Point' : 'Points'}
          </Txt>
        </View>
        <View
          style={[
            styles.remaining,
            { borderColor: remaining === 0 ? alpha(status.success, 0.4) : alpha(accent.soft, 0.4) },
          ]}
        >
          <Txt
            family="mono"
            size={11}
            tracking={1}
            color={remaining === 0 ? status.success : accent.soft}
            tabular
          >
            {remaining} LEFT
          </Txt>
        </View>
      </View>

      <View style={styles.rows}>
        {STAT_KEYS.map((key) => {
          const meta = STAT_META[key];
          const added = draft[key];
          const canAdd = remaining > 0;
          const canRemove = added > 0;

          return (
            <View
              key={key}
              style={[
                styles.row,
                {
                  backgroundColor: added > 0 ? alpha(meta.color, 0.06) : surface.bg,
                  borderColor: added > 0 ? alpha(meta.color, 0.27) : border.base,
                },
              ]}
            >
              <StatIcon stat={key} size={18} />
              <Txt family="geist" weight="semibold" size={13} color={text.t1} style={styles.rowName}>
                {STAT_NAMES[key]}
              </Txt>
              <Txt family="mono" size={12} color={text.t3} tabular>
                {formatStat(stats[key])}
              </Txt>

              <Stepper
                label={`Remove a point from ${STAT_NAMES[key]}`}
                testID={`alloc-minus-${key}`}
                enabled={canRemove}
                onPress={() => setDraft((d) => ({ ...d, [key]: d[key] - 1 }))}
                glyph="−"
              />

              <Txt
                family="mono"
                weight="bold"
                size={14}
                color={added > 0 ? meta.color : text.t4}
                center
                tabular
                style={styles.rowCount}
              >
                +{added}
              </Txt>

              <Stepper
                label={`Add a point to ${STAT_NAMES[key]}`}
                testID={`alloc-plus-${key}`}
                enabled={canAdd}
                onPress={() => setDraft((d) => ({ ...d, [key]: d[key] + 1 }))}
                glyph="+"
                fill={meta.color}
              />
            </View>
          );
        })}
      </View>

      <View style={styles.panelCta}>
        <PrimaryButton testID="level-up-confirm" disabled={remaining !== 0} onPress={commit}>
          {remaining === 0 ? 'Confirm allocation' : `Allocate ${remaining} more`}
        </PrimaryButton>
      </View>
    </View>
  );
}

function Stepper({
  enabled,
  onPress,
  glyph,
  label,
  testID,
  fill,
}: {
  enabled: boolean;
  onPress: () => void;
  glyph: string;
  label: string;
  testID: string;
  fill?: string;
}) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !enabled }}
      disabled={!enabled}
      onPress={() => {
        if (Platform.OS !== 'web') void Haptics.selectionAsync();
        onPress();
      }}
      style={({ pressed }) => [
        styles.stepper,
        fill
          ? {
              backgroundColor: enabled ? fill : surface.elev,
              borderColor: enabled ? fill : border.base,
            }
          : {
              backgroundColor: enabled ? surface.card : surface.elev,
              borderColor: border.base,
            },
        { opacity: pressed ? 0.7 : 1 },
      ]}
    >
      <Txt
        family="mono"
        weight="bold"
        size={14}
        color={enabled ? (fill ? '#fff' : text.t2) : text.t4}
      >
        {glyph}
      </Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#000',
    overflow: 'hidden',
  },
  flash: {
    position: 'absolute',
    top: '-30%',
    left: '-30%',
    right: '-30%',
    bottom: '-30%',
  },
  stage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  headline: {
    marginTop: 24,
    // RN's text glow is the shadow triple, not CSS `text-shadow`.
    textShadowColor: alpha(accent.base, 0.7),
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 16,
  },
  level: {
    marginTop: 8,
  },
  tierPill: {
    marginTop: 20,
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: alpha(accent.soft, 0.4),
  },
  multi: {
    marginTop: 10,
  },
  avatar: {
    alignItems: 'center',
  },
  systemLine: {
    marginTop: 8,
    maxWidth: 320,
  },
  cta: {
    position: 'absolute',
    left: 24,
    right: 24,
    bottom: 36,
  },
  panel: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    backgroundColor: 'rgba(20,20,28,0.96)',
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: 'rgba(255,255,255,0.08)',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 28,
  },
  grabber: {
    width: 40,
    height: 4,
    borderRadius: radius.pill,
    backgroundColor: text.t4,
    alignSelf: 'center',
    marginBottom: 14,
  },
  panelHead: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  panelTitle: {
    marginTop: 2,
  },
  remaining: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: radius.xs,
    borderWidth: 1,
  },
  rows: {
    marginTop: 14,
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: radius.sm + 2,
    borderWidth: 1,
  },
  rowName: {
    flex: 1,
  },
  rowCount: {
    minWidth: 24,
  },
  stepper: {
    width: 26,
    height: 26,
    borderRadius: radius.sm - 2,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  panelCta: {
    marginTop: 14,
  },
});

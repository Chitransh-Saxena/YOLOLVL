import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { SectionLabel, Txt } from '@/components/ui';
import { ACHIEVEMENTS, RARITY_COLORS, RARITY_NAMES } from '@/domain/achievements';
import { useAppStore } from '@/store/appStore';
import { alpha, radius, surface, text } from '@/theme/tokens';
import { boxShadow } from '@/theme/effects';

const VISIBLE_MS = 4200;

/**
 * Announces achievements the moment they unlock. The engine writes them to
 * `recentUnlocks`; this is the only thing that clears the queue, so an unlock is
 * always seen once — v1 shipped the engine with no surface at all and nothing
 * ever announced itself.
 */
export function AchievementToast() {
  const unlocks = useAppStore((s) => s.recentUnlocks);
  const consume = useAppStore((s) => s.consumeUnlocks);
  const insets = useSafeAreaInsets();

  const next = unlocks[0];
  const t = useSharedValue(0);

  useEffect(() => {
    if (!next) return;

    t.value = 0;
    t.value = withSequence(
      withTiming(1, { duration: 320, easing: Easing.out(Easing.back(1.4)) }),
      withDelay(VISIBLE_MS, withTiming(0, { duration: 220, easing: Easing.in(Easing.quad) }))
    );

    const timer = setTimeout(consume, VISIBLE_MS + 560);
    return () => clearTimeout(timer);
  }, [next, t, consume]);

  const anim = useAnimatedStyle(() => ({
    opacity: t.value,
    transform: [{ translateY: (1 - t.value) * -24 }],
  }));

  if (!next) return null;

  const def = ACHIEVEMENTS[next.id];
  const rarity = RARITY_COLORS[def.rarity];

  return (
    <Animated.View
      testID="achievement-toast"
      pointerEvents="box-none"
      style={[styles.wrap, { top: insets.top + 8 }, anim]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Achievement unlocked: ${def.title}. ${def.description}. Dismiss`}
        onPress={consume}
        style={[styles.card, { borderColor: alpha(rarity, 0.5) }, boxShadow('0px 12px 32px rgba(0,0,0,0.5)')]}
      >
        <View style={[styles.icon, { backgroundColor: alpha(rarity, 0.14), borderColor: alpha(rarity, 0.4) }]}>
          <Txt size={18}>{def.icon}</Txt>
        </View>
        <View style={styles.body}>
          <SectionLabel color={rarity}>
            {RARITY_NAMES[def.rarity]} · Achievement unlocked
          </SectionLabel>
          <Txt family="geist" weight="bold" size={15} color={text.t1} style={styles.title}>
            {def.title}
          </Txt>
          <Txt family="geist" size={12} color={text.t2} lineHeight={17}>
            {def.unlockMessage}
          </Txt>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 16,
    right: 16,
    zIndex: 50,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: radius.md,
    backgroundColor: surface.elev,
    borderWidth: 1,
  },
  icon: {
    width: 40,
    height: 40,
    borderRadius: radius.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
  },
  title: {
    marginTop: 3,
    marginBottom: 2,
  },
});

import { useEffect } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { accent, border, motion, radius, surface } from '@/theme/tokens';
import { dotGlow } from '@/theme/effects';
import { Txt } from './Txt';

/** The pulsing violet dot that marks a live System transmission. */
export function PulseDot({ size = 6, color = accent.base }: { size?: number; color?: string }) {
  const p = useSharedValue(0.3);

  useEffect(() => {
    p.value = withRepeat(
      withSequence(
        withTiming(1, { duration: motion.pulseDot / 2, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.3, { duration: motion.pulseDot / 2, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      false
    );
  }, [p]);

  const anim = useAnimatedStyle(() => ({
    opacity: p.value,
    transform: [{ scale: 0.9 + p.value * 0.3 }],
  }));

  return (
    <Animated.View
      style={[
        { width: size, height: size, borderRadius: size / 2, backgroundColor: color },
        dotGlow(color),
        anim,
      ]}
    />
  );
}

/** The blinking block cursor at the end of a System line. */
export function BlinkCursor({ color = accent.base, height = 14, width = 7 }) {
  const on = useSharedValue(1);

  useEffect(() => {
    on.value = withRepeat(
      withSequence(
        withTiming(1, { duration: motion.cursor / 2, easing: Easing.steps(1, true) }),
        withTiming(0, { duration: motion.cursor / 2, easing: Easing.steps(1, true) })
      ),
      -1,
      false
    );
  }, [on]);

  const anim = useAnimatedStyle(() => ({ opacity: on.value }));

  return <Animated.View style={[{ width, height, backgroundColor: color, marginLeft: 2 }, anim]} />;
}

export type SystemMessageProps = {
  children: React.ReactNode;
  /** Rendered under the message body — usually a SmallButton. */
  action?: React.ReactNode;
  label?: string;
  /** Hide the terminal cursor (for static/archived messages). */
  cursor?: boolean;
  style?: ViewStyle;
};

/**
 * The signature accent-edge banner, ported from primitives.jsx `SystemMessage`.
 * Monospace body in `accent.soft` with a 2px violet left rule.
 */
export function SystemMessage({
  children,
  action,
  label = 'SYSTEM',
  cursor = true,
  style,
}: SystemMessageProps) {
  return (
    <View style={[styles.wrap, style]}>
      <View style={styles.header}>
        <PulseDot />
        <Txt family="mono" weight="semibold" size={10} tracking={1.4} color={accent.base}>
          {label}
        </Txt>
      </View>
      <View style={styles.bodyRow}>
        <Txt family="mono" weight="medium" size={13} tracking={0.2} lineHeight={20} color={accent.soft}>
          {children}
        </Txt>
        {cursor && <BlinkCursor />}
      </View>
      {action}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderRadius: radius.md,
    backgroundColor: surface.card,
    borderWidth: 1,
    borderColor: border.base,
    borderLeftWidth: 2,
    borderLeftColor: accent.base,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  bodyRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    flexWrap: 'wrap',
  },
});

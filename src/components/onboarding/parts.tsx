import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useId } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import Svg, {
  Defs,
  LinearGradient as SvgGradient,
  Path,
  Rect,
  Stop,
  Text as SvgText,
} from 'react-native-svg';

import { accent, alpha, border, font, motion } from '@/theme/tokens';

// ─────────────────────────────────────────────────────────────
// Bloom — the per-step background tint.
// ─────────────────────────────────────────────────────────────

/**
 * RN has no radial gradient, so this mirrors `Screen`'s approximation of the
 * mockups' `radial-gradient(ellipse … at 50% 30%)`: a vertical fade with heavy
 * bottom corner radii. The colour follows the step (aura, stat, or violet).
 */
export function Bloom({ color, strength = 0.22 }: { color: string; strength?: number }) {
  return (
    <LinearGradient
      colors={[alpha(color, strength), alpha(color, strength * 0.28), 'transparent']}
      locations={[0, 0.4, 1]}
      pointerEvents="none"
      style={styles.bloom}
    />
  );
}

// ─────────────────────────────────────────────────────────────
// ProgressTrack — the step dots, and the assessment's per-stat segments.
// ─────────────────────────────────────────────────────────────

export type TrackSegment = { color: string; filled: boolean; active: boolean };

export function ProgressTrack({ segments, testID }: { segments: TrackSegment[]; testID?: string }) {
  return (
    <View
      testID={testID}
      style={styles.track}
      accessibilityRole="progressbar"
      accessibilityValue={{ now: segments.filter((s) => s.filled).length, min: 0, max: segments.length }}
    >
      {segments.map((s, i) => (
        <Segment key={i} {...s} />
      ))}
    </View>
  );
}

function Segment({ color, filled, active }: TrackSegment) {
  const width = useSharedValue(active ? 24 : 8);
  const fill = useSharedValue(filled ? 1 : 0);

  useEffect(() => {
    width.value = withTiming(active ? 24 : 8, { duration: 160 });
    fill.value = withTiming(filled ? 1 : 0, { duration: 160 });
  }, [active, filled, width, fill]);

  const style = useAnimatedStyle(() => ({
    width: width.value,
    backgroundColor: interpolateColor(fill.value, [0, 1], [border.base, color]),
  }));

  return <Animated.View style={[styles.segment, style]} />;
}

// ─────────────────────────────────────────────────────────────
// Selection feedback
// ─────────────────────────────────────────────────────────────

/** The mockups' 200ms scale-up on a selected card. */
export function useSelectionScale(selected: boolean, to = 1.02) {
  const s = useSharedValue(selected ? to : 1);

  useEffect(() => {
    s.value = withTiming(selected ? to : 1, { duration: 200, easing: Easing.out(Easing.quad) });
  }, [selected, to, s]);

  return useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
}

export function CheckBadge({ color = accent.base, size = 22 }: { color?: string; size?: number }) {
  return (
    <View
      style={[
        styles.check,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: color },
      ]}
    >
      <Svg width={size / 2} height={size / 2} viewBox="0 0 24 24" fill="none">
        <Path d="M4 12l5 5L20 6" stroke="#fff" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────
// Motion
// ─────────────────────────────────────────────────────────────

/**
 * Slides and fades the body whenever `id` changes. Keyed on the step rather than
 * remounted so the surrounding chrome (dots, skip) stays put between steps.
 */
export function StepTransition({
  id,
  direction,
  children,
  style,
}: {
  id: string;
  direction: 1 | -1;
  children: React.ReactNode;
  style?: ViewStyle;
}) {
  const t = useSharedValue(0);

  useEffect(() => {
    t.value = 0;
    t.value = withTiming(1, { duration: motion.normal, easing: Easing.out(Easing.cubic) });
  }, [id, t]);

  const anim = useAnimatedStyle(() => ({
    opacity: t.value,
    transform: [{ translateX: (1 - t.value) * 28 * direction }],
  }));

  return <Animated.View style={[style, anim]}>{children}</Animated.View>;
}

/** Staggered fade-in used to choreograph the reveal. */
export function Fade({
  delay = 0,
  children,
  style,
}: {
  delay?: number;
  children: React.ReactNode;
  style?: ViewStyle;
}) {
  const t = useSharedValue(0);

  useEffect(() => {
    t.value = withDelay(delay, withTiming(1, { duration: 600, easing: Easing.out(Easing.cubic) }));
  }, [delay, t]);

  const anim = useAnimatedStyle(() => ({
    opacity: t.value,
    transform: [{ translateY: (1 - t.value) * 12 }],
  }));

  return <Animated.View style={[style, anim]}>{children}</Animated.View>;
}

// ─────────────────────────────────────────────────────────────
// Brand marks
// ─────────────────────────────────────────────────────────────

/** The Y-over-L monogram from the welcome mockup. */
export function YLLogo({ size = 72 }: { size?: number }) {
  const uid = useId().replace(/:/g, '');
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Defs>
        <SvgGradient id={`yl-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={accent.base} />
          <Stop offset="1" stopColor={accent.pink} />
        </SvgGradient>
      </Defs>
      <Path
        d="M12 12 L24 30 L24 50 M24 30 L36 12 M36 32 L36 52 L52 52"
        fill="none"
        stroke={`url(#yl-${uid})`}
        strokeWidth={4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Rect x={6} y={56} width={52} height={2} rx={1} fill={accent.base} opacity={0.7} />
    </Svg>
  );
}

/**
 * A single headline line painted with the violet→pink gradient. RN cannot fill
 * text with a gradient, so this draws it as SVG; the size is derived from the
 * available width because SVG text does not wrap or shrink on its own.
 */
export function GradientHeadline({
  children,
  maxWidth,
  maxSize = 40,
  style,
}: {
  children: string;
  maxWidth: number;
  maxSize?: number;
  style?: ViewStyle;
}) {
  const uid = useId().replace(/:/g, '');
  // Geist Bold averages ~0.52em per character; the -1 tracking claws a little back.
  const size = Math.max(20, Math.min(maxSize, (maxWidth + children.length) / (children.length * 0.52)));

  return (
    <View style={style} accessible accessibilityRole="header" accessibilityLabel={children}>
      <Svg width={maxWidth} height={size * 1.3}>
        <Defs>
          <SvgGradient id={`head-${uid}`} x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor={accent.base} />
            <Stop offset="1" stopColor={accent.pink} />
          </SvgGradient>
        </Defs>
        <SvgText
          x={0}
          y={size}
          fill={`url(#head-${uid})`}
          fontSize={size}
          fontFamily={font.geist.bold}
          letterSpacing={-1}
        >
          {children}
        </SvgText>
      </Svg>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────
// Shared styles
// ─────────────────────────────────────────────────────────────

export const optionStyles = StyleSheet.create({
  /** The A/B/C/D answer row and the archetype/goal cards share this resting skin. */
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 18,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  letter: {
    marginRight: 10,
  },
});

const styles = StyleSheet.create({
  bloom: {
    position: 'absolute',
    top: -100,
    left: -60,
    right: -60,
    height: 460,
    borderBottomLeftRadius: 420,
    borderBottomRightRadius: 420,
  },
  track: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  segment: {
    height: 4,
    borderRadius: 99,
  },
  check: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});

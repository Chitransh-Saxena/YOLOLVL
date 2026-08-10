/**
 * Thread furniture for the Coach screen: day dividers, the two bubble shapes, and the
 * typing indicator. Ported from `new-design/screens/Coach.jsx` (`SysBubble`, `UserBubble`,
 * `Dot`) — sizes, colours and spacing are the mockup's.
 */
import { useEffect } from 'react';
import { Pressable, StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { PulseDot, Txt } from '@/components/ui';
import { boxShadow } from '@/theme/effects';
import { accent, alpha, border, radius, space, status, surface, text } from '@/theme/tokens';

// ─────────────────────────────────────────────────────────────
// Day divider — `TODAY · 9:41 AM` between two rules.
// ─────────────────────────────────────────────────────────────
export function DayDivider({ label, testID }: { label: string; testID?: string }) {
  return (
    <View style={styles.divider} testID={testID}>
      <View style={styles.rule} />
      <Txt family="mono" size={10} tracking={1.2} color={text.t3}>
        {label}
      </Txt>
      <View style={styles.rule} />
    </View>
  );
}

// ─────────────────────────────────────────────────────────────
// System bubble — monospace, pre-wrapped, violet left rule.
// ─────────────────────────────────────────────────────────────
export function SystemBubble({
  body,
  action,
  tone = 'normal',
  style,
  testID,
}: {
  body: string;
  /** Rendered under the body — the retry affordance on a failed transmission. */
  action?: React.ReactNode;
  tone?: 'normal' | 'error';
  style?: ViewStyle;
  testID?: string;
}) {
  const edge = tone === 'error' ? status.danger : accent.base;

  return (
    <View style={[styles.systemWrap, style]} testID={testID}>
      <View style={styles.systemLabel}>
        <PulseDot size={5} color={edge} />
        <Txt family="mono" weight="semibold" size={9} tracking={1.6} color={edge}>
          SYSTEM
        </Txt>
      </View>
      <View style={[styles.systemBody, { borderLeftColor: edge }]}>
        {/* RN <Text> already preserves the literal spaces and newlines the data blocks
            align with, which is what `white-space: pre-wrap` buys on the web. */}
        <Txt
          family="mono"
          size={13}
          tracking={0.2}
          lineHeight={20}
          color={tone === 'error' ? status.danger : accent.soft}
          selectable
        >
          {body}
        </Txt>
        {action}
      </View>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────
// Player bubble — sans, right-aligned, filled violet.
// ─────────────────────────────────────────────────────────────
export function PlayerBubble({ body, testID }: { body: string; testID?: string }) {
  return (
    <View style={styles.playerWrap} testID={testID}>
      <View style={styles.playerBody}>
        <Txt size={14} lineHeight={20} color="#fff" selectable>
          {body}
        </Txt>
      </View>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────
// Retry — shown inside a failed transmission.
// ─────────────────────────────────────────────────────────────
export function RetryButton({ onPress, testID }: { onPress: () => void; testID?: string }) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel="Retry transmission"
      onPress={onPress}
      style={({ pressed }) => [styles.retry, { opacity: pressed ? 0.6 : 1 }]}
    >
      <Txt family="geist" weight="semibold" size={12} color={accent.soft}>
        Retry ↻
      </Txt>
    </Pressable>
  );
}

// ─────────────────────────────────────────────────────────────
// Typing indicator — three staggered dots while a reply is in flight.
// ─────────────────────────────────────────────────────────────
const TYPING_PERIOD = 1200;

function TypingDot({ delay }: { delay: number }) {
  const pulse = useSharedValue(0.3);

  useEffect(() => {
    pulse.value = withDelay(
      delay,
      withRepeat(
        withSequence(
          withTiming(1, { duration: TYPING_PERIOD / 2, easing: Easing.inOut(Easing.ease) }),
          withTiming(0.3, { duration: TYPING_PERIOD / 2, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        false
      )
    );
  }, [pulse, delay]);

  const anim = useAnimatedStyle(() => ({
    opacity: pulse.value,
    transform: [{ scale: 0.9 + pulse.value * 0.3 }],
  }));

  return <Animated.View style={[styles.typingDot, anim]} />;
}

export function TypingIndicator({ testID }: { testID?: string }) {
  return (
    <View
      style={styles.typing}
      testID={testID}
      accessibilityRole="progressbar"
      accessibilityLabel="The System is composing a transmission"
    >
      <TypingDot delay={0} />
      <TypingDot delay={150} />
      <TypingDot delay={300} />
    </View>
  );
}

const styles = StyleSheet.create({
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.lg,
    opacity: 0.6,
  },
  rule: {
    flex: 1,
    height: 1,
    backgroundColor: border.base,
  },
  systemWrap: {
    alignSelf: 'stretch',
    maxWidth: '88%',
  },
  systemLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    marginBottom: space.sm,
    paddingLeft: space.lg,
  },
  systemBody: {
    borderLeftWidth: 2,
    backgroundColor: surface.card,
    borderRadius: radius.md,
    paddingVertical: space.xl,
    paddingHorizontal: space['2xl'],
  },
  playerWrap: {
    alignSelf: 'flex-end',
    maxWidth: '78%',
  },
  playerBody: {
    backgroundColor: accent.base,
    borderRadius: 14,
    borderBottomRightRadius: 4,
    paddingVertical: space.lg,
    paddingHorizontal: space['2xl'],
    ...boxShadow('0px 4px 16px rgba(179,65,255,0.25)'),
  },
  retry: {
    alignSelf: 'flex-start',
    marginTop: space.lg,
    height: 28,
    paddingHorizontal: space.lg,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: alpha(accent.base, 0.5),
    backgroundColor: alpha(accent.base, 0.08),
    justifyContent: 'center',
  },
  typing: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    paddingLeft: space.sm,
  },
  typingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: accent.base,
  },
});

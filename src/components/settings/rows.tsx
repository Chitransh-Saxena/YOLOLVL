import { Platform, Pressable, StyleSheet, View, type ViewStyle } from 'react-native';
import * as Haptics from 'expo-haptics';
import Animated, {
  Easing,
  useAnimatedStyle,
  useDerivedValue,
  withTiming,
} from 'react-native-reanimated';

import { ChevronRight, SectionLabel, Txt } from '@/components/ui';
import { accent, alpha, border, motion, radius, status, surface, text } from '@/theme/tokens';
import { boxShadow } from '@/theme/effects';

/** A titled group of rows in one rounded card, as in the mockup. */
export function SettingsSection({
  label,
  sub,
  children,
  style,
}: {
  label: string;
  sub?: string;
  children: React.ReactNode;
  style?: ViewStyle;
}) {
  return (
    <View style={[styles.section, style]}>
      <SectionLabel>{label}</SectionLabel>
      {sub ? (
        <Txt family="geist" size={11} color={text.t3} style={styles.sectionSub}>
          {sub}
        </Txt>
      ) : null}
      <View style={styles.card}>{children}</View>
    </View>
  );
}

export type RowProps = {
  label: string;
  hint?: string;
  right?: React.ReactNode;
  onPress?: () => void;
  danger?: boolean;
  /** Suppress the divider on the last row of a section. */
  last?: boolean;
  testID?: string;
};

export function Row({ label, hint, right, onPress, danger, last, testID }: RowProps) {
  const body = (
    <View style={[styles.row, last && styles.rowLast]}>
      <View style={styles.rowText}>
        <Txt family="geist" weight="medium" size={14} color={danger ? status.danger : text.t1}>
          {label}
        </Txt>
        {hint ? (
          <Txt family="geist" size={12} color={text.t3} style={styles.rowHint}>
            {hint}
          </Txt>
        ) : null}
      </View>
      {right}
    </View>
  );

  if (!onPress) return body;

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={hint ? `${label}. ${hint}` : label}
      onPress={onPress}
      style={({ pressed }) => ({ backgroundColor: pressed ? surface.elev : 'transparent' })}
    >
      {body}
    </Pressable>
  );
}

/** The 40×22 pill switch. Animated so the knob slides rather than jumps. */
export function Toggle({
  value,
  onChange,
  label,
  testID,
}: {
  value: boolean;
  onChange: (next: boolean) => void;
  label: string;
  testID?: string;
}) {
  const progress = useDerivedValue(() =>
    withTiming(value ? 1 : 0, { duration: motion.fast, easing: Easing.out(Easing.quad) })
  );

  const trackStyle = useAnimatedStyle(() => ({
    backgroundColor: progress.value > 0.5 ? accent.base : border.base,
  }));

  const knobStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: 2 + progress.value * 18 }],
  }));

  return (
    <Pressable
      testID={testID}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel={label}
      hitSlop={8}
      onPress={() => {
        if (Platform.OS !== 'web') void Haptics.selectionAsync();
        onChange(!value);
      }}
    >
      <Animated.View style={[styles.track, trackStyle, value ? boxShadow(`0px 0px 12px ${alpha(accent.base, 0.4)}`) : null]}>
        <Animated.View style={[styles.knob, knobStyle]} />
      </Animated.View>
    </Pressable>
  );
}

/** Right-aligned mono value, e.g. `8:00 PM` or `2.0.0`. */
export function Value({ children }: { children: React.ReactNode }) {
  return (
    <Txt family="mono" size={12} tracking={0.4} color={text.t2}>
      {children}
    </Txt>
  );
}

export function Chevron() {
  return <ChevronRight color={text.t3} size={14} />;
}

/** The `FREE` / `PRO` pill on the profile chip. */
export function PlanBadge({ label, gold }: { label: string; gold?: boolean }) {
  const color = gold ? status.warning : accent.soft;
  return (
    <View style={[styles.badge, { borderColor: alpha(color, 0.5) }]}>
      <Txt family="mono" weight="semibold" size={9} tracking={1} color={color}>
        {label}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  sectionSub: {
    marginTop: 4,
  },
  card: {
    marginTop: 10,
    borderRadius: radius.md,
    backgroundColor: surface.card,
    borderWidth: 1,
    borderColor: border.base,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 14,
    minHeight: 56,
    borderBottomWidth: 1,
    borderBottomColor: border.base,
  },
  rowLast: {
    borderBottomWidth: 0,
  },
  rowText: {
    flex: 1,
  },
  rowHint: {
    marginTop: 2,
  },
  track: {
    width: 40,
    height: 22,
    borderRadius: radius.pill,
    justifyContent: 'center',
  },
  knob: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#fff',
  },
  badge: {
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: radius.xs,
    borderWidth: 1,
  },
});

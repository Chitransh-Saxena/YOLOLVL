import * as Haptics from 'expo-haptics';
import { Platform, Pressable, StyleSheet, View, type ViewStyle } from 'react-native';
import { accent, alpha, border, radius, text as palette } from '@/theme/tokens';
import { buttonGlow } from '@/theme/effects';
import { Txt } from './Txt';

function tap() {
  if (Platform.OS !== 'web') {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }
}

export type PrimaryButtonProps = {
  children: React.ReactNode;
  onPress?: () => void;
  /** Stretch to the container width (the mockup default). */
  full?: boolean;
  disabled?: boolean;
  color?: string;
  height?: number;
  style?: ViewStyle;
  testID?: string;
};

/** The tall filled CTA, ported from primitives.jsx `PrimaryButton`. */
export function PrimaryButton({
  children,
  onPress,
  full = true,
  disabled = false,
  color = accent.base,
  height = 56,
  style,
  testID,
}: PrimaryButtonProps) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={() => {
        tap();
        onPress?.();
      }}
      style={({ pressed }) => [
        styles.primary,
        {
          height,
          width: full ? '100%' : undefined,
          paddingHorizontal: full ? 0 : 24,
          backgroundColor: disabled ? border.base : color,
          opacity: pressed && !disabled ? 0.85 : 1,
          transform: [{ scale: pressed && !disabled ? 0.985 : 1 }],
        },
        !disabled && buttonGlow(color),
        style,
      ]}
    >
      {/* inset 0 1px 0 rgba(255,255,255,0.18) — the top highlight edge */}
      {!disabled && <View style={styles.primaryHighlight} pointerEvents="none" />}
      {typeof children === 'string' ? (
        <Txt family="geist" weight="semibold" size={16} color={disabled ? palette.t3 : '#fff'}>
          {children}
        </Txt>
      ) : (
        children
      )}
    </Pressable>
  );
}

export type SmallButtonVariant = 'ghost' | 'outline' | 'primary';

export type SmallButtonProps = {
  children: React.ReactNode;
  onPress?: () => void;
  variant?: SmallButtonVariant;
  icon?: React.ReactNode;
  disabled?: boolean;
  style?: ViewStyle;
  testID?: string;
};

/** The 32px inline button, ported from primitives.jsx `SmallButton`. */
export function SmallButton({
  children,
  onPress,
  variant = 'ghost',
  icon,
  disabled = false,
  style,
  testID,
}: SmallButtonProps) {
  const skin =
    variant === 'primary'
      ? { backgroundColor: accent.base, borderColor: accent.base, fg: '#fff' }
      : variant === 'outline'
        ? {
            backgroundColor: alpha(accent.base, 0.08),
            borderColor: alpha(accent.base, 0.5),
            fg: accent.soft,
          }
        : { backgroundColor: 'transparent', borderColor: 'transparent', fg: accent.soft };

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={() => {
        tap();
        onPress?.();
      }}
      style={({ pressed }) => [
        styles.small,
        {
          backgroundColor: skin.backgroundColor,
          borderColor: skin.borderColor,
          opacity: disabled ? 0.45 : pressed ? 0.7 : 1,
        },
        style,
      ]}
    >
      {icon}
      {typeof children === 'string' ? (
        <Txt family="geist" weight="semibold" size={13} color={skin.fg}>
          {children}
        </Txt>
      ) : (
        children
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  primary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  primaryHighlight: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  small: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    height: 32,
    paddingHorizontal: 12,
    borderRadius: radius.sm,
    borderWidth: 1,
  },
});

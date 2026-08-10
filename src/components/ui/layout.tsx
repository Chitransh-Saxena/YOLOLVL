import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { border, layout, radius, surface, text } from '@/theme/tokens';
import { SectionLabel, Txt } from './Txt';

// ─────────────────────────────────────────────────────────────
// Card — the standard raised panel.
// ─────────────────────────────────────────────────────────────
export function Card({
  children,
  style,
  padded = true,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  padded?: boolean;
}) {
  return <View style={[styles.card, padded && styles.cardPadded, style]}>{children}</View>;
}

// ─────────────────────────────────────────────────────────────
// SectionHeading — `LABEL ──────── trailing`
// ─────────────────────────────────────────────────────────────
export function SectionHeading({
  label,
  trailing,
  style,
}: {
  label: string;
  trailing?: React.ReactNode | string;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.sectionHeading, style]}>
      <SectionLabel>{label}</SectionLabel>
      <View style={styles.rule} />
      {typeof trailing === 'string' ? (
        <Txt family="mono" weight="semibold" size={11} tracking={0.8} color={text.t3}>
          {trailing}
        </Txt>
      ) : (
        trailing
      )}
    </View>
  );
}

// ─────────────────────────────────────────────────────────────
// IconButton — the 22px header affordances.
// ─────────────────────────────────────────────────────────────
export function IconButton({
  onPress,
  children,
  accessibilityLabel,
  style,
  testID,
}: {
  onPress?: () => void;
  children: React.ReactNode;
  accessibilityLabel: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      hitSlop={8}
      style={({ pressed }) => [styles.iconButton, { opacity: pressed ? 0.6 : 1 }, style]}
    >
      {children}
    </Pressable>
  );
}

export function BackChevron({ color = text.t2, size = 22 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M15 5l-7 7 7 7" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function CloseGlyph({ color = text.t2, size = 18 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M6 6l12 12M18 6L6 18" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

export function PlusGlyph({ color = text.t3, size = 16 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 5v14M5 12h14" stroke={color} strokeWidth={1.6} strokeLinecap="round" />
    </Svg>
  );
}

export function ChevronRight({ color = text.t3, size = 18 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M9 5l7 7-7 7" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

// ─────────────────────────────────────────────────────────────
// ScreenHeader — centred mono title with a back affordance.
// ─────────────────────────────────────────────────────────────
export function ScreenHeader({
  title,
  onBack,
  right,
  style,
}: {
  title: string;
  onBack?: () => void;
  right?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const router = useRouter();
  const back = onBack ?? (() => (router.canGoBack() ? router.back() : router.replace('/')));

  return (
    <View style={[styles.screenHeader, style]}>
      <IconButton onPress={back} accessibilityLabel="Go back" testID="header-back">
        <BackChevron />
      </IconButton>
      <Txt family="mono" weight="semibold" size={11} tracking={1.6} uppercase color={text.t3} center style={styles.headerTitle}>
        {title}
      </Txt>
      <View style={styles.headerRight}>{right}</View>
    </View>
  );
}

/** Bottom padding that clears the floating tab bar plus the home indicator. */
export function useTabBarClearance(): number {
  const insets = useSafeAreaInsets();
  return layout.bottomNavClearance + insets.bottom;
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.md,
    backgroundColor: surface.card,
    borderWidth: 1,
    borderColor: border.base,
  },
  cardPadded: {
    padding: 14,
  },
  sectionHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  rule: {
    flex: 1,
    height: 1,
    backgroundColor: border.base,
  },
  iconButton: {
    padding: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  screenHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 44,
  },
  headerTitle: {
    flex: 1,
  },
  headerRight: {
    minWidth: 38,
    alignItems: 'flex-end',
  },
});

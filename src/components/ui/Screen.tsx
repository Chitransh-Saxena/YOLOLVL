import { LinearGradient } from 'expo-linear-gradient';
import { ScrollView, StyleSheet, View, type ScrollViewProps, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { alpha, accent, layout, surface } from '@/theme/tokens';
import { ParticleField } from './ParticleField';

export type ScreenProps = {
  children: React.ReactNode;
  /** Violet bloom behind the top of the screen, as on Home and Character. */
  glow?: boolean;
  /** Drifting motes. Density 0 turns them off. */
  particles?: number;
  scroll?: boolean;
  /** Leave room for the floating tab bar. */
  tabBarPadding?: boolean;
  contentStyle?: ViewStyle;
  style?: ViewStyle;
  scrollProps?: Omit<ScrollViewProps, 'children' | 'style' | 'contentContainerStyle'>;
  testID?: string;
};

/**
 * The shared page shell: deep background, optional violet bloom and motes,
 * safe-area-aware padding, and the scroll container the mockups use.
 */
export function Screen({
  children,
  glow = false,
  particles = 0,
  scroll = true,
  tabBarPadding = true,
  contentStyle,
  style,
  scrollProps,
  testID,
}: ScreenProps) {
  const insets = useSafeAreaInsets();

  const body = (
    <>
      {glow && (
        <LinearGradient
          // Approximates the mockups' `radial-gradient(ellipse at 50% 30%)` bloom.
          colors={[alpha(accent.base, 0.14), alpha(accent.base, 0.04), 'transparent']}
          locations={[0, 0.35, 1]}
          style={styles.glow}
          pointerEvents="none"
        />
      )}
      {particles > 0 && <ParticleField density={particles} color={alpha(accent.base, 0.4)} />}
      {children}
    </>
  );

  const padding: ViewStyle = {
    paddingTop: insets.top,
    paddingBottom: tabBarPadding ? layout.bottomNavClearance + insets.bottom : insets.bottom,
  };

  if (!scroll) {
    return (
      <View testID={testID} style={[styles.root, style]}>
        <View style={[styles.fill, padding, contentStyle]}>{body}</View>
      </View>
    );
  }

  return (
    <View testID={testID} style={[styles.root, style]}>
      <ScrollView
        style={styles.fill}
        contentContainerStyle={[padding, contentStyle]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        {...scrollProps}
      >
        {body}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: surface.bg,
    // The violet bloom is deliberately wider than the screen; clip it so it can
    // never open a horizontal scroll axis.
    overflow: 'hidden',
  },
  fill: {
    flex: 1,
  },
  glow: {
    position: 'absolute',
    top: -80,
    left: -60,
    right: -60,
    height: 420,
    borderBottomLeftRadius: 400,
    borderBottomRightRadius: 400,
  },
});

// Expo Router 57 vendors React Navigation; `expo-router/tabs` is the public re-export.
import type { BottomTabBarProps } from 'expo-router/tabs';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';
import { accent, border, layout, text } from '@/theme/tokens';
import { dotGlow, glassSurface } from '@/theme/effects';
import { Txt } from './Txt';

type TabId = 'index' | 'progress' | 'coach' | 'character';

const LABELS: Record<TabId, string> = {
  index: 'Home',
  progress: 'Progress',
  coach: 'Coach',
  character: 'Profile',
};

function TabIcon({ name, active, color }: { name: TabId; active: boolean; color: string }) {
  const common = {
    width: 22,
    height: 22,
    viewBox: '0 0 24 24',
    stroke: color,
    strokeWidth: 1.6,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  switch (name) {
    case 'index':
      return (
        <Svg {...common} fill={active ? color : 'none'}>
          <Path d="M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1V11z" />
        </Svg>
      );
    case 'progress':
      return (
        <Svg {...common} fill="none">
          <Path d="M3 21V3M21 21H3" />
          <Path d="M7 17v-5M12 17v-9M17 17v-3" stroke={color} strokeWidth={active ? 2.4 : 1.6} />
        </Svg>
      );
    case 'coach':
      return (
        <Svg {...common} fill={active ? color : 'none'}>
          <Path d="M12 2l3 6 6 1-4.5 4.5L18 20l-6-3.5L6 20l1.5-6.5L3 9l6-1z" />
        </Svg>
      );
    case 'character':
      return (
        <Svg {...common} fill="none">
          <Circle cx={12} cy={8} r={4} fill={active ? color : 'none'} />
          <Path d="M4 21c0-4 4-7 8-7s8 3 8 7" />
        </Svg>
      );
  }
}

/**
 * The frosted 4-tab bar, ported from primitives.jsx `BottomNav`.
 * Labels appear only under the active tab, as in the mockups.
 */
export function TabBar({ state, navigation, descriptors }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.wrap, { height: layout.bottomNavHeight + insets.bottom }]}>
      {Platform.OS === 'web' ? (
        <View style={[StyleSheet.absoluteFill, styles.webGlass]} />
      ) : (
        <BlurView intensity={glassSurface.blurIntensity} tint="dark" style={StyleSheet.absoluteFill} />
      )}
      <View style={[StyleSheet.absoluteFill, styles.tintOverlay]} />

      <View style={[styles.row, { paddingBottom: insets.bottom }]}>
        {state.routes.map((route, index) => {
          const isActive = state.index === index;
          const name = route.name as TabId;
          const color = isActive ? accent.base : text.t3;
          const options = descriptors[route.key]?.options;
          const badge = options?.tabBarBadge;

          return (
            <Pressable
              key={route.key}
              testID={`tab-${name}`}
              accessibilityRole="button"
              accessibilityState={{ selected: isActive }}
              accessibilityLabel={LABELS[name]}
              onPress={() => {
                const event = navigation.emit({
                  type: 'tabPress',
                  target: route.key,
                  canPreventDefault: true,
                });
                if (!isActive && !event.defaultPrevented) {
                  if (Platform.OS !== 'web') void Haptics.selectionAsync();
                  navigation.navigate(route.name);
                }
              }}
              style={styles.tab}
            >
              <View>
                <TabIcon name={name} active={isActive} color={color} />
                {badge ? <View style={[styles.badge, dotGlow(accent.base)]} /> : null}
              </View>
              {isActive && (
                <Txt family="geist" weight="semibold" size={11} tracking={0.2} color={color}>
                  {LABELS[name]}
                </Txt>
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderTopWidth: 1,
    borderTopColor: border.base,
    overflow: 'hidden',
  },
  webGlass: {
    backgroundColor: glassSurface.tint,
    // `backdrop-filter` is web-only and RN's style typing does not know it.
    ...(Platform.OS === 'web' ? ({ backdropFilter: 'blur(24px)' } as object) : null),
  },
  tintOverlay: {
    backgroundColor: Platform.OS === 'web' ? 'transparent' : 'rgba(20,20,28,0.72)',
  },
  row: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 10,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: 3,
    height: '100%',
    paddingTop: 2,
  },
  badge: {
    position: 'absolute',
    top: -2,
    right: -4,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: accent.base,
  },
});

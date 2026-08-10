import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import { accent, border, radius, status } from '@/theme/tokens';
import { barGlow } from '@/theme/effects';

export type XpBarProps = {
  /** 0–1. Values outside the range are clamped. */
  value?: number;
  height?: number;
  glow?: boolean;
  /** Solid fill instead of the violet→pink gradient (used for completed quests). */
  color?: string;
  trackColor?: string;
  style?: ViewStyle;
};

/**
 * The slim glowing progress bar, ported from primitives.jsx `XpBar`.
 * The label variant lives at the call site — every screen renders it differently.
 */
export function XpBar({
  value = 0,
  height = 6,
  glow = true,
  color,
  trackColor = border.base,
  style,
}: XpBarProps) {
  const pct = Math.min(1, Math.max(0, Number.isFinite(value) ? value : 0));

  return (
    <View style={[styles.track, { height, backgroundColor: trackColor }, style]}>
      {pct > 0 &&
        (color ? (
          <View
            style={[
              styles.fill,
              { width: `${pct * 100}%`, backgroundColor: color },
              glow ? barGlow(color) : null,
            ]}
          />
        ) : (
          <LinearGradient
            colors={[accent.base, accent.pink]}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={[styles.fill, { width: `${pct * 100}%` }, glow ? barGlow(accent.base) : null]}
          />
        ))}
    </View>
  );
}

/** Green fill used when a quest or goal is complete. */
export const XP_BAR_COMPLETE = status.success;

const styles = StyleSheet.create({
  track: {
    width: '100%',
    borderRadius: radius.pill,
    overflow: 'visible',
  },
  fill: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    borderRadius: radius.pill,
  },
});

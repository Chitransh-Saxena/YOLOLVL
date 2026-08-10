import { Platform } from 'react-native';

/**
 * CSS `box-shadow` → React Native.
 *
 * RN 0.86 supports the `boxShadow` style prop on both platforms, which is the only
 * way to express the design's coloured outer glows (iOS shadow* props can do a
 * coloured glow but Android `elevation` cannot — it is always a black scrim).
 * Web maps `boxShadow` straight through.
 */
export type BoxShadowStyle = { boxShadow: string };

export function boxShadow(value: string): BoxShadowStyle {
  return { boxShadow: value };
}

/** The violet bloom under primary buttons: `0 8px 24px ${color}3D`. */
export function buttonGlow(color: string): BoxShadowStyle {
  return boxShadow(`0px 8px 24px ${color}3D`);
}

/** The XP bar's double halo: `0 0 8px a50, 0 0 16px a25`. */
export function barGlow(color: string): BoxShadowStyle {
  return boxShadow(`0px 0px 8px ${color}80, 0px 0px 16px ${color}40`);
}

/** A small hard glow used on live dots and notification pips: `0 0 6px color`. */
export function dotGlow(color: string): BoxShadowStyle {
  return boxShadow(`0px 0px 6px ${color}`);
}

/** Focus ring around a highlighted card: `0 0 0 4px rgba(179,65,255,0.12)`. */
export function focusRing(color = 'rgba(179,65,255,0.12)'): BoxShadowStyle {
  return boxShadow(`0px 0px 0px 4px ${color}`);
}

/**
 * The frosted bottom nav. `backdrop-filter` has no RN equivalent; expo-blur's
 * BlurView is used on native, and a translucent fill is enough on web where the
 * nav sits over a mostly-solid background anyway.
 */
export const glassSurface = {
  tint: 'rgba(20,20,28,0.85)',
  blurIntensity: Platform.OS === 'android' ? 40 : 24,
} as const;

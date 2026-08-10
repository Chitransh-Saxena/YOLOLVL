/**
 * Design tokens, ported 1:1 from new-design/index.html `:root` and primitives.jsx.
 *
 * The mockups are CSS; these are the React Native equivalents. Where a CSS value
 * has no direct RN counterpart (gradients, box-shadow spreads, backdrop-filter)
 * the token records the raw ingredients and the component decides how to render
 * them — see `src/theme/effects.ts`.
 */

/** Surface ladder: deepest background → raised card. */
export const surface = {
  bg: '#0A0A0F',
  elev: '#14141C',
  card: '#1C1C28',
  scrim: 'rgba(0,0,0,0.8)',
  /** Slightly lifted card used for nested rows inside a card. */
  inset: '#0A0A0F',
} as const;

/** The System's violet. */
export const accent = {
  base: '#B341FF',
  deep: '#7B1FBD',
  soft: '#D89FFF',
  glow: 'rgba(179,65,255,0.30)',
  /** The pink end of the XP gradient. */
  pink: '#FF6FD8',
} as const;

/** Text ladder: primary → disabled. */
export const text = {
  t1: '#F5F5F8',
  t2: '#B0B0BC',
  t3: '#6B6B7A',
  t4: '#3F3F4A',
} as const;

export const border = {
  base: '#2A2A36',
  active: 'rgba(179,65,255,0.6)',
} as const;

/** Semantic status colours (reused from the stat palette). */
export const status = {
  success: '#4BFF7E',
  warning: '#FFB84B',
  danger: '#FF4B4B',
  info: '#4BD9FF',
} as const;

/** The six tracked attributes. Key order is display order everywhere. */
export const STAT_KEYS = ['STR', 'AGI', 'END', 'INT', 'FOC', 'CHR'] as const;
export type StatKey = (typeof STAT_KEYS)[number];

export const STAT_META: Record<StatKey, { name: string; label: StatKey; color: string }> = {
  STR: { name: 'Strength', label: 'STR', color: '#FF4B4B' },
  AGI: { name: 'Agility', label: 'AGI', color: '#4BD9FF' },
  END: { name: 'Endurance', label: 'END', color: '#4BFF7E' },
  INT: { name: 'Intellect', label: 'INT', color: '#FFB84B' },
  FOC: { name: 'Focus', label: 'FOC', color: '#B341FF' },
  CHR: { name: 'Charisma', label: 'CHR', color: '#FF6FD8' },
};

/**
 * Font families. Names must match the keys passed to `useFonts` in
 * `src/theme/fonts.ts` — RN has no font synthesis, so every weight is its own family.
 */
export const font = {
  geist: {
    regular: 'Geist_400Regular',
    medium: 'Geist_500Medium',
    semibold: 'Geist_600SemiBold',
    bold: 'Geist_700Bold',
    extrabold: 'Geist_800ExtraBold',
    /** Quest flavour text is italic in the mockups; RN needs a real italic face. */
    italic: 'Geist_400Regular_Italic',
  },
  mono: {
    regular: 'JetBrainsMono_400Regular',
    medium: 'JetBrainsMono_500Medium',
    semibold: 'JetBrainsMono_600SemiBold',
    bold: 'JetBrainsMono_700Bold',
    extrabold: 'JetBrainsMono_800ExtraBold',
  },
} as const;

export const radius = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
} as const;

/** 4pt rhythm; the mockups use these values almost exclusively. */
export const space = {
  xxs: 2,
  xs: 4,
  sm: 6,
  md: 8,
  lg: 10,
  xl: 12,
  '2xl': 14,
  '3xl': 16,
  '4xl': 20,
  '5xl': 24,
  '6xl': 32,
} as const;

/** Layout constants shared by the tab screens. */
export const layout = {
  screenPadding: 20,
  bottomNavHeight: 76,
  /** Extra scroll padding so content clears the floating tab bar. */
  bottomNavClearance: 96,
} as const;

/** Animation durations in ms, matching the CSS keyframes in index.html. */
export const motion = {
  pulseDot: 2000,
  breathe: 4000,
  aura: 4000,
  drift: 8000,
  cursor: 1000,
  rotateCw: 60000,
  rotateCcw: 30000,
  /** UI feedback timings, not from the mockups. */
  fast: 150,
  normal: 250,
  slow: 400,
} as const;

/**
 * Alpha helper. The mockups append 2-digit hex alpha to colours (`${color}1F`).
 * This does the same thing from a 0–1 number so call sites stay readable.
 */
export function alpha(hex: string, a: number): string {
  const clamped = Math.max(0, Math.min(1, a));
  const byte = Math.round(clamped * 255)
    .toString(16)
    .padStart(2, '0');
  return `${hex}${byte}`;
}

export const theme = {
  surface,
  accent,
  text,
  border,
  status,
  font,
  radius,
  space,
  layout,
  motion,
  STAT_META,
  STAT_KEYS,
} as const;

export type Theme = typeof theme;

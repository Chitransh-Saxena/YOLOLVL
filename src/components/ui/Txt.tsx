import { StyleSheet, Text as RNText, type TextProps, type TextStyle } from 'react-native';
import { font, text as palette } from '@/theme/tokens';

type Family = 'geist' | 'mono';
type Weight = 'regular' | 'medium' | 'semibold' | 'bold' | 'extrabold';

export type TxtProps = TextProps & {
  family?: Family;
  weight?: Weight;
  size?: number;
  /** Any hex/rgba string, or one of the text-ladder keys. */
  color?: string;
  italic?: boolean;
  /** letter-spacing in px, matching the CSS values in the mockups. */
  tracking?: number;
  lineHeight?: number;
  uppercase?: boolean;
  /** Tabular numerals — used on every stat/level/XP readout. */
  tabular?: boolean;
  center?: boolean;
};

/**
 * The single text primitive. RN cannot synthesize weights for custom fonts, so
 * `weight` selects a concrete font family rather than setting fontWeight.
 */
export function Txt({
  family = 'geist',
  weight = 'regular',
  size = 14,
  color = palette.t1,
  italic = false,
  tracking,
  lineHeight,
  uppercase = false,
  tabular = false,
  center = false,
  style,
  ...rest
}: TxtProps) {
  const fontFamily = italic && family === 'geist' ? font.geist.italic : font[family][weight];

  const computed: TextStyle = {
    fontFamily,
    fontSize: size,
    color,
    ...(tracking !== undefined ? { letterSpacing: tracking } : null),
    ...(lineHeight !== undefined ? { lineHeight } : null),
    ...(uppercase ? { textTransform: 'uppercase' as const } : null),
    ...(tabular ? { fontVariant: ['tabular-nums' as const] } : null),
    ...(center ? { textAlign: 'center' as const } : null),
  };

  return <RNText {...rest} style={[styles.base, computed, style]} />;
}

const styles = StyleSheet.create({
  base: {
    // Stops Android from clipping tall glyphs and keeps line boxes predictable.
    includeFontPadding: false,
  },
});

/** `SECTION LABEL` — 11px uppercase caption used above every content group. */
export function SectionLabel({
  children,
  color = palette.t3,
  style,
}: {
  children: React.ReactNode;
  color?: string;
  style?: TextStyle;
}) {
  return (
    <Txt family="geist" weight="medium" size={11} tracking={1.4} uppercase color={color} style={style}>
      {children}
    </Txt>
  );
}

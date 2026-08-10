import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { STAT_META, type StatKey } from '@/theme/tokens';

export type StatIconProps = {
  stat: StatKey;
  size?: number;
  color?: string;
};

/**
 * The six stat glyphs, ported from primitives.jsx `StatIcon`.
 * Stroke-only line icons at 24×24, scaled by `size`.
 */
export function StatIcon({ stat, size = 16, color }: StatIconProps) {
  const c = color ?? STAT_META[stat].color;
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: c,
    strokeWidth: 1.6,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  switch (stat) {
    case 'STR':
      return (
        <Svg {...common}>
          <Path d="M6 10h2M16 10h2" />
          <Rect x={8} y={7} width={8} height={6} rx={1} />
          <Path d="M3 10h3M18 10h3" />
        </Svg>
      );
    case 'AGI':
      return (
        <Svg {...common}>
          <Path d="M13 3L5 14h6l-1 7 8-11h-6l1-7z" />
        </Svg>
      );
    case 'END':
      return (
        <Svg {...common}>
          <Path d="M12 21s-7-5-7-11a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6-7 11-7 11" />
          <Path d="M8 12h2l1-2 2 4 1-2h2" strokeWidth={1.3} />
        </Svg>
      );
    case 'INT':
      return (
        <Svg {...common}>
          <Path d="M4 5a2 2 0 0 1 2-2h13v17H6a2 2 0 0 0-2 2" />
          <Path d="M4 5v17M9 8h6M9 11h4" strokeWidth={1.3} />
        </Svg>
      );
    case 'FOC':
      return (
        <Svg {...common}>
          <Circle cx={12} cy={12} r={3} />
          <Circle cx={12} cy={12} r={8} />
          <Path d="M12 2v3M12 19v3M2 12h3M19 12h3" strokeWidth={1.3} />
        </Svg>
      );
    case 'CHR':
      return (
        <Svg {...common}>
          <Path d="M5 18l1.5-5L4 9h5l3-7 3 7h5l-2.5 4 1.5 5" />
        </Svg>
      );
  }
}

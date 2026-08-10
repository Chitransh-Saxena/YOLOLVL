import Svg, { Path } from 'react-native-svg';
import { accent } from '@/theme/tokens';

/**
 * A violet plus. The shared `PlusGlyph`'s `color` default is typed to a single
 * literal from the palette, so it cannot be tinted — and both allocation
 * affordances on this screen are violet by design.
 */
export function AccentPlus({ size = 14, color = accent.base }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 5v14M5 12h14" stroke={color} strokeWidth={2.2} strokeLinecap="round" />
    </Svg>
  );
}

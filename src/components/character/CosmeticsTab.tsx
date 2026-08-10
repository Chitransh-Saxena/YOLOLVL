import { useId } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { SectionLabel, SmallButton, Txt } from '@/components/ui';
import type { PlanId } from '@/domain/types';
import { accent, alpha, border, radius, status, surface, text } from '@/theme/tokens';

export type Aura = {
  name: string;
  color: string;
  /** Level the swatch unlocks at. Premium plans skip the wait. */
  minLevel: number;
};

/** The sigil palette. Colours are the design's stat/archetype hues, reused. */
export const AURAS: Aura[] = [
  { name: 'Violet', color: '#B341FF', minLevel: 1 },
  { name: 'Crimson', color: '#FF4B4B', minLevel: 5 },
  { name: 'Verdant', color: '#4BFF7E', minLevel: 10 },
  { name: 'Solar', color: '#FFB84B', minLevel: 15 },
  { name: 'Azure', color: '#4BD9FF', minLevel: 20 },
  { name: 'Rose', color: '#FF6FD8', minLevel: 25 },
];

export function CosmeticsTab({
  level,
  plan,
  selected,
  width,
  onSelect,
  onLocked,
}: {
  level: number;
  plan: PlanId;
  /** The player's current sigil colour. */
  selected: string;
  /** Width of a single swatch in the two-column grid. */
  width: number;
  onSelect: (color: string) => void;
  onLocked: () => void;
}) {
  const premium = plan !== 'free';

  return (
    <View>
      <View style={styles.banner}>
        <View style={styles.bannerIcon}>{premium ? <CheckGlyph /> : <LockGlyph size={18} color={accent.soft} />}</View>
        <Txt family="geist" size={13} color={accent.soft} style={styles.bannerCopy}>
          {premium ? 'Premium Cosmetics · Unlocked' : 'Premium Cosmetics · Locked'}
        </Txt>
        {!premium && (
          <SmallButton variant="outline" onPress={onLocked} testID="character-unlock-cosmetics">
            Unlock
          </SmallButton>
        )}
      </View>

      <SectionLabel style={styles.label}>AURA VARIANTS</SectionLabel>

      <View style={styles.grid}>
        {AURAS.map((aura) => {
          const active = selected.toUpperCase() === aura.color.toUpperCase();
          // The aura chosen during onboarding stays available even when the
          // player has not yet reached the level that would otherwise unlock it.
          const locked = !premium && !active && level < aura.minLevel;
          return (
            <Pressable
              key={aura.name}
              testID={`cosmetic-${aura.name.toLowerCase()}`}
              accessibilityRole="button"
              accessibilityState={{ selected: active, disabled: locked }}
              accessibilityLabel={
                locked
                  ? `${aura.name} aura, locked until level ${aura.minLevel}`
                  : `Use the ${aura.name} aura`
              }
              onPress={() => (locked ? onLocked() : onSelect(aura.color))}
              style={({ pressed }) => [
                styles.swatch,
                {
                  width,
                  borderColor: active ? alpha(accent.base, 0.5) : border.base,
                  opacity: locked ? 0.5 : pressed ? 0.75 : 1,
                },
              ]}
            >
              <AuraOrb color={aura.color} />
              <Txt family="geist" weight="semibold" size={13} color={text.t1}>
                {aura.name}
              </Txt>
              <Txt family="mono" size={10} tracking={0.6} color={active ? accent.soft : text.t3} tabular>
                {active ? 'ACTIVE' : locked ? `LV ${aura.minLevel}` : 'READY'}
              </Txt>
              {locked && (
                <View style={styles.lockCorner} pointerEvents="none">
                  <LockGlyph size={14} color={text.t3} />
                </View>
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

/** The 50px bloom that stands in for the sigil's aura on a swatch. */
function AuraOrb({ color }: { color: string }) {
  const uid = useId().replace(/:/g, '');
  return (
    <Svg width={50} height={50}>
      <Defs>
        <RadialGradient id={`orb-${uid}`} cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor={color} stopOpacity={0.8} />
          <Stop offset="0.5" stopColor={color} stopOpacity={0.27} />
          <Stop offset="0.8" stopColor={color} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle cx={25} cy={25} r={25} fill={`url(#orb-${uid})`} />
    </Svg>
  );
}

function LockGlyph({ size = 18, color = text.t3 }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x={5} y={11} width={14} height={9} rx={2} stroke={color} strokeWidth={1.8} />
      <Path d="M8 11V8a4 4 0 0 1 8 0v3" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

function CheckGlyph() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path
        d="M5 12.5l4.5 4.5L19 7"
        stroke={status.success}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
    padding: 14,
    borderRadius: radius.md,
    backgroundColor: alpha(accent.base, 0.08),
    borderWidth: 1,
    borderColor: alpha(accent.base, 0.3),
  },
  bannerIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.sm + 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: alpha(accent.base, 0.2),
  },
  bannerCopy: {
    flex: 1,
  },
  label: {
    marginBottom: 10,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  swatch: {
    height: 130,
    borderRadius: radius.md,
    backgroundColor: surface.card,
    borderWidth: 1,
    padding: 14,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    overflow: 'hidden',
  },
  lockCorner: {
    position: 'absolute',
    top: 10,
    right: 10,
  },
});

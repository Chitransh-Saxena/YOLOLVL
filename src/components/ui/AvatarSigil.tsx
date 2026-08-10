import { useEffect, useId, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, {
  Circle,
  Defs,
  G,
  Line,
  LinearGradient,
  Path,
  Polygon,
  RadialGradient,
  Rect,
  Stop,
  Text as SvgText,
} from 'react-native-svg';
import { accent, motion } from '@/theme/tokens';
import { ParticleField } from './ParticleField';

const VB = 240;
const CX = 120;
const CY = 120;

/** Three points of a triangle inscribed in a circle of radius `r`. */
function trianglePoints(r: number, rotation = 0): string {
  return Array.from({ length: 3 }, (_, i) => {
    const a = (i / 3) * Math.PI * 2 - Math.PI / 2 + rotation;
    return `${CX + Math.cos(a) * r},${CY + Math.sin(a) * r}`;
  }).join(' ');
}

function Rotating({
  duration,
  reverse = false,
  size,
  children,
}: {
  duration: number;
  reverse?: boolean;
  size: number;
  children: React.ReactNode;
}) {
  const spin = useSharedValue(0);

  useEffect(() => {
    spin.value = withRepeat(withTiming(1, { duration, easing: Easing.linear }), -1, false);
  }, [spin, duration]);

  const style = useAnimatedStyle(() => ({
    transform: [{ rotate: `${(reverse ? -1 : 1) * spin.value * 360}deg` }],
  }));

  return (
    <Animated.View style={[styles.layer, { width: size, height: size }, style]}>
      {children}
    </Animated.View>
  );
}

function Breathing({ size, children }: { size: number; children: React.ReactNode }) {
  const s = useSharedValue(1);

  useEffect(() => {
    s.value = withRepeat(
      withSequence(
        withTiming(1.02, { duration: motion.breathe / 2, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: motion.breathe / 2, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      false
    );
  }, [s]);

  const style = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));

  return (
    <Animated.View style={[styles.layer, { width: size, height: size }, style]}>
      {children}
    </Animated.View>
  );
}

function AuraHalo({ index, size, color }: { index: number; size: number; color: string }) {
  const t = useSharedValue(0);

  useEffect(() => {
    t.value = withRepeat(
      withSequence(
        withTiming(1, { duration: (motion.aura + index * 1000) / 2, easing: Easing.inOut(Easing.ease) }),
        withTiming(0, { duration: (motion.aura + index * 1000) / 2, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      false
    );
  }, [t, index]);

  const base = 1 + (index + 1) * 0.16;
  const style = useAnimatedStyle(() => ({
    opacity: 0.5 + t.value * 0.35,
    transform: [{ scale: base * (1 + t.value * 0.08) }],
  }));

  return (
    <Animated.View style={[styles.layer, { width: size, height: size }, style]} pointerEvents="none">
      <Svg width={size} height={size} viewBox={`0 0 ${VB} ${VB}`}>
        <Defs>
          <RadialGradient id={`aura${index}`} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={color} stopOpacity={0.2} />
            <Stop offset="0.35" stopColor={color} stopOpacity={0.08} />
            <Stop offset="0.7" stopColor={color} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Circle cx={CX} cy={CY} r={118} fill={`url(#aura${index})`} />
      </Svg>
    </Animated.View>
  );
}

export type AvatarSigilProps = {
  size?: number;
  /** 1–6. Each step adds an orbital layer or ornament. */
  tier?: number;
  color?: string;
  /** Skip the drifting motes when the sigil is small or in a dense list. */
  particles?: boolean;
};

/**
 * The YOLOLVL hero emblem — sacred-geometry rings around a hexagram core.
 * Ported from primitives.jsx `PlaceholderAvatar`; abstract by design, no figure.
 */
export function AvatarSigil({
  size = 240,
  tier = 4,
  color = accent.base,
  particles = true,
}: AvatarSigilProps) {
  const uid = useId().replace(/:/g, '');
  const auraLayers = Math.min(3, Math.max(1, tier - 1));

  const showOuterRunes = tier >= 2;
  const showHexagram = tier >= 3;
  const showInnerRing = tier >= 3;
  const showCounterRing = tier >= 4;
  const showSatellites = tier >= 4;
  const showOuterArcs = tier >= 5;
  const showOmega = tier >= 6;

  const ticks = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => {
        const a = (i / 24) * Math.PI * 2;
        const bold = i % 6 === 0;
        const r2 = bold ? 78 : 83;
        return {
          x1: CX + Math.cos(a) * 88,
          y1: CY + Math.sin(a) * 88,
          x2: CX + Math.cos(a) * r2,
          y2: CY + Math.sin(a) * r2,
          bold,
        };
      }),
    []
  );

  const glyphs = useMemo(() => {
    const chars = ['◇', '✦', '◈', '◆', '✧', '⬨'];
    return chars.map((char, i) => {
      const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
      return { char, x: CX + Math.cos(a) * 100, y: CY + Math.sin(a) * 100 + 4 };
    });
  }, []);

  return (
    <View style={{ width: size, height: size }}>
      {Array.from({ length: auraLayers }, (_, i) => (
        <AuraHalo key={i} index={i} size={size} color={color} />
      ))}

      {/* Outer orbital ring — slow clockwise drift */}
      <Rotating duration={motion.rotateCw} size={size}>
        <Svg width={size} height={size} viewBox={`0 0 ${VB} ${VB}`}>
          <Circle
            cx={CX}
            cy={CY}
            r={108}
            fill="none"
            stroke={color}
            strokeOpacity={0.35}
            strokeWidth={0.8}
            strokeDasharray="1 4"
          />
          <Circle cx={CX} cy={CY} r={88} fill="none" stroke={color} strokeOpacity={0.35} strokeWidth={0.6} />
          {ticks.map((t, i) => (
            <Line
              key={i}
              x1={t.x1}
              y1={t.y1}
              x2={t.x2}
              y2={t.y2}
              stroke={color}
              strokeOpacity={t.bold ? 0.9 : 0.35}
              strokeWidth={t.bold ? 1.4 : 0.6}
              strokeLinecap="round"
            />
          ))}
          {showOuterRunes &&
            glyphs.map((g, i) => (
              <SvgText
                key={i}
                x={g.x}
                y={g.y}
                fill={color}
                fillOpacity={0.85}
                fontSize={11}
                textAnchor="middle"
              >
                {g.char}
              </SvgText>
            ))}
          {showOuterArcs &&
            [0, 90, 180, 270].map((ang) => (
              <Path
                key={ang}
                d={`M ${CX - 6} ${CY - 116} A 116 116 0 0 1 ${CX + 6} ${CY - 116}`}
                fill="none"
                stroke={color}
                strokeOpacity={0.9}
                strokeWidth={2}
                strokeLinecap="round"
                transform={`rotate(${ang} ${CX} ${CY})`}
              />
            ))}
        </Svg>
      </Rotating>

      {/* Counter-rotating inner orbit with satellites */}
      {showCounterRing && (
        <Rotating duration={motion.rotateCcw} reverse size={size}>
          <Svg width={size} height={size} viewBox={`0 0 ${VB} ${VB}`}>
            <Circle cx={CX} cy={CY} r={66} fill="none" stroke={color} strokeOpacity={0.5} strokeWidth={0.6} />
            {showSatellites &&
              [0, 120, 240].map((ang) => {
                const a = (ang * Math.PI) / 180 - Math.PI / 2;
                const x = CX + Math.cos(a) * 66;
                const y = CY + Math.sin(a) * 66;
                return (
                  <G key={ang}>
                    <Circle cx={x} cy={y} r={5} fill={color} fillOpacity={0.25} />
                    <Circle cx={x} cy={y} r={2.4} fill={color} />
                  </G>
                );
              })}
          </Svg>
        </Rotating>
      )}

      {/* Static ring + hexagram */}
      <Svg width={size} height={size} viewBox={`0 0 ${VB} ${VB}`} style={styles.layer}>
        {showInnerRing && (
          <>
            <Circle cx={CX} cy={CY} r={50} fill={color} fillOpacity={0.04} />
            <Circle cx={CX} cy={CY} r={50} fill="none" stroke={color} strokeOpacity={0.7} strokeWidth={1.1} />
          </>
        )}
        {showHexagram && (
          <G opacity={0.85}>
            <Polygon
              points={trianglePoints(36, 0)}
              fill="none"
              stroke={color}
              strokeOpacity={0.7}
              strokeWidth={1.1}
              strokeLinejoin="round"
            />
            <Polygon
              points={trianglePoints(36, Math.PI / 3)}
              fill="none"
              stroke={color}
              strokeOpacity={0.4}
              strokeWidth={1}
              strokeLinejoin="round"
              strokeDasharray="3 3"
            />
          </G>
        )}
        {showHexagram &&
          [0, 90, 180, 270].map((ang) => {
            const a = (ang * Math.PI) / 180;
            return (
              <Line
                key={ang}
                x1={CX + Math.cos(a) * 44}
                y1={CY + Math.sin(a) * 44}
                x2={CX + Math.cos(a) * 50}
                y2={CY + Math.sin(a) * 50}
                stroke={color}
                strokeOpacity={0.9}
                strokeWidth={1.5}
                strokeLinecap="round"
              />
            );
          })}
        {showOmega && (
          <G opacity={0.9}>
            <Defs>
              <LinearGradient id={`omega-${uid}`} x1="0" y1="0" x2="1" y2="1">
                <Stop offset="0" stopColor={color} stopOpacity={0.9} />
                <Stop offset="1" stopColor={accent.pink} stopOpacity={0.6} />
              </LinearGradient>
            </Defs>
            <Path
              d={`M ${CX - 18} ${CY - 56} Q ${CX} ${CY - 78} ${CX + 18} ${CY - 56}`}
              fill="none"
              stroke={`url(#omega-${uid})`}
              strokeWidth={2}
              strokeLinecap="round"
            />
            <Circle cx={CX} cy={CY - 72} r={3} fill="#fff" />
            <Circle cx={CX - 18} cy={CY - 56} r={2} fill={color} />
            <Circle cx={CX + 18} cy={CY - 56} r={2} fill={color} />
          </G>
        )}
      </Svg>

      {/* The breathing heart sigil */}
      <Breathing size={size}>
        <Svg width={size} height={size} viewBox={`0 0 ${VB} ${VB}`}>
          <Defs>
            <RadialGradient id={`core-${uid}`} cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor={color} stopOpacity={0.95} />
              <Stop offset="0.7" stopColor={color} stopOpacity={0.5} />
              <Stop offset="1" stopColor={color} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Rect
            x={CX - 22}
            y={CY - 22}
            width={44}
            height={44}
            fill="none"
            stroke={color}
            strokeOpacity={0.9}
            strokeWidth={1.6}
            strokeLinejoin="round"
            transform={`rotate(45 ${CX} ${CY})`}
          />
          <Rect
            x={CX - 12}
            y={CY - 12}
            width={24}
            height={24}
            fill={`url(#core-${uid})`}
            transform={`rotate(45 ${CX} ${CY})`}
          />
          <Circle cx={CX} cy={CY} r={8} fill={color} fillOpacity={0.35} />
          <Circle cx={CX} cy={CY} r={3} fill="#fff" />
        </Svg>
      </Breathing>

      {particles && <ParticleField density={tier * 3} color={`${color}88`} />}
    </View>
  );
}

/** The sigil plus its bloom, as used on Home and the Character sheet. */
export function AvatarHero({
  size = 260,
  tier = 4,
  color = accent.base,
  particles = true,
}: AvatarSigilProps) {
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size * 1.2} height={size * 1.2} style={styles.bloom} pointerEvents="none">
        <Defs>
          <RadialGradient id="hero-bloom" cx="50%" cy="45%" r="50%">
            <Stop offset="0" stopColor={color} stopOpacity={0.2} />
            <Stop offset="0.3" stopColor={color} stopOpacity={0.07} />
            <Stop offset="0.65" stopColor={color} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Circle cx={size * 0.6} cy={size * 0.6} r={size * 0.6} fill="url(#hero-bloom)" />
      </Svg>
      <AvatarSigil size={size} tier={tier} color={color} particles={particles} />
    </View>
  );
}

const styles = StyleSheet.create({
  layer: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  bloom: {
    position: 'absolute',
    top: '-10%',
    left: '-10%',
  },
});

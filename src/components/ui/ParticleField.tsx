import { useEffect, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

type Dot = {
  left: number;
  top: number;
  size: number;
  opacity: number;
  delay: number;
  duration: number;
};

/**
 * Deterministic scatter. `Math.random` during render is impure — with the React
 * Compiler on it can re-roll on any re-render, making the field twitch — so the
 * placement is hashed from the dot's index instead. Same look, stable output.
 */
function noise(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function Particle({ dot, color }: { dot: Dot; color: string }) {
  const t = useSharedValue(0);

  useEffect(() => {
    t.value = withDelay(
      dot.delay,
      withRepeat(withTiming(1, { duration: dot.duration, easing: Easing.linear }), -1, false)
    );
  }, [t, dot.delay, dot.duration]);

  const style = useAnimatedStyle(() => ({
    // Mirrors the `yl-drift` keyframe: rise 140px while fading in then out.
    transform: [{ translateY: 20 - t.value * 140 }],
    opacity:
      t.value < 0.2 ? (t.value / 0.2) * dot.opacity : (1 - (t.value - 0.2) / 0.8) * dot.opacity,
  }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: 'absolute',
          left: `${dot.left}%`,
          top: `${dot.top}%`,
          width: dot.size,
          height: dot.size,
          borderRadius: dot.size / 2,
          backgroundColor: color,
        },
        style,
      ]}
    />
  );
}

/** Drifting motes in the deep background, ported from primitives.jsx `ParticleField`. */
export function ParticleField({
  density = 14,
  color = 'rgba(179,65,255,0.4)',
}: {
  density?: number;
  color?: string;
}) {
  const dots = useMemo<Dot[]>(
    () =>
      Array.from({ length: density }, (_, i) => ({
        left: noise(i + 1) * 100,
        top: noise(i + 41) * 100,
        size: 1 + noise(i + 83) * 2,
        opacity: 0.15 + noise(i + 127) * 0.45,
        delay: noise(i + 173) * 4000,
        duration: 8000 + noise(i + 219) * 8000,
      })),
    [density]
  );

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {dots.map((dot, i) => (
        <Particle key={i} dot={dot} color={color} />
      ))}
    </View>
  );
}

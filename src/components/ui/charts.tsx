import { useId } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, Line, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { accent, alpha, border, radius, surface, text } from '@/theme/tokens';
import { Txt } from './Txt';

// ─────────────────────────────────────────────────────────────
// StatSparkline — filled area + line, used on stat rows and quest detail.
// ─────────────────────────────────────────────────────────────
export function StatSparkline({
  data,
  color,
  width = 100,
  height = 28,
  strokeWidth = 1.4,
}: {
  data: number[];
  color: string;
  width?: number;
  height?: number;
  strokeWidth?: number;
}) {
  const uid = useId().replace(/:/g, '');
  if (data.length < 2) return <View style={{ width, height }} />;

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;

  const points = data.map((v, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - ((v - min) / range) * (height - 4) - 2;
    return [x, y] as const;
  });

  const line = points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  const area = `${line} L ${width} ${height} L 0 ${height} Z`;

  return (
    <Svg width={width} height={height}>
      <Defs>
        <LinearGradient id={`spark-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={color} stopOpacity={0.4} />
          <Stop offset="1" stopColor={color} stopOpacity={0} />
        </LinearGradient>
      </Defs>
      <Path d={area} fill={`url(#spark-${uid})`} />
      <Path
        d={line}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

// ─────────────────────────────────────────────────────────────
// BarChart — the weekly EXP bars. Last bar is emphasised.
// ─────────────────────────────────────────────────────────────
export function BarChart({
  data,
  labels,
  color = accent.base,
  width = 320,
  height = 120,
}: {
  data: number[];
  labels?: string[];
  color?: string;
  width?: number;
  height?: number;
}) {
  const max = Math.max(...data, 1);
  const gap = 6;
  const barWidth = data.length > 0 ? (width - (data.length - 1) * gap) / data.length : 0;

  return (
    <View>
      <Svg width={width} height={height}>
        {data.map((v, i) => {
          const h = Math.max(2, (v / max) * (height - 20));
          return (
            <Rect
              key={i}
              x={i * (barWidth + gap)}
              y={height - h - 16}
              width={barWidth}
              height={h}
              rx={3}
              fill={color}
              fillOpacity={i === data.length - 1 ? 1 : 0.55}
            />
          );
        })}
      </Svg>
      {labels && (
        <View style={[styles.labelRow, { width }]}>
          {labels.map((l, i) => (
            <Txt
              key={i}
              family="mono"
              size={10}
              color={text.t3}
              tracking={0.6}
              center
              style={{ width: barWidth }}
            >
              {l}
            </Txt>
          ))}
        </View>
      )}
    </View>
  );
}

// ─────────────────────────────────────────────────────────────
// MultiLineChart — all six stat trajectories over time.
// ─────────────────────────────────────────────────────────────
export type Series = { key: string; color: string; data: number[] };

export function MultiLineChart({
  series,
  width = 340,
  height = 140,
  activeKeys,
}: {
  series: Series[];
  width?: number;
  height?: number;
  /** When set, keys outside the list are dimmed. */
  activeKeys?: string[];
}) {
  const usable = series.filter((s) => s.data.length > 1);
  if (usable.length === 0) return <View style={{ width, height }} />;

  const len = Math.max(...usable.map((s) => s.data.length));
  const all = usable.flatMap((s) => s.data);
  const min = Math.min(...all);
  const max = Math.max(...all);
  const range = max - min || 1;

  const px = (i: number) => (i / (len - 1)) * (width - 4) + 2;
  const py = (v: number) => height - 4 - ((v - min) / range) * (height - 12);

  return (
    <Svg width={width} height={height}>
      {[0.25, 0.5, 0.75].map((g) => (
        <Line
          key={g}
          x1={0}
          x2={width}
          y1={height * g}
          y2={height * g}
          stroke={border.base}
          strokeDasharray="2 4"
        />
      ))}
      {usable.map((s) => {
        const dim = activeKeys && !activeKeys.includes(s.key);
        const d = s.data
          .map((v, i) => `${i === 0 ? 'M' : 'L'}${px(i).toFixed(1)} ${py(v).toFixed(1)}`)
          .join(' ');
        return (
          <Path
            key={s.key}
            d={d}
            fill="none"
            stroke={s.color}
            strokeOpacity={dim ? 0.15 : 1}
            strokeWidth={1.5}
            strokeLinecap="round"
          />
        );
      })}
    </Svg>
  );
}

// ─────────────────────────────────────────────────────────────
// Heatmap — GitHub-style 7×N activity grid.
// ─────────────────────────────────────────────────────────────
export function Heatmap({
  weeks = 12,
  /** 0–1 intensity for the cell at (week, weekday). */
  intensityAt,
  cell = 11,
  gap = 3,
  color = accent.base,
}: {
  weeks?: number;
  intensityAt: (week: number, weekday: number) => number;
  cell?: number;
  gap?: number;
  color?: string;
}) {
  const step = cell + gap;
  const cells: { x: number; y: number; fill: string }[] = [];

  for (let w = 0; w < weeks; w++) {
    for (let d = 0; d < 7; d++) {
      const v = intensityAt(w, d);
      cells.push({
        x: w * step,
        y: d * step,
        fill:
          v <= 0
            ? surface.card
            : v < 0.34
              ? alpha(color, 0.25)
              : v < 0.67
                ? alpha(color, 0.55)
                : alpha(color, 0.95),
      });
    }
  }

  return (
    <Svg width={weeks * step} height={7 * step}>
      {cells.map((c, i) => (
        <Rect key={i} x={c.x} y={c.y} width={cell} height={cell} rx={2} fill={c.fill} />
      ))}
    </Svg>
  );
}

// ─────────────────────────────────────────────────────────────
// RadarChart — the six-stat silhouette on the Character screen.
// ─────────────────────────────────────────────────────────────
export function RadarChart({
  values,
  colors,
  size = 220,
  max,
  stroke = accent.base,
}: {
  /** Six values in STAT_KEYS order. */
  values: number[];
  colors?: string[];
  size?: number;
  max?: number;
  stroke?: string;
}) {
  const uid = useId().replace(/:/g, '');
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 18;
  const ceiling = max ?? Math.max(...values, 1) * 1.15;

  const point = (i: number, ratio: number) => {
    const a = (i / values.length) * Math.PI * 2 - Math.PI / 2;
    return [cx + Math.cos(a) * r * ratio, cy + Math.sin(a) * r * ratio] as const;
  };

  const rings = [0.25, 0.5, 0.75, 1].map((ratio) =>
    values
      .map((_, i) => {
        const [x, y] = point(i, ratio);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ')
  );

  const shape = values
    .map((v, i) => {
      const [x, y] = point(i, Math.min(1, v / ceiling));
      return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <Svg width={size} height={size}>
      <Defs>
        <LinearGradient id={`radar-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={stroke} stopOpacity={0.35} />
          <Stop offset="1" stopColor={stroke} stopOpacity={0.05} />
        </LinearGradient>
      </Defs>

      {rings.map((points, i) => (
        <Path
          key={i}
          d={`M${points.split(' ').join(' L')} Z`}
          fill="none"
          stroke={border.base}
          strokeWidth={0.8}
        />
      ))}

      {values.map((_, i) => {
        const [x, y] = point(i, 1);
        return <Line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke={border.base} strokeWidth={0.8} />;
      })}

      <Path d={`${shape} Z`} fill={`url(#radar-${uid})`} stroke={stroke} strokeWidth={1.6} strokeLinejoin="round" />

      {values.map((v, i) => {
        const [x, y] = point(i, Math.min(1, v / ceiling));
        return <Rect key={i} x={x - 2.5} y={y - 2.5} width={5} height={5} rx={2.5} fill={colors?.[i] ?? stroke} />;
      })}
    </Svg>
  );
}

const styles = StyleSheet.create({
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
});

/** Shared card chrome for chart panels. */
export const chartPanel = {
  padding: 14,
  borderRadius: radius.md,
  backgroundColor: surface.card,
  borderWidth: 1,
  borderColor: border.base,
} as const;

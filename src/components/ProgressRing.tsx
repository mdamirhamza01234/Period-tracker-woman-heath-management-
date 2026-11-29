import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import { COLORS } from '../constants/options';

export interface RingSegment {
  /** First day (0-based) of the segment. */
  from: number;
  /** Day after the last one (exclusive). */
  to: number;
  color: string;
}

interface ProgressRingProps {
  size: number;
  strokeWidth: number;
  /** Number of days in the cycle (full circle). */
  total: number;
  segments: RingSegment[];
  /** 0-based day position of the "you are here" dot. */
  marker: number | null;
  markerColor?: string;
  children?: React.ReactNode;
}

/**
 * A cycle drawn as a ring: coloured arcs for period and fertile days, and a dot for today.
 */
export function ProgressRing({ size, strokeWidth, total, segments, marker, markerColor = COLORS.rose500, children }: ProgressRingProps) {
  const cx = size / 2;
  const r = (size - strokeWidth) / 2 - 2;
  const circumference = 2 * Math.PI * r;
  const perDay = circumference / Math.max(1, total);

  const angle = marker === null ? 0 : ((marker + 0.5) / Math.max(1, total)) * 2 * Math.PI - Math.PI / 2;
  const mx = cx + r * Math.cos(angle);
  const my = cx + r * Math.sin(angle);

  return (
    <View style={{ width: size, height: size }} accessible={false}>
      <Svg width={size} height={size}>
        <Circle cx={cx} cy={cx} r={r} stroke={COLORS.rose100} strokeWidth={strokeWidth} fill="none" />
        <G rotation={-90} origin={`${cx}, ${cx}`}>
          {segments.map((seg, i) => {
            const from = Math.max(0, seg.from);
            const to = Math.min(total, seg.to);
            const length = (to - from) * perDay;
            if (length <= 0) return null;
            return (
              <Circle
                key={i}
                cx={cx}
                cy={cx}
                r={r}
                stroke={seg.color}
                strokeWidth={strokeWidth}
                fill="none"
                strokeDasharray={`${length} ${circumference - length}`}
                strokeDashoffset={-from * perDay}
                strokeLinecap="butt"
              />
            );
          })}
        </G>
        {marker !== null ? (
          <Circle cx={mx} cy={my} r={strokeWidth * 0.8} fill={COLORS.white} stroke={markerColor} strokeWidth={4} />
        ) : null}
      </Svg>
      <View className="absolute inset-0 items-center justify-center" style={{ padding: strokeWidth + 12 }}>
        {children}
      </View>
    </View>
  );
}

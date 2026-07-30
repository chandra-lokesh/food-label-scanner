import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Easing } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export interface DonutSegment {
  label: string;
  value: number;
  color: string;
}

interface DonutChartProps {
  segments: DonutSegment[];
  size?: number;
  strokeWidth?: number;
  centerLabel?: string;
}

export default function DonutChart({
  segments,
  size = 180,
  strokeWidth = 22,
  centerLabel,
}: DonutChartProps) {
  const animValue = useRef(new Animated.Value(0)).current;

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const total = segments.reduce((sum, s) => sum + s.value, 0);

  useEffect(() => {
    animValue.setValue(0);
    Animated.timing(animValue, {
      toValue: 1,
      duration: 900,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [segments, animValue]);

  if (total <= 0) {
    return (
      <View style={[styles.center, { width: size, height: size }]}>
        <Text style={styles.emptyText}>No nutrition data</Text>
      </View>
    );
  }

  let cumulativeOffset = 0;

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size}>
        <G rotation="-90" origin={`${size / 2}, ${size / 2}`}>
          {/* Background Track */}
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#F0F0F0"
            strokeWidth={strokeWidth}
            fill="none"
          />
          {segments.map((segment, index) => {
            const segmentLength = (segment.value / total) * circumference;
            const dashOffset = -cumulativeOffset;
            cumulativeOffset += segmentLength;

            const strokeDashoffset = animValue.interpolate({
              inputRange: [0, 1],
              outputRange: [circumference, dashOffset],
            });

            return (
              <AnimatedCircle
                key={index}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                stroke={segment.color}
                strokeWidth={strokeWidth}
                strokeDasharray={`${segmentLength} ${circumference - segmentLength}`}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="butt"
                fill="none"
              />
            );
          })}
        </G>
      </Svg>

      {centerLabel && (
        <View style={[StyleSheet.absoluteFillObject, styles.center]}>
          <Text style={styles.centerLabel}>{centerLabel}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  centerLabel: {
    fontSize: 16,
    fontWeight: '800',
    color: '#111827',
  },
  emptyText: {
    fontSize: 13,
    color: '#9CA3AF',
  },
});
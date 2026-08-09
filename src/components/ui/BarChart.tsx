import React, { useEffect } from 'react';
import { View } from 'react-native';
import Svg, { Line, G, Rect, Text as SvgText } from 'react-native-svg';
import Animated, { useAnimatedProps, useSharedValue, withDelay, withTiming, Easing } from 'react-native-reanimated';

const AnimatedRect = Animated.createAnimatedComponent(Rect);

interface BarChartProps {
  data: { label: string; value: number; max?: number }[];
  color?: string;
  height?: number;
  unit?: string;
}

export function BarChart({
  data,
  color = '#ff4d4d',
  height = 120,
  unit = '',
}: BarChartProps) {
  const width = 300;
  const padX = 16;
  const padBottom = 22;
  const padTop = 8;
  const chartW = width - padX * 2;
  const chartH = height - padBottom - padTop;
  const maxVal = Math.max(...data.map((d) => d.max ?? d.value), 1);
  const barW = chartW / data.length;
  const barInnerW = barW * 0.5;

  return (
    <View style={{ width: '100%', height }}>
      <Svg viewBox={`0 0 ${width} ${height}`} width="100%" height="100%">
        <Line
          x1={padX}
          x2={width - padX}
          y1={padTop + chartH}
          y2={padTop + chartH}
          stroke="#2a2a2a"
          strokeWidth="0.5"
        />
        {data.map((d, i) => {
          const barH = (d.value / maxVal) * chartH;
          const x = padX + i * barW + (barW - barInnerW) / 2;
          const y = padTop + chartH - barH;

          return (
            <AnimatedBar
              key={i}
              x={x}
              y={y}
              barH={barH}
              barInnerW={barInnerW}
              padTop={padTop}
              chartH={chartH}
              color={d.value === 0 ? '#2a2a2a' : color}
              delay={i * 60}
              label={d.label}
              value={d.value}
              unit={unit}
              height={height}
            />
          );
        })}
      </Svg>
    </View>
  );
}

function AnimatedBar({
  x, y, barH, barInnerW, padTop, chartH, color, delay, label, value, unit, height
}: any) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withDelay(
      delay,
      withTiming(1, { duration: 600, easing: Easing.bezier(0.22, 1, 0.36, 1) })
    );
  }, []);

  const animatedProps = useAnimatedProps(() => {
    const currentH = barH * progress.value;
    const currentY = padTop + chartH - currentH;
    return {
      height: currentH,
      y: currentY,
    };
  });

  return (
    <G>
      <AnimatedRect
        x={x}
        width={barInnerW}
        rx="3"
        fill={color}
        animatedProps={animatedProps}
      />
      <SvgText
        x={x + barInnerW / 2}
        y={y - 4}
        textAnchor="middle"
        fill={value === 0 ? '#4a4a4a' : color}
        fontSize="8"
        fontWeight="600"
      >
        {value > 0 ? `${value}${unit}` : ''}
      </SvgText>
      <SvgText
        x={x + barInnerW / 2}
        y={height - 6}
        textAnchor="middle"
        fill="#6a6a6a"
        fontSize="8"
      >
        {label}
      </SvgText>
    </G>
  );
}

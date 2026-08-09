import React, { useMemo, useEffect } from 'react';
import { View } from 'react-native';
import Svg, { Defs, LinearGradient, Stop, Line, Path, G, Circle, Text as SvgText } from 'react-native-svg';
import Animated, { useAnimatedProps, useSharedValue, withDelay, withTiming, Easing } from 'react-native-reanimated';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedG = Animated.createAnimatedComponent(G);

interface LineChartProps {
  data: { label: string; value: number }[];
  color?: string;
  height?: number;
  formatValue?: (v: number) => string;
}

export function LineChart({
  data,
  color = '#ccff00',
  height = 180,
  formatValue = (v) => `₹${(v / 1000).toFixed(0)}k`,
}: LineChartProps) {
  const width = 320;
  const padX = 28;
  const padTop = 24;
  const padBottom = 28;
  const chartW = width - padX * 2;
  const chartH = height - padTop - padBottom;

  const { pathD, areaD, points, maxVal } = useMemo(() => {
    const max = Math.max(...data.map((d) => d.value), 1);
    const min = Math.min(...data.map((d) => d.value), 0);
    const range = max - min || 1;
    const stepX = chartW / Math.max(1, data.length - 1);

    const pts = data.map((d, i) => ({
      x: padX + i * stepX,
      y: padTop + chartH - ((d.value - min) / range) * chartH,
      label: d.label,
      value: d.value,
    }));

    let p = '';
    pts.forEach((pt, i) => {
      if (i === 0) {
        p += `M ${pt.x} ${pt.y}`;
      } else {
        const prev = pts[i - 1];
        const cx1 = prev.x + (pt.x - prev.x) / 2;
        const cy1 = prev.y;
        const cx2 = prev.x + (pt.x - prev.x) / 2;
        const cy2 = pt.y;
        p += ` C ${cx1} ${cy1}, ${cx2} ${cy2}, ${pt.x} ${pt.y}`;
      }
    });

    const area = `${p} L ${pts[pts.length - 1].x} ${padTop + chartH} L ${pts[0].x} ${padTop + chartH} Z`;

    return { pathD: p, areaD: area, points: pts, maxVal: max };
  }, [data, chartW, chartH, padX, padTop]);

  const gradientId = `line-grad-${color.replace('#', '')}`;

  const pathProgress = useSharedValue(0);
  const areaOpacity = useSharedValue(0);

  useEffect(() => {
    pathProgress.value = withTiming(1, { duration: 1200, easing: Easing.bezier(0.22, 1, 0.36, 1) });
    areaOpacity.value = withDelay(300, withTiming(1, { duration: 800 }));
  }, []);

  const animatedAreaProps = useAnimatedProps(() => ({
    opacity: areaOpacity.value,
  }));

  const animatedPathProps = useAnimatedProps(() => ({
    strokeDashoffset: 1000 - (pathProgress.value * 1000), // Using a large number as an approximation for path length
  }));

  return (
    <View style={{ width: '100%', height }}>
      <Svg viewBox={`0 0 ${width} ${height}`} width="100%" height="100%">
        <Defs>
          <LinearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={color} stopOpacity="0.35" />
            <Stop offset="100%" stopColor={color} stopOpacity="0" />
          </LinearGradient>
        </Defs>

        {[0, 0.25, 0.5, 0.75, 1].map((t) => (
          <Line
            key={t}
            x1={padX}
            x2={width - padX}
            y1={padTop + chartH * t}
            y2={padTop + chartH * t}
            stroke="#2a2a2a"
            strokeWidth="0.5"
            strokeDasharray="2 4"
          />
        ))}

        <AnimatedPath
          d={areaD}
          fill={`url(#${gradientId})`}
          animatedProps={animatedAreaProps}
        />

        <AnimatedPath
          d={pathD}
          fill="none"
          stroke={color}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={1000}
          animatedProps={animatedPathProps}
        />

        {points.map((pt, i) => (
          <AnimatedPoint key={i} pt={pt} color={color} delay={500 + i * 80} height={height} />
        ))}

        <SvgText
          x={padX}
          y={padTop - 8}
          fill="#6a6a6a"
          fontSize="9"
        >
          {formatValue(maxVal)}
        </SvgText>
      </Svg>
    </View>
  );
}

function AnimatedPoint({ pt, color, delay, height }: any) {
  const scale = useSharedValue(0);
  const opacity = useSharedValue(0);

  useEffect(() => {
    scale.value = withDelay(delay, withTiming(1, { duration: 500 }));
    opacity.value = withDelay(delay, withTiming(1, { duration: 500 }));
  }, []);

  const animatedProps = useAnimatedProps(() => ({
    opacity: opacity.value,
    transform: `scale(${scale.value})`,
  }));

  return (
    <G>
      <AnimatedG animatedProps={animatedProps} origin={`${pt.x}, ${pt.y}`}>
        <Circle cx={pt.x} cy={pt.y} r="3.5" fill="#121212" stroke={color} strokeWidth="2" />
      </AnimatedG>
      <SvgText
        x={pt.x}
        y={height - 8}
        textAnchor="middle"
        fill="#6a6a6a"
        fontSize="9"
      >
        {pt.label}
      </SvgText>
    </G>
  );
}

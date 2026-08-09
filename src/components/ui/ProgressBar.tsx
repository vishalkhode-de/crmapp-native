import { View } from 'react-native';
import Animated, { useAnimatedStyle, withTiming, withDelay, Easing, useSharedValue } from 'react-native-reanimated';
import { useEffect } from 'react';

interface ProgressBarProps {
  value: number; // 0-100
  color?: string;
  height?: number;
  delay?: number;
}

export function ProgressBar({
  value,
  color = '#ccff00',
  height = 6,
  delay = 0,
}: ProgressBarProps) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withDelay(
      delay * 1000,
      withTiming(Math.min(100, Math.max(0, value)), {
        duration: 1000,
        easing: Easing.bezier(0.22, 1, 0.36, 1),
      })
    );
  }, [value, delay]);

  const rStyle = useAnimatedStyle(() => {
    return {
      width: `${progress.value}%`,
    };
  });

  return (
    <View
      className="w-full rounded-full bg-slate-800 overflow-hidden"
      style={{ height }}
    >
      <Animated.View
        className="h-full rounded-full"
        style={[{ backgroundColor: color }, rStyle]}
      />
    </View>
  );
}

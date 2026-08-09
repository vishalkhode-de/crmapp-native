import { View } from 'react-native';
import Animated, { useAnimatedStyle, withRepeat, withTiming, Easing, useSharedValue } from 'react-native-reanimated';
import { useEffect } from 'react';

export function Skeleton({ className = '' }: { className?: string }) {
  const opacity = useSharedValue(0.5);

  useEffect(() => {
    opacity.value = withRepeat(
      withTiming(1, { duration: 800, easing: Easing.inOut(Easing.ease) }),
      -1,
      true
    );
  }, []);

  const rStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View
      className={`bg-slate-700 rounded-xl ${className}`}
      style={rStyle}
    />
  );
}

export function SkeletonText({ lines = 3 }: { lines?: number }) {
  return (
    <View className="flex-col gap-2">
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          className={i === lines - 1 ? 'h-3 w-1/2' : 'h-3 w-full'}
        />
      ))}
    </View>
  );
}

export function SkeletonCard() {
  return (
    <View className="rounded-2xl bg-slate-800 p-4 flex-col gap-3">
      <View className="flex-row items-center gap-3">
        <Skeleton className="h-10 w-10 rounded-full" />
        <View className="flex-1 flex-col gap-2">
          <Skeleton className="h-3 w-3/4" />
          <Skeleton className="h-2 w-1/2" />
        </View>
      </View>
      <Skeleton className="h-8 w-full" />
    </View>
  );
}

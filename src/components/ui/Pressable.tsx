import { Pressable as RNPressable, Animated, type PressableProps as RNPressableProps, type ViewStyle, StyleProp } from 'react-native';
import { useRef } from 'react';

interface PressableProps extends RNPressableProps {
  children: React.ReactNode;
  scale?: number;
  className?: string;
  style?: StyleProp<ViewStyle>;
}

export function Pressable({ children, scale = 0.95, className, style, ...rest }: PressableProps) {
  const animatedScale = useRef(new Animated.Value(1)).current;

  const handlePressIn = (e: any) => {
    Animated.spring(animatedScale, {
      toValue: scale,
      useNativeDriver: true,
      bounciness: 0,
    }).start();
    rest.onPressIn?.(e);
  };

  const handlePressOut = (e: any) => {
    Animated.spring(animatedScale, {
      toValue: 1,
      useNativeDriver: true,
      bounciness: 0,
    }).start();
    rest.onPressOut?.(e);
  };

  return (
    <RNPressable
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      className={className}
      style={style}
      {...rest}
    >
      <Animated.View style={{ transform: [{ scale: animatedScale }] }}>
        {children}
      </Animated.View>
    </RNPressable>
  );
}

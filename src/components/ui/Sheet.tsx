import React, { useEffect } from 'react';
import { View, Text, TouchableWithoutFeedback, ScrollView, Dimensions, KeyboardAvoidingView, Platform } from 'react-native';
import { X } from 'lucide-react-native';
import { Pressable } from './Pressable';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface SheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export function Sheet({ open, onClose, title, children }: SheetProps) {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(SCREEN_HEIGHT);

  useEffect(() => {
    if (open) {
      opacity.value = withTiming(1, { duration: 250 });
      translateY.value = withSpring(0, { damping: 38, stiffness: 400 });
    } else {
      opacity.value = withTiming(0, { duration: 250 });
      translateY.value = withSpring(SCREEN_HEIGHT, { damping: 38, stiffness: 400 });
    }
  }, [open]);

  const overlayStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    pointerEvents: open ? 'auto' : 'none',
  }));

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    pointerEvents: open ? 'auto' : 'none',
  }));

  return (
    <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 50 }} pointerEvents={open ? 'auto' : 'none'}>
      <TouchableWithoutFeedback onPress={onClose}>
        <Animated.View
          style={[
            { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)' },
            overlayStyle
          ]}
        />
      </TouchableWithoutFeedback>

      <Animated.View
        className="absolute bottom-0 w-full bg-onyx-2 rounded-t-3xl border-t border-white/10 max-h-[85%]"
        style={sheetStyle}
      >
        <View className="items-center pt-3">
          <View className="h-1 w-10 rounded-full bg-white/20" />
        </View>
        <View className="flex-row items-center justify-between px-5 pt-3 pb-2">
          <Text className="text-lg font-bold text-white">{title}</Text>
          <Pressable
            onPress={onClose}
            className="h-8 w-8 items-center justify-center rounded-full bg-onyx-3"
          >
            <X size={16} color="rgba(255,255,255,0.6)" />
          </Pressable>
        </View>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flexShrink: 1 }}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32, paddingTop: 8 }}
          >
            {children}
          </ScrollView>
        </KeyboardAvoidingView>
      </Animated.View>
    </View>
  );
}

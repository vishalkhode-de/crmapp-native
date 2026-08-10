import Animated, { FadeIn, FadeOut, SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { View, Text, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LayoutDashboard, Users, GraduationCap, Wallet, Trophy, Settings, Globe } from 'lucide-react-native';
import { type ReactNode } from 'react';
import { Pressable } from '@/components/ui/Pressable';

export type Route = 'dashboard' | 'batches' | 'students' | 'finance' | 'events' | 'community';

interface AppShellProps {
  route: Route;
  onRouteChange: (r: Route) => void;
  onOpenSettings: () => void;
  children: ReactNode;
  /** Full-screen modal-like content (rosters, profiles, forms) — rendered as a
   * sibling of the scroll view so `absolute inset-0` inside it resolves
   * against the screen, not against scrollable content. */
  overlay?: ReactNode;
  detailOpen: boolean;
}

const navItems: { id: Route; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
  { id: 'batches', label: 'Batches', icon: GraduationCap },
  { id: 'students', label: 'Students', icon: Users },
  { id: 'events', label: 'Events', icon: Trophy },
  { id: 'finance', label: 'Finance', icon: Wallet },
  { id: 'community', label: 'Community', icon: Globe },
];

export function AppShell({ route, onRouteChange, onOpenSettings, children, overlay, detailOpen }: AppShellProps) {
  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1 bg-onyx flex flex-row justify-center">
      <View className="relative w-full max-w-[440px] flex-1 bg-onyx overflow-hidden flex flex-col">
        {/* Settings gear - absolute top right */}
        <View className="absolute right-4 z-40" style={{ top: insets.top + 12 }}>
          <Pressable
            onPress={onOpenSettings}
            className="h-9 w-9 flex flex-row items-center justify-center rounded-full bg-onyx-2 border border-white/10"
          >
            <Settings size={16} color="rgba(255,255,255,0.6)" />
          </Pressable>
        </View>

        {/* Screen content */}
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingTop: insets.top + 56, paddingBottom: 100 + insets.bottom }}
          showsVerticalScrollIndicator={false}
        >
          <Animated.View key={route} entering={FadeIn.duration(280)} exiting={FadeOut.duration(280)}>
            {children}
          </Animated.View>
        </ScrollView>

        {/* Bottom navigation */}
        {!detailOpen && (
          <Animated.View
            entering={SlideInDown.springify().stiffness(400).damping(35)}
            exiting={SlideOutDown.springify().stiffness(400).damping(35)}
            className="absolute left-0 right-0 z-30"
            style={{ bottom: Math.max(24, insets.bottom + 12) }}
          >
            <View className="mx-3 rounded-2xl bg-onyx-2 border border-white/10 flex flex-row items-center justify-around px-1 py-2 shadow-2xl shadow-black/50">
              {navItems.map((item) => {
                const active = route === item.id;
                const Icon = item.icon;
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => onRouteChange(item.id)}
                    className="relative flex flex-col items-center gap-1 px-2 py-1.5 rounded-xl"
                  >
                    <View className="relative flex flex-row items-center justify-center">
                      {active && (
                        <Animated.View
                          entering={FadeIn}
                          exiting={FadeOut}
                          className="absolute inset-0 rounded-lg bg-lime/15"
                        />
                      )}
                      <Icon
                        size={18}
                        color={active ? '#ccff00' : '#6a6a6a'}
                        strokeWidth={active ? 2.4 : 2}
                      />
                    </View>
                    <Text
                      className="text-[8.5px] font-medium"
                      style={{ color: active ? '#ccff00' : '#6a6a6a' }}
                    >
                      {item.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </Animated.View>
        )}

        {overlay}
      </View>
    </View>
  );
}

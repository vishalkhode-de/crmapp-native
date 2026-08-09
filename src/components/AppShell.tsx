import Animated, { FadeIn, FadeOut, SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { View, Text, ScrollView } from 'react-native';

import { LayoutDashboard, Users, GraduationCap, Wallet, Trophy, Settings } from 'lucide-react-native';
import { type ReactNode } from 'react';
import { Pressable } from '@/components/ui/Pressable';

export type Route = 'dashboard' | 'batches' | 'students' | 'finance' | 'events';

interface AppShellProps {
  route: Route;
  onRouteChange: (r: Route) => void;
  onOpenSettings: () => void;
  children: ReactNode;
  detailOpen: boolean;
}

const navItems: { id: Route; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
  { id: 'batches', label: 'Batches', icon: GraduationCap },
  { id: 'students', label: 'Students', icon: Users },
  { id: 'events', label: 'Events', icon: Trophy },
  { id: 'finance', label: 'Finance', icon: Wallet },
];

export function AppShell({ route, onRouteChange, onOpenSettings, children, detailOpen }: AppShellProps) {
  return (
    <View className="flex-1 bg-onyx flex flex-row justify-center">
      <View className="relative w-full max-w-[440px] flex-1 bg-onyx overflow-hidden flex flex-col">
        {/* Settings gear - absolute top right */}
        <View className="absolute top-12 right-4 z-40">
          <Pressable
            onPress={onOpenSettings}
            className="h-9 w-9 flex flex-row items-center justify-center rounded-full bg-onyx-2/80 border border-white/10"
          >
            <Settings size={16} className="text-white/60" />
          </Pressable>
        </View>

        {/* Screen content */}
        <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
          <>
            <Animated.View
              key={route}
              entering={FadeIn.duration(280)}
              exiting={FadeOut.duration(280)}
            >
              {children}
            </Animated.View>
          </>
        </ScrollView>

        {/* Bottom navigation */}
        <>
          {!detailOpen && (
            <Animated.View
              entering={SlideInDown.springify().stiffness(400).damping(35)}
              exiting={SlideOutDown.springify().stiffness(400).damping(35)}
              className="absolute bottom-6 left-0 right-0 z-30"
            >
              <View className="mx-3 mb-3 rounded-2xl bg-onyx-2/90 backdrop-blur-xl border border-white/10 flex flex-row items-center justify-around px-1.5 py-2 shadow-2xl shadow-black/50">
                {navItems.map((item) => {
                  const active = route === item.id;
                  const Icon = item.icon;
                  return (
                    <Pressable
                      key={item.id}
                      onPress={() => onRouteChange(item.id)}
                      className="relative flex flex-col items-center gap-1 px-2.5 py-1.5 rounded-xl"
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
                          size={19}
                          className="relative z-10"
                          color={active ? '#ccff00' : '#6a6a6a'}
                          strokeWidth={active ? 2.4 : 2}
                        />
                      </View>
                      <Text
                        className="text-[9px] font-medium relative z-10"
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
        </>
      </View>
    </View>
  );
}

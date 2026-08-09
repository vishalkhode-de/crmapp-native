import Animated, { FadeOut } from 'react-native-reanimated';
import { View, Text, TextInput, ScrollView } from 'react-native';
import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ArrowLeft, Plus, Trash2, Check, User, Palette, Bell, ChevronRight, UserPlus, ShieldCheck } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore, sportEmojis, sportColors } from '@/data/store';
import { getTutorSports } from '@/data/mockDB';
import { Pressable } from '@/components/ui/Pressable';
import { Sheet } from '@/components/ui/Sheet';
import { Avatar } from '@/components/ui/Avatar';
import {
  cancelDailyAttendanceNudge,
  ensureAndroidNotificationChannel,
  hasNotificationPermission,
  requestNotificationPermissions,
  scheduleDailyAttendanceNudge,
} from '@/utils/notifications';

const NUDGE_PREF_KEY = 'attendance_nudge_enabled';

interface SettingsScreenProps {
  onClose: () => void;
  onOpenTutorProfile: () => void;
  onOpenRegisterTutor: () => void;
  onOpenAdmin: () => void;
}

export function SettingsScreen({ onClose, onOpenTutorProfile, onOpenRegisterTutor, onOpenAdmin }: SettingsScreenProps) {
  const { db, currentTutorId, setCurrentTutorId, addSport, deleteSport } = useStore();
  const insets = useSafeAreaInsets();
  const [addSportOpen, setAddSportOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newColor, setNewColor] = useState(sportColors[0]);
  const [newEmoji, setNewEmoji] = useState(sportEmojis[0]);

  const [notifGranted, setNotifGranted] = useState(false);
  const [nudgeEnabled, setNudgeEnabled] = useState(false);

  useEffect(() => {
    hasNotificationPermission().then(setNotifGranted);
    AsyncStorage.getItem(NUDGE_PREF_KEY).then((v) => setNudgeEnabled(v === 'true'));
  }, []);

  const sports = getTutorSports(db, currentTutorId);

  const handleAddSport = () => {
    if (newName.trim()) {
      addSport(newName.trim(), newColor, newEmoji);
      setNewName('');
      setNewColor(sportColors[0]);
      setNewEmoji(sportEmojis[0]);
      setAddSportOpen(false);
    }
  };

  const handleEnableNotifications = async () => {
    await ensureAndroidNotificationChannel();
    const granted = await requestNotificationPermissions();
    setNotifGranted(granted);
  };

  const handleToggleNudge = async () => {
    if (!notifGranted) {
      await handleEnableNotifications();
      return;
    }
    const next = !nudgeEnabled;
    setNudgeEnabled(next);
    await AsyncStorage.setItem(NUDGE_PREF_KEY, String(next));
    if (next) {
      await scheduleDailyAttendanceNudge(18, 0);
    } else {
      await cancelDailyAttendanceNudge();
    }
  };

  return (
    <Animated.View exiting={FadeOut} className="absolute inset-0 z-50 bg-onyx flex flex-col">
      {/* Header */}
      <View className="px-5 pb-4 bg-onyx border-b border-white/10" style={{ paddingTop: insets.top + 12 }}>
        <View className="flex flex-row items-center gap-3 mb-5">
          <Pressable
            onPress={onClose}
            className="h-9 w-9 flex flex-row items-center justify-center rounded-full bg-onyx-2 border border-white/10"
          >
            <ArrowLeft size={18} color="white" />
          </Pressable>
          <Text className="font-display text-lg font-bold text-white">Settings</Text>
        </View>
      </View>

      <ScrollView className="flex-1 px-5 pb-10" showsVerticalScrollIndicator={false}>
        <View className="flex flex-col gap-5 pt-4 pb-12">
          {/* Tutor account switcher */}
          <View>
            <View className="flex flex-row items-center gap-1.5 mb-3">
              <User size={12} color="rgba(255,255,255,0.6)" />
              <Text className="text-white/60 text-xs font-semibold uppercase tracking-wide">Tutor Account</Text>
            </View>
            <View className="flex flex-col gap-2">
              {db.tutors.map((t) => {
                const active = t.id === currentTutorId;
                return (
                  <Pressable
                    key={t.id}
                    onPress={() => setCurrentTutorId(t.id)}
                    className="flex flex-row items-center gap-3 rounded-2xl p-4"
                    style={{
                      backgroundColor: active ? '#ccff0010' : '#1a1a1a',
                      borderWidth: 1, borderColor: active ? '#ccff0044' : '#2a2a2a',
                    }}
                  >
                    <Avatar name={t.name} color={t.avatar_color} size={40} />
                    <View className="flex-1">
                      <Text className="text-white text-sm font-semibold">{t.name}</Text>
                      <Text className="text-white/40 text-xs">{t.academy_name}</Text>
                    </View>
                    {active && <Check size={18} color="#ccff00" />}
                  </Pressable>
                );
              })}

              <Pressable
                onPress={onOpenRegisterTutor}
                className="flex flex-row items-center gap-3 rounded-2xl p-4 border border-dashed border-white/15"
              >
                <View className="h-10 w-10 rounded-full bg-onyx-2 items-center justify-center">
                  <UserPlus size={16} color="rgba(255,255,255,0.5)" />
                </View>
                <Text className="text-white/60 text-sm font-medium">Register another tutor</Text>
              </Pressable>

              <Pressable
                onPress={onOpenTutorProfile}
                className="flex flex-row items-center justify-between rounded-2xl bg-onyx-2 border border-white/10 p-4"
              >
                <Text className="text-white text-sm font-medium">Tutor Profile</Text>
                <ChevronRight size={16} color="rgba(255,255,255,0.4)" />
              </Pressable>
            </View>
            <Text className="text-white/30 text-[11px] mt-2 leading-relaxed">
              Switching tutors simulates multi-tenant login. All data filters to the selected tutor's batches, students, and finances.
            </Text>
          </View>

          {/* Notifications */}
          <View>
            <View className="flex flex-row items-center gap-1.5 mb-3">
              <Bell size={12} color="rgba(255,255,255,0.6)" />
              <Text className="text-white/60 text-xs font-semibold uppercase tracking-wide">Notifications</Text>
            </View>
            {!notifGranted ? (
              <Pressable
                onPress={handleEnableNotifications}
                className="flex flex-row items-center justify-between rounded-2xl bg-onyx-2 border border-white/10 p-4"
              >
                <View className="flex-1 pr-3">
                  <Text className="text-white text-sm font-medium">Enable notifications</Text>
                  <Text className="text-white/30 text-[11px] mt-0.5">Needed for event reminders and attendance nudges.</Text>
                </View>
                <ChevronRight size={16} color="rgba(255,255,255,0.4)" />
              </Pressable>
            ) : (
              <Pressable
                onPress={handleToggleNudge}
                className="flex flex-row items-center justify-between rounded-2xl bg-onyx-2 border border-white/10 p-4"
              >
                <View className="flex-1 pr-3">
                  <Text className="text-white text-sm font-medium">Daily attendance reminder</Text>
                  <Text className="text-white/30 text-[11px] mt-0.5">A 6 PM nudge to mark today's attendance.</Text>
                </View>
                <View
                  className="h-6 w-6 rounded-md items-center justify-center"
                  style={{ backgroundColor: nudgeEnabled ? '#ccff00' : '#2a2a2a' }}
                >
                  {nudgeEnabled && <Check size={14} color="#121212" strokeWidth={3} />}
                </View>
              </Pressable>
            )}
          </View>

          {/* Admin */}
          <View>
            <View className="flex flex-row items-center gap-1.5 mb-3">
              <ShieldCheck size={12} color="rgba(255,255,255,0.6)" />
              <Text className="text-white/60 text-xs font-semibold uppercase tracking-wide">Admin</Text>
            </View>
            <Pressable
              onPress={onOpenAdmin}
              className="flex flex-row items-center justify-between rounded-2xl bg-onyx-2 border border-white/10 p-4"
            >
              <View className="flex-1 pr-3">
                <Text className="text-white text-sm font-medium">Admin Console</Text>
                <Text className="text-white/30 text-[11px] mt-0.5">
                  Approve tutor registrations, set verified badges. PIN-gated, local demo.
                </Text>
              </View>
              <ChevronRight size={16} color="rgba(255,255,255,0.4)" />
            </Pressable>
          </View>

          {/* Sport management */}
          <View>
            <View className="flex flex-row items-center justify-between mb-3">
              <View className="flex flex-row items-center gap-1.5">
                <Palette size={12} color="rgba(255,255,255,0.6)" />
                <Text className="text-white/60 text-xs font-semibold uppercase tracking-wide">Sport Configuration</Text>
              </View>
              <Pressable
                onPress={() => setAddSportOpen(true)}
                className="flex flex-row items-center gap-1 px-3 py-1.5 rounded-full bg-lime/10 border border-lime/30"
              >
                <Plus size={12} color="#ccff00" />
                <Text className="text-lime text-[11px] font-semibold">Add Sport</Text>
              </Pressable>
            </View>
            <View className="flex flex-col gap-2">
              {sports.map((sport) => (
                <View
                  key={sport.id}
                  className="flex flex-row items-center gap-3 rounded-2xl bg-onyx-2 border border-white/10 p-3.5"
                >
                  <View
                    className="h-10 w-10 rounded-xl flex flex-row items-center justify-center"
                    style={{ backgroundColor: `${sport.color}1a`, borderWidth: 1, borderColor: `${sport.color}33` }}
                  >
                    <Text>{sport.emoji}</Text>
                  </View>
                  <View className="flex-1">
                    <Text className="text-white text-sm font-semibold">{sport.name}</Text>
                    <Text className="text-white/30 text-[11px]">
                      {db.batches.filter((b) => b.sport_id === sport.id).length} batches
                    </Text>
                  </View>
                  <Pressable
                    onPress={() => deleteSport(sport.id)}
                    className="h-7 w-7 flex flex-row items-center justify-center rounded-full bg-onyx-3"
                  >
                    <Trash2 size={12} color="rgba(255,255,255,0.4)" />
                  </Pressable>
                </View>
              ))}
              {sports.length === 0 && (
                <Text className="text-white/30 text-xs text-center py-8">No sports configured yet</Text>
              )}
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Add sport sheet */}
      <Sheet open={addSportOpen} onClose={() => setAddSportOpen(false)} title="Add New Sport">
        <View className="flex flex-col gap-4">
          <View>
            <Text className="text-white/60 text-xs font-medium mb-1.5">Sport Name</Text>
            <TextInput
              value={newName}
              onChangeText={setNewName}
              placeholder="e.g. Basketball"
              placeholderTextColor="rgba(255,255,255,0.3)"
              className="w-full bg-onyx-3 border border-white/10 rounded-xl p-3 text-sm text-white"
            />
          </View>
          <View>
            <Text className="text-white/60 text-xs font-medium mb-1.5">Emoji</Text>
            <View className="flex flex-row flex-wrap gap-2">
              {sportEmojis.map((e) => (
                <Pressable
                  key={e}
                  onPress={() => setNewEmoji(e)}
                  className="h-10 w-10 rounded-xl flex flex-row items-center justify-center"
                  style={{
                    backgroundColor: newEmoji === e ? '#ccff0015' : '#222',
                    borderWidth: 1, borderColor: newEmoji === e ? '#ccff0044' : '#2a2a2a',
                  }}
                >
                  <Text>{e}</Text>
                </Pressable>
              ))}
            </View>
          </View>
          <View>
            <Text className="text-white/60 text-xs font-medium mb-1.5">Accent Color</Text>
            <View className="flex flex-row flex-wrap gap-2">
              {sportColors.map((c) => (
                <Pressable
                  key={c}
                  onPress={() => setNewColor(c)}
                  className="h-9 w-9 rounded-full flex flex-row items-center justify-center"
                  style={{
                    backgroundColor: c,
                    borderWidth: 2, borderColor: newColor === c ? '#fff' : 'transparent',
                  }}
                >
                  {newColor === c && <Check size={14} color="#121212" />}
                </Pressable>
              ))}
            </View>
          </View>
          <Pressable
            onPress={handleAddSport}
            className="w-full flex flex-row items-center justify-center bg-lime py-3 rounded-xl"
          >
            <Text className="text-onyx font-semibold text-sm">Add Sport</Text>
          </Pressable>
        </View>
      </Sheet>
    </Animated.View>
  );
}

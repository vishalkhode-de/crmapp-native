import Animated, { FadeIn, FadeOut, SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { View, Text, TextInput, ScrollView } from 'react-native';
import { useState } from 'react';
import { ArrowLeft, Plus, Trash2, Check, User, Palette } from 'lucide-react-native';
import { useStore, sportEmojis, sportColors } from '@/data/store';
import { getCoachSports } from '@/data/mockDB';
import { Pressable } from '@/components/ui/Pressable';
import { Sheet } from '@/components/ui/Sheet';
import { Avatar } from '@/components/ui/Avatar';

interface SettingsScreenProps {
  onClose: () => void;
}

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05 } },
};
const fadeUp = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] as const } },
};

export function SettingsScreen({ onClose }: SettingsScreenProps) {
  const { db, currentCoachId, setCurrentCoachId, addSport, deleteSport } = useStore();
  const [addSportOpen, setAddSportOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newColor, setNewColor] = useState(sportColors[0]);
  const [newEmoji, setNewEmoji] = useState(sportEmojis[0]);

  const sports = getCoachSports(db, currentCoachId);

  const handleAddSport = () => {
    if (newName.trim()) {
      addSport(newName.trim(), newColor, newEmoji);
      setNewName('');
      setNewColor(sportColors[0]);
      setNewEmoji(sportEmojis[0]);
      setAddSportOpen(false);
    }
  };

  return (
    <Animated.View
      exiting={FadeOut}
      className="absolute inset-0 z-50 bg-onyx flex flex-col"
    >
      {/* Header */}
      <View className="px-5 pt-14 pb-4 bg-onyx border-b border-white/10">
        <View className="flex flex-row items-center gap-3 mb-5">
          <Pressable
            onPress={onClose}
            className="h-9 w-9 flex flex-row items-center justify-center rounded-full bg-onyx-2 border border-white/10 text-white"
          >
            <ArrowLeft size={18} color="white" />
          </Pressable>
          <Text className="font-display text-lg font-bold text-white">Settings</Text>
        </View>
      </View>

      <ScrollView className="flex-1 px-5 pb-10" showsVerticalScrollIndicator={false}>
        <View className="flex flex-col gap-5 pt-4 pb-12">
          {/* Coach switcher */}
          <View>
            <View className="flex flex-row items-center gap-1.5 mb-3">
              <User size={12} color="rgba(255,255,255,0.6)" />
              <Text className="text-white/60 text-xs font-semibold uppercase tracking-wide">Coach Account</Text>
            </View>
            <View className="flex flex-col gap-2">
              {db.coaches.map((c) => {
                const active = c.id === currentCoachId;
                return (
                  <Pressable
                    key={c.id}
                    onPress={() => setCurrentCoachId(c.id)}
                    className="flex flex-row items-center gap-3 rounded-2xl p-4"
                    style={{
                      backgroundColor: active ? '#ccff0010' : '#1a1a1a',
                      borderWidth: 1, borderColor: active ? '#ccff0044' : '#2a2a2a',
                    }}
                  >
                    <Avatar name={c.name} color={c.avatar_color} size={40} />
                    <View className="flex-1 text-left">
                      <Text className="text-white text-sm font-semibold">{c.name}</Text>
                      <Text className="text-white/40 text-xs">{c.academy_name}</Text>
                    </View>
                    {active && (
                      <View>
                        <Check size={18} color="#ccff00" />
                      </View>
                    )}
                  </Pressable>
                );
              })}
            </View>
            <Text className="text-white/30 text-[11px] mt-2 leading-relaxed">
              Switching coaches simulates multi-tenant login. All data filters to the selected coach's batches, students, and finances.
            </Text>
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
                    className="h-10 w-10 rounded-xl flex flex-row items-center justify-center text-lg"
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
            <Text className="text-white/60 text-xs font-medium mb-1.5 block">Sport Name</Text>
            <TextInput
              value={newName}
              onChangeText={setNewName}
              placeholder="e.g. Basketball"
              placeholderTextColor="rgba(255,255,255,0.3)"
              className="w-full bg-onyx-3 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none"
            />
          </View>
          <View>
            <Text className="text-white/60 text-xs font-medium mb-1.5 block">Emoji</Text>
            <View className="flex flex-row flex-wrap gap-2">
              {sportEmojis.map((e) => (
                <Pressable
                  key={e}
                  onPress={() => setNewEmoji(e)}
                  className="h-10 w-10 rounded-xl flex flex-row items-center justify-center text-lg"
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
            <Text className="text-white/60 text-xs font-medium mb-1.5 block">Accent Color</Text>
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

import Animated, { SlideInDown, FadeIn } from 'react-native-reanimated';
import { View, Text, TextInput, Alert, Linking, Image, Modal, Pressable as RNPressable } from 'react-native';
import { useMemo, useState } from 'react';
import { Search, MapPin, Phone, Globe, BadgeCheck, X } from 'lucide-react-native';
import { useStore } from '@/data/store';
import { getTutorSports, getSportEmoji, type Tutor } from '@/data/mockDB';
import { Avatar } from '@/components/ui/Avatar';
import { Pressable } from '@/components/ui/Pressable';

export function CommunityScreen() {
  const { db } = useStore();
  const [query, setQuery] = useState('');
  const [previewUri, setPreviewUri] = useState<string | null>(null);

  const approvedTutors = useMemo(() => db.tutors.filter((t) => t.status === 'approved'), [db.tutors]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return approvedTutors;
    return approvedTutors.filter(
      (t) =>
        t.academy_name.toLowerCase().includes(q) ||
        t.name.toLowerCase().includes(q) ||
        t.postal_code.includes(q)
    );
  }, [approvedTutors, query]);

  const handleCall = async (tutor: Tutor) => {
    const url = `tel:${encodeURIComponent(tutor.phone.replace(/\s/g, ''))}`;
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) await Linking.openURL(url);
      else Alert.alert('Phone unavailable', 'Could not start a call on this device.');
    } catch {
      Alert.alert('Phone unavailable', 'Could not start a call on this device.');
    }
  };

  return (
    <View className="flex-1 bg-onyx px-5 pt-4">
      <Animated.View entering={SlideInDown.duration(500)} className="mb-5">
        <View className="flex flex-row items-center gap-2">
          <Globe size={18} color="#ccff00" />
          <Text className="font-display text-2xl font-bold text-white">Community</Text>
        </View>
        <Text className="text-white/40 text-sm mt-0.5">
          Approved tutors on this device. Search by name, academy, or postal code.
        </Text>
      </Animated.View>

      <View className="mb-4">
        <View className="flex flex-row items-center bg-onyx-2 border border-white/10 rounded-xl px-3.5 py-1">
          <Search size={16} color="rgba(255,255,255,0.3)" />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search tutors or postal code..."
            placeholderTextColor="rgba(255,255,255,0.3)"
            className="flex-1 ml-2.5 py-3 text-sm text-white"
          />
        </View>
      </View>

      <View className="rounded-xl bg-onyx-2 border border-white/10 p-3 mb-4">
        <Text className="text-white/30 text-[11px] leading-relaxed">
          This is an early directory of tutors on this device. Distance-based "nearby tutors" search arrives once accounts are backed by a shared server with enough registered tutors to make it meaningful.
        </Text>
      </View>

      <View className="flex flex-col gap-2.5 pb-24">
        {filtered.map((tutor) => {
          const sports = getTutorSports(db, tutor.id);
          return (
            <Animated.View
              key={tutor.id}
              entering={SlideInDown.duration(500)}
              className="rounded-2xl bg-onyx-2 border border-white/10 p-4"
            >
              <View className="flex flex-row items-center gap-3">
                <Avatar name={tutor.name} color={tutor.avatar_color} size={48} />
                <View className="flex-1 min-w-0">
                  <View className="flex flex-row items-center gap-1.5">
                    <Text className="text-white text-sm font-bold" numberOfLines={1}>{tutor.academy_name}</Text>
                    {tutor.verified && <BadgeCheck size={14} color="#ccff00" />}
                  </View>
                  <Text className="text-white/40 text-xs" numberOfLines={1}>{tutor.name}</Text>
                  <View className="flex flex-row items-center gap-1 mt-1">
                    <MapPin size={10} color="rgba(255,255,255,0.3)" />
                    <Text className="text-white/30 text-[10px]">{tutor.postal_code}</Text>
                  </View>
                </View>
                <Pressable
                  onPress={() => handleCall(tutor)}
                  className="h-9 w-9 rounded-full items-center justify-center bg-onyx-3 border border-white/10"
                >
                  <Phone size={14} color="#00e5ff" />
                </Pressable>
              </View>

              {!!tutor.bio && (
                <Text className="text-white/50 text-xs leading-relaxed mt-3" numberOfLines={2}>{tutor.bio}</Text>
              )}

              {tutor.title_tags.length > 0 && (
                <View className="flex flex-row flex-wrap gap-1.5 mt-3">
                  {tutor.title_tags.map((tag) => (
                    <Text
                      key={tag}
                      className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-cyan/10 text-cyan"
                    >
                      {tag}
                    </Text>
                  ))}
                </View>
              )}

              {sports.length > 0 && (
                <View className="flex flex-row flex-wrap gap-1.5 mt-2">
                  {sports.slice(0, 6).map((s) => (
                    <Text
                      key={s.id}
                      className="text-[10px] font-medium px-2 py-0.5 rounded-full"
                      style={{ backgroundColor: `${s.color}1a`, color: s.color }}
                    >
                      {getSportEmoji(s.name)} {s.name}
                    </Text>
                  ))}
                </View>
              )}

              {tutor.certification_image_uris.length > 0 && (
                <View className="flex flex-row gap-2 mt-3">
                  {tutor.certification_image_uris.map((uri) => (
                    <Pressable key={uri} onPress={() => setPreviewUri(uri)}>
                      <Image source={{ uri }} style={{ width: 56, height: 56, borderRadius: 10 }} resizeMode="cover" />
                    </Pressable>
                  ))}
                </View>
              )}
            </Animated.View>
          );
        })}

        {filtered.length === 0 && (
          <View className="rounded-2xl bg-onyx-2 border border-white/10 p-8 items-center">
            <Search size={24} color="rgba(255,255,255,0.2)" style={{ marginBottom: 8 }} />
            <Text className="text-white/50 text-sm">No tutors found</Text>
          </View>
        )}
      </View>

      <Modal visible={!!previewUri} transparent animationType="fade" onRequestClose={() => setPreviewUri(null)}>
        <RNPressable
          onPress={() => setPreviewUri(null)}
          style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.9)', alignItems: 'center', justifyContent: 'center' }}
        >
          <Animated.View entering={FadeIn} style={{ width: '90%', aspectRatio: 1 }}>
            {previewUri && (
              <Image source={{ uri: previewUri }} style={{ width: '100%', height: '100%', borderRadius: 16 }} resizeMode="contain" />
            )}
          </Animated.View>
          <Pressable
            onPress={() => setPreviewUri(null)}
            className="absolute top-14 right-6 h-10 w-10 rounded-full bg-onyx-2 border border-white/10 items-center justify-center"
          >
            <X size={18} color="white" />
          </Pressable>
        </RNPressable>
      </Modal>
    </View>
  );
}

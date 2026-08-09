import { View, Text, ScrollView } from 'react-native';
import { Clock, XCircle, ShieldCheck, UserPlus, Check } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '@/data/store';
import { Avatar } from '@/components/ui/Avatar';
import { Pressable } from '@/components/ui/Pressable';
import type { Tutor } from '@/data/mockDB';

interface PendingApprovalProps {
  tutor: Tutor;
  onOpenAdmin: () => void;
  onRegisterAnother: () => void;
}

export function PendingApproval({ tutor, onOpenAdmin, onRegisterAnother }: PendingApprovalProps) {
  const { db, currentTutorId, setCurrentTutorId } = useStore();
  const insets = useSafeAreaInsets();

  const rejected = tutor.status === 'rejected';
  const otherTutors = db.tutors.filter((t) => t.id !== tutor.id);

  return (
    <View className="flex-1 bg-onyx" style={{ paddingTop: insets.top + 24 }}>
      <ScrollView className="flex-1 px-5" showsVerticalScrollIndicator={false}>
        <View className="items-center pt-6 pb-8">
          <View
            className="h-16 w-16 rounded-full items-center justify-center mb-4"
            style={{ backgroundColor: rejected ? '#ff4d4d1a' : '#ffb0201a' }}
          >
            {rejected ? <XCircle size={28} color="#ff4d4d" /> : <Clock size={28} color="#ffb020" />}
          </View>
          <Text className="font-display text-xl font-bold text-white text-center">
            {rejected ? 'Registration not approved' : 'Your registration is under review'}
          </Text>
          <Text className="text-white/40 text-sm text-center mt-2 leading-relaxed px-4">
            {rejected
              ? `${tutor.name}'s registration was not approved for this platform.`
              : `${tutor.name}'s account is waiting for admin approval before it can be used.`}
          </Text>
        </View>

        {otherTutors.length > 0 && (
          <View className="mb-6">
            <Text className="text-white/60 text-xs font-semibold uppercase tracking-wide mb-3">
              Switch to another local account
            </Text>
            <View className="flex flex-col gap-2">
              {otherTutors.map((t) => (
                <Pressable
                  key={t.id}
                  onPress={() => setCurrentTutorId(t.id)}
                  className="flex flex-row items-center gap-3 rounded-2xl bg-onyx-2 border border-white/10 p-3.5"
                >
                  <Avatar name={t.name} color={t.avatar_color} size={36} />
                  <View className="flex-1 min-w-0">
                    <Text className="text-white text-sm font-semibold" numberOfLines={1}>{t.name}</Text>
                    <Text className="text-white/30 text-[11px] capitalize">{t.status}</Text>
                  </View>
                  {t.status === 'approved' && <Check size={16} color="#ccff00" />}
                </Pressable>
              ))}
            </View>
          </View>
        )}

        <View className="flex flex-col gap-2.5 mb-10">
          <Pressable
            onPress={onRegisterAnother}
            className="w-full flex flex-row items-center justify-center gap-2 bg-lime py-3.5 rounded-xl"
          >
            <UserPlus size={16} color="#121212" />
            <Text className="text-onyx font-semibold text-sm">Register Another Tutor</Text>
          </Pressable>
          <Pressable
            onPress={onOpenAdmin}
            className="w-full flex flex-row items-center justify-center gap-2 bg-onyx-2 border border-white/10 py-3.5 rounded-xl"
          >
            <ShieldCheck size={16} color="rgba(255,255,255,0.7)" />
            <Text className="text-white/70 font-medium text-sm">Open Admin Console (local demo)</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

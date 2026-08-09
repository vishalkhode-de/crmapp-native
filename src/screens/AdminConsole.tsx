import Animated, { FadeOut } from 'react-native-reanimated';
import { View, Text, TextInput, ScrollView } from 'react-native';
import { useEffect, useState } from 'react';
import { ArrowLeft, ShieldCheck, Check, X, BadgeCheck, ShieldAlert } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '@/data/store';
import { Avatar } from '@/components/ui/Avatar';
import { Pressable } from '@/components/ui/Pressable';
import { hasAdminPin, setAdminPin, verifyAdminPin } from '@/utils/adminAuth';
import { isValidPin } from '@/utils/validation';

interface AdminConsoleProps {
  onClose: () => void;
}

export function AdminConsole({ onClose }: AdminConsoleProps) {
  const { db, setTutorApprovalStatus, setTutorVerified } = useStore();
  const insets = useSafeAreaInsets();

  const [checkingPin, setCheckingPin] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinConfirm, setPinConfirm] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    hasAdminPin().then((exists) => {
      setNeedsSetup(!exists);
      setCheckingPin(false);
    });
  }, []);

  const handleSetupPin = async () => {
    if (!isValidPin(pinInput)) return setError('PIN must be 4-6 digits.');
    if (pinInput !== pinConfirm) return setError("PINs don't match.");
    setError('');
    await setAdminPin(pinInput);
    setUnlocked(true);
  };

  const handleUnlock = async () => {
    const ok = await verifyAdminPin(pinInput);
    if (!ok) return setError('Incorrect PIN.');
    setError('');
    setUnlocked(true);
  };

  const pendingTutors = db.tutors.filter((t) => t.status === 'pending');
  const otherTutors = db.tutors.filter((t) => t.status !== 'pending');

  return (
    <Animated.View exiting={FadeOut} className="absolute inset-0 z-50 bg-onyx flex flex-col">
      <View className="px-5 pb-4 border-b border-white/10" style={{ paddingTop: insets.top + 12 }}>
        <View className="flex flex-row items-center gap-3">
          <Pressable
            onPress={onClose}
            className="h-9 w-9 rounded-full bg-onyx-2 border border-white/10 items-center justify-center"
          >
            <ArrowLeft size={18} color="white" />
          </Pressable>
          <View className="flex flex-row items-center gap-2">
            <ShieldCheck size={18} color="#ccff00" />
            <Text className="font-display text-lg font-bold text-white">Admin Console</Text>
          </View>
        </View>
      </View>

      {!checkingPin && !unlocked && (
        <View className="flex-1 px-5 pt-8">
          <View className="rounded-2xl bg-onyx-2 border border-white/10 p-5">
            <Text className="text-white text-sm font-semibold mb-1">
              {needsSetup ? 'Set an Admin PIN' : 'Enter Admin PIN'}
            </Text>
            <Text className="text-white/40 text-xs mb-4 leading-relaxed">
              {needsSetup
                ? 'This PIN gates this local demo console on this device — not real multi-user security.'
                : 'Enter your PIN to continue.'}
            </Text>
            <TextInput
              value={pinInput}
              onChangeText={setPinInput}
              keyboardType="numeric"
              secureTextEntry
              maxLength={6}
              placeholder="••••"
              placeholderTextColor="rgba(255,255,255,0.25)"
              className="w-full bg-onyx-3 border border-white/10 rounded-xl p-3 text-base text-white text-center tracking-[8px] mb-3"
            />
            {needsSetup && (
              <TextInput
                value={pinConfirm}
                onChangeText={setPinConfirm}
                keyboardType="numeric"
                secureTextEntry
                maxLength={6}
                placeholder="Confirm PIN"
                placeholderTextColor="rgba(255,255,255,0.25)"
                className="w-full bg-onyx-3 border border-white/10 rounded-xl p-3 text-base text-white text-center tracking-[8px] mb-3"
              />
            )}
            {!!error && <Text className="text-crimson text-xs font-medium mb-3">{error}</Text>}
            <Pressable
              onPress={needsSetup ? handleSetupPin : handleUnlock}
              className="w-full bg-lime py-3 rounded-xl"
            >
              <Text className="text-onyx font-semibold text-center text-sm">
                {needsSetup ? 'Set PIN & Continue' : 'Unlock'}
              </Text>
            </Pressable>
          </View>
        </View>
      )}

      {unlocked && (
        <ScrollView className="flex-1 px-5" showsVerticalScrollIndicator={false}>
          <View className="flex flex-col gap-5 pt-5 pb-12">
            <View className="rounded-xl bg-onyx-2 border border-white/10 p-3 flex flex-row gap-2 items-start">
              <ShieldAlert size={14} color="#ffb020" style={{ marginTop: 1 }} />
              <Text className="text-white/40 text-[11px] leading-relaxed flex-1">
                Local demo only. Real admin control — a different person, on a different device, approving
                registrations they didn't create themselves — requires Supabase.
              </Text>
            </View>

            <View>
              <Text className="text-white/60 text-xs font-semibold uppercase tracking-wide mb-3">
                Pending Approval ({pendingTutors.length})
              </Text>
              {pendingTutors.length === 0 ? (
                <Text className="text-white/30 text-xs">Nothing waiting on review.</Text>
              ) : (
                <View className="flex flex-col gap-2">
                  {pendingTutors.map((t) => (
                    <View key={t.id} className="rounded-2xl bg-onyx-2 border border-white/10 p-3.5">
                      <View className="flex flex-row items-center gap-3 mb-3">
                        <Avatar name={t.name} color={t.avatar_color} size={40} />
                        <View className="flex-1 min-w-0">
                          <Text className="text-white text-sm font-semibold" numberOfLines={1}>{t.name}</Text>
                          <Text className="text-white/40 text-xs" numberOfLines={1}>{t.academy_name} · {t.postal_code}</Text>
                        </View>
                      </View>
                      <View className="flex flex-row gap-2">
                        <Pressable
                          onPress={() => setTutorApprovalStatus(t.id, 'approved')}
                          className="flex-1 flex flex-row items-center justify-center gap-1.5 bg-lime py-2.5 rounded-xl"
                        >
                          <Check size={14} color="#121212" strokeWidth={3} />
                          <Text className="text-onyx text-xs font-semibold">Approve</Text>
                        </Pressable>
                        <Pressable
                          onPress={() => setTutorApprovalStatus(t.id, 'rejected')}
                          className="flex-1 flex flex-row items-center justify-center gap-1.5 bg-onyx-3 border border-crimson/30 py-2.5 rounded-xl"
                        >
                          <X size={14} color="#ff4d4d" strokeWidth={3} />
                          <Text className="text-crimson text-xs font-semibold">Reject</Text>
                        </Pressable>
                      </View>
                    </View>
                  ))}
                </View>
              )}
            </View>

            <View>
              <Text className="text-white/60 text-xs font-semibold uppercase tracking-wide mb-3">
                All Tutors — Verified Badge
              </Text>
              <View className="flex flex-col gap-2">
                {otherTutors.map((t) => (
                  <View key={t.id} className="flex flex-row items-center gap-3 rounded-2xl bg-onyx-2 border border-white/10 p-3.5">
                    <Avatar name={t.name} color={t.avatar_color} size={40} />
                    <View className="flex-1 min-w-0">
                      <Text className="text-white text-sm font-semibold" numberOfLines={1}>{t.name}</Text>
                      <Text className="text-white/40 text-[11px]" numberOfLines={1}>
                        {t.status === 'approved' ? 'Approved' : 'Rejected'} · {t.academy_name}
                      </Text>
                    </View>
                    <Pressable
                      onPress={() => setTutorVerified(t.id, !t.verified)}
                      className="flex flex-row items-center gap-1.5 px-3 py-2 rounded-xl"
                      style={{
                        backgroundColor: t.verified ? '#ccff001a' : '#2a2a2a',
                        borderWidth: 1,
                        borderColor: t.verified ? '#ccff0044' : '#3a3a3a',
                      }}
                    >
                      <BadgeCheck size={14} color={t.verified ? '#ccff00' : 'rgba(255,255,255,0.4)'} />
                      <Text
                        className="text-xs font-medium"
                        style={{ color: t.verified ? '#ccff00' : 'rgba(255,255,255,0.5)' }}
                      >
                        {t.verified ? 'Verified' : 'Verify'}
                      </Text>
                    </Pressable>
                  </View>
                ))}
                {otherTutors.length === 0 && (
                  <Text className="text-white/30 text-xs">No approved/rejected tutors yet.</Text>
                )}
              </View>
            </View>
          </View>
        </ScrollView>
      )}
    </Animated.View>
  );
}

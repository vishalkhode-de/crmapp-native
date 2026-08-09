import Animated, { FadeOut } from 'react-native-reanimated';
import { View, Text, TextInput, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { useState } from 'react';
import { ArrowLeft, Check, GraduationCap } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore, sportColors } from '@/data/store';
import { Avatar } from '@/components/ui/Avatar';
import { Pressable } from '@/components/ui/Pressable';
import { TitleTagsEditor } from '@/components/ui/TitleTagsEditor';
import {
  isNonEmpty,
  isValidEmail,
  isValidIndianPhone,
  isValidIndianPostalCode,
} from '@/utils/validation';

interface TutorRegistrationProps {
  /** Present only when registering an additional tutor from Settings — first-launch registration has nothing to cancel back to. */
  onCancel?: () => void;
  onRegistered: () => void;
  /** Dev/local-testing convenience, shown only on first launch — never a real account. */
  onLoadDemoData?: () => void;
}

export function TutorRegistration({ onCancel, onRegistered, onLoadDemoData }: TutorRegistrationProps) {
  const { registerTutor } = useStore();
  const insets = useSafeAreaInsets();

  const [name, setName] = useState('');
  const [academyName, setAcademyName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [bio, setBio] = useState('');
  const [titleTags, setTitleTags] = useState<string[]>([]);
  const [avatarColor, setAvatarColor] = useState(sportColors[0]);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!isNonEmpty(name)) return setError('Please enter your name.');
    if (!isNonEmpty(academyName)) return setError('Please enter your academy or business name.');
    if (!isValidEmail(email)) return setError('Please enter a valid email address.');
    if (!isValidIndianPhone(phone)) return setError('Please enter a valid 10-digit phone number.');
    if (!isValidIndianPostalCode(postalCode)) return setError('Please enter a valid 6-digit postal code.');

    setError('');
    setSubmitting(true);
    try {
      await registerTutor({
        name: name.trim(),
        academy_name: academyName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        postal_code: postalCode.trim(),
        avatar_color: avatarColor,
        bio: bio.trim() || undefined,
        title_tags: titleTags,
      });
      onRegistered();
    } catch {
      setError('Could not save your profile. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Animated.View exiting={FadeOut} className="absolute inset-0 z-50 bg-onyx flex flex-col">
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View className="px-5 pb-5 flex flex-row items-center gap-3" style={{ paddingTop: insets.top + 12 }}>
          {onCancel ? (
            <Pressable
              onPress={onCancel}
              className="h-10 w-10 rounded-full bg-onyx-2 border border-white/10 flex flex-row items-center justify-center"
            >
              <ArrowLeft size={18} color="white" />
            </Pressable>
          ) : (
            <View className="h-10 w-10 rounded-full bg-lime/10 border border-lime/20 flex flex-row items-center justify-center">
              <GraduationCap size={18} color="#ccff00" />
            </View>
          )}
          <View>
            <Text className="font-display text-xl font-bold text-white">
              {onCancel ? 'Register Another Tutor' : 'Welcome — let’s set you up'}
            </Text>
            <Text className="text-white/40 text-xs mt-0.5">Your postal code helps parents find you later in Community</Text>
          </View>
        </View>

        <ScrollView className="flex-1 px-5 pb-10" showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          <View className="flex flex-col gap-4 pb-12">
            <View className="rounded-2xl bg-onyx-2 border border-white/10 p-5 items-center">
              <Avatar name={name || 'New Tutor'} color={avatarColor} size={72} />
              <Text className="text-white text-sm font-semibold mt-3">{name || 'New Tutor'}</Text>
              <Text className="text-white/30 text-[11px]">{academyName || 'Your academy name'}</Text>
              <View className="flex flex-row items-center gap-2 mt-4">
                {sportColors.map((color) => {
                  const selected = avatarColor === color;
                  return (
                    <Pressable
                      key={color}
                      onPress={() => setAvatarColor(color)}
                      className="h-7 w-7 rounded-full items-center justify-center"
                      style={{ backgroundColor: color, borderWidth: selected ? 2 : 0, borderColor: '#ffffff' }}
                    >
                      {selected && <Check size={13} color="#121212" strokeWidth={3} />}
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View className="rounded-2xl bg-onyx-2 border border-white/10 p-4">
              <Text className="text-white/80 text-sm font-semibold mb-4">Your Details</Text>
              <View className="flex flex-col gap-3">
                <Field label="Full Name" value={name} onChangeText={setName} placeholder="e.g. Marcus Reid" />
                <Field label="Academy / Business Name" value={academyName} onChangeText={setAcademyName} placeholder="e.g. Apex Performance Academy" />
                <Field label="Email" keyboardType="email-address" value={email} onChangeText={setEmail} placeholder="e.g. you@academy.com" />
                <Field label="Phone" keyboardType="phone-pad" value={phone} onChangeText={setPhone} placeholder="e.g. 9876543210" />
                <Field label="Postal Code" keyboardType="numeric" value={postalCode} onChangeText={setPostalCode} placeholder="e.g. 400001" />
                <Field label="Bio (optional)" value={bio} onChangeText={setBio} placeholder="What you teach, experience, etc." />
              </View>
            </View>

            <View className="rounded-2xl bg-onyx-2 border border-white/10 p-4">
              <TitleTagsEditor tags={titleTags} onChange={setTitleTags} />
            </View>

            <View className="rounded-xl bg-onyx-3 border border-white/10 p-3">
              <Text className="text-white/40 text-[11px] leading-relaxed">
                Your registration will be reviewed before you can start using the app. Certification photos can be
                added from your Tutor Profile once approved.
              </Text>
            </View>

            {!!error && (
              <View className="rounded-xl bg-crimson/10 border border-crimson/30 px-4 py-3">
                <Text className="text-crimson text-xs font-medium">{error}</Text>
              </View>
            )}

            <Pressable
              onPress={handleSubmit}
              disabled={submitting}
              className="w-full bg-lime py-3.5 rounded-xl items-center"
              style={{ opacity: submitting ? 0.6 : 1 }}
            >
              <Text className="text-onyx font-semibold text-sm">{submitting ? 'Saving…' : 'Complete Registration'}</Text>
            </Pressable>

            {onLoadDemoData && (
              <Pressable onPress={onLoadDemoData} className="w-full py-2 items-center">
                <Text className="text-white/25 text-[11px]">Load sample data instead (dev/testing only)</Text>
              </Pressable>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Animated.View>
  );
}

function Field({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = 'default',
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  keyboardType?: 'default' | 'numeric' | 'email-address' | 'phone-pad';
}) {
  return (
    <View>
      <Text className="text-white/50 text-[11px] font-medium mb-1.5">{label}</Text>
      <TextInput
        keyboardType={keyboardType}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="rgba(255,255,255,0.25)"
        className="w-full bg-onyx-3 border border-white/10 rounded-xl p-3 text-sm text-white"
      />
    </View>
  );
}

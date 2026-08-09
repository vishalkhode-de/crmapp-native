import Animated, { FadeOut } from 'react-native-reanimated';
import { View, Text, TextInput, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { useState } from 'react';
import { ArrowLeft, MapPin, Mail, Phone, Save } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '@/data/store';
import { Avatar } from '@/components/ui/Avatar';
import { Pressable } from '@/components/ui/Pressable';
import { TitleTagsEditor } from '@/components/ui/TitleTagsEditor';
import { CertificationImagesEditor } from '@/components/ui/CertificationImagesEditor';
import { isNonEmpty, isValidEmail, isValidIndianPhone, isValidIndianPostalCode } from '@/utils/validation';

interface TutorProfileProps {
  onClose: () => void;
}

export function TutorProfile({ onClose }: TutorProfileProps) {
  const { db, currentTutorId, updateTutorProfile, addCertificationImage, removeCertificationImage } = useStore();
  const insets = useSafeAreaInsets();
  const tutor = db.tutors.find((t) => t.id === currentTutorId);

  const [name, setName] = useState(tutor?.name ?? '');
  const [academyName, setAcademyName] = useState(tutor?.academy_name ?? '');
  const [email, setEmail] = useState(tutor?.email ?? '');
  const [phone, setPhone] = useState(tutor?.phone ?? '');
  const [postalCode, setPostalCode] = useState(tutor?.postal_code ?? '');
  const [bio, setBio] = useState(tutor?.bio ?? '');
  const [titleTags, setTitleTags] = useState(tutor?.title_tags ?? []);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  if (!tutor) return null;

  const handleSave = async () => {
    if (!isNonEmpty(name)) return setError('Please enter your name.');
    if (!isNonEmpty(academyName)) return setError('Please enter your academy or business name.');
    if (!isValidEmail(email)) return setError('Please enter a valid email address.');
    if (!isValidIndianPhone(phone)) return setError('Please enter a valid 10-digit phone number.');
    if (!isValidIndianPostalCode(postalCode)) return setError('Please enter a valid 6-digit postal code.');

    setError('');
    setSaving(true);
    try {
      await updateTutorProfile(tutor.id, {
        name: name.trim(),
        academy_name: academyName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        postal_code: postalCode.trim(),
        bio: bio.trim() || undefined,
        title_tags: titleTags,
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch {
      setError('Could not save changes. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Animated.View exiting={FadeOut} className="absolute inset-0 z-50 bg-onyx flex flex-col">
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View className="px-5 pb-5 flex flex-row items-center gap-3" style={{ paddingTop: insets.top + 12 }}>
          <Pressable
            onPress={onClose}
            className="h-10 w-10 rounded-full bg-onyx-2 border border-white/10 flex flex-row items-center justify-center"
          >
            <ArrowLeft size={18} color="white" />
          </Pressable>
          <View>
            <Text className="font-display text-xl font-bold text-white">Tutor Profile</Text>
            <Text className="text-white/40 text-xs mt-0.5">Visible to parents once Community search is live</Text>
          </View>
        </View>

        <ScrollView className="flex-1 px-5 pb-10" showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          <View className="flex flex-col gap-4 pb-12">
            <View className="rounded-2xl bg-onyx-2 border border-white/10 p-5 items-center">
              <Avatar name={name || tutor.name} color={tutor.avatar_color} size={72} />
              <Text className="text-white text-sm font-semibold mt-3">{name || tutor.name}</Text>
              <Text className="text-white/30 text-[11px]">{academyName || tutor.academy_name}</Text>
            </View>

            <View className="rounded-2xl bg-onyx-2 border border-white/10 p-4">
              <Text className="text-white/80 text-sm font-semibold mb-4">Details</Text>
              <View className="flex flex-col gap-3">
                <Field label="Full Name" value={name} onChangeText={setName} />
                <Field label="Academy / Business Name" value={academyName} onChangeText={setAcademyName} />
                <Field label="Email" keyboardType="email-address" icon={<Mail size={13} color="rgba(255,255,255,0.4)" />} value={email} onChangeText={setEmail} />
                <Field label="Phone" keyboardType="phone-pad" icon={<Phone size={13} color="rgba(255,255,255,0.4)" />} value={phone} onChangeText={setPhone} />
                <Field label="Postal Code" keyboardType="numeric" icon={<MapPin size={13} color="rgba(255,255,255,0.4)" />} value={postalCode} onChangeText={setPostalCode} />
                <Field label="Bio" value={bio} onChangeText={setBio} placeholder="What you teach, experience, etc." />
              </View>
            </View>

            <View className="rounded-2xl bg-onyx-2 border border-white/10 p-4">
              <TitleTagsEditor tags={titleTags} onChange={setTitleTags} />
            </View>

            <View className="rounded-2xl bg-onyx-2 border border-white/10 p-4">
              <CertificationImagesEditor
                images={tutor.certification_image_uris}
                onAdd={(uri) => addCertificationImage(tutor.id, uri)}
                onRemove={(uri) => removeCertificationImage(tutor.id, uri)}
              />
            </View>

            {!!error && (
              <View className="rounded-xl bg-crimson/10 border border-crimson/30 px-4 py-3">
                <Text className="text-crimson text-xs font-medium">{error}</Text>
              </View>
            )}

            <Pressable
              onPress={handleSave}
              disabled={saving}
              className="w-full bg-lime py-3.5 rounded-xl flex flex-row items-center justify-center gap-2"
              style={{ opacity: saving ? 0.6 : 1 }}
            >
              <Save size={16} color="#121212" />
              <Text className="text-onyx font-semibold text-sm">{saved ? 'Saved!' : saving ? 'Saving…' : 'Save Changes'}</Text>
            </Pressable>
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
  icon,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  keyboardType?: 'default' | 'numeric' | 'email-address' | 'phone-pad';
  icon?: React.ReactNode;
}) {
  return (
    <View>
      <View className="flex flex-row items-center gap-1.5 mb-1.5">
        {icon}
        <Text className="text-white/50 text-[11px] font-medium">{label}</Text>
      </View>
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

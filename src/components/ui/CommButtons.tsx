import { Phone, MessageCircle } from 'lucide-react-native';
import { Pressable } from '@/components/ui/Pressable';
import type { Student, Tutor } from '@/data/mockDB';
import { Alert, Linking, View } from 'react-native';

interface CommButtonsProps {
  student: Student;
  tutor: Tutor;
  context?: 'session' | 'fee';
  size?: number;
}

export function CommButtons({ student, tutor, context = 'session', size = 32 }: CommButtonsProps) {
  // Reminders go to whoever pays/decides — the guardian — falling back to the
  // student's own number only if a guardian number was genuinely never captured.
  const contactPhone = student.guardian_phone || student.phone;
  const rawPhone = contactPhone.replace(/[\s+]/g, '');

  const waMessage =
    context === 'fee'
      ? `Hi, this is ${tutor.name} regarding ${student.name}'s pending fee payment. Please clear it at your earliest convenience. Thank you!`
      : `Hi, this is ${tutor.name} with a reminder about ${student.name}'s upcoming training session. See you soon!`;

  const waUrl = `whatsapp://send?phone=${encodeURIComponent(rawPhone)}&text=${encodeURIComponent(waMessage)}`;
  const telUrl = `tel:${encodeURIComponent(contactPhone.replace(/\s/g, ''))}`;

  const handlePress = async (url: string, appLabel: string) => {
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert(`${appLabel} unavailable`, `Could not open ${appLabel} on this device.`);
      }
    } catch {
      Alert.alert(`${appLabel} unavailable`, `Could not open ${appLabel} on this device.`);
    }
  };

  return (
    <View className="flex-row items-center gap-1.5 shrink-0">
      <Pressable
        onPress={() => handlePress(telUrl, 'Phone')}
        className="items-center justify-center rounded-full bg-onyx-3 border border-white/10"
        style={{ width: size, height: size }}
      >
        <Phone size={14} color="#00e5ff" />
      </Pressable>
      <Pressable
        onPress={() => handlePress(waUrl, 'WhatsApp')}
        className="items-center justify-center rounded-full bg-onyx-3 border border-white/10"
        style={{ width: size, height: size }}
      >
        <MessageCircle size={14} color="#ccff00" />
      </Pressable>
    </View>
  );
}

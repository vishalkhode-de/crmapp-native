import { Phone, MessageCircle } from 'lucide-react-native';
import { Pressable } from '@/components/ui/Pressable';
import type { Student, Coach } from '@/data/mockDB';
import { Linking, View } from 'react-native';

interface CommButtonsProps {
  student: Student;
  coach: Coach;
  context?: 'session' | 'fee';
  size?: number;
}

export function CommButtons({ student, coach, context = 'session', size = 32 }: CommButtonsProps) {
  const rawPhone = student.phone.replace(/[\s+]/g, '');
  const coachName = coach.name.replace('Coach ', '');

  const waMessage =
    context === 'fee'
      ? `Hi ${student.name}, this is Coach ${coachName}. Just a reminder regarding your pending fee payment. Please clear it at your earliest convenience. Thank you!`
      : `Hi ${student.name}, this is Coach ${coachName}. Just a reminder regarding your upcoming training session. See you soon!`;

  const waUrl = `whatsapp://send?phone=${rawPhone}&text=${encodeURIComponent(waMessage)}`;
  const telUrl = `tel:${student.phone.replace(/\s/g, '')}`;

  const handlePress = async (url: string) => {
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      }
    } catch (error) {
      console.log('Cannot open URL', url);
    }
  };

  return (
    <View className="flex-row items-center gap-1.5 shrink-0">
      <Pressable
        onPress={() => handlePress(telUrl)}
        className="items-center justify-center rounded-full bg-slate-700 border border-white/10"
        style={{ width: size, height: size }}
      >
        <Phone size={14} color="#00e5ff" />
      </Pressable>
      <Pressable
        onPress={() => handlePress(waUrl)}
        className="items-center justify-center rounded-full bg-slate-700 border border-white/10"
        style={{ width: size, height: size }}
      >
        <MessageCircle size={14} color="#ccff00" />
      </Pressable>
    </View>
  );
}

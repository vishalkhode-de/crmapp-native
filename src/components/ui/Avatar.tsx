import { View, Text } from 'react-native';

interface AvatarProps {
  name: string;
  color: string;
  size?: number;
}

export function Avatar({ name, color, size = 40 }: AvatarProps) {
  const initials = name
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <View
      className="items-center justify-center rounded-full shrink-0"
      style={{
        width: size,
        height: size,
        backgroundColor: `${color}22`,
        borderWidth: 1,
        borderColor: `${color}44`,
      }}
    >
      <Text
        style={{
          color,
          fontSize: size * 0.36,
          fontWeight: '600',
        }}
      >
        {initials}
      </Text>
    </View>
  );
}

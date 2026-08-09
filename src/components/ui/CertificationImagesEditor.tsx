import { View, Text, Image, ActivityIndicator, Alert } from 'react-native';
import { useState } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { X, ImagePlus } from 'lucide-react-native';
import { Pressable } from '@/components/ui/Pressable';

const MAX_IMAGES = 3;

interface CertificationImagesEditorProps {
  images: string[];
  onAdd: (localUri: string) => Promise<void>;
  onRemove: (uri: string) => Promise<void>;
}

/** Up to 3 certification/credential photos, picked from the gallery and compressed by the caller (see repository.saveTutorCertificationImage) before being added here. */
export function CertificationImagesEditor({ images, onAdd, onRemove }: CertificationImagesEditorProps) {
  const [busy, setBusy] = useState(false);

  const handleAdd = async () => {
    if (images.length >= MAX_IMAGES || busy) return;

    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission needed', 'Photo library access is needed to add certification images.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 1,
      allowsEditing: true,
    });
    if (result.canceled || !result.assets?.[0]) return;

    setBusy(true);
    try {
      await onAdd(result.assets[0].uri);
    } catch {
      Alert.alert('Could not add photo', 'Something went wrong saving that image. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <View>
      <View className="flex flex-row items-center justify-between mb-2">
        <Text className="text-white/60 text-xs font-medium">Certification Photos</Text>
        <Text className="text-white/25 text-[10px]">{images.length}/{MAX_IMAGES}</Text>
      </View>
      <View className="flex flex-row gap-2">
        {images.map((uri) => (
          <View key={uri} className="relative h-20 w-20 rounded-xl overflow-hidden bg-onyx-3">
            <Image source={{ uri }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
            <Pressable
              onPress={() => onRemove(uri)}
              className="absolute top-1 right-1 h-5 w-5 rounded-full bg-black/60 items-center justify-center"
            >
              <X size={11} color="#fff" />
            </Pressable>
          </View>
        ))}
        {images.length < MAX_IMAGES && (
          <Pressable
            onPress={handleAdd}
            disabled={busy}
            className="h-20 w-20 rounded-xl bg-onyx-3 border border-dashed border-white/20 items-center justify-center"
          >
            {busy ? (
              <ActivityIndicator color="#ccff00" size="small" />
            ) : (
              <ImagePlus size={18} color="rgba(255,255,255,0.4)" />
            )}
          </Pressable>
        )}
      </View>
      <Text className="text-white/25 text-[10px] mt-1.5">
        Compressed automatically to keep storage small. Gallery photos only.
      </Text>
    </View>
  );
}

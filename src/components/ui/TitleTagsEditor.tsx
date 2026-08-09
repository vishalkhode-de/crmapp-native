import { View, Text, TextInput } from 'react-native';
import { useState } from 'react';
import { Plus, X } from 'lucide-react-native';
import { Pressable } from '@/components/ui/Pressable';

const MAX_TAGS = 5;
const MAX_TAG_LENGTH = 40;

interface TitleTagsEditorProps {
  tags: string[];
  onChange: (tags: string[]) => void;
}

/** Self-declared credential/achievement chips shown on Community cards, e.g. "State finalist". Unverified claims — the separate `verified` badge is admin-controlled. */
export function TitleTagsEditor({ tags, onChange }: TitleTagsEditorProps) {
  const [draft, setDraft] = useState('');

  const addTag = () => {
    const trimmed = draft.trim().slice(0, MAX_TAG_LENGTH);
    if (!trimmed || tags.length >= MAX_TAGS || tags.includes(trimmed)) return;
    onChange([...tags, trimmed]);
    setDraft('');
  };

  const removeTag = (tag: string) => onChange(tags.filter((t) => t !== tag));

  return (
    <View>
      <View className="flex flex-row items-center justify-between mb-2">
        <Text className="text-white/60 text-xs font-medium">Title Tags</Text>
        <Text className="text-white/25 text-[10px]">{tags.length}/{MAX_TAGS}</Text>
      </View>

      {tags.length > 0 && (
        <View className="flex flex-row flex-wrap gap-2 mb-2">
          {tags.map((tag) => (
            <View key={tag} className="flex flex-row items-center gap-1.5 pl-3 pr-2 py-1.5 rounded-full bg-lime/10 border border-lime/25">
              <Text className="text-lime text-xs font-medium">{tag}</Text>
              <Pressable onPress={() => removeTag(tag)} className="h-4 w-4 items-center justify-center">
                <X size={11} color="#ccff00" />
              </Pressable>
            </View>
          ))}
        </View>
      )}

      {tags.length < MAX_TAGS && (
        <View className="flex flex-row items-center gap-2">
          <TextInput
            value={draft}
            onChangeText={setDraft}
            onSubmitEditing={addTag}
            placeholder="e.g. State finalist, 8+ years experience"
            placeholderTextColor="rgba(255,255,255,0.25)"
            maxLength={MAX_TAG_LENGTH}
            className="flex-1 bg-onyx-3 border border-white/10 rounded-xl p-3 text-sm text-white"
          />
          <Pressable
            onPress={addTag}
            className="h-11 w-11 rounded-xl bg-onyx-3 border border-white/10 items-center justify-center"
          >
            <Plus size={16} color="rgba(255,255,255,0.6)" />
          </Pressable>
        </View>
      )}
      <Text className="text-white/25 text-[10px] mt-1.5">
        Self-declared — shown on your Community card. The separate "Verified" badge is set by an admin.
      </Text>
    </View>
  );
}

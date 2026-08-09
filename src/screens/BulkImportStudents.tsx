import Animated, { FadeOut } from 'react-native-reanimated';
import { View, Text, TextInput, ScrollView, KeyboardAvoidingView, Platform, Share } from 'react-native';
import { useMemo, useState } from 'react';
import { ArrowLeft, Check, AlertTriangle, FileDown, Users } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '@/data/store';
import { getTutorBatches, getTutorStudents } from '@/data/mockDB';
import { Pressable } from '@/components/ui/Pressable';
import { parseStudentImportText, STUDENT_IMPORT_TEMPLATE, type StudentImportResult } from '@/utils/studentImport';

interface BulkImportStudentsProps {
  onClose: () => void;
  onImported: () => void;
}

export function BulkImportStudents({ onClose, onImported }: BulkImportStudentsProps) {
  const { db, currentTutorId, addStudentsBulk } = useStore();
  const insets = useSafeAreaInsets();

  const batches = getTutorBatches(db, currentTutorId);
  const [batchId, setBatchId] = useState('');
  const [text, setText] = useState('');
  const [result, setResult] = useState<StudentImportResult | null>(null);
  const [error, setError] = useState('');
  const [importing, setImporting] = useState(false);

  const selectedBatch = batches.find((b) => b.id === batchId);
  const activeEnrolled = useMemo(
    () => (batchId ? getTutorStudents(db, currentTutorId).filter((s) => s.batch_id === batchId && s.status === 'active').length : 0),
    [db, currentTutorId, batchId]
  );

  const handlePreview = () => {
    setError('');
    if (!batchId) return setError('Select a batch first.');
    if (!text.trim()) return setError('Paste your student list first.');
    setResult(parseStudentImportText(text));
  };

  const handleShareTemplate = () => {
    Share.share({ message: STUDENT_IMPORT_TEMPLATE });
  };

  const handleImport = async () => {
    if (!result || result.valid.length === 0 || !selectedBatch) return;
    const remainingCapacity = selectedBatch.capacity - activeEnrolled;
    if (result.valid.length > remainingCapacity) {
      setError(
        `${result.valid.length} valid students won't fit — this batch has room for ${remainingCapacity} more (capacity ${selectedBatch.capacity}, ${activeEnrolled} already active). Increase capacity or split the list.`
      );
      return;
    }
    setError('');
    setImporting(true);
    try {
      await addStudentsBulk(batchId, result.valid);
      onImported();
    } catch {
      setError('Something went wrong importing these students. Please try again.');
    } finally {
      setImporting(false);
    }
  };

  return (
    <Animated.View exiting={FadeOut} className="absolute inset-0 z-50 bg-onyx flex flex-col">
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View className="px-5 pb-5 flex flex-row items-center gap-3" style={{ paddingTop: insets.top + 12 }}>
          <Pressable
            onPress={onClose}
            className="h-10 w-10 rounded-full bg-onyx-2 border border-white/10 items-center justify-center"
          >
            <ArrowLeft size={18} color="white" />
          </Pressable>
          <View>
            <Text className="font-display text-xl font-bold text-white">Import Students</Text>
            <Text className="text-white/40 text-xs mt-0.5">Paste a class list instead of adding one by one</Text>
          </View>
        </View>

        <ScrollView className="flex-1 px-5 pb-10" showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          <View className="flex flex-col gap-4 pb-12">
            <View className="rounded-2xl bg-onyx-2 border border-white/10 p-4">
              <Text className="text-white/80 text-sm font-semibold mb-3">1. Target Batch</Text>
              <View className="flex flex-row flex-wrap gap-2">
                {batches.map((b) => {
                  const selected = batchId === b.id;
                  return (
                    <Pressable
                      key={b.id}
                      onPress={() => {
                        setBatchId(b.id);
                        setResult(null);
                        setError('');
                      }}
                      className="px-3 py-1.5 rounded-full"
                      style={{
                        backgroundColor: selected ? `${b.color}22` : '#222',
                        borderWidth: 1,
                        borderColor: selected ? `${b.color}44` : '#2a2a2a',
                      }}
                    >
                      <Text style={{ color: selected ? b.color : '#6a6a6a', fontSize: 12, fontWeight: '500' }}>
                        {b.sport_type} · {b.title}
                      </Text>
                    </Pressable>
                  );
                })}
                {batches.length === 0 && <Text className="text-white/30 text-xs">Create a batch first.</Text>}
              </View>
              {selectedBatch && (
                <Text className="text-white/30 text-[11px] mt-2">
                  {activeEnrolled}/{selectedBatch.capacity} currently enrolled · room for {Math.max(0, selectedBatch.capacity - activeEnrolled)} more
                </Text>
              )}
            </View>

            <View className="rounded-2xl bg-onyx-2 border border-white/10 p-4">
              <View className="flex flex-row items-center justify-between mb-3">
                <Text className="text-white/80 text-sm font-semibold">2. Paste Student List</Text>
                <Pressable onPress={handleShareTemplate} className="flex flex-row items-center gap-1">
                  <FileDown size={12} color="#00e5ff" />
                  <Text className="text-cyan text-[11px] font-semibold">Get format</Text>
                </Pressable>
              </View>
              <Text className="text-white/30 text-[10px] mb-2">
                One student per line: Name, Age, Phone, Guardian, Guardian Phone — copy straight from a spreadsheet or type it out.
              </Text>
              <TextInput
                value={text}
                onChangeText={(v) => {
                  setText(v);
                  setResult(null);
                }}
                multiline
                numberOfLines={8}
                placeholder={'Rahul Sharma, 14, 9876543210, Priya Sharma, 9876500000\nAnanya Iyer, 11, 9123456780, Kabir Iyer, 9123400000'}
                placeholderTextColor="rgba(255,255,255,0.2)"
                className="w-full bg-onyx-3 border border-white/10 rounded-xl p-3 text-xs text-white"
                style={{ minHeight: 140, textAlignVertical: 'top' }}
              />
              <Pressable onPress={handlePreview} className="w-full bg-onyx-3 border border-white/10 py-3 rounded-xl mt-3">
                <Text className="text-white/80 font-semibold text-center text-sm">Preview</Text>
              </Pressable>
            </View>

            {result && (
              <View className="rounded-2xl bg-onyx-2 border border-white/10 p-4">
                <View className="flex flex-row items-center gap-4 mb-3">
                  <View className="flex flex-row items-center gap-1.5">
                    <Check size={14} color="#ccff00" />
                    <Text className="text-lime text-xs font-semibold">{result.valid.length} ready</Text>
                  </View>
                  {result.errors.length > 0 && (
                    <View className="flex flex-row items-center gap-1.5">
                      <AlertTriangle size={14} color="#ff4d4d" />
                      <Text className="text-crimson text-xs font-semibold">{result.errors.length} need fixing</Text>
                    </View>
                  )}
                </View>

                {result.valid.length > 0 && (
                  <View className="flex flex-col gap-1.5 mb-3">
                    {result.valid.slice(0, 8).map((r) => (
                      <View key={r.line} className="flex flex-row items-center gap-2">
                        <Users size={11} color="rgba(255,255,255,0.3)" />
                        <Text className="text-white/60 text-[11px]" numberOfLines={1}>
                          Line {r.line}: {r.name} · Age {r.age}
                        </Text>
                      </View>
                    ))}
                    {result.valid.length > 8 && (
                      <Text className="text-white/30 text-[11px]">+{result.valid.length - 8} more</Text>
                    )}
                  </View>
                )}

                {result.errors.length > 0 && (
                  <View className="flex flex-col gap-1.5 border-t border-white/5 pt-3">
                    {result.errors.map((e) => (
                      <Text key={e.line} className="text-crimson/80 text-[11px]" numberOfLines={2}>
                        Line {e.line}: {e.reason}
                      </Text>
                    ))}
                    <Text className="text-white/25 text-[10px] mt-1">
                      Fix these lines in your source list and paste again — valid lines below can still be imported now.
                    </Text>
                  </View>
                )}
              </View>
            )}

            {!!error && (
              <View className="rounded-xl bg-crimson/10 border border-crimson/30 px-4 py-3">
                <Text className="text-crimson text-xs font-medium">{error}</Text>
              </View>
            )}

            <Pressable
              onPress={handleImport}
              disabled={!result || result.valid.length === 0 || importing}
              className="w-full bg-lime py-3.5 rounded-xl"
              style={{ opacity: !result || result.valid.length === 0 || importing ? 0.4 : 1 }}
            >
              <Text className="text-onyx font-semibold text-center text-sm">
                {importing ? 'Importing…' : result ? `Import ${result.valid.length} Students` : 'Import'}
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Animated.View>
  );
}

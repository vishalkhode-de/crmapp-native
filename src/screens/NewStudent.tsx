import Animated, { FadeIn, FadeOut, SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { View, Text, TextInput, ScrollView } from 'react-native';
import { ArrowLeft, Check, UserPlus } from 'lucide-react-native';
import { useState } from 'react';
import { useStore } from '@/data/store';
import { getCoachBatches } from '@/data/mockDB';
import { Avatar } from '@/components/ui/Avatar';
import { Pressable } from '@/components/ui/Pressable';

interface NewStudentProps {
  onClose: () => void;
  onCreated: () => void;
}

const avatarColors = [
  '#ccff00',
  '#00e5ff',
  '#ff4d9d',
  '#ffb020',
  '#7c5cff',
  '#00d4a8',
  '#ff6b3d',
  '#3d9eff',
];

export function NewStudent({
  onClose,
  onCreated,
}: NewStudentProps) {
  const {
    db,
    currentCoachId,
    addStudent,
  } = useStore();

  const batches = getCoachBatches(
    db,
    currentCoachId
  );

  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [guardian, setGuardian] = useState('');
  const [batchId, setBatchId] = useState('');
  const [joinedDate, setJoinedDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [avatarColor, setAvatarColor] =
    useState(avatarColors[0]);

  const [error, setError] = useState('');

  const selectedBatch = batches.find(
    (b) => b.id === batchId
  );

  const handleSubmit = () => {
    setError('');

    const trimmedName = name.trim();
    const numericAge = Number(age);

    if (!trimmedName) {
      setError('Please enter the student name.');
      return;
    }

    if (!age || numericAge <= 0) {
      setError('Please enter a valid age.');
      return;
    }

    if (!batchId) {
      setError('Please select a batch.');
      return;
    }

    if (!joinedDate) {
      setError('Please select the joining date.');
      return;
    }

    const enrolledCount = db.students.filter(
      (student) => student.batch_id === batchId
    ).length;

    if (
      selectedBatch &&
      enrolledCount >= selectedBatch.capacity
    ) {
      setError(
        'This batch is already at full capacity.'
      );
      return;
    }

    addStudent(
      trimmedName,
      numericAge,
      phone.trim(),
      email.trim(),
      guardian.trim(),
      batchId,
      joinedDate,
      avatarColor
    );

    onCreated();
  };

  return (
    <Animated.View
      exiting={FadeOut}
      className="absolute inset-0 z-50 bg-onyx flex flex-col"
    >
      {/* Header */}
      <View className="px-5 pt-12 pb-5 flex flex-row items-center gap-3">
        <Pressable
          onPress={onClose}
          className="h-10 w-10 rounded-full bg-onyx-2 border border-white/10 flex flex-row items-center justify-center"
        >
          <ArrowLeft
            size={18}
            color="white"
          />
        </Pressable>

        <View>
          <Text className="font-display text-xl font-bold text-white">
            Add Student
          </Text>
          <Text className="text-white/40 text-xs mt-0.5">
            Create a new student profile
          </Text>
        </View>
      </View>

      <ScrollView className="flex-1 px-5 pb-10" showsVerticalScrollIndicator={false}>
        <View className="flex flex-col gap-4 pb-12">
          {/* Profile preview */}
          <View className="rounded-2xl bg-onyx-2 border border-white/10 p-5 flex flex-col items-center">
            <Avatar
              name={name || 'New Student'}
              color={avatarColor}
              size={72}
            />

            <Text className="text-white text-sm font-semibold mt-3">
              {name || 'New Student'}
            </Text>

            <Text className="text-white/30 text-[11px]">
              {selectedBatch?.title ||
                'Select a batch below'}
            </Text>

            <View className="flex flex-row items-center gap-2 mt-4">
              {avatarColors.map((color) => {
                const selected =
                  avatarColor === color;

                return (
                  <Pressable
                    key={color}
                    onPress={() =>
                      setAvatarColor(color)
                    }
                    className="h-7 w-7 rounded-full flex flex-row items-center justify-center"
                    style={{
                      backgroundColor: color,
                      borderWidth: selected ? 2 : 0,
                      borderColor: '#ffffff',
                    }}
                  >
                    {selected && (
                      <Check
                        size={13}
                        color="#121212"
                        strokeWidth={3}
                      />
                    )}
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Basic information */}
          <View className="rounded-2xl bg-onyx-2 border border-white/10 p-4">
            <Text className="text-white/80 text-sm font-semibold mb-4">
              Student Information
            </Text>

            <View className="flex flex-col gap-3">
              <Field
                label="Full Name"
                value={name}
                onChangeText={setName}
                placeholder="e.g. Rahul Sharma"
              />

              <Field
                label="Age"
                keyboardType="numeric"
                value={age}
                onChangeText={setAge}
                placeholder="e.g. 16"
              />

              <Field
                label="Phone"
                keyboardType="phone-pad"
                value={phone}
                onChangeText={setPhone}
                placeholder="e.g. 9876543210"
              />

              <Field
                label="Email"
                keyboardType="email-address"
                value={email}
                onChangeText={setEmail}
                placeholder="e.g. rahul@email.com"
              />

              <Field
                label="Guardian"
                value={guardian}
                onChangeText={setGuardian}
                placeholder="e.g. Priya Sharma"
              />

              <Field
                label="Joined Date"
                value={joinedDate}
                onChangeText={setJoinedDate}
                placeholder="YYYY-MM-DD"
              />
            </View>
          </View>

          {/* Batch selection */}
          <View className="rounded-2xl bg-onyx-2 border border-white/10 p-4">
            <View className="flex flex-row items-center justify-between mb-3">
              <View>
                <Text className="text-white/80 text-sm font-semibold">
                  Assign Batch
                </Text>
                <Text className="text-white/30 text-[10px] mt-0.5">
                  Choose the student's active program
                </Text>
              </View>

              <Text className="text-white/30 text-[10px]">
                {batches.length} available
              </Text>
            </View>

            <View className="flex flex-col gap-2">
              {batches.map((batch) => {
                const selected =
                  batchId === batch.id;

                const enrolledCount =
                  db.students.filter(
                    (student) =>
                      student.batch_id === batch.id
                  ).length;

                const isFull =
                  enrolledCount >= batch.capacity;

                return (
                  <Pressable
                    key={batch.id}
                    onPress={() => {
                      if (!isFull) {
                        setBatchId(batch.id);
                        setError('');
                      }
                    }}
                    className="w-full flex flex-row items-center gap-3 rounded-xl p-3"
                    style={{
                      backgroundColor: selected
                        ? `${batch.color}15`
                        : '#1a1a1a',
                      borderWidth: 1,
                      borderColor: selected
                        ? `${batch.color}44`
                        : '#2a2a2a',
                      opacity: isFull ? 0.45 : 1,
                    }}
                  >
                    <View
                      className="h-10 w-10 rounded-xl flex flex-row items-center justify-center"
                      style={{
                        backgroundColor: `${batch.color}1a`,
                        borderWidth: 1,
                        borderColor: `${batch.color}33`,
                      }}
                    >
                      <Text style={{ color: batch.color, fontSize: 14, fontWeight: '600' }}>
                        {batch.sport_type.slice(0, 2)}
                      </Text>
                    </View>

                    <View className="flex-1 min-w-0">
                      <Text className="text-white text-sm font-semibold truncate">
                        {batch.title}
                      </Text>

                      <Text className="text-white/40 text-[11px] mt-0.5">
                        {batch.schedule_time} ·{' '}
                        {batch.schedule_days}
                      </Text>

                      <Text
                        className="text-[10px] mt-1"
                        style={{
                          color: isFull
                            ? '#ff4d4d'
                            : batch.color,
                        }}
                      >
                        {enrolledCount}/{batch.capacity} students
                        {isFull && ' · Full'}
                      </Text>
                    </View>

                    {selected && (
                      <View
                        className="h-7 w-7 rounded-full flex flex-row items-center justify-center"
                        style={{
                          backgroundColor: batch.color,
                        }}
                      >
                        <Check
                          size={14}
                          color="#121212"
                          strokeWidth={3}
                        />
                      </View>
                    )}
                  </Pressable>
                );
              })}
            </View>

            {batches.length === 0 && (
              <View className="rounded-xl bg-onyx-3 border border-white/10 p-4">
                <Text className="text-white/40 text-xs text-center">
                  No batches available.
                </Text>
                <Text className="text-white/20 text-[10px] mt-1 text-center">
                  Create a batch before adding students.
                </Text>
              </View>
            )}
          </View>

          {/* Error */}
          {!!error && (
            <View className="rounded-xl bg-crimson/10 border border-crimson/30 px-4 py-3">
              <Text className="text-crimson text-xs font-medium">
                {error}
              </Text>
            </View>
          )}

          {/* Submit */}
          <Pressable
            onPress={handleSubmit}
            className="w-full bg-lime py-3.5 rounded-xl flex flex-row items-center justify-center gap-2"
          >
            <UserPlus size={17} color="#121212" />
            <Text className="text-onyx font-semibold text-sm">Add Student</Text>
          </Pressable>

          <Pressable
            onPress={onClose}
            className="w-full py-2.5"
          >
            <Text className="text-white/40 text-xs text-center">Cancel</Text>
          </Pressable>
        </View>
      </ScrollView>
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
      <Text className="text-white/50 text-[11px] font-medium mb-1.5">
        {label}
      </Text>

      <TextInput
        keyboardType={keyboardType}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="rgba(255,255,255,0.25)"
        className="w-full bg-onyx-3 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none"
      />
    </View>
  );
}

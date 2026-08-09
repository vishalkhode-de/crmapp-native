import Animated, { FadeIn, FadeOut, SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { View, Text, TextInput, ScrollView } from 'react-native';
import { useEffect, useMemo, useState } from 'react';
import {
  Search,
  ArrowDownUp,
  Check,
  ChevronDown,
} from 'lucide-react-native';
import { useStore } from '@/data/store';
import {
  getCoachBatches,
  getCoachStudents,
  type Student,
} from '@/data/mockDB';
import { Avatar } from '@/components/ui/Avatar';
import { Pressable } from '@/components/ui/Pressable';
import { Skeleton } from '@/components/ui/Skeleton';
import { CommButtons } from '@/components/ui/CommButtons';
import { Sheet } from '@/components/ui/Sheet';

interface StudentsLedgerProps {
  onOpenStudent: (student: Student) => void;
  onAddStudent: () => void;
}

type SortOption =
  | 'batch'
  | 'alphabetical'
  | 'roll'
  | 'joinedFirst'
  | 'joinedLast';

const stagger = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.04,
    },
  },
};

const fadeUp = {
  hidden: {
    opacity: 0,
    y: 10,
  },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.35,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
};

const sortOptions: {
  value: SortOption;
  label: string;
  description: string;
}[] = [
    {
      value: 'batch',
      label: 'Batch-wise',
      description: 'Group students by batch',
    },
    {
      value: 'alphabetical',
      label: 'Alphabetical',
      description: 'A → Z by student name',
    },
    {
      value: 'roll',
      label: 'Roll Number',
      description: 'Coming soon',
    },
    {
      value: 'joinedFirst',
      label: 'Date Joined — First',
      description: 'Oldest joined students first',
    },
    {
      value: 'joinedLast',
      label: 'Date Joined — Last',
      description: 'Newest joined students first',
    },
  ];

export function StudentsLedger({
  onOpenStudent,
  onAddStudent,
}: StudentsLedgerProps) {
  const { db, currentCoachId } = useStore();

  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [filterBatch, setFilterBatch] = useState('all');
  const [sortOpen, setSortOpen] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('alphabetical');

  useEffect(() => {
    setLoading(true);

    const t = setTimeout(() => {
      setLoading(false);
    }, 600);

    return () => clearTimeout(t);
  }, [currentCoachId]);

  const batches = getCoachBatches(db, currentCoachId);
  const students = getCoachStudents(db, currentCoachId);

  const filtered = useMemo(() => {
    const result = students.filter((student) => {
      const matchesQuery = student.name
        .toLowerCase()
        .includes(query.toLowerCase());

      const matchesBatch =
        filterBatch === 'all' ||
        student.batch_id === filterBatch;

      return matchesQuery && matchesBatch;
    });

    const sorted = [...result];

    switch (sortBy) {
      case 'batch':
        sorted.sort((a, b) => {
          const batchA =
            batches.find((batch) => batch.id === a.batch_id)?.title ?? '';

          const batchB =
            batches.find((batch) => batch.id === b.batch_id)?.title ?? '';

          return batchA.localeCompare(batchB);
        });
        break;

      case 'alphabetical':
        sorted.sort((a, b) =>
          a.name.localeCompare(b.name)
        );
        break;

      case 'roll':
        sorted.sort((a, b) =>
          a.id.localeCompare(b.id)
        );
        break;

      case 'joinedFirst':
        sorted.sort(
          (a, b) =>
            new Date(a.joined_date).getTime() -
            new Date(b.joined_date).getTime()
        );
        break;

      case 'joinedLast':
        sorted.sort(
          (a, b) =>
            new Date(b.joined_date).getTime() -
            new Date(a.joined_date).getTime()
        );
        break;

      default:
        break;
    }

    return sorted;
  }, [
    students,
    query,
    filterBatch,
    sortBy,
    batches,
  ]);

  const activeSort = sortOptions.find(
    (option) => option.value === sortBy
  );

  return (
    <ScrollView className="flex-1 bg-onyx px-5 pt-14 pb-32" showsVerticalScrollIndicator={false}>
      {/* Header */}
      <Animated.View
        entering={SlideInDown.duration(500)}
        className="mb-5 flex flex-row items-start justify-between"
      >
        <View>
          <Text className="font-display text-xl font-bold text-white">
            Student Ledger
          </Text>

          <Text className="text-white/40 text-xs mt-0.5">
            {students.length} total profiles
          </Text>
        </View>

        <Pressable
          onPress={onAddStudent}
          className="h-10 w-10 rounded-full bg-lime flex flex-row items-center justify-center shadow-lg shadow-lime/20"
        >
          <Text className="text-onyx text-2xl leading-none font-light">
            +
          </Text>
        </Pressable>
      </Animated.View>

      {/* Search + Sort */}
      <Animated.View
        entering={SlideInDown.duration(500)}
        className="mb-3 flex flex-row items-center gap-2"
      >
        <View className="flex flex-row items-center bg-onyx-2 border border-white/10 rounded-xl px-3.5 py-1 flex-1">
          <Search size={16} color="rgba(255,255,255,0.3)" />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search students..."
            placeholderTextColor="rgba(255,255,255,0.3)"
            className="flex-1 ml-2.5 py-3 text-sm text-white focus:outline-none"
          />
        </View>

        {/* Sort Trigger */}
        <View>
          <Pressable
            onPress={() => setSortOpen(true)}
            className="h-[46px] w-[46px] rounded-xl bg-onyx-2 border border-white/10 flex flex-row items-center justify-center relative"
          >
            <ArrowDownUp
              size={17}
              color={sortBy !== 'alphabetical' ? '#ccff00' : 'rgba(255,255,255,0.5)'}
            />

            {sortBy !== 'alphabetical' && (
              <View className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-lime border-2 border-onyx" />
            )}
          </Pressable>
        </View>
      </Animated.View>

      {/* Current sort indicator */}
      <Animated.View
        entering={SlideInDown.duration(500)}
        className="mb-3 flex flex-row items-center justify-between"
      >
        <Text className="text-white/30 text-[10px]">
          Sorted by
        </Text>

        <Text className="text-lime/70 text-[10px] font-medium">
          {activeSort?.label}
        </Text>
      </Animated.View>

      {/* Batch filter chips */}
      <Animated.View entering={SlideInDown.duration(500)} className="mb-4">
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="flex flex-row pb-1"
          contentContainerStyle={{ gap: 8 }}
        >
          <FilterChip
            label="All"
            active={filterBatch === 'all'}
            onPress={() => setFilterBatch('all')}
          />

          {batches.map((batch) => (
            <FilterChip
              key={batch.id}
              label={batch.sport_type}
              active={filterBatch === batch.id}
              color={batch.color}
              onPress={() => setFilterBatch(batch.id)}
            />
          ))}
        </ScrollView>
      </Animated.View>

      {/* Student List */}
      <View className="flex flex-col gap-2 pb-24">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => (
            <Skeleton
              key={i}
              className="h-16 w-full"
            />
          ))
          : filtered.map((student) => {
            const batch = batches.find(
              (b) => b.id === student.batch_id
            );

            return (
              <Animated.View
                key={student.id}
                entering={SlideInDown.duration(500)}
              >
                <Pressable
                  onPress={() => onOpenStudent(student)}
                  className="w-full flex flex-row items-center gap-3 rounded-2xl bg-onyx-2 border border-white/5 p-3"
                >
                  <Avatar
                    name={student.name}
                    color={student.avatar_color}
                    size={40}
                  />

                  <View className="flex-1 min-w-0">
                    <Text className="text-white text-sm font-semibold truncate">
                      {student.name}
                    </Text>

                    <Text className="text-white/40 text-xs mt-0.5">
                      {batch?.sport_type} · Age {student.age}
                    </Text>
                  </View>

                  <CommButtons
                    student={student}
                    coach={
                      db.coaches.find(
                        (c) => c.id === currentCoachId
                      )!
                    }
                    size={30}
                  />
                </Pressable>
              </Animated.View>
            );
          })}

        {!loading && filtered.length === 0 && (
          <View className="rounded-2xl bg-onyx-2 border border-white/10 p-8 flex flex-col items-center justify-center">
            <Search
              size={24}
              color="rgba(255,255,255,0.2)"
              className="mb-2"
            />

            <Text className="text-white/50 text-sm">
              No students found
            </Text>

            <Text className="text-white/20 text-[10px] mt-1">
              Try changing your search or filter
            </Text>
          </View>
        )}
      </View>

      {/* Sort Sheet Modal */}
      <Sheet open={sortOpen} onClose={() => setSortOpen(false)} title="Sort Students">
        <View className="flex flex-col gap-2">
          {sortOptions.map((option) => {
            const selected = sortBy === option.value;
            const disabled = option.value === 'roll';

            return (
              <Pressable
                key={option.value}
                disabled={disabled}
                onPress={() => {
                  if (disabled) return;
                  setSortBy(option.value);
                  setSortOpen(false);
                }}
                className="w-full flex flex-row items-center gap-3 rounded-xl p-3"
                style={{
                  opacity: disabled ? 0.4 : 1,
                  backgroundColor: selected
                    ? 'rgba(204,255,0,0.08)'
                    : 'transparent',
                }}
              >
                <View
                  className="h-8 w-8 rounded-lg flex flex-row items-center justify-center shrink-0"
                  style={{
                    backgroundColor: selected
                      ? 'rgba(204,255,0,0.12)'
                      : '#222',
                  }}
                >
                  {selected ? (
                    <Check
                      size={14}
                      color="#ccff00"
                    />
                  ) : (
                    <ChevronDown
                      size={14}
                      color="rgba(255,255,255,0.3)"
                    />
                  )}
                </View>

                <View className="flex-1">
                  <View className="flex flex-row items-center gap-2">
                    <Text
                      style={{
                        color: selected ? '#ccff00' : '#fff',
                        fontSize: 12,
                        fontWeight: '600',
                      }}
                    >
                      {option.label}
                    </Text>

                    {disabled && (
                      <Text className="text-[8px] uppercase tracking-wide text-white/25">
                        Soon
                      </Text>
                    )}
                  </View>

                  <Text className="text-white/30 text-[9px] mt-0.5">
                    {option.description}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      </Sheet>
    </ScrollView>
  );
}

function FilterChip({
  label,
  active,
  color,
  onPress,
}: {
  label: string;
  active: boolean;
  color?: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      className="px-3.5 py-1.5 rounded-full border shrink-0"
      style={{
        backgroundColor: active
          ? `${color ?? '#ccff00'}22`
          : '#1a1a1a',
        borderColor: active ? `${color ?? '#ccff00'}44` : '#2a2a2a',
      }}
    >
      <Text style={{ color: active ? color ?? '#ccff00' : '#6a6a6a', fontSize: 12, fontWeight: '500' }}>
        {label}
      </Text>
    </Pressable>
  );
}

// Edited batchesScreen.tsx
// Edited batchesScreen.tsx
// Edited batchesScreen.tsx


import Animated, { FadeIn, FadeOut, SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { View, Text, TextInput } from 'react-native';
import { useEffect, useMemo, useState } from 'react';
import {
  Clock,
  Users,
  ArrowLeft,
  Check,
  X,
  Plus,
  CalendarDays,
} from 'lucide-react-native';
import { useStore } from '@/data/store';
import {
  getBatchAbsenteeism,
  getCoachBatches,
  getCoachSports,
  getCoachStudents,
  getSportEmoji,
  type Batch,
} from '@/data/mockDB';
import { BarChart } from '@/components/ui/BarChart';
import { Avatar } from '@/components/ui/Avatar';
import { Pressable } from '@/components/ui/Pressable';
import { Skeleton } from '@/components/ui/Skeleton';
import { Sheet } from '@/components/ui/Sheet';

const stagger = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.06,
    },
  },
};

const fadeUp = {
  hidden: { opacity: 0, y: 14 },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
};

interface BatchesScreenProps {
  onOpenRoster: (batch: Batch) => void;
}

export function BatchesScreen({ onOpenRoster }: BatchesScreenProps) {
  const { db, currentCoachId, createBatch } = useStore();
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);

  useEffect(() => {
    setLoading(true);

    const t = setTimeout(() => {
      setLoading(false);
    }, 600);

    return () => clearTimeout(t);
  }, [currentCoachId]);

  const batches = getCoachBatches(db, currentCoachId);
  const students = getCoachStudents(db, currentCoachId);

  return (
    <Animated.View
      entering={SlideInDown.duration(500)}
      className="px-5 pt-14"
    >
      <Animated.View
        entering={SlideInDown.duration(500)}
        className="flex flex-row items-center justify-between mb-5"
      >
        <View>
          <Text className="font-display text-xl font-bold text-white">
            Batch Matrix
          </Text>
          <Text className="text-white/40 text-xs mt-1">
            {batches.length} active programs
          </Text>
        </View>

        <Pressable
          onPress={() => setCreateOpen(true)}
          className="h-10 w-10 rounded-full bg-lime flex flex-row items-center justify-center shadow-lg shadow-lime/20"
        >
          <Plus size={20} color="#121212" strokeWidth={2.5} />
        </Pressable>
      </Animated.View>

      <View className="flex-row flex-wrap justify-between gap-3">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => (
            <Skeleton
              key={i}
              className="h-36 rounded-2xl"
            />
          ))
          : batches.map((batch) => {
            const enrolled = students.filter(
              (s) => s.batch_id === batch.id
            ).length;

            const fillPct =
              batch.capacity > 0
                ? Math.min((enrolled / batch.capacity) * 100, 100)
                : 0;

            return (
              <Animated.View
                key={batch.id}
                entering={SlideInDown.duration(500)}
              >
                <Pressable
                  onPress={() => onOpenRoster(batch)}
                  className="w-full text-left rounded-2xl bg-onyx-2 border border-white/10 p-4 flex flex-col gap-2.5 h-full"
                >
                  <View className="flex flex-row items-start justify-between">
                    <View
                      className="h-9 w-9 rounded-xl flex flex-row items-center justify-center text-lg"
                      style={{
                        backgroundColor: `${batch.color}1a`,
                        borderWidth: 1,
                        borderColor: `${batch.color}33`,
                      }}
                    >
                      <Text>{getSportEmoji(batch.sport_type)}</Text>
                    </View>

                    <Text
                      className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                      style={{
                        backgroundColor: `${batch.color}1a`,
                        color: batch.color,
                      }}
                    >
                      {batch.sport_type}
                    </Text>
                  </View>

                  <View>
                    <Text className="font-display text-sm font-bold text-white leading-tight">
                      {batch.title}
                    </Text>

                    <Text className="text-white/40 text-[11px] mt-0.5 flex flex-row items-center gap-1">
                      <Clock size={10} color="#999" />
                      {batch.schedule_time}
                    </Text>
                  </View>

                  <View className="mt-auto">
                    <View className="flex flex-row items-center justify-between mb-1">
                      <Text className="text-white/50 text-[10px] flex flex-row items-center gap-1">
                        <Users size={10} color="#999" />
                        {enrolled}/{batch.capacity}
                      </Text>

                      <Text className="text-white/40 text-[10px]">
                        {Math.round(fillPct)}%
                      </Text>
                    </View>

                    <View className="h-1.5 w-full rounded-full bg-onyx-3 overflow-hidden">
                      <Animated.View
                        className="h-full rounded-full"
                        style={{ backgroundColor: batch.color, width: `${fillPct}%` }}
                      />
                    </View>
                  </View>
                </Pressable>
              </Animated.View>
            );
          })}
      </View>

      <CreateBatchSheet
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        sports={getCoachSports(db, currentCoachId)}
        onCreate={(title, sportId, time, days, capacity, fee) => {
          createBatch(
            title,
            sportId,
            time,
            days,
            capacity,
            fee
          );
          setCreateOpen(false);
        }}
      />
    </Animated.View>
  );
}

function CreateBatchSheet({
  open,
  onClose,
  sports,
  onCreate,
}: {
  open: boolean;
  onClose: () => void;
  sports: ReturnType<typeof getCoachSports>;
  onCreate: (
    title: string,
    sportId: string,
    time: string,
    days: string,
    capacity: number,
    fee: number
  ) => void;
}) {
  const [title, setTitle] = useState('');
  const [sportId, setSportId] = useState('');
  const [time, setTime] = useState('');
  const [days, setDays] = useState('');
  const [capacity, setCapacity] = useState('');
  const [fee, setFee] = useState('');

  const handleSubmit = () => {
    const parsedCapacity = parseInt(capacity, 10);
    const parsedFee = parseInt(fee, 10);

    if (
      title.trim() &&
      sportId &&
      time.trim() &&
      days.trim() &&
      Number.isFinite(parsedCapacity) &&
      parsedCapacity > 0 &&
      Number.isFinite(parsedFee) &&
      parsedFee >= 0
    ) {
      onCreate(
        title.trim(),
        sportId,
        time.trim(),
        days.trim(),
        parsedCapacity,
        parsedFee
      );

      setTitle('');
      setSportId('');
      setTime('');
      setDays('');
      setCapacity('');
      setFee('');
    }
  };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Create Batch"
    >
      <View className="px-5 pb-6">
        <View className="flex flex-col gap-4">
          <View>
            <Text className="text-white/60 text-xs font-medium block mb-2">
              Batch Title
            </Text>

            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="e.g. Advanced Boxing"
              className="w-full bg-onyx-3 border border-white/10 rounded-xl p-3 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-lime/40"
            />
          </View>

          <View>
            <Text className="text-white/60 text-xs font-medium block mb-2">
              Sport
            </Text>

            <View className="flex flex-row flex-wrap gap-2">
              {sports.map((s) => {
                const selected = sportId === s.id;

                return (
                  <Pressable
                    key={s.id}
                    onPress={() => setSportId(s.id)}
                    className="flex flex-row items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium"
                    style={{
                      backgroundColor: selected ? `${s.color}22` : '#222',
                      borderWidth: 1,
                      borderColor: selected ? `${s.color}44` : '#2a2a2a',
                    }}
                  >
                    <Text style={{ color: selected ? s.color : '#6a6a6a' }}>
                      {s.emoji} {s.name}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View>
            <Text className="text-white/60 text-xs font-medium block mb-2">
              Time
            </Text>

            <TextInput
              value={time}
              onChangeText={setTime}
              placeholder="06:00 - 07:30"
              className="w-full bg-onyx-3 border border-white/10 rounded-xl p-3 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-lime/40"
            />
          </View>

          <View>
            <Text className="text-white/60 text-xs font-medium block mb-2">
              Days
            </Text>

            <TextInput
              value={days}
              onChangeText={setDays}
              placeholder="Mon, Wed, Fri"
              className="w-full bg-onyx-3 border border-white/10 rounded-xl p-3 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-lime/40"
            />
          </View>

          <View className="flex-row flex-wrap justify-between gap-3">
            <View>
              <Text className="text-white/60 text-xs font-medium block mb-2">
                Capacity
              </Text>

              <TextInput
                keyboardType="numeric"
                value={capacity}
                onChangeText={setCapacity}
                placeholder="16"
                className="w-full bg-onyx-3 border border-white/10 rounded-xl p-3 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-lime/40"
              />
            </View>

            <View>
              <Text className="text-white/60 text-xs font-medium block mb-2">
                Monthly Fee (₹)
              </Text>

              <TextInput
                keyboardType="numeric"
                value={fee}
                onChangeText={setFee}
                placeholder="4500"
                className="w-full bg-onyx-3 border border-white/10 rounded-xl p-3 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-lime/40"
              />
            </View>
          </View>

          <Pressable
            onPress={handleSubmit}
            className="w-full rounded-xl bg-lime text-onyx font-bold text-sm py-3.5 mt-1"
          >
            <Text className="text-onyx font-semibold text-sm">Create Batch</Text>
          </Pressable>
        </View>
      </View>
    </Sheet>
  );
}

interface RosterProps {
  batch: Batch;
  onClose: () => void;
}

export function AttendanceRoster({
  batch,
  onClose,
}: RosterProps) {
  const { db, markAttendance } = useStore();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const todayStr = useMemo(() => {
    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }, []);

  const students = useMemo(
    () => db.students.filter((s) => s.batch_id === batch.id),
    [db.students, batch.id]
  );

  const absenteeism = getBatchAbsenteeism(db, batch.id);

  const attendanceForToday = useMemo(() => {
    return db.attendance.filter(
      (attendance) =>
        attendance.batch_id === batch.id &&
        attendance.date === todayStr
    );
  }, [db.attendance, batch.id, todayStr]);

  const studentIds = useMemo(
    () => new Set(students.map((student) => student.id)),
    [students]
  );

  const presentCount = useMemo(() => {
    return attendanceForToday.filter(
      (attendance) =>
        studentIds.has(attendance.student_id) &&
        attendance.status === 'present'
    ).length;
  }, [attendanceForToday, studentIds]);

  const absentCount = useMemo(() => {
    return attendanceForToday.filter(
      (attendance) =>
        studentIds.has(attendance.student_id) &&
        attendance.status === 'absent'
    ).length;
  }, [attendanceForToday, studentIds]);

  const formattedDate = useMemo(() => {
    const [year, month, day] = todayStr.split('-').map(Number);
    const date = new Date(year, month - 1, day);

    return new Intl.DateTimeFormat('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(date);
  }, [todayStr]);

  const dayName = useMemo(() => {
    const [year, month, day] = todayStr.split('-').map(Number);
    const date = new Date(year, month - 1, day);

    return new Intl.DateTimeFormat('en-IN', {
      weekday: 'long',
    }).format(date);
  }, [todayStr]);

  const getTodayStatus = (
    studentId: string
  ): 'present' | 'absent' | null => {
    const rec = db.attendance.find(
      (attendance) =>
        attendance.student_id === studentId &&
        attendance.batch_id === batch.id &&
        attendance.date === todayStr
    );

    return rec?.status ?? null;
  };

  return (
    <>
      <Animated.View
        exiting={FadeOut}
        className="absolute inset-0 z-50 bg-onyx flex flex-col"
      >
        <View className="px-5 pt-12 pb-4 border-b border-white/10">
          <View className="flex flex-row items-start justify-between gap-3">
            <View className="flex flex-row items-start gap-3 min-w-0">
              <Pressable
                onPress={onClose}
                className="h-10 w-10 shrink-0 rounded-full bg-onyx-2 border border-white/10 flex flex-row items-center justify-center"
              >
                <ArrowLeft
                  size={18}
                  color="white"
                  strokeWidth={2}
                />
              </Pressable>

              <View className="min-w-0">
                <Text className="font-display text-lg font-bold text-white truncate">
                  {batch.title}
                </Text>

                <Text className="text-white/40 text-xs mt-1">
                  {batch.schedule_days} · {batch.schedule_time}
                </Text>
              </View>
            </View>

            <Pressable
              onPress={() => setConfirmOpen(true)}
              className="shrink-0 px-3 py-2 rounded-xl bg-lime text-onyx text-[11px] font-bold shadow-lg shadow-lime/10"
            >
              <Text>Update Attendance</Text>
            </Pressable>
          </View>

          <View className="mt-4 flex flex-row items-center justify-between rounded-2xl bg-onyx-2 border border-white/10 px-4 py-3">
            <View className="flex flex-row items-center gap-3">
              <View className="h-9 w-9 rounded-xl bg-lime/10 border border-lime/20 flex flex-row items-center justify-center">
                <CalendarDays
                  size={17}
                  color="#ccff00"
                />
              </View>

              <View>
                <Text className="text-white text-sm font-semibold">
                  {formattedDate}
                </Text>

                <Text className="text-white/40 text-[11px] mt-0.5">
                  {dayName}
                </Text>
              </View>
            </View>

            <View className="text-right">
              <Text className="text-white/40 text-[10px] uppercase tracking-wider">
                Attendance
              </Text>

              <Text className="text-white text-xs font-semibold mt-0.5">
                {presentCount} present · {absentCount} absent
              </Text>
            </View>
          </View>
        </View>

        <View className="px-5 pt-4">
          <View className="rounded-2xl bg-onyx-2 border border-white/10 p-4">
            <View className="flex flex-row items-center justify-between mb-2">
              <Text className="text-white/80 text-xs font-semibold">
                Monthly Absenteeism
              </Text>

              <Text className="text-crimson text-[10px] font-medium">
                Last 6 months
              </Text>
            </View>

            <BarChart
              data={absenteeism.map((a) => ({
                label: a.month,
                value: a.absent,
                max: a.total,
              }))}
              color="#ff4d4d"
              height={110}
            />
          </View>
        </View>

        <View className="flex-1 overflow-y-auto no-scrollbar px-5 pt-5 pb-8">
          <View className="flex flex-row items-center justify-between mb-3">
            <View>
              <Text className="font-display text-sm font-bold text-white">
                Daily Roster
              </Text>

              <Text className="text-white/35 text-[10px] mt-1">
                {formattedDate} · {dayName}
              </Text>
            </View>

            <Text className="text-white/40 text-xs">
              {students.length} students
            </Text>
          </View>

          <View className="flex flex-col gap-2">
            {students.map((student) => (
              <RosterRow
                key={student.id}
                student={student}
                status={getTodayStatus(student.id)}
                batchColor={batch.color}
                onMark={(status) =>
                  markAttendance(
                    student.id,
                    batch.id,
                    todayStr,
                    status
                  )
                }
              />
            ))}
          </View>
        </View>
      </Animated.View>

      <AttendanceConfirmationSheet
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        batchTitle={batch.title}
        date={formattedDate}
        day={dayName}
        totalStudents={students.length}
        presentCount={presentCount}
        absentCount={absentCount}
      />
    </>
  );
}

function AttendanceConfirmationSheet({
  open,
  onClose,
  batchTitle,
  date,
  day,
  totalStudents,
  presentCount,
  absentCount,
}: {
  open: boolean;
  onClose: () => void;
  batchTitle: string;
  date: string;
  day: string;
  totalStudents: number;
  presentCount: number;
  absentCount: number;
}) {
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Update Attendance"
    >
      <View className="px-5 pb-7">
        <View className="mb-5">
          <Text className="text-white/40 text-xs">
            {batchTitle}
          </Text>
        </View>

        <View className="rounded-2xl bg-onyx-2 border border-white/10 p-4 mb-3">
          <View className="flex flex-row items-center gap-3">
            <View className="h-10 w-10 rounded-xl bg-lime/10 border border-lime/20 flex flex-row items-center justify-center">
              <CalendarDays
                size={18}
                color="#ccff00"
              />
            </View>

            <View>
              <Text className="text-white text-sm font-semibold">
                {date}
              </Text>

              <Text className="text-white/40 text-[11px] mt-0.5">
                {day}
              </Text>
            </View>
          </View>
        </View>

        <View className="flex-row flex-wrap justify-start gap-2 mb-5">
          <AttendanceSummaryCard
            label="Students"
            value={totalStudents}
            color="#ffffff"
          />

          <AttendanceSummaryCard
            label="Present"
            value={presentCount}
            color="#ccff00"
          />

          <AttendanceSummaryCard
            label="Absent"
            value={absentCount}
            color="#ff4d4d"
          />
        </View>

        <View className="rounded-2xl bg-onyx-2 border border-white/10 p-4 mb-5">
          <Text className="text-white text-sm font-semibold">
            Would you like to update the attendance?
          </Text>

          <Text className="text-white/40 text-xs mt-1.5 leading-relaxed">
            The summary above reflects the current attendance
            records for this batch and date.
          </Text>
        </View>

        <View className="flex flex-row gap-2.5">
          <Pressable
            onPress={onClose}
            className="flex-1 rounded-xl bg-onyx-3 border border-white/10 text-white/70 text-sm font-semibold py-3.5"
          >
            <Text>Cancel</Text>
          </Pressable>

          <Pressable
            onPress={onClose}
            className="flex-1 rounded-xl bg-lime text-onyx text-sm font-bold py-3.5"
          >
            <Text>Update Attendance</Text>
          </Pressable>
        </View>
      </View>
    </Sheet>
  );
}

function AttendanceSummaryCard({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: string;
}) {
  return (
    <View className="rounded-2xl bg-onyx-2 border border-white/10 p-3">
      <Text className="text-white/40 text-[10px]">
        {label}
      </Text>

      <Text
        className="font-display text-xl font-bold mt-1"
        style={{ color }}
      >
        {value}
      </Text>
    </View>
  );
}

function RosterRow({
  student,
  status,
  onMark,
}: {
  student: {
    id: string;
    name: string;
    avatar_color: string;
  };
  status: 'present' | 'absent' | null;
  batchColor: string;
  onMark: (s: 'present' | 'absent') => void;
}) {
  const [burst, setBurst] = useState(false);

  const bg =
    status === 'present'
      ? 'rgba(204,255,0,0.08)'
      : status === 'absent'
        ? 'rgba(255,77,77,0.08)'
        : 'transparent';

  return (
    <View
      className="relative flex flex-row items-center gap-3 rounded-2xl bg-onyx-2 border border-white/10 p-3 min-h-[68px]"
      style={{ backgroundColor: bg }}
    >
      <View className="flex flex-row items-center gap-3 min-w-0 flex-1">
        <View className="shrink-0">
          <Avatar
            name={student.name}
            color={student.avatar_color}
            size={40}
          />
        </View>

        <View className="min-w-0 flex-1 pr-2">
          <Text className="text-white text-sm font-semibold truncate">
            {student.name}
          </Text>

          <Text className="text-white/40 text-[11px] mt-0.5 whitespace-nowrap overflow-hidden text-ellipsis">
            {status === 'present'
              ? 'Marked present today'
              : status === 'absent'
                ? 'Marked absent today'
                : 'Swipe to mark attendance'}
          </Text>
        </View>
      </View>

      {!!status && (
        <View
          className="h-8 w-8 shrink-0 rounded-full flex flex-row items-center justify-center"
          style={{
            backgroundColor:
              status === 'present'
                ? '#ccff00'
                : '#ff4d4d',
          }}
        >
          {status === 'present' ? (
            <Check
              size={14}
              color="#121212"
              strokeWidth={3}
            />
          ) : (
            <X
              size={14}
              color="#121212"
              strokeWidth={3}
            />
          )}
        </View>
      )}
    </View>
  );
}

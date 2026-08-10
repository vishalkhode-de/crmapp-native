import Animated, { FadeIn, FadeOut, SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { View, Text, TextInput, ScrollView } from 'react-native';
import { memo, useEffect, useMemo, useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Clock,
  Users,
  ArrowLeft,
  Check,
  X,
  Plus,
  CalendarDays,
  Bell,
  Pencil,
} from 'lucide-react-native';
import { useStore } from '@/data/store';
import {
  DEFAULT_PAYMENT_POLICY,
  getBatchAbsenteeism,
  getTutorBatches,
  getTutorSports,
  getTutorStudents,
  getSportEmoji,
  type Batch,
  type PaymentReminderPolicy,
} from '@/data/mockDB';
import { BarChart } from '@/components/ui/BarChart';
import { Avatar } from '@/components/ui/Avatar';
import { Pressable } from '@/components/ui/Pressable';
import { Skeleton } from '@/components/ui/Skeleton';
import { Sheet } from '@/components/ui/Sheet';
import { isPositiveInteger, isNonEmpty, isNonNegativeInteger } from '@/utils/validation';

interface BatchesScreenProps {
  onOpenRoster: (batch: Batch) => void;
}

export function BatchesScreen({ onOpenRoster }: BatchesScreenProps) {
  const { db, currentTutorId, createBatch } = useStore();
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);

  useEffect(() => {
    setLoading(false);
  }, [currentTutorId]);

  const batches = getTutorBatches(db, currentTutorId);
  const students = getTutorStudents(db, currentTutorId);

  return (
    <View className="px-5 pt-4">
      <View className="flex flex-row items-center justify-between mb-5">
        <View>
          <Text className="font-display text-xl font-bold text-white">Batch Matrix</Text>
          <Text className="text-white/40 text-xs mt-1">{batches.length} active programs</Text>
        </View>
        <Pressable
          onPress={() => setCreateOpen(true)}
          className="h-10 w-10 rounded-full bg-lime flex flex-row items-center justify-center shadow-lg shadow-lime/20"
        >
          <Plus size={20} color="#121212" strokeWidth={2.5} />
        </Pressable>
      </View>

      <View className="flex-row flex-wrap justify-between gap-3">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-36 w-[48%] rounded-2xl" />
            ))
          : batches.map((batch) => {
              const enrolled = students.filter((s) => s.batch_id === batch.id && s.status === 'active').length;
              const fillPct = batch.capacity > 0 ? Math.min((enrolled / batch.capacity) * 100, 100) : 0;

              return (
                <Animated.View key={batch.id} entering={SlideInDown.duration(500)} className="w-[48%]">
                  <Pressable
                    onPress={() => onOpenRoster(batch)}
                    className="w-full rounded-2xl bg-onyx-2 border border-white/10 p-4 flex flex-col gap-2.5"
                  >
                    <View className="flex flex-row items-start justify-between">
                      <View
                        className="h-9 w-9 rounded-xl flex flex-row items-center justify-center"
                        style={{ backgroundColor: `${batch.color}1a`, borderWidth: 1, borderColor: `${batch.color}33` }}
                      >
                        <Text>{getSportEmoji(batch.sport_type)}</Text>
                      </View>
                      <Text
                        className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                        style={{ backgroundColor: `${batch.color}1a`, color: batch.color }}
                      >
                        {batch.sport_type}
                      </Text>
                    </View>

                    <View>
                      <Text className="font-display text-sm font-bold text-white leading-tight">{batch.title}</Text>
                      <View className="flex flex-row items-center gap-1 mt-0.5">
                        <Clock size={10} color="#999" />
                        <Text className="text-white/40 text-[11px]">{batch.schedule_time}</Text>
                      </View>
                    </View>

                    <View className="mt-auto">
                      <View className="flex flex-row items-center justify-between mb-1">
                        <View className="flex flex-row items-center gap-1">
                          <Users size={10} color="#999" />
                          <Text className="text-white/50 text-[10px]">{enrolled}/{batch.capacity}</Text>
                        </View>
                        <Text className="text-white/40 text-[10px]">{Math.round(fillPct)}%</Text>
                      </View>
                      <View className="h-1.5 w-full rounded-full bg-onyx-3 overflow-hidden">
                        <Animated.View className="h-full rounded-full" style={{ backgroundColor: batch.color, width: `${fillPct}%` }} />
                      </View>
                    </View>
                  </Pressable>
                </Animated.View>
              );
            })}
        {!loading && batches.length === 0 && (
          <View className="w-full rounded-2xl bg-onyx-2 border border-white/10 p-8 items-center">
            <Text className="text-white/50 text-sm">No batches yet</Text>
            <Text className="text-white/20 text-[10px] mt-1">Tap + to create your first batch.</Text>
          </View>
        )}
      </View>

      <CreateBatchSheet
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        sports={getTutorSports(db, currentTutorId)}
        onCreate={(title, sportId, time, days, capacity, fee) => {
          createBatch(title, sportId, time, days, capacity, fee);
          setCreateOpen(false);
        }}
      />
    </View>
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
  sports: ReturnType<typeof getTutorSports>;
  onCreate: (title: string, sportId: string, time: string, days: string, capacity: number, fee: number) => void;
}) {
  const [title, setTitle] = useState('');
  const [sportId, setSportId] = useState('');
  const [time, setTime] = useState('');
  const [days, setDays] = useState('');
  const [capacity, setCapacity] = useState('');
  const [fee, setFee] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = () => {
    if (!isNonEmpty(title)) return setError('Enter a batch title.');
    if (!sportId) return setError('Select a sport.');
    if (!isNonEmpty(time)) return setError('Enter a schedule time.');
    if (!isNonEmpty(days)) return setError('Enter schedule days.');
    if (!isPositiveInteger(capacity)) return setError('Enter a valid capacity.');
    if (!isNonNegativeInteger(fee)) return setError('Enter a valid monthly fee.');

    setError('');
    onCreate(title.trim(), sportId, time.trim(), days.trim(), parseInt(capacity, 10), parseInt(fee, 10));
    setTitle('');
    setSportId('');
    setTime('');
    setDays('');
    setCapacity('');
    setFee('');
  };

  return (
    <Sheet open={open} onClose={onClose} title="Create Batch">
      <View className="flex flex-col gap-4">
        <View>
          <Text className="text-white/60 text-xs font-medium mb-2">Batch Title</Text>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="e.g. Advanced Boxing"
            placeholderTextColor="rgba(255,255,255,0.3)"
            className="w-full bg-onyx-3 border border-white/10 rounded-xl p-3 text-sm text-white"
          />
        </View>

        <View>
          <Text className="text-white/60 text-xs font-medium mb-2">Sport</Text>
          <View className="flex flex-row flex-wrap gap-2">
            {sports.map((s) => {
              const selected = sportId === s.id;
              return (
                <Pressable
                  key={s.id}
                  onPress={() => setSportId(s.id)}
                  className="flex flex-row items-center gap-1.5 px-3 py-1.5 rounded-full"
                  style={{
                    backgroundColor: selected ? `${s.color}22` : '#222',
                    borderWidth: 1,
                    borderColor: selected ? `${s.color}44` : '#2a2a2a',
                  }}
                >
                  <Text style={{ color: selected ? s.color : '#6a6a6a', fontSize: 12, fontWeight: '500' }}>
                    {s.emoji} {s.name}
                  </Text>
                </Pressable>
              );
            })}
            {sports.length === 0 && (
              <Text className="text-white/30 text-xs">Add a sport in Settings first.</Text>
            )}
          </View>
        </View>

        <View>
          <Text className="text-white/60 text-xs font-medium mb-2">Time</Text>
          <TextInput
            value={time}
            onChangeText={setTime}
            placeholder="06:00 - 07:30"
            placeholderTextColor="rgba(255,255,255,0.3)"
            className="w-full bg-onyx-3 border border-white/10 rounded-xl p-3 text-sm text-white"
          />
        </View>

        <View>
          <Text className="text-white/60 text-xs font-medium mb-2">Days</Text>
          <TextInput
            value={days}
            onChangeText={setDays}
            placeholder="Mon, Wed, Fri"
            placeholderTextColor="rgba(255,255,255,0.3)"
            className="w-full bg-onyx-3 border border-white/10 rounded-xl p-3 text-sm text-white"
          />
        </View>

        <View className="flex-row flex-wrap justify-between gap-3">
          <View className="flex-1">
            <Text className="text-white/60 text-xs font-medium mb-2">Capacity</Text>
            <TextInput
              keyboardType="numeric"
              value={capacity}
              onChangeText={setCapacity}
              placeholder="16"
              placeholderTextColor="rgba(255,255,255,0.3)"
              className="w-full bg-onyx-3 border border-white/10 rounded-xl p-3 text-sm text-white"
            />
          </View>
          <View className="flex-1">
            <Text className="text-white/60 text-xs font-medium mb-2">Monthly Fee (₹)</Text>
            <TextInput
              keyboardType="numeric"
              value={fee}
              onChangeText={setFee}
              placeholder="4500"
              placeholderTextColor="rgba(255,255,255,0.3)"
              className="w-full bg-onyx-3 border border-white/10 rounded-xl p-3 text-sm text-white"
            />
          </View>
        </View>

        <View className="rounded-xl bg-onyx-3 border border-white/10 p-3">
          <Text className="text-white/50 text-[11px]">
            Payment reminders default to {DEFAULT_PAYMENT_POLICY.reminder_before_days} days before due, on the due date, and{' '}
            {DEFAULT_PAYMENT_POLICY.reminder_overdue_after_days} days after — editable later from the batch roster.
          </Text>
        </View>

        {!!error && (
          <View className="rounded-xl bg-crimson/10 border border-crimson/30 px-4 py-3">
            <Text className="text-crimson text-xs font-medium">{error}</Text>
          </View>
        )}

        <Pressable onPress={handleSubmit} className="w-full rounded-xl bg-lime py-3.5 mt-1">
          <Text className="text-onyx font-semibold text-sm text-center">Create Batch</Text>
        </Pressable>
      </View>
    </Sheet>
  );
}

function EditBatchSheet({
  open,
  onClose,
  batch,
  activeStudentCount,
  onSave,
}: {
  open: boolean;
  onClose: () => void;
  batch: Batch;
  activeStudentCount: number;
  onSave: (patch: { title: string; schedule_time: string; schedule_days: string; capacity: number; monthly_fee: number }) => void;
}) {
  const [title, setTitle] = useState(batch.title);
  const [time, setTime] = useState(batch.schedule_time);
  const [days, setDays] = useState(batch.schedule_days);
  const [capacity, setCapacity] = useState(String(batch.capacity));
  const [fee, setFee] = useState(String(batch.monthly_fee));
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setTitle(batch.title);
      setTime(batch.schedule_time);
      setDays(batch.schedule_days);
      setCapacity(String(batch.capacity));
      setFee(String(batch.monthly_fee));
      setError('');
    }
  }, [open, batch]);

  const handleSubmit = () => {
    if (!isNonEmpty(title)) return setError('Enter a batch title.');
    if (!isNonEmpty(time)) return setError('Enter a schedule time.');
    if (!isNonEmpty(days)) return setError('Enter schedule days.');
    if (!isPositiveInteger(capacity)) return setError('Enter a valid capacity.');
    if (parseInt(capacity, 10) < activeStudentCount) {
      return setError(`Capacity can't be less than the ${activeStudentCount} active students already enrolled.`);
    }
    if (!isNonNegativeInteger(fee)) return setError('Enter a valid monthly fee.');

    setError('');
    onSave({
      title: title.trim(),
      schedule_time: time.trim(),
      schedule_days: days.trim(),
      capacity: parseInt(capacity, 10),
      monthly_fee: parseInt(fee, 10),
    });
    onClose();
  };

  return (
    <Sheet open={open} onClose={onClose} title="Edit Batch">
      <View className="flex flex-col gap-4">
        <View>
          <Text className="text-white/60 text-xs font-medium mb-2">Batch Title</Text>
          <TextInput
            value={title}
            onChangeText={setTitle}
            className="w-full bg-onyx-3 border border-white/10 rounded-xl p-3 text-sm text-white"
          />
        </View>
        <View>
          <Text className="text-white/60 text-xs font-medium mb-2">Time</Text>
          <TextInput
            value={time}
            onChangeText={setTime}
            className="w-full bg-onyx-3 border border-white/10 rounded-xl p-3 text-sm text-white"
          />
        </View>
        <View>
          <Text className="text-white/60 text-xs font-medium mb-2">Days</Text>
          <TextInput
            value={days}
            onChangeText={setDays}
            className="w-full bg-onyx-3 border border-white/10 rounded-xl p-3 text-sm text-white"
          />
        </View>
        <View className="flex-row flex-wrap justify-between gap-3">
          <View className="flex-1">
            <Text className="text-white/60 text-xs font-medium mb-2">Capacity</Text>
            <TextInput
              keyboardType="numeric"
              value={capacity}
              onChangeText={setCapacity}
              className="w-full bg-onyx-3 border border-white/10 rounded-xl p-3 text-sm text-white"
            />
          </View>
          <View className="flex-1">
            <Text className="text-white/60 text-xs font-medium mb-2">Monthly Fee (₹)</Text>
            <TextInput
              keyboardType="numeric"
              value={fee}
              onChangeText={setFee}
              className="w-full bg-onyx-3 border border-white/10 rounded-xl p-3 text-sm text-white"
            />
          </View>
        </View>
        <Text className="text-white/30 text-[10px]">
          Sport can't be changed after creation — create a new batch if the sport itself needs to change.
        </Text>
        {!!error && (
          <View className="rounded-xl bg-crimson/10 border border-crimson/30 px-4 py-3">
            <Text className="text-crimson text-xs font-medium">{error}</Text>
          </View>
        )}
        <Pressable onPress={handleSubmit} className="w-full rounded-xl bg-lime py-3.5 mt-1">
          <Text className="text-onyx font-semibold text-sm text-center">Save Changes</Text>
        </Pressable>
      </View>
    </Sheet>
  );
}

function PaymentPolicySheet({
  open,
  onClose,
  policy,
  onSave,
}: {
  open: boolean;
  onClose: () => void;
  policy: PaymentReminderPolicy;
  onSave: (policy: PaymentReminderPolicy) => void;
}) {
  const [beforeDays, setBeforeDays] = useState(String(policy.reminder_before_days));
  const [onDue, setOnDue] = useState(policy.reminder_on_due);
  const [overdueDays, setOverdueDays] = useState(String(policy.reminder_overdue_after_days));
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setBeforeDays(String(policy.reminder_before_days));
      setOnDue(policy.reminder_on_due);
      setOverdueDays(String(policy.reminder_overdue_after_days));
      setError('');
    }
  }, [open, policy]);

  const handleSave = () => {
    if (!isNonNegativeInteger(beforeDays)) return setError('Enter a valid number of days.');
    if (!isNonNegativeInteger(overdueDays)) return setError('Enter a valid number of days.');
    onSave({
      reminder_before_days: parseInt(beforeDays, 10),
      reminder_on_due: onDue,
      reminder_overdue_after_days: parseInt(overdueDays, 10),
    });
    onClose();
  };

  return (
    <Sheet open={open} onClose={onClose} title="Payment Reminders">
      <View className="flex flex-col gap-4">
        <Text className="text-white/40 text-xs leading-relaxed">
          Controls when a payment is flagged for a reminder in Finance and Student Profile. Delivery is still manual (WhatsApp/Call) until parent accounts exist.
        </Text>

        <View>
          <Text className="text-white/60 text-xs font-medium mb-2">Remind before due (days)</Text>
          <TextInput
            keyboardType="numeric"
            value={beforeDays}
            onChangeText={setBeforeDays}
            className="w-full bg-onyx-3 border border-white/10 rounded-xl p-3 text-sm text-white"
          />
        </View>

        <Pressable
          onPress={() => setOnDue((v) => !v)}
          className="flex flex-row items-center justify-between rounded-xl bg-onyx-3 border border-white/10 p-3"
        >
          <Text className="text-white text-sm">Remind on due date</Text>
          <View
            className="h-6 w-6 rounded-md items-center justify-center"
            style={{ backgroundColor: onDue ? '#ccff00' : '#2a2a2a' }}
          >
            {onDue && <Check size={14} color="#121212" strokeWidth={3} />}
          </View>
        </Pressable>

        <View>
          <Text className="text-white/60 text-xs font-medium mb-2">Remind after overdue (days)</Text>
          <TextInput
            keyboardType="numeric"
            value={overdueDays}
            onChangeText={setOverdueDays}
            className="w-full bg-onyx-3 border border-white/10 rounded-xl p-3 text-sm text-white"
          />
        </View>

        {!!error && (
          <View className="rounded-xl bg-crimson/10 border border-crimson/30 px-4 py-3">
            <Text className="text-crimson text-xs font-medium">{error}</Text>
          </View>
        )}

        <Pressable onPress={handleSave} className="w-full rounded-xl bg-lime py-3.5">
          <Text className="text-onyx font-semibold text-sm text-center">Save</Text>
        </Pressable>
      </View>
    </Sheet>
  );
}

interface RosterProps {
  batch: Batch;
  onClose: () => void;
}

export function AttendanceRoster({ batch, onClose }: RosterProps) {
  const { db, markAttendance, updateBatch, updateBatchPaymentPolicy } = useStore();
  const insets = useSafeAreaInsets();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [policyOpen, setPolicyOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);

  const liveBatch = db.batches.find((b) => b.id === batch.id) ?? batch;

  const todayStr = useMemo(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }, []);

  const students = useMemo(
    () => db.students.filter((s) => s.batch_id === batch.id && s.status === 'active'),
    [db.students, batch.id]
  );

  const absenteeism = getBatchAbsenteeism(db, batch.id);

  const attendanceForToday = useMemo(
    () => db.attendance.filter((a) => a.batch_id === batch.id && a.date === todayStr),
    [db.attendance, batch.id, todayStr]
  );

  const studentIds = useMemo(() => new Set(students.map((s) => s.id)), [students]);

  const presentCount = useMemo(
    () => attendanceForToday.filter((a) => studentIds.has(a.student_id) && a.status === 'present').length,
    [attendanceForToday, studentIds]
  );

  const absentCount = useMemo(
    () => attendanceForToday.filter((a) => studentIds.has(a.student_id) && a.status === 'absent').length,
    [attendanceForToday, studentIds]
  );

  const formattedDate = useMemo(() => {
    const [year, month, day] = todayStr.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
  }, [todayStr]);

  const dayName = useMemo(() => {
    const [year, month, day] = todayStr.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    return new Intl.DateTimeFormat('en-IN', { weekday: 'long' }).format(date);
  }, [todayStr]);

  const todayStatusByStudent = useMemo(() => {
    const map = new Map<string, 'present' | 'absent'>();
    for (const a of attendanceForToday) map.set(a.student_id, a.status);
    return map;
  }, [attendanceForToday]);

  const getTodayStatus = (studentId: string): 'present' | 'absent' | null =>
    todayStatusByStudent.get(studentId) ?? null;

  return (
    <>
      <Animated.View exiting={FadeOut} className="absolute inset-0 z-50 bg-onyx flex flex-col">
        <View className="px-5 pb-4 border-b border-white/10" style={{ paddingTop: insets.top + 12 }}>
          <View className="flex flex-row items-start justify-between gap-3">
            <View className="flex flex-row items-start gap-3 min-w-0 flex-1">
              <Pressable
                onPress={onClose}
                className="h-10 w-10 shrink-0 rounded-full bg-onyx-2 border border-white/10 flex flex-row items-center justify-center"
              >
                <ArrowLeft size={18} color="white" strokeWidth={2} />
              </Pressable>
              <View className="min-w-0 flex-1">
                <Text className="font-display text-lg font-bold text-white" numberOfLines={1}>{liveBatch.title}</Text>
                <Text className="text-white/40 text-xs mt-1">{liveBatch.schedule_days} · {liveBatch.schedule_time}</Text>
              </View>
            </View>
            <View className="flex flex-row items-center gap-2 shrink-0">
              <Pressable
                onPress={() => setEditOpen(true)}
                className="h-10 w-10 rounded-full bg-onyx-2 border border-white/10 flex flex-row items-center justify-center"
              >
                <Pencil size={15} color="rgba(255,255,255,0.7)" />
              </Pressable>
              <Pressable
                onPress={() => setPolicyOpen(true)}
                className="h-10 w-10 rounded-full bg-onyx-2 border border-white/10 flex flex-row items-center justify-center"
              >
                <Bell size={16} color="#ccff00" />
              </Pressable>
            </View>
          </View>

          <View className="mt-4 flex flex-row items-center justify-between rounded-2xl bg-onyx-2 border border-white/10 px-4 py-3">
            <View className="flex flex-row items-center gap-3">
              <View className="h-9 w-9 rounded-xl bg-lime/10 border border-lime/20 flex flex-row items-center justify-center">
                <CalendarDays size={17} color="#ccff00" />
              </View>
              <View>
                <Text className="text-white text-sm font-semibold">{formattedDate}</Text>
                <Text className="text-white/40 text-[11px] mt-0.5">{dayName}</Text>
              </View>
            </View>
            <View className="items-end">
              <Text className="text-white/40 text-[10px] uppercase tracking-wider">Attendance</Text>
              <Text className="text-white text-xs font-semibold mt-0.5">{presentCount} present · {absentCount} absent</Text>
            </View>
          </View>
        </View>

        <View className="px-5 pt-4">
          <View className="rounded-2xl bg-onyx-2 border border-white/10 p-4">
            <View className="flex flex-row items-center justify-between mb-2">
              <Text className="text-white/80 text-xs font-semibold">Monthly Absenteeism</Text>
              <Text className="text-crimson text-[10px] font-medium">Last 6 months</Text>
            </View>
            <BarChart
              data={absenteeism.map((a) => ({ label: a.month, value: a.absent, max: a.total }))}
              color="#ff4d4d"
              height={110}
            />
          </View>
        </View>

        <ScrollView className="flex-1" contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 20, paddingBottom: 32 }} showsVerticalScrollIndicator={false}>
          <View className="flex flex-row items-center justify-between mb-3">
            <View>
              <Text className="font-display text-sm font-bold text-white">Daily Roster</Text>
              <Text className="text-white/35 text-[10px] mt-1">{formattedDate} · {dayName}</Text>
            </View>
            <Text className="text-white/40 text-xs">{students.length} students</Text>
          </View>

          <View className="flex flex-col gap-2">
            {students.map((student) => (
              <RosterRow
                key={student.id}
                student={student}
                status={getTodayStatus(student.id)}
                onMark={(status) => markAttendance(student.id, batch.id, todayStr, status)}
              />
            ))}
            {students.length === 0 && (
              <View className="rounded-2xl bg-onyx-2 border border-white/10 p-6 items-center">
                <Text className="text-white/40 text-sm">No students in this batch yet</Text>
              </View>
            )}
          </View>
        </ScrollView>
      </Animated.View>

      <EditBatchSheet
        open={editOpen}
        onClose={() => setEditOpen(false)}
        batch={liveBatch}
        activeStudentCount={students.length}
        onSave={(patch) => updateBatch(batch.id, patch)}
      />

      <PaymentPolicySheet
        open={policyOpen}
        onClose={() => setPolicyOpen(false)}
        policy={liveBatch}
        onSave={(policy) => updateBatchPaymentPolicy(batch.id, policy)}
      />

      <AttendanceConfirmationSheet
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        batchTitle={liveBatch.title}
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
    <Sheet open={open} onClose={onClose} title="Attendance Summary">
      <View className="flex flex-col gap-4">
        <Text className="text-white/40 text-xs">{batchTitle}</Text>

        <View className="rounded-2xl bg-onyx-2 border border-white/10 p-4">
          <View className="flex flex-row items-center gap-3">
            <View className="h-10 w-10 rounded-xl bg-lime/10 border border-lime/20 flex flex-row items-center justify-center">
              <CalendarDays size={18} color="#ccff00" />
            </View>
            <View>
              <Text className="text-white text-sm font-semibold">{date}</Text>
              <Text className="text-white/40 text-[11px] mt-0.5">{day}</Text>
            </View>
          </View>
        </View>

        <View className="flex-row flex-wrap justify-start gap-2">
          <AttendanceSummaryCard label="Students" value={totalStudents} color="#ffffff" />
          <AttendanceSummaryCard label="Present" value={presentCount} color="#ccff00" />
          <AttendanceSummaryCard label="Absent" value={absentCount} color="#ff4d4d" />
        </View>

        <Pressable onPress={onClose} className="w-full rounded-xl bg-lime py-3.5">
          <Text className="text-onyx font-bold text-sm text-center">Done</Text>
        </Pressable>
      </View>
    </Sheet>
  );
}

function AttendanceSummaryCard({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <View className="rounded-2xl bg-onyx-2 border border-white/10 p-3">
      <Text className="text-white/40 text-[10px]">{label}</Text>
      <Text className="font-display text-xl font-bold mt-1" style={{ color }}>{value}</Text>
    </View>
  );
}

const RosterRow = memo(function RosterRow({
  student,
  status,
  onMark,
}: {
  student: { id: string; name: string; avatar_color: string };
  status: 'present' | 'absent' | null;
  onMark: (s: 'present' | 'absent') => void;
}) {
  const bg =
    status === 'present' ? 'rgba(204,255,0,0.08)' : status === 'absent' ? 'rgba(255,77,77,0.08)' : 'transparent';

  return (
    <View
      className="flex flex-row items-center gap-3 rounded-2xl bg-onyx-2 border border-white/10 p-3 min-h-[68px]"
      style={{ backgroundColor: bg }}
    >
      <View className="flex flex-row items-center gap-3 min-w-0 flex-1">
        <Avatar name={student.name} color={student.avatar_color} size={40} />
        <View className="min-w-0 flex-1 pr-2">
          <Text className="text-white text-sm font-semibold" numberOfLines={1}>{student.name}</Text>
          <Text className="text-white/40 text-[11px] mt-0.5" numberOfLines={1}>
            {status === 'present' ? 'Marked present today' : status === 'absent' ? 'Marked absent today' : 'Not marked yet'}
          </Text>
        </View>
      </View>

      <View className="flex flex-row items-center gap-2 shrink-0">
        <Pressable
          onPress={() => onMark('present')}
          className="h-9 w-9 rounded-full items-center justify-center"
          style={{
            backgroundColor: status === 'present' ? '#ccff00' : '#2a2a2a',
            borderWidth: 1,
            borderColor: status === 'present' ? '#ccff00' : '#3a3a3a',
          }}
        >
          <Check size={16} color={status === 'present' ? '#121212' : 'rgba(255,255,255,0.5)'} strokeWidth={3} />
        </Pressable>
        <Pressable
          onPress={() => onMark('absent')}
          className="h-9 w-9 rounded-full items-center justify-center"
          style={{
            backgroundColor: status === 'absent' ? '#ff4d4d' : '#2a2a2a',
            borderWidth: 1,
            borderColor: status === 'absent' ? '#ff4d4d' : '#3a3a3a',
          }}
        >
          <X size={16} color={status === 'absent' ? '#121212' : 'rgba(255,255,255,0.5)'} strokeWidth={3} />
        </Pressable>
      </View>
    </View>
  );
}, (prev, next) =>
  prev.student.id === next.student.id &&
  prev.student.name === next.student.name &&
  prev.student.avatar_color === next.student.avatar_color &&
  prev.status === next.status
);

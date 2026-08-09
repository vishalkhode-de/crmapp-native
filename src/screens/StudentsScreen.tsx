import Animated, { FadeIn, FadeOut, SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { View, Text, TextInput, ScrollView } from 'react-native';
import { useEffect, useMemo, useState } from 'react';
import {
  Search,
  ArrowLeft,
  Phone,
  Mail,
  Calendar,
  ChevronDown,
  Plus,
  StickyNote,
  Check,
  X,
  IndianRupee,
  FileText,
  ArrowRightLeft,
} from 'lucide-react-native';
import { useStore } from '@/data/store';
import {
  getCoachBatches,
  getCoachStudents,
  type Student,
  type StudentLog,
} from '@/data/mockDB';
import { Avatar } from '@/components/ui/Avatar';
import { Pressable } from '@/components/ui/Pressable';
import { Skeleton } from '@/components/ui/Skeleton';
import { Sheet } from '@/components/ui/Sheet';
import { CommButtons } from '@/components/ui/CommButtons';
import { generateReceiptPDF } from '@/utils/reciept';

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.04 } },
};
const fadeUp = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] as const } },
};

interface StudentsScreenProps {
  onOpenStudent: (student: Student) => void;
}

export function StudentsScreen({ onOpenStudent }: StudentsScreenProps) {
  const { db, currentCoachId } = useStore();
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [filterBatch, setFilterBatch] = useState<string>('all');

  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(t);
  }, [currentCoachId]);

  const batches = getCoachBatches(db, currentCoachId);
  const students = getCoachStudents(db, currentCoachId);

  const filtered = useMemo(() => {
    return students.filter((s) => {
      const matchesQuery = s.name.toLowerCase().includes(query.toLowerCase());
      const matchesBatch = filterBatch === 'all' || s.batch_id === filterBatch;
      return matchesQuery && matchesBatch;
    });
  }, [students, query, filterBatch]);

  return (
    <ScrollView className="flex-1 bg-onyx px-5 pt-14" showsVerticalScrollIndicator={false}>
      <Animated.View entering={SlideInDown.duration(500)} className="mb-5">
        <Text className="font-display text-2xl font-bold text-white">Student Ledger</Text>
        <Text className="text-white/40 text-sm mt-0.5">{students.length} total profiles</Text>
      </Animated.View>

      {/* Search */}
      <Animated.View entering={SlideInDown.duration(500)} className="mb-3">
        <View className="flex flex-row items-center bg-onyx-2 border border-white/10 rounded-xl px-3.5 py-1">
          <Search size={16} color="rgba(255,255,255,0.3)" />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search students..."
            placeholderTextColor="rgba(255,255,255,0.3)"
            className="flex-1 ml-2.5 py-3 text-sm text-white focus:outline-none"
          />
        </View>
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
          {batches.map((b) => (
            <FilterChip
              key={b.id}
              label={b.sport_type}
              active={filterBatch === b.id}
              color={b.color}
              onPress={() => setFilterBatch(b.id)}
            />
          ))}
        </ScrollView>
      </Animated.View>

      {/* List */}
      <View className="flex flex-col gap-2 pb-10">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)
          : filtered.map((student) => {
            const batch = batches.find((b) => b.id === student.batch_id);
            return (
              <Animated.View key={student.id} entering={SlideInDown.duration(500)}>
                <Pressable
                  onPress={() => onOpenStudent(student)}
                  className="w-full flex flex-row items-center gap-3 rounded-2xl bg-onyx-2 border border-white/5 p-3"
                >
                  <Avatar name={student.name} color={student.avatar_color} size={40} />
                  <View className="flex-1 min-w-0">
                    <Text className="text-white text-sm font-semibold truncate">{student.name}</Text>
                    <Text className="text-white/40 text-xs">{batch?.sport_type} · Age {student.age}</Text>
                  </View>
                  <CommButtons student={student} coach={db.coaches.find((c) => c.id === currentCoachId)!} size={30} />
                </Pressable>
              </Animated.View>
            );
          })}
      </View>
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
        backgroundColor: active ? `${color ?? '#ccff00'}22` : '#1a1a1a',
        borderColor: active ? `${color ?? '#ccff00'}44` : '#2a2a2a',
      }}
    >
      <Text style={{ color: active ? color ?? '#ccff00' : '#6a6a6a', fontSize: 12, fontWeight: '500' }}>
        {label}
      </Text>
    </Pressable>
  );
}

// ===== Student Detail =====
interface DetailProps {
  student: Student;
  onClose: () => void;
}

export function StudentDetail({ student, onClose }: DetailProps) {
  const { db, addLog, transferStudent, currentCoachId } = useStore();
  const coach = db.coaches.find((c) => c.id === currentCoachId)!;
  const batches = getCoachBatches(db, currentCoachId);
  const batch = batches.find((b) => b.id === student.batch_id);
  const [logOpen, setLogOpen] = useState(false);
  const [addLogOpen, setAddLogOpen] = useState(false);
  const [newLog, setNewLog] = useState('');
  const [newTag, setNewTag] = useState<StudentLog['tag']>('general');
  const [transferOpen, setTransferOpen] = useState(false);
  const [transferBatchId, setTransferBatchId] = useState('');

  const liveStudent = db.students.find((s) => s.id === student.id) ?? student;

  const logs = db.student_logs
    .filter((l) => l.student_id === student.id)
    .sort((a, b) => b.created_at.localeCompare(a.created_at));

  const attendance = db.attendance
    .filter((a) => a.student_id === student.id)
    .sort((a, b) => b.date.localeCompare(a.date));

  const payments = db.payments
    .filter((p) => p.student_id === student.id)
    .sort((a, b) => b.due_date.localeCompare(a.due_date));

  const presentCount = attendance.filter((a) => a.status === 'present').length;
  const attendancePct = attendance.length > 0 ? Math.round((presentCount / attendance.length) * 100) : 0;

  const tagColors: Record<StudentLog['tag'], string> = {
    progress: '#ccff00',
    behavior: '#00e5ff',
    injury: '#ff4d4d',
    general: '#6a6a6a',
  };

  const handleAddLog = () => {
    if (newLog.trim()) {
      addLog(student.id, newLog.trim(), newTag);
      setNewLog('');
      setAddLogOpen(false);
    }
  };

  const handleTransfer = () => {
    if (transferBatchId) {
      transferStudent(student.id, transferBatchId);
      setTransferOpen(false);
      setTransferBatchId('');
    }
  };

  const handleGenerateReceipt = (paymentId: string) => {
    const payment = db.payments.find((p) => p.id === paymentId);
    if (!payment || payment.status !== 'paid') return;
    const pBatch = db.batches.find((b) => b.id === payment.batch_id);
    if (!pBatch) return;
    generateReceiptPDF({ payment, student: liveStudent, batch: pBatch, coach });
  };

  return (
    <Animated.View
      exiting={FadeOut}
      className="absolute inset-0 z-50 bg-onyx flex flex-col"
    >
      {/* Header */}
      <View className="px-5 pt-14 pb-4 bg-onyx-2 border-b border-white/10">
        <View className="flex flex-row items-center gap-3 mb-4">
          <Pressable
            onPress={onClose}
            className="h-9 w-9 flex flex-row items-center justify-center rounded-full bg-onyx-3 border border-white/10 text-white"
          >
            <ArrowLeft size={18} color="white" />
          </Pressable>
          <Text className="font-display text-lg font-bold text-white">Student Profile</Text>
        </View>
        <View className="flex flex-row items-center gap-4">
          <Avatar name={liveStudent.name} color={liveStudent.avatar_color} size={64} />
          <View className="flex-1">
            <Text className="font-display text-xl font-bold text-white">{liveStudent.name}</Text>
            <Text className="text-white/40 text-sm">{batch?.title}</Text>
            <View className="flex flex-row items-center gap-2 mt-1">
              <Text
                className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                style={{ backgroundColor: `${batch?.color}1a`, color: batch?.color }}
              >
                {batch?.sport_type}
              </Text>
              <Text className="text-white/30 text-xs">Age {liveStudent.age}</Text>
            </View>
          </View>
          <CommButtons student={liveStudent} coach={coach} size={34} />
        </View>
      </View>

      <ScrollView className="flex-1 px-5 pt-4 pb-10" showsVerticalScrollIndicator={false}>
        <View className="flex flex-col gap-4">
          {/* Metadata */}
          <View className="rounded-2xl bg-onyx-2 border border-white/10 p-4 flex flex-col gap-3">
            <InfoRow icon={<Phone size={14} color="rgba(255,255,255,0.4)" />} label="Phone" value={liveStudent.phone} />
            <InfoRow icon={<Mail size={14} color="rgba(255,255,255,0.4)" />} label="Email" value={liveStudent.email} />
            <InfoRow icon={<Calendar size={14} color="rgba(255,255,255,0.4)" />} label="Joined" value={new Date(liveStudent.joined_date).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })} />
            <InfoRow icon={<Phone size={14} color="rgba(255,255,255,0.4)" />} label="Guardian" value={liveStudent.guardian} />
          </View>

          {/* Batch transfer */}
          <View className="rounded-2xl bg-onyx-2 border border-white/10 p-4">
            <View className="flex flex-row items-center justify-between mb-3">
              <View className="flex flex-row items-center gap-2">
                <ArrowRightLeft size={16} color="#00e5ff" />
                <Text className="text-white/80 text-sm font-semibold">Batch Assignment</Text>
              </View>
              <Text
                className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                style={{ backgroundColor: `${batch?.color}1a`, color: batch?.color }}
              >
                {batch?.sport_type}
              </Text>
            </View>
            <Pressable
              onPress={() => setTransferOpen(true)}
              className="w-full flex flex-row items-center justify-between rounded-xl bg-onyx-3 border border-white/10 p-3"
            >
              <View>
                <Text className="text-white text-sm font-medium">{batch?.title}</Text>
                <Text className="text-white/40 text-[11px]">{batch?.schedule_time} · {batch?.schedule_days}</Text>
              </View>
              <ChevronDown size={16} color="rgba(255,255,255,0.4)" />
            </Pressable>
          </View>

          {/* Attendance summary */}
          <View className="rounded-2xl bg-onyx-2 border border-white/10 p-4">
            <View className="flex flex-row items-center justify-between mb-2">
              <Text className="text-white/80 text-sm font-semibold">Attendance Rate</Text>
              <Text className="font-display text-lg font-bold text-lime">{attendancePct}%</Text>
            </View>
            <View className="h-2 w-full rounded-full bg-onyx-3 overflow-hidden">
              <Animated.View
                className="h-full rounded-full bg-lime"
                style={{ width: `${attendancePct}%` }}
              />
            </View>
            <Text className="text-white/30 text-[11px] mt-2">
              {presentCount} present out of {attendance.length} sessions
            </Text>
          </View>

          {/* Student Logs */}
          <View className="rounded-2xl bg-onyx-2 border border-white/10 overflow-hidden">
            <Pressable
              onPress={() => setLogOpen(!logOpen)}
              className="w-full flex flex-row items-center justify-between p-4"
            >
              <View className="flex flex-row items-center gap-2">
                <StickyNote size={16} color="#00e5ff" />
                <Text className="text-white text-sm font-semibold">Student Logs</Text>
                <Text className="text-white/30 text-xs">({logs.length})</Text>
              </View>
              <ChevronDown size={18} color="rgba(255,255,255,0.4)" />
            </Pressable>
            {logOpen && (
              <View className="px-4 pb-4 flex flex-col gap-3">
                <Pressable
                  onPress={() => setAddLogOpen(true)}
                  className="flex flex-row items-center justify-center gap-2 rounded-xl border border-dashed border-white/20 py-2.5"
                >
                  <Plus size={14} color="rgba(255,255,255,0.5)" />
                  <Text className="text-white/50 text-xs">Add new log entry</Text>
                </Pressable>
                {logs.map((log) => (
                  <View key={log.id} className="flex flex-row gap-3">
                    <View className="flex flex-col items-center pt-1">
                      <View
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: tagColors[log.tag] }}
                      />
                      <View className="w-0.5 flex-1 bg-white/10" />
                    </View>
                    <View className="flex-1 pb-3">
                      <View className="flex flex-row items-center gap-2 mb-1">
                        <Text
                          className="text-[9px] font-semibold uppercase px-1.5 py-0.5 rounded"
                          style={{ backgroundColor: `${tagColors[log.tag]}1a`, color: tagColors[log.tag] }}
                        >
                          {log.tag}
                        </Text>
                        <Text className="text-white/30 text-[10px]">
                          {new Date(log.created_at).toLocaleDateString('en-US', { day: 'numeric', month: 'short' })}
                        </Text>
                      </View>
                      <Text className="text-white/70 text-xs leading-relaxed">{log.note}</Text>
                    </View>
                  </View>
                ))}
              </View>
            )}
          </View>

          {/* Attendance history */}
          <View className="rounded-2xl bg-onyx-2 border border-white/10 p-4">
            <Text className="text-white/80 text-sm font-semibold mb-3">Attendance History</Text>
            <View className="flex flex-col gap-2">
              {attendance.slice(0, 12).map((a) => (
                <View key={a.id} className="flex flex-row items-center justify-between">
                  <Text className="text-white/50 text-xs">
                    {new Date(a.date).toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short' })}
                  </Text>
                  <View className="flex flex-row items-center gap-1.5">
                    <Text
                      className="text-xs font-medium"
                      style={{ color: a.status === 'present' ? '#ccff00' : '#ff4d4d' }}
                    >
                      {a.status === 'present' ? 'Present' : 'Absent'}
                    </Text>
                    {a.status === 'present' ? (
                      <Check size={12} color="#ccff00" />
                    ) : (
                      <X size={12} color="#ff4d4d" />
                    )}
                  </View>
                </View>
              ))}
            </View>
          </View>

          {/* Billing timeline */}
          <View className="rounded-2xl bg-onyx-2 border border-white/10 p-4 mb-10">
            <Text className="text-white/80 text-sm font-semibold mb-3">Billing Statement</Text>
            <View className="flex flex-col gap-3">
              {payments.map((p) => (
                <View key={p.id} className="flex flex-row gap-3">
                  <View className="flex flex-col items-center pt-1">
                    <View
                      className="h-2.5 w-2.5 rounded-full"
                      style={{
                        backgroundColor:
                          p.status === 'paid' ? '#ccff00' : p.status === 'overdue' ? '#ff4d4d' : '#ffb020',
                      }}
                    />
                    <View className="w-0.5 flex-1 bg-white/10" />
                  </View>
                  <View className="flex-1 pb-3">
                    <View className="flex flex-row items-center justify-between mb-0.5">
                      <Text className="text-white/70 text-xs font-medium">{p.invoice_no}</Text>
                      <View className="flex flex-row items-center">
                        <IndianRupee size={10} color="white" />
                        <Text className="text-white text-xs font-bold ml-0.5">
                          {p.amount.toLocaleString('en-IN')}
                        </Text>
                      </View>
                    </View>
                    <View className="flex flex-row items-center gap-2 flex-wrap">
                      <Text
                        className="text-[9px] font-semibold uppercase px-1.5 py-0.5 rounded"
                        style={{
                          backgroundColor:
                            p.status === 'paid' ? '#ccff001a' : p.status === 'overdue' ? '#ff4d4d1a' : '#ffb0201a',
                          color: p.status === 'paid' ? '#ccff00' : p.status === 'overdue' ? '#ff4d4d' : '#ffb020',
                        }}
                      >
                        {p.status}
                      </Text>
                      <Text className="text-white/30 text-[10px]">
                        Due {new Date(p.due_date).toLocaleDateString('en-US', { day: 'numeric', month: 'short' })}
                        {p.paid_date && ` · Paid ${new Date(p.paid_date).toLocaleDateString('en-US', { day: 'numeric', month: 'short' })}`}
                      </Text>
                      {p.status === 'paid' && (
                        <Pressable
                          onPress={() => handleGenerateReceipt(p.id)}
                          className="ml-auto flex flex-row items-center gap-1 px-2 py-0.5 rounded-full bg-lime/10 border border-lime/30"
                        >
                          <FileText size={10} color="#ccff00" />
                          <Text className="text-lime text-[9px] font-semibold">Receipt</Text>
                        </Pressable>
                      )}
                    </View>
                  </View>
                </View>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Add log sheet */}
      <Sheet open={addLogOpen} onClose={() => setAddLogOpen(false)} title="New Student Log">
        <View className="flex flex-col gap-4">
          <View className="flex flex-row gap-2 flex-wrap">
            {(['progress', 'behavior', 'injury', 'general'] as const).map((t) => (
              <Pressable
                key={t}
                onPress={() => setNewTag(t)}
                className="px-3 py-1.5 rounded-full border shrink-0"
                style={{
                  backgroundColor: newTag === t ? `${tagColors[t]}22` : '#222',
                  borderColor: newTag === t ? `${tagColors[t]}44` : '#2a2a2a',
                }}
              >
                <Text style={{ color: newTag === t ? tagColors[t] : '#6a6a6a', fontSize: 12, fontWeight: '500' }}>
                  {t}
                </Text>
              </Pressable>
            ))}
          </View>
          <TextInput
            multiline={true}
            numberOfLines={4}
            value={newLog}
            onChangeText={setNewLog}
            placeholder="Write your coaching note..."
            placeholderTextColor="rgba(255,255,255,0.3)"
            className="bg-onyx-3 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none"
            style={{ minHeight: 100, textAlignVertical: 'top' }}
          />
          <Pressable
            onPress={handleAddLog}
            className="w-full bg-lime text-onyx font-semibold py-3 rounded-xl text-sm"
          >
            <Text className="text-onyx font-semibold text-center text-sm">Save Log Entry</Text>
          </Pressable>
        </View>
      </Sheet>

      {/* Transfer sheet */}
      <Sheet open={transferOpen} onClose={() => setTransferOpen(false)} title="Transfer to Batch">
        <View className="flex flex-col gap-4">
          <Text className="text-white/40 text-xs">
            Move {liveStudent.name} to a different batch. This updates their schedule and fee structure.
          </Text>
          <View className="flex flex-col gap-2">
            {batches.map((b) => {
              const selected = transferBatchId === b.id;
              const isCurrent = b.id === liveStudent.batch_id;
              return (
                <Pressable
                  key={b.id}
                  onPress={() => setTransferBatchId(b.id)}
                  className="flex flex-row items-center gap-3 rounded-xl p-3"
                  style={{
                    backgroundColor: selected ? `${b.color}15` : '#1a1a1a',
                    borderWidth: 1, borderColor: selected ? `${b.color}44` : '#2a2a2a',
                  }}
                >
                  <View
                    className="h-9 w-9 rounded-xl flex flex-row items-center justify-center"
                    style={{ backgroundColor: `${b.color}1a`, borderWidth: 1, borderColor: `${b.color}33` }}
                  >
                    <Text style={{ color: b.color, fontSize: 14 }}>{b.sport_type.slice(0, 2)}</Text>
                  </View>
                  <View className="flex-1 text-left">
                    <Text className="text-white text-sm font-semibold">{b.title}</Text>
                    <Text className="text-white/40 text-[11px]">{b.schedule_time} · {b.schedule_days}</Text>
                  </View>
                  {isCurrent && (
                    <Text className="text-white/30 text-[10px] font-medium">Current</Text>
                  )}
                  {selected && <Check size={16} color="#ccff00" />}
                </Pressable>
              );
            })}
          </View>
          <Pressable
            onPress={handleTransfer}
            className="w-full bg-lime text-onyx font-semibold py-3 rounded-xl text-sm"
          >
            <Text className="text-onyx font-semibold text-center text-sm">Transfer Student</Text>
          </Pressable>
        </View>
      </Sheet>
    </Animated.View>
  );
}

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <View className="flex flex-row items-center gap-3">
      <View className="h-8 w-8 rounded-lg bg-onyx-3 flex flex-row items-center justify-center text-white/40">
        {icon}
      </View>
      <View className="flex-1">
        <Text className="text-white/30 text-[10px] uppercase tracking-wide">{label}</Text>
        <Text className="text-white/80 text-sm">{value}</Text>
      </View>
    </View>
  );
}

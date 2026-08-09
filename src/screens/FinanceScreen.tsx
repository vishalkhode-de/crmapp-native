import Animated, { FadeIn, FadeOut, SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { View, Text, TextInput, ScrollView } from 'react-native';
import { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  IndianRupee,
  Check,
  Clock,
  AlertTriangle,
  CheckCircle2,
  FileText,
} from 'lucide-react-native';
import { useStore } from '@/data/store';
import {
  getCoachBatches,
  getCoachPayments,
  getCoachStudents,
  getOverduePayments,
  type Payment,
} from '@/data/mockDB';
import { Avatar } from '@/components/ui/Avatar';
import { Pressable } from '@/components/ui/Pressable';
import { Skeleton } from '@/components/ui/Skeleton';
import { Sheet } from '@/components/ui/Sheet';
import { CommButtons } from '@/components/ui/CommButtons';
import { generateReceiptPDF } from '@/utils/reciept';

type Tab = 'all' | 'paid' | 'pending';

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.04 } },
};
const fadeUp = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] as const } },
};

export function FinanceScreen() {
  const { db, recordPayment, addPayment, currentCoachId } = useStore();
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>('all');
  const [fabOpen, setFabOpen] = useState(false);

  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(t);
  }, [currentCoachId]);

  const coachPayments = getCoachPayments(db, currentCoachId);
  const coach = db.coaches.find((c) => c.id === currentCoachId)!;
  const overduePayments = getOverduePayments(db, currentCoachId);

  const filtered = useMemo(() => {
    const sorted = [...coachPayments].sort((a, b) => b.due_date.localeCompare(a.due_date));
    if (tab === 'paid') return sorted.filter((p) => p.status === 'paid');
    if (tab === 'pending') return sorted.filter((p) => p.status === 'pending' || p.status === 'overdue');
    return sorted;
  }, [coachPayments, tab]);

  const totalPaid = coachPayments.filter((p) => p.status === 'paid').reduce((s, p) => s + p.amount, 0);
  const totalPending = coachPayments.filter((p) => p.status === 'pending').reduce((s, p) => s + p.amount, 0);
  const totalOverdue = coachPayments.filter((p) => p.status === 'overdue').reduce((s, p) => s + p.amount, 0);

  const tabs: { id: Tab; label: string; count: number }[] = [
    { id: 'all', label: 'All', count: coachPayments.length },
    { id: 'paid', label: 'Paid', count: coachPayments.filter((p) => p.status === 'paid').length },
    { id: 'pending', label: 'Pending / Overdue', count: coachPayments.filter((p) => p.status !== 'paid').length },
  ];

  const handleGenerateReceipt = (paymentId: string) => {
    const payment = db.payments.find((p) => p.id === paymentId);
    if (!payment || payment.status !== 'paid') return;
    const student = db.students.find((s) => s.id === payment.student_id);
    const batch = db.batches.find((b) => b.id === payment.batch_id);
    if (!student || !batch) return;
    generateReceiptPDF({ payment, student, batch, coach });
  };

  return (
    <ScrollView className="flex-1 bg-onyx px-5 pt-14 pb-32" showsVerticalScrollIndicator={false}>
      <Animated.View entering={SlideInDown.duration(500)} className="mb-5">
        <Text className="font-display text-2xl font-bold text-white">Financial Hub</Text>
        <Text className="text-white/40 text-sm mt-0.5">{coach.academy_name}</Text>
      </Animated.View>

      {/* Summary cards */}
      <Animated.View entering={SlideInDown.duration(500)} className="flex-row flex-wrap justify-start gap-2 mb-5">
        <SummaryCard label="Collected" value={loading ? null : totalPaid} color="#ccff00" icon={<CheckCircle2 size={14} color="#ccff00" />} />
        <SummaryCard label="Pending" value={loading ? null : totalPending} color="#ffb020" icon={<Clock size={14} color="#ffb020" />} />
        <SummaryCard label="Overdue" value={loading ? null : totalOverdue} color="#ff4d4d" icon={<AlertTriangle size={14} color="#ff4d4d" />} />
      </Animated.View>

      {/* Overdue follow-up widget */}
      {!loading && overduePayments.length > 0 && (
        <Animated.View entering={SlideInDown.duration(500)} className="rounded-2xl bg-onyx-2 border border-white/10 p-4 mb-5">
          <View className="flex flex-row items-center gap-2 mb-3">
            <AlertTriangle size={14} color="#ff4d4d" />
            <Text className="font-display text-sm font-bold text-white">Overdue Follow-ups</Text>
            <Text className="text-crimson text-[11px] font-medium ml-auto">{overduePayments.length} students</Text>
          </View>
          <View className="flex flex-col gap-2">
            {overduePayments.slice(0, 3).map((p) => {
              const student = db.students.find((s) => s.id === p.student_id);
              if (!student) return null;
              return (
                <View key={p.id} className="flex flex-row items-center gap-2.5 rounded-xl bg-onyx-2 border border-white/5 p-2.5">
                  <Avatar name={student.name} color={student.avatar_color} size={32} />
                  <View className="flex-1 min-w-0">
                    <Text className="text-white text-xs font-semibold truncate">{student.name}</Text>
                    <Text className="text-crimson text-[10px] font-medium">₹{p.amount.toLocaleString('en-IN')} · {p.invoice_no}</Text>
                  </View>
                  <CommButtons student={student} coach={coach} context="fee" size={28} />
                </View>
              );
            })}
          </View>
        </Animated.View>
      )}

      {/* Tabs */}
      <Animated.View entering={SlideInDown.duration(500)} className="flex flex-row gap-2 mb-4">
        {tabs.map((t) => (
          <Pressable
            key={t.id}
            onPress={() => setTab(t.id)}
            className="flex-1 flex flex-col items-center py-2.5 rounded-xl"
            style={{
              backgroundColor: tab === t.id ? '#ccff0015' : '#1a1a1a',
              borderWidth: 1, borderColor: tab === t.id ? '#ccff0044' : '#2a2a2a',
            }}
          >
            <Text
              className="text-[11px] font-semibold text-center leading-tight"
              style={{ color: tab === t.id ? '#ccff00' : '#6a6a6a' }}
            >
              {t.label}
            </Text>
            <Text className="text-[10px] text-white/30 mt-0.5">{t.count}</Text>
          </Pressable>
        ))}
      </Animated.View>

      {/* Transaction list */}
      <View className="flex flex-col gap-2 pb-24">
        {loading
          ? Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)
          : filtered.length === 0
            ? (
              <View className="flex flex-col items-center justify-center py-16">
                <Check size={32} color="rgba(255,255,255,0.3)" className="mb-2" />
                <Text className="text-sm text-white/30">No transactions in this view</Text>
              </View>
            )
            : filtered.map((payment) => (
              <TransactionRow
                key={payment.id}
                payment={payment}
                db={db}
                onRecord={(method) => recordPayment(payment.id, method)}
                onGenerateReceipt={() => handleGenerateReceipt(payment.id)}
              />
            ))}
      </View>

      {/* FAB */}
      <View className="absolute bottom-24 right-5 z-30">
        <Pressable
          onPress={() => setFabOpen(true)}
          className="h-14 w-14 rounded-full bg-lime flex flex-row items-center justify-center shadow-lg shadow-lime/30"
        >
          <Plus size={26} color="#121212" strokeWidth={2.5} />
        </Pressable>
      </View>

      <RecordPaymentSheet
        open={fabOpen}
        onClose={() => setFabOpen(false)}
        db={db}
        currentCoachId={currentCoachId}
        onSubmit={(studentId, batchId, amount, method) => {
          addPayment(studentId, batchId, amount, method);
          setFabOpen(false);
        }}
      />
    </ScrollView>
  );
}

function SummaryCard({
  label,
  value,
  color,
  icon,
}: {
  label: string;
  value: number | null;
  color: string;
  icon: React.ReactNode;
}) {
  return (
    <View className="rounded-2xl bg-onyx-2 border border-white/10 p-3 flex flex-col gap-1 w-[31%]">
      <View className="flex flex-row items-center gap-1.5">
        {icon}
        <Text className="text-[10px] font-medium text-white/40">{label}</Text>
      </View>
      {value === null ? (
        <Skeleton className="h-5 w-16" />
      ) : (
        <Text className="font-display text-sm font-bold text-white">
          ₹{(value / 1000).toFixed(1)}k
        </Text>
      )}
    </View>
  );
}

function TransactionRow({
  payment,
  db,
  onRecord,
  onGenerateReceipt,
}: {
  payment: Payment;
  db: ReturnType<typeof useStore>['db'];
  onRecord: (method: 'cash' | 'upi' | 'card') => void;
  onGenerateReceipt: () => void;
}) {
  const student = db.students.find((s) => s.id === payment.student_id);
  const batch = db.batches.find((b) => b.id === payment.batch_id);
  const [recordOpen, setRecordOpen] = useState(false);
  const overdue = payment.status === 'overdue';

  return (
    <>
      <Animated.View
        entering={SlideInDown.duration(500)}
        className="flex flex-row items-center gap-3 rounded-2xl p-3"
        style={{
          backgroundColor: overdue ? '#ff4d4d0d' : '#1a1a1a',
          borderWidth: 1, borderColor: overdue ? '#ff4d4d33' : '#ffffff0a',
        }}
      >
        {student && <Avatar name={student.name} color={student.avatar_color} size={38} />}
        <View className="flex-1 min-w-0">
          <View className="flex flex-row items-center gap-2">
            <Text className="text-white text-sm font-semibold truncate">{student?.name}</Text>
            {overdue && (
              <View className="flex flex-row items-center gap-0.5 bg-crimson/20 px-1.5 py-0.5 rounded-full">
                <AlertTriangle size={9} color="#ff4d4d" />
                <Text className="text-[8px] font-bold text-crimson uppercase">Overdue</Text>
              </View>
            )}
          </View>
          <Text className="text-white/40 text-[11px]">{batch?.sport_type} · {payment.invoice_no}</Text>
        </View>
        <View className="text-right shrink-0">
          <View className="flex flex-row items-center justify-end">
            <IndianRupee size={10} color="white" />
            <Text className="text-white text-sm font-bold ml-0.5">
              {payment.amount.toLocaleString('en-IN')}
            </Text>
          </View>
          {payment.status === 'paid' ? (
            <View className="flex flex-row items-center justify-end gap-1.5 mt-0.5">
              <Text className="text-lime text-[10px] flex flex-row items-center gap-0.5">
                <Check size={9} color="#ccff00" /> {payment.method}
              </Text>
              <Pressable
                onPress={onGenerateReceipt}
                className="flex flex-row items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-lime/10 border border-lime/30"
              >
                <FileText size={9} color="#ccff00" />
                <Text className="text-lime text-[8px] font-semibold">Receipt</Text>
              </Pressable>
            </View>
          ) : (
            <Pressable
              onPress={() => setRecordOpen(true)}
              className="mt-0.5"
            >
              <Text className="text-cyan text-[10px] font-semibold">Record Payment</Text>
            </Pressable>
          )}
        </View>
      </Animated.View>

      {/* Quick record sheet */}
      <Sheet open={recordOpen} onClose={() => setRecordOpen(false)} title="Record Payment">
        <View className="flex flex-col gap-4">
          <View className="rounded-xl bg-onyx-3 p-4 flex flex-row items-center justify-between">
            <View>
              <Text className="text-white text-sm font-semibold">{student?.name}</Text>
              <Text className="text-white/40 text-xs">{payment.invoice_no} · {batch?.sport_type}</Text>
            </View>
            <View className="flex flex-row items-center">
              <IndianRupee size={12} color="#ccff00" />
              <Text className="font-display text-lg font-bold text-lime ml-0.5">
                {payment.amount.toLocaleString('en-IN')}
              </Text>
            </View>
          </View>
          <Text className="text-white/40 text-xs">Select payment method</Text>
          <View className="flex-row flex-wrap justify-start gap-2">
            {(['cash', 'upi', 'card'] as const).map((m) => (
              <Pressable
                key={m}
                onPress={() => {
                  onRecord(m);
                  setRecordOpen(false);
                }}
                className="flex-1 flex flex-col items-center gap-1.5 py-4 rounded-xl bg-onyx-3 border border-white/10"
              >
                <Text className="text-2xl">{m === 'cash' ? '💵' : m === 'upi' ? '📱' : '💳'}</Text>
                <Text className="text-white/70 text-xs font-medium capitalize">{m}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      </Sheet>
    </>
  );
}

function RecordPaymentSheet({
  open,
  onClose,
  db,
  currentCoachId,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  db: ReturnType<typeof useStore>['db'];
  currentCoachId: string;
  onSubmit: (studentId: string, batchId: string, amount: number, method: 'cash' | 'upi' | 'card') => void;
}) {
  const [studentId, setStudentId] = useState('');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState<'cash' | 'upi' | 'card'>('cash');

  const students = getCoachStudents(db, currentCoachId);
  const batches = getCoachBatches(db, currentCoachId);
  const student = students.find((s) => s.id === studentId);
  const batch = student ? batches.find((b) => b.id === student.batch_id) : null;

  const handleSubmit = () => {
    if (studentId && amount && batch) {
      onSubmit(studentId, batch.id, parseInt(amount), method);
      setStudentId('');
      setAmount('');
      setMethod('cash');
    }
  };

  return (
    <Sheet open={open} onClose={onClose} title="Record New Payment">
      <View className="flex flex-col gap-4">
        <View>
          <Text className="text-white/40 text-xs font-medium mb-1.5 block">Student</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex flex-row" contentContainerStyle={{ gap: 8 }}>
            {students.map((s) => (
              <Pressable
                key={s.id}
                onPress={() => setStudentId(s.id)}
                className="px-4 py-2 rounded-xl"
                style={{
                  backgroundColor: studentId === s.id ? '#ccff0015' : '#222',
                  borderWidth: 1,
                  borderColor: studentId === s.id ? '#ccff0044' : '#2a2a2a'
                }}
              >
                <Text style={{ color: studentId === s.id ? '#ccff00' : '#fff' }} className="text-sm font-medium">
                  {s.name}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
        <View>
          <Text className="text-white/40 text-xs font-medium mb-1.5 block">Amount (₹)</Text>
          <TextInput
            keyboardType="numeric"
            value={amount}
            onChangeText={setAmount}
            placeholder={batch ? batch.monthly_fee.toString() : '0'}
            placeholderTextColor="rgba(255,255,255,0.3)"
            className="w-full bg-onyx-3 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none"
          />
          {batch && (
            <Text className="text-white/30 text-[10px] mt-1">Suggested: ₹{batch.monthly_fee}</Text>
          )}
        </View>
        <View>
          <Text className="text-white/40 text-xs font-medium mb-1.5 block">Method</Text>
          <View className="flex-row flex-wrap justify-start gap-2">
            {(['cash', 'upi', 'card'] as const).map((m) => (
              <Pressable
                key={m}
                onPress={() => setMethod(m)}
                className="flex-1 flex flex-col items-center gap-1 py-3 rounded-xl"
                style={{
                  backgroundColor: method === m ? '#ccff0015' : '#222',
                  borderWidth: 1, borderColor: method === m ? '#ccff0044' : '#2a2a2a',
                }}
              >
                <Text className="text-xl">{m === 'cash' ? '💵' : m === 'upi' ? '📱' : '💳'}</Text>
                <Text
                  className="text-xs font-medium capitalize"
                  style={{ color: method === m ? '#ccff00' : '#6a6a6a' }}
                >
                  {m}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
        <Pressable
          onPress={handleSubmit}
          className="w-full bg-lime py-3 rounded-xl"
        >
          <Text className="text-onyx font-semibold text-center text-sm">Record Payment</Text>
        </Pressable>
      </View>
    </Sheet>
  );
}

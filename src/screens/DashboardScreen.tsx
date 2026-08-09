import Animated, { FadeIn, FadeOut, SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { View, Text } from 'react-native';
import { useEffect, useState } from 'react';
import { TrendingUp, Users, CalendarCheck, IndianRupee, AlertTriangle, ChevronRight } from 'lucide-react-native';
import { useStore } from '@/data/store';
import {
  getActiveStudentCount,
  getTutorBatches,
  getTutorStudents,
  getMonthlyIncomeTrend,
  getMonthlyRevenue,
  getOverdueAmount,
  getOverduePayments,
  getWeeklyAttendancePct,
} from '@/data/mockDB';
import { getReminderBadge } from '@/utils/paymentReminders';
import { LineChart } from '@/components/ui/LineChart';
import { Skeleton } from '@/components/ui/Skeleton';
import { Avatar } from '@/components/ui/Avatar';
import { Pressable } from '@/components/ui/Pressable';
import { CommButtons } from '@/components/ui/CommButtons';

interface DashboardScreenProps {
  onOpenOverdue: () => void;
}

export function DashboardScreen({ onOpenOverdue }: DashboardScreenProps) {
  const { db, currentTutorId } = useStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => setLoading(false), 700);
    return () => clearTimeout(t);
  }, [currentTutorId]);

  const tutor = db.tutors.find((t) => t.id === currentTutorId);
  const activeStudents = getActiveStudentCount(db, currentTutorId);
  const weeklyAttendance = getWeeklyAttendancePct(db, currentTutorId);
  const monthlyRevenue = getMonthlyRevenue(db, currentTutorId);
  const overdueAmount = getOverdueAmount(db, currentTutorId);
  const incomeTrend = getMonthlyIncomeTrend(db, currentTutorId);
  const overduePayments = getOverduePayments(db, currentTutorId);
  const batches = getTutorBatches(db, currentTutorId);
  const students = getTutorStudents(db, currentTutorId);

  if (!tutor) return null;

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const firstName = tutor.name.split(' ')[0];

  return (
    <View className="flex-1 bg-onyx px-5 pt-4">
      {/* Greeting */}
      <Animated.View entering={SlideInDown.duration(500)} className="mb-6">
        <Text className="text-white/40 text-sm font-medium">{greeting}</Text>
        <Text className="font-display text-2xl font-bold text-white mt-0.5">{tutor.name}</Text>
        <Text className="text-white/30 text-xs mt-1">{tutor.academy_name}</Text>
      </Animated.View>

      {/* Summary card */}
      <Animated.View
        entering={SlideInDown.duration(500)}
        className="rounded-3xl bg-onyx-2 border border-white/10 p-5 mb-6"
      >
        <View className="flex-row flex-wrap justify-between gap-4">
          <Metric icon={<Users size={16} color="#ccff00" />} label="Active Students" value={loading ? null : activeStudents.toString()} color="#ccff00" />
          <Metric icon={<CalendarCheck size={16} color="#00e5ff" />} label="Weekly Attendance" value={loading ? null : `${weeklyAttendance}%`} color="#00e5ff" />
          <Metric icon={<IndianRupee size={16} color="#ccff00" />} label="Monthly Revenue" value={loading ? null : `₹${(monthlyRevenue / 1000).toFixed(1)}k`} color="#ccff00" />
          <Metric icon={<AlertTriangle size={16} color="#ff4d4d" />} label="Overdue Payments" value={loading ? null : `₹${(overdueAmount / 1000).toFixed(1)}k`} color="#ff4d4d" />
        </View>
      </Animated.View>

      {/* Overdue widget with comm actions */}
      {!loading && overduePayments.length > 0 && (
        <Animated.View entering={SlideInDown.duration(500)} className="rounded-3xl bg-onyx-2 border border-white/10 p-5 mb-6">
          <View className="flex flex-row items-center justify-between mb-3">
            <View className="flex flex-row items-center gap-2">
              <AlertTriangle size={16} color="#ff4d4d" />
              <Text className="font-display text-sm font-bold text-white">Overdue Follow-ups</Text>
            </View>
            <Pressable onPress={onOpenOverdue} className="flex flex-row items-center gap-0.5">
              <Text className="text-cyan text-[11px] font-semibold">View all</Text>
              <ChevronRight size={12} color="#00e5ff" />
            </Pressable>
          </View>
          <View className="flex flex-col gap-2">
            {overduePayments.slice(0, 3).map((p) => {
              const student = students.find((s) => s.id === p.student_id);
              const batch = batches.find((b) => b.id === p.batch_id);
              if (!student || !batch) return null;
              const badge = getReminderBadge(p, batch);
              return (
                <View key={p.id} className="flex flex-row items-center gap-2.5 rounded-xl bg-onyx-2 border border-white/5 p-2.5">
                  <Avatar name={student.name} color={student.avatar_color} size={32} />
                  <View className="flex-1 min-w-0">
                    <Text className="text-white text-xs font-semibold" numberOfLines={1}>{student.name}</Text>
                    <Text className="text-crimson text-[10px] font-medium">
                      ₹{p.amount.toLocaleString('en-IN')} · {badge.label}
                    </Text>
                  </View>
                  <CommButtons student={student} tutor={tutor} context="fee" size={28} />
                </View>
              );
            })}
          </View>
        </Animated.View>
      )}

      {/* Income chart */}
      <Animated.View entering={SlideInDown.duration(500)} className="rounded-3xl bg-onyx-2 border border-white/10 p-5 mb-6">
        <View className="flex flex-row items-center justify-between mb-4">
          <View>
            <Text className="font-display text-base font-bold text-white">Monthly Income Trend</Text>
            <Text className="text-white/30 text-xs mt-0.5">Last 6 months revenue</Text>
          </View>
          <View className="flex flex-row items-center gap-1.5 bg-lime/10 px-2.5 py-1 rounded-full">
            <TrendingUp size={12} color="#ccff00" />
            <Text className="text-lime text-xs font-semibold">
              {incomeTrend.length > 1 && incomeTrend[0].amount > 0
                ? `${(((incomeTrend[incomeTrend.length - 1].amount - incomeTrend[0].amount) / incomeTrend[0].amount) * 100).toFixed(1)}%`
                : '—'}
            </Text>
          </View>
        </View>
        {loading ? (
          <Skeleton className="h-[180px] w-full" />
        ) : (
          <LineChart
            data={incomeTrend.map((d) => ({ label: d.month, value: d.amount }))}
            color="#ccff00"
            height={180}
            formatValue={(v) => `₹${(v / 1000).toFixed(0)}k`}
          />
        )}
      </Animated.View>

      {/* Quick batch overview */}
      <Animated.View entering={SlideInDown.duration(500)} className="mb-8">
        <Text className="font-display text-base font-bold text-white mb-3">Today's Sessions</Text>
        <View className="flex flex-col gap-2.5">
          {loading
            ? Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)
            : batches.slice(0, 3).map((b) => (
                <Animated.View key={b.id} entering={SlideInDown.duration(500)} className="flex flex-row items-center gap-3 rounded-2xl bg-onyx-2 border border-white/5 p-3.5">
                  <View className="h-10 w-1 rounded-full" style={{ backgroundColor: b.color }} />
                  <View className="flex-1">
                    <Text className="text-white text-sm font-semibold">{b.title}</Text>
                    <Text className="text-white/40 text-xs">{b.sport_type} · {b.schedule_time}</Text>
                  </View>
                  <View className="items-end">
                    <Text className="text-white/60 text-xs font-medium">
                      {students.filter((s) => s.batch_id === b.id && s.status === 'active').length}/{b.capacity}
                    </Text>
                    <Text className="text-white/30 text-[10px]">enrolled</Text>
                  </View>
                </Animated.View>
              ))}
          {!loading && batches.length === 0 && (
            <View className="rounded-2xl bg-onyx-2 border border-white/10 p-6 items-center">
              <Text className="text-white/40 text-sm">No batches yet</Text>
              <Text className="text-white/20 text-[11px] mt-1">Create your first batch from the Batches tab.</Text>
            </View>
          )}
        </View>
      </Animated.View>
    </View>
  );
}

function Metric({
  icon,
  label,
  value,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | null;
  color: string;
}) {
  return (
    <View className="flex flex-col gap-1 w-[47%]">
      <View className="h-8 w-8 rounded-lg flex flex-row items-center justify-center" style={{ backgroundColor: `${color}1a` }}>
        {icon}
      </View>
      {value === null ? (
        <Skeleton className="h-6 w-16 mt-1" />
      ) : (
        <Text className="font-display text-xl font-bold text-white mt-0.5">{value}</Text>
      )}
      <Text className="text-white/40 text-[11px]">{label}</Text>
    </View>
  );
}

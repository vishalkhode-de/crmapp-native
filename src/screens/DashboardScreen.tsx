// import Animated, { FadeIn, FadeOut, SlideInDown, SlideOutDown } from 'react-native-reanimated';
// import { View, Text } from 'react-native';

// import { useEffect, useState } from 'react';
// import { TrendingUp, Users, CalendarCheck, IndianRupee, AlertTriangle, ChevronRight } from 'lucide-react-native';
// import { useStore } from '@/data/store';
// import {
//   getActiveStudentCount,
//   getCoachBatches,
//   getCoachStudents,
//   getMonthlyIncomeTrend,
//   getMonthlyRevenue,
//   getOverdueAmount,
//   getOverduePayments,
//   getWeeklyAttendancePct,
// } from '@/data/mockDB';
// import { LineChart } from '@/components/ui/LineChart';
// import { Skeleton } from '@/components/ui/Skeleton';
// import { Avatar } from '@/components/ui/Avatar';
// import { Pressable } from '@/components/ui/Pressable';
// import { CommButtons } from '@/components/ui/CommButtons';

// const stagger = {
//   hidden: {},
//   show: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
// };
// const fadeUp = {
//   hidden: { opacity: 0, y: 16 },
//   show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const } },
// };

// interface DashboardScreenProps {
//   onOpenOverdue: () => void;
// }

// export function DashboardScreen({ onOpenOverdue }: DashboardScreenProps) {
//   const { db, currentCoachId } = useStore();
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     setLoading(true);
//     const t = setTimeout(() => setLoading(false), 700);
//     return () => clearTimeout(t);
//   }, [currentCoachId]);

//   const coach = db.coaches.find((c) => c.id === currentCoachId)!;
//   const activeStudents = getActiveStudentCount(db, currentCoachId);
//   const weeklyAttendance = getWeeklyAttendancePct(db, currentCoachId);
//   const monthlyRevenue = getMonthlyRevenue(db, currentCoachId);
//   const overdueAmount = getOverdueAmount(db, currentCoachId);
//   const incomeTrend = getMonthlyIncomeTrend(db, currentCoachId);
//   const overduePayments = getOverduePayments(db, currentCoachId);
//   const batches = getCoachBatches(db, currentCoachId);
//   const students = getCoachStudents(db, currentCoachId);

//   const hour = new Date().getHours();
//   const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
//   const firstName = coach.name.replace('Coach ', '').split(' ')[0];

//   return (
//     <Animated.View entering={SlideInDown.duration(500)}   className="px-5 pt-14">
//       {/* Greeting */}
//       <Animated.View entering={SlideInDown.duration(500)} className="mb-6">
//         <Text className="text-white/40 text-sm font-medium">{greeting}, Coach</Text>
//         <Text className="font-display text-2xl font-bold text-white mt-0.5">{firstName} {coach.name.replace('Coach ', '').split(' ').slice(1).join(' ')}</Text>
//         <Text className="text-white/30 text-xs mt-1">{coach.academy_name}</Text>
//       </Animated.View>

//       {/* Summary card */}
//       <Animated.View
//         entering={SlideInDown.duration(500)}
//         className="rounded-3xl bg-gradient-to-br from-onyx-2 to-onyx-3 border border-white/10 p-5 mb-6"
//       >
//         <View className="flex-row flex-wrap justify-between gap-4">
//           <Metric icon={<Users size={16} />} label="Active Students" value={loading ? null : activeStudents.toString()} color="#ccff00" />
//           <Metric icon={<CalendarCheck size={16} />} label="Weekly Attendance" value={loading ? null : `${weeklyAttendance}%`} color="#00e5ff" />
//           <Metric icon={<IndianRupee size={16} />} label="Monthly Revenue" value={loading ? null : `₹${(monthlyRevenue / 1000).toFixed(1)}k`} color="#ccff00" />
//           <Metric icon={<AlertTriangle size={16} />} label="Overdue Payments" value={loading ? null : `₹${(overdueAmount / 1000).toFixed(1)}k`} color="#ff4d4d" />
//         </View>
//       </Animated.View>

//       {/* Overdue widget with comm actions */}
//       {!loading && overduePayments.length > 0 && (
//         <Animated.View entering={SlideInDown.duration(500)} className="rounded-3xl bg-crimson/5 border border-crimson/20 p-5 mb-6">
//           <View className="flex flex-row items-center justify-between mb-3">
//             <View className="flex flex-row items-center gap-2">
//               <AlertTriangle size={16} className="text-crimson" />
//               <Text className="font-display text-sm font-bold text-white">Overdue Follow-ups</Text>
//             </View>
//             <Pressable onPress={onOpenOverdue} className="flex flex-row items-center gap-0.5">
//               <Text className="text-cyan text-[11px] font-semibold">View all</Text>
//               <ChevronRight size={12} color="#00e5ff" />
//             </Pressable>
//           </View>
//           <View className="flex flex-col gap-2">
//             {overduePayments.slice(0, 3).map((p) => {
//               const student = students.find((s) => s.id === p.student_id);
//               if (!student) return null;
//               return (
//                 <View key={p.id} className="flex flex-row items-center gap-2.5 rounded-xl bg-onyx-2 border border-crimson/15 p-2.5">
//                   <Avatar name={student.name} color={student.avatar_color} size={32} />
//                   <View className="flex-1 min-w-0">
//                     <Text className="text-white text-xs font-semibold truncate">{student.name}</Text>
//                     <Text className="text-crimson text-[10px] font-medium">₹{p.amount.toLocaleString('en-IN')} overdue</Text>
//                   </View>
//                   <CommButtons student={student} coach={coach} context="fee" size={28} />
//                 </View>
//               );
//             })}
//           </View>
//         </Animated.View>
//       )}

//       {/* Income chart */}
//       <Animated.View entering={SlideInDown.duration(500)} className="rounded-3xl bg-onyx-2 border border-white/10 p-5 mb-6">
//         <View className="flex flex-row items-center justify-between mb-4">
//           <View>
//             <Text className="font-display text-base font-bold text-white">Monthly Income Trend</Text>
//             <Text className="text-white/30 text-xs mt-0.5">Last 6 months revenue</Text>
//           </View>
//           <View className="flex flex-row items-center gap-1.5 bg-lime/10 px-2.5 py-1 rounded-full">
//             <TrendingUp size={12} className="text-lime" />
//             <Text className="text-lime text-xs font-semibold">+12.4%</Text>
//           </View>
//         </View>
//         {loading ? (
//           <Skeleton className="h-[180px] w-full" />
//         ) : (
//           <LineChart
//             data={incomeTrend.map((d) => ({ label: d.month, value: d.amount }))}
//             color="#ccff00"
//             height={180}
//             formatValue={(v) => `₹${(v / 1000).toFixed(0)}k`}
//           />
//         )}
//       </Animated.View>

//       {/* Quick batch overview */}
//       <Animated.View entering={SlideInDown.duration(500)} className="mb-8">
//         <Text className="font-display text-base font-bold text-white mb-3">Today's Sessions</Text>
//         <View className="flex flex-col gap-2.5">
//           {loading
//             ? Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)
//             : batches.slice(0, 3).map((b) => (
//                 <Animated.View key={b.id} entering={SlideInDown.duration(500)} className="flex flex-row items-center gap-3 rounded-2xl bg-onyx-2 border border-white/5 p-3.5">
//                   <View className="h-10 w-1 rounded-full" style={{ backgroundColor: b.color }} />
//                   <View className="flex-1">
//                     <Text className="text-white text-sm font-semibold">{b.title}</Text>
//                     <Text className="text-white/40 text-xs">{b.sport_type} · {b.schedule_time}</Text>
//                   </View>
//                   <View className="text-right">
//                     <Text className="text-white/60 text-xs font-medium">
//                       {students.filter((s) => s.batch_id === b.id).length}/{b.capacity}
//                     </Text>
//                     <Text className="text-white/30 text-[10px]">enrolled</Text>
//                   </View>
//                 </Animated.View>
//               ))}
//         </View>
//       </Animated.View>
//     </Animated.View>
//   );
// }

// function Metric({
//   icon,
//   label,
//   value,
//   color,
// }: {
//   icon: React.ReactNode;
//   label: string;
//   value: string | null;
//   color: string;
// }) {
//   return (
//     <View className="flex flex-col gap-1 w-[47%]">
//       <View className="h-8 w-8 rounded-lg flex flex-row items-center justify-center" style={{ backgroundColor: `${color}1a` }}>
//         {icon}
//       </View>
//       {value === null ? (
//         <Skeleton className="h-6 w-16 mt-1" />
//       ) : (
//         <Text className="font-display text-xl font-bold text-white mt-0.5">{value}</Text>
//       )}
//       <Text className="text-white/40 text-[11px]">{label}</Text>
//     </View>
//   );
// }















import Animated, { FadeIn, FadeOut, SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { View, Text, ScrollView } from 'react-native';
import { useEffect, useState } from 'react';
import { TrendingUp, Users, CalendarCheck, IndianRupee, AlertTriangle, ChevronRight } from 'lucide-react-native';
import { useStore } from '@/data/store';
import {
  getActiveStudentCount,
  getCoachBatches,
  getCoachStudents,
  getMonthlyIncomeTrend,
  getMonthlyRevenue,
  getOverdueAmount,
  getOverduePayments,
  getWeeklyAttendancePct,
} from '@/data/mockDB';
import { LineChart } from '@/components/ui/LineChart';
import { Skeleton } from '@/components/ui/Skeleton';
import { Avatar } from '@/components/ui/Avatar';
import { Pressable } from '@/components/ui/Pressable';
import { CommButtons } from '@/components/ui/CommButtons';

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
};
const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const } },
};

interface DashboardScreenProps {
  onOpenOverdue: () => void;
}

export function DashboardScreen({ onOpenOverdue }: DashboardScreenProps) {
  const { db, currentCoachId } = useStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => setLoading(false), 700);
    return () => clearTimeout(t);
  }, [currentCoachId]);

  const coach = db.coaches.find((c) => c.id === currentCoachId)!;
  const activeStudents = getActiveStudentCount(db, currentCoachId);
  const weeklyAttendance = getWeeklyAttendancePct(db, currentCoachId);
  const monthlyRevenue = getMonthlyRevenue(db, currentCoachId);
  const overdueAmount = getOverdueAmount(db, currentCoachId);
  const incomeTrend = getMonthlyIncomeTrend(db, currentCoachId);
  const overduePayments = getOverduePayments(db, currentCoachId);
  const batches = getCoachBatches(db, currentCoachId);
  const students = getCoachStudents(db, currentCoachId);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const firstName = coach.name.replace('Coach ', '').split(' ')[0];

  return (
    <ScrollView className="flex-1 bg-onyx px-5 pt-14" showsVerticalScrollIndicator={false}>
      {/* Greeting */}
      <Animated.View entering={SlideInDown.duration(500)} className="mb-6">
        <Text className="text-white/40 text-sm font-medium">{greeting}, Coach</Text>
        <Text className="font-display text-2xl font-bold text-white mt-0.5">{firstName} {coach.name.replace('Coach ', '').split(' ').slice(1).join(' ')}</Text>
        <Text className="text-white/30 text-xs mt-1">{coach.academy_name}</Text>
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
              if (!student) return null;
              return (
                <View key={p.id} className="flex flex-row items-center gap-2.5 rounded-xl bg-onyx-2 border border-white/5 p-2.5">
                  <Avatar name={student.name} color={student.avatar_color} size={32} />
                  <View className="flex-1 min-w-0">
                    <Text className="text-white text-xs font-semibold truncate">{student.name}</Text>
                    <Text className="text-crimson text-[10px] font-medium">₹{p.amount.toLocaleString('en-IN')} overdue</Text>
                  </View>
                  <CommButtons student={student} coach={coach} context="fee" size={28} />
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
            <Text className="text-lime text-xs font-semibold">+12.4%</Text>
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
                <View className="text-right">
                  <Text className="text-white/60 text-xs font-medium">
                    {students.filter((s) => s.batch_id === b.id).length}/{b.capacity}
                  </Text>
                  <Text className="text-white/30 text-[10px]">enrolled</Text>
                </View>
              </Animated.View>
            ))}
        </View>
      </Animated.View>
    </ScrollView>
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

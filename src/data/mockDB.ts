// Relational mock database mirroring a Supabase schema.
// Tables: coaches, sports, batches, students, attendance, payments, student_logs, events, notifications
// Multi-tenant: all data is scoped by coach_id. The store filters by currentCoachId.

export type SportType = string;

export interface Coach {
  id: string;
  name: string;
  email: string;
  avatar_color: string;
  academy_name: string;
}

export interface Sport {
  id: string;
  coach_id: string;
  name: string;
  color: string;
  emoji: string;
}

export interface Batch {
  id: string;
  coach_id: string;
  title: string;
  sport_id: string;
  sport_type: string;
  schedule_time: string;
  schedule_days: string;
  capacity: number;
  monthly_fee: number;
  color: string;
}

export interface Student {
  id: string;
  batch_id: string;
  coach_id: string;
  name: string;
  age: number;
  phone: string;
  guardian: string;
  email: string;
  joined_date: string;
  avatar_color: string;
  status: 'active' | 'inactive';
}

export interface Attendance {
  id: string;
  student_id: string;
  batch_id: string;
  date: string;
  status: 'present' | 'absent';
}

export interface Payment {
  id: string;
  student_id: string;
  batch_id: string;
  amount: number;
  due_date: string;
  paid_date: string | null;
  status: 'paid' | 'pending' | 'overdue';
  method: 'cash' | 'upi' | 'card' | null;
  invoice_no: string;
}

export interface StudentLog {
  id: string;
  student_id: string;
  coach_id: string;
  note: string;
  created_at: string;
  tag: 'progress' | 'behavior' | 'injury' | 'general';
}

export interface EventItem {
  id: string;
  coach_id: string;
  title: string;
  date: string;
  time: string;
  description: string;
  target_batch_ids: string[];
  created_at: string;
}

export interface NotificationLog {
  id: string;
  event_id: string;
  coach_id: string;
  student_id: string;
  message: string;
  channel: 'push' | 'whatsapp' | 'sms';
  status: 'sent' | 'failed';
  sent_at: string;
}

export interface DB {
  coaches: Coach[];
  sports: Sport[];
  batches: Batch[];
  students: Student[];
  attendance: Attendance[];
  payments: Payment[];
  student_logs: StudentLog[];
  events: EventItem[];
  notifications: NotificationLog[];
}

const today = new Date();
const iso = (d: Date) => d.toISOString();
const ymd = (d: Date) => d.toISOString().slice(0, 10);
const daysAgo = (n: number) => {
  const d = new Date(today);
  d.setDate(d.getDate() - n);
  return d;
};
const monthsAgo = (n: number) => {
  const d = new Date(today);
  d.setMonth(d.getMonth() - n);
  return d;
};
const daysAhead = (n: number) => {
  const d = new Date(today);
  d.setDate(d.getDate() + n);
  return d;
};

const avatarPalette = [
  '#ccff00', '#00e5ff', '#ff4d9d', '#ffb020',
  '#7c5cff', '#00d4a8', '#ff6b3d', '#3d9eff',
];

const firstNames = [
  'Aarav', 'Diya', 'Vivaan', 'Ananya', 'Aditya', 'Ishaan', 'Saanvi', 'Arjun',
  'Myra', 'Kabir', 'Aanya', 'Reyansh', 'Kiara', 'Veer', 'Anika', 'Dhruv',
  'Naira', 'Arnav', 'Pari', 'Shaurya', 'Riya', 'Atharv', 'Sara', 'Rudra',
  'Tara', 'Ira', 'Neha', 'Rohan', 'Zara', 'Yuvan',
];
const lastNames = [
  'Sharma', 'Patel', 'Khan', 'Reddy', 'Nair', 'Iyer', 'Mehta', 'Rao',
  'Singh', 'Gupta', 'Verma', 'Bose', 'Das', 'Joshi',
];

function pick<T>(arr: T[], i: number): T {
  return arr[i % arr.length];
}

interface SportDef {
  name: string;
  color: string;
  emoji: string;
}

const sportDefs: SportDef[] = [
  { name: 'Boxing', color: '#ccff00', emoji: '🥊' },
  { name: 'Cricket', color: '#00e5ff', emoji: '🏏' },
  { name: 'Dance', color: '#ff4d9d', emoji: '💃' },
  { name: 'Music', color: '#ffb020', emoji: '🎵' },
  { name: 'Tennis', color: '#ccff00', emoji: '🎾' },
  { name: 'Swimming', color: '#00e5ff', emoji: '🏊' },
];

function buildCoachData(
  coach: Coach,
  coachPrefix: string,
  batchDefs: { title: string; sportIdx: number; time: string; days: string; capacity: number; fee: number; count: number }[],
  studentStartIdx: number
): { sports: Sport[]; batches: Batch[]; students: Student[]; attendance: Attendance[]; payments: Payment[]; logs: StudentLog[] } {
  const sports: Sport[] = sportDefs.map((s, i) => ({
    id: `${coachPrefix}_sport_${i}`,
    coach_id: coach.id,
    name: s.name,
    color: s.color,
    emoji: s.emoji,
  }));

  const batches: Batch[] = batchDefs.map((b, i) => {
    const sport = sports[b.sportIdx];
    return {
      id: `${coachPrefix}_batch_${i + 1}`,
      coach_id: coach.id,
      title: b.title,
      sport_id: sport.id,
      sport_type: sport.name,
      schedule_time: b.time,
      schedule_days: b.days,
      capacity: b.capacity,
      monthly_fee: b.fee,
      color: sport.color,
    };
  });

  let sIdx = studentStartIdx;
  const students: Student[] = [];
  batches.forEach((b, i) => {
    for (let j = 0; j < batchDefs[i].count; j++) {
      const idx = sIdx + j;
      const name = `${pick(firstNames, idx)} ${pick(lastNames, idx * 3 + 1)}`;
      students.push({
        id: `${b.id}_stu_${j}`,
        batch_id: b.id,
        coach_id: coach.id,
        name,
        age: 8 + (idx % 12),
        phone: `+91 9${(8000000000 + idx * 137).toString().slice(0, 9)}`,
        guardian: `${pick(firstNames, idx * 2 + 5)} ${pick(lastNames, idx * 3 + 2)}`,
        email: `${name.toLowerCase().replace(/\s/g, '.')}@mail.com`,
        joined_date: iso(monthsAgo(2 + (idx % 8))),
        avatar_color: pick(avatarPalette, idx),
        status: 'active',
      });
    }
    sIdx += batchDefs[i].count;
  });

  const attendance: Attendance[] = [];
  batches.forEach((b) => {
    const batchStudents = students.filter((s) => s.batch_id === b.id);
    for (let d = 45; d >= 0; d--) {
      const date = daysAgo(d);
      const dow = date.getDay();
      if (dow !== 1 && dow !== 3 && dow !== 5) continue;
      batchStudents.forEach((s, i) => {
        const seed = (d * 31 + i * 17 + s.name.length) % 100;
        const status: 'present' | 'absent' = seed < 85 ? 'present' : 'absent';
        attendance.push({
          id: `att_${s.id}_${ymd(date)}`,
          student_id: s.id,
          batch_id: b.id,
          date: ymd(date),
          status,
        });
      });
    }
  });

  const payments: Payment[] = [];
  batches.forEach((b) => {
    const batchStudents = students.filter((s) => s.batch_id === b.id);
    batchStudents.forEach((s, i) => {
      for (let m = 3; m >= 0; m--) {
        const due = monthsAgo(m);
        due.setDate(5);
        const dueStr = ymd(due);
        const older = m >= 1;
        const seed = (i * 13 + m * 7) % 100;
        let status: Payment['status'];
        let paidDate: string | null = null;
        let method: Payment['method'] = null;
        if (older) {
          status = seed < 90 ? 'paid' : 'overdue';
          if (status === 'paid') {
            const pd = new Date(due);
            pd.setDate(5 + (seed % 10));
            paidDate = ymd(pd);
            method = pick(['cash', 'upi', 'card'] as const, seed);
          }
        } else {
          if (seed < 55) {
            status = 'paid';
            const pd = new Date(due);
            pd.setDate(5 + (seed % 8));
            paidDate = ymd(pd);
            method = pick(['cash', 'upi', 'card'] as const, seed);
          } else if (seed < 80) {
            status = 'pending';
          } else {
            status = 'overdue';
          }
        }
        payments.push({
          id: `pay_${s.id}_${m}`,
          student_id: s.id,
          batch_id: b.id,
          amount: b.monthly_fee,
          due_date: dueStr,
          paid_date: paidDate,
          status,
          method,
          invoice_no: `INV-${coachPrefix}-${(1000 + i * 4 + (3 - m)).toString()}`,
        });
      }
    });
  });

  const logTemplates: { note: string; tag: StudentLog['tag'] }[] = [
    { note: 'Showed great improvement in footwork drills today. Keep pushing.', tag: 'progress' },
    { note: 'Distracted during warm-up. Spoke with guardian about focus at home.', tag: 'behavior' },
    { note: 'Mild wrist strain reported. Advised rest for 2 days and light stretching.', tag: 'injury' },
    { note: 'Mastered the new combination sequence ahead of schedule.', tag: 'progress' },
    { note: 'Excellent stamina in today\'s conditioning circuit.', tag: 'progress' },
    { note: 'Missed last two sessions, guardian cited school exams.', tag: 'general' },
    { note: 'Needs work on defensive guard. Will add specific drills next session.', tag: 'progress' },
    { note: 'Great attitude and leadership during partner work.', tag: 'behavior' },
  ];

  const logs: StudentLog[] = [];
  students.forEach((s, i) => {
    const logCount = 2 + (i % 3);
    for (let l = 0; l < logCount; l++) {
      const t = pick(logTemplates, i + l * 3);
      const d = daysAgo(l * 9 + (i % 5));
      logs.push({
        id: `log_${s.id}_${l}`,
        student_id: s.id,
        coach_id: coach.id,
        note: t.note,
        tag: t.tag,
        created_at: iso(d),
      });
    }
  });

  return { sports, batches, students, attendance, payments, logs };
}

function buildDB(): DB {
  const coach1: Coach = {
    id: 'coach_1',
    name: 'Coach Marcus Reid',
    email: 'marcus@apexacademy.com',
    avatar_color: '#ccff00',
    academy_name: 'Apex Performance Academy',
  };

  const coach2: Coach = {
    id: 'coach_2',
    name: 'Coach Priya Sharma',
    email: 'priya@elevatesports.com',
    avatar_color: '#00e5ff',
    academy_name: 'Elevate Sports Academy',
  };

  const c1Data = buildCoachData(coach1, 'c1', [
    { title: 'Elite Boxing Squad', sportIdx: 0, time: '06:00 - 07:30', days: 'Mon, Wed, Fri', capacity: 16, fee: 4500, count: 12 },
    { title: 'Junior Cricket Academy', sportIdx: 1, time: '16:00 - 18:00', days: 'Tue, Thu, Sat', capacity: 20, fee: 3500, count: 15 },
    { title: 'Contemporary Dance Crew', sportIdx: 2, time: '18:00 - 19:30', days: 'Mon, Wed, Fri', capacity: 14, fee: 3000, count: 10 },
    { title: 'Piano & Music Theory', sportIdx: 3, time: '17:00 - 18:00', days: 'Tue, Thu', capacity: 10, fee: 4000, count: 8 },
    { title: 'Tennis Development', sportIdx: 4, time: '07:00 - 08:30', days: 'Mon, Wed, Fri', capacity: 12, fee: 5000, count: 9 },
    { title: 'Sprint & Swim Conditioning', sportIdx: 5, time: '05:30 - 07:00', days: 'Tue, Thu, Sat', capacity: 15, fee: 4200, count: 11 },
  ], 0);

  const c2Data = buildCoachData(coach2, 'c2', [
    { title: 'Advanced Cricket Clinic', sportIdx: 1, time: '06:00 - 08:00', days: 'Mon, Wed, Fri', capacity: 18, fee: 5000, count: 14 },
    { title: 'Rhythmic Gymnastics', sportIdx: 2, time: '16:00 - 17:30', days: 'Tue, Thu', capacity: 12, fee: 3800, count: 8 },
    { title: 'Competitive Swimming', sportIdx: 5, time: '05:00 - 06:30', days: 'Mon, Wed, Fri', capacity: 16, fee: 4800, count: 10 },
  ], 100);

  const events: EventItem[] = [
    {
      id: 'evt_1',
      coach_id: coach1.id,
      title: 'Inter-Batch Boxing Championship',
      date: ymd(daysAhead(14)),
      time: '09:00',
      description: 'Annual boxing tournament across all boxing batches. Medals and certificates for winners.',
      target_batch_ids: ['c1_batch_1'],
      created_at: iso(daysAgo(5)),
    },
    {
      id: 'evt_2',
      coach_id: coach1.id,
      title: 'Cricket Selection Trials',
      date: ymd(daysAhead(7)),
      time: '07:00',
      description: 'Selection trials for the regional U-16 cricket tournament. Open to all cricket batch students.',
      target_batch_ids: ['c1_batch_2'],
      created_at: iso(daysAgo(3)),
    },
    {
      id: 'evt_3',
      coach_id: coach2.id,
      title: 'State Swimming Qualifiers',
      date: ymd(daysAhead(21)),
      time: '06:00',
      description: 'Qualifying rounds for the state-level swimming championship.',
      target_batch_ids: ['c2_batch_3'],
      created_at: iso(daysAgo(2)),
    },
  ];

  const notifications: NotificationLog[] = [
    {
      id: 'ntf_1',
      event_id: 'evt_1',
      coach_id: coach1.id,
      student_id: 'c1_batch_1_stu_0',
      message: 'Reminder: Inter-Batch Boxing Championship on ' + ymd(daysAhead(14)),
      channel: 'push',
      status: 'sent',
      sent_at: iso(daysAgo(5)),
    },
  ];

  return {
    coaches: [coach1, coach2],
    sports: [...c1Data.sports, ...c2Data.sports],
    batches: [...c1Data.batches, ...c2Data.batches],
    students: [...c1Data.students, ...c2Data.students],
    attendance: [...c1Data.attendance, ...c2Data.attendance],
    payments: [...c1Data.payments, ...c2Data.payments],
    student_logs: [...c1Data.logs, ...c2Data.logs],
    events,
    notifications,
  };
}

export const seedDB: DB = buildDB();

// ===== Per-coach filtered selectors =====

export function getCoachSports(db: DB, coachId: string): Sport[] {
  return db.sports.filter((s) => s.coach_id === coachId);
}

export function getCoachBatches(db: DB, coachId: string): Batch[] {
  return db.batches.filter((b) => b.coach_id === coachId);
}

export function getCoachStudents(db: DB, coachId: string): Student[] {
  return db.students.filter((s) => s.coach_id === coachId);
}

export function getCoachPayments(db: DB, coachId: string): Payment[] {
  return db.payments.filter((p) => {
    const student = db.students.find((s) => s.id === p.student_id);
    return student?.coach_id === coachId;
  });
}

export function getCoachAttendance(db: DB, coachId: string): Attendance[] {
  const batchIds = new Set(getCoachBatches(db, coachId).map((b) => b.id));
  return db.attendance.filter((a) => batchIds.has(a.batch_id));
}

export function getCoachEvents(db: DB, coachId: string): EventItem[] {
  return db.events.filter((e) => e.coach_id === coachId);
}

export function getCoachNotifications(db: DB, coachId: string): NotificationLog[] {
  return db.notifications.filter((n) => n.coach_id === coachId);
}

export function getMonthlyIncomeTrend(db: DB, coachId: string): { month: string; amount: number }[] {
  const months: { month: string; amount: number }[] = [];
  const coachPayments = getCoachPayments(db, coachId);
  for (let m = 5; m >= 0; m--) {
    const d = monthsAgo(m);
    const label = d.toLocaleString('en-US', { month: 'short' });
    const monthStart = new Date(d.getFullYear(), d.getMonth(), 1);
    const monthEnd = new Date(d.getFullYear(), d.getMonth() + 1, 1);
    const amount = coachPayments
      .filter((p) => p.status === 'paid' && p.paid_date)
      .filter((p) => {
        const pd = new Date(p.paid_date!);
        return pd >= monthStart && pd < monthEnd;
      })
      .reduce((sum, p) => sum + p.amount, 0);
    months.push({ month: label, amount });
  }
  return months;
}

export function getWeeklyAttendancePct(db: DB, coachId: string): number {
  const weekAgo = daysAgo(7);
  const recent = getCoachAttendance(db, coachId).filter((a) => new Date(a.date) >= weekAgo);
  if (recent.length === 0) return 0;
  const present = recent.filter((a) => a.status === 'present').length;
  return Math.round((present / recent.length) * 100);
}

export function getMonthlyRevenue(db: DB, coachId: string): number {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  return getCoachPayments(db, coachId)
    .filter((p) => p.status === 'paid' && p.paid_date)
    .filter((p) => new Date(p.paid_date!) >= monthStart)
    .reduce((sum, p) => sum + p.amount, 0);
}

export function getOverdueAmount(db: DB, coachId: string): number {
  return getCoachPayments(db, coachId)
    .filter((p) => p.status === 'overdue')
    .reduce((sum, p) => sum + p.amount, 0);
}

export function getOverduePayments(db: DB, coachId: string): Payment[] {
  return getCoachPayments(db, coachId).filter((p) => p.status === 'overdue');
}

export function getActiveStudentCount(db: DB, coachId: string): number {
  return getCoachStudents(db, coachId).filter((s) => s.status === 'active').length;
}

export function getBatchAbsenteeism(
  db: DB,
  batchId: string
): { month: string; absent: number; total: number }[] {
  const result: { month: string; absent: number; total: number }[] = [];
  for (let m = 5; m >= 0; m--) {
    const d = monthsAgo(m);
    const label = d.toLocaleString('en-US', { month: 'short' });
    const monthStart = new Date(d.getFullYear(), d.getMonth(), 1);
    const monthEnd = new Date(d.getFullYear(), d.getMonth() + 1, 1);
    const records = db.attendance.filter(
      (a) => a.batch_id === batchId && new Date(a.date) >= monthStart && new Date(a.date) < monthEnd
    );
    const absent = records.filter((a) => a.status === 'absent').length;
    result.push({ month: label, absent, total: records.length });
  }
  return result;
}

export function getSportEmoji(name: string): string {
  const found = sportDefs.find((s) => s.name === name);
  return found?.emoji ?? '🏆';
}

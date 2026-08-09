// Relational domain model mirroring a future Supabase schema.
// Tables: tutors, sports, batches, students, attendance, payments, student_logs, events, notifications
// Multi-tenant: all data is scoped by tutor_id. The store filters by currentTutorId.

export type SportType = string;

export type TutorApprovalStatus = 'pending' | 'approved' | 'rejected';

export interface Tutor {
  id: string;
  name: string;
  email: string;
  phone: string;
  postal_code: string;
  avatar_color: string;
  academy_name: string;
  bio?: string;
  /** Gate on platform access. Real cross-device admin control needs Supabase — see AdminConsole. */
  status: TutorApprovalStatus;
  /** Admin-controlled credibility badge shown on Community cards — distinct from `status`. */
  verified: boolean;
  /** Self-declared credentials/achievements, e.g. "State finalist". Max 5, unverified claims. */
  title_tags: string[];
  /** Local file URIs for up to 3 compressed certification/credential images. */
  certification_image_uris: string[];
}

export interface Sport {
  id: string;
  tutor_id: string;
  name: string;
  color: string;
  emoji: string;
}

export interface PaymentReminderPolicy {
  reminder_before_days: number;
  reminder_on_due: boolean;
  reminder_overdue_after_days: number;
}

export interface Batch extends PaymentReminderPolicy {
  id: string;
  tutor_id: string;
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
  tutor_id: string;
  name: string;
  age: number;
  phone: string;
  guardian: string;
  /** Who fee/session reminders should actually reach — falls back to `phone` only if genuinely absent. */
  guardian_phone: string;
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
  tutor_id: string;
  note: string;
  created_at: string;
  tag: 'progress' | 'behavior' | 'injury' | 'general';
}

export interface EventItem {
  id: string;
  tutor_id: string;
  title: string;
  date: string;
  time: string;
  description: string;
  target_batch_ids: string[];
  /** Individually targeted students, in addition to whole target_batch_ids — the two are unioned, not exclusive. */
  target_student_ids: string[];
  created_at: string;
}

/** All students an event reaches: everyone in a targeted batch, plus anyone individually targeted. */
export function getEventTargetStudents(db: DB, event: EventItem): Student[] {
  const batchIds = new Set(event.target_batch_ids);
  const individualIds = new Set(event.target_student_ids);
  return db.students.filter((s) => batchIds.has(s.batch_id) || individualIds.has(s.id));
}

export interface NotificationLog {
  id: string;
  event_id: string;
  tutor_id: string;
  student_id: string;
  message: string;
  channel: 'push' | 'whatsapp' | 'sms';
  status: 'sent' | 'failed';
  sent_at: string;
}

export interface DB {
  tutors: Tutor[];
  sports: Sport[];
  batches: Batch[];
  students: Student[];
  attendance: Attendance[];
  payments: Payment[];
  student_logs: StudentLog[];
  events: EventItem[];
  notifications: NotificationLog[];
}

export const DEFAULT_PAYMENT_POLICY: PaymentReminderPolicy = {
  reminder_before_days: 3,
  reminder_on_due: true,
  reminder_overdue_after_days: 2,
};

export function createEmptyDB(): DB {
  return {
    tutors: [],
    sports: [],
    batches: [],
    students: [],
    attendance: [],
    payments: [],
    student_logs: [],
    events: [],
    notifications: [],
  };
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

function buildTutorData(
  tutor: Tutor,
  tutorPrefix: string,
  batchDefs: { title: string; sportIdx: number; time: string; days: string; capacity: number; fee: number; count: number }[],
  studentStartIdx: number
): { sports: Sport[]; batches: Batch[]; students: Student[]; attendance: Attendance[]; payments: Payment[]; logs: StudentLog[] } {
  const sports: Sport[] = sportDefs.map((s, i) => ({
    id: `${tutorPrefix}_sport_${i}`,
    tutor_id: tutor.id,
    name: s.name,
    color: s.color,
    emoji: s.emoji,
  }));

  const batches: Batch[] = batchDefs.map((b, i) => {
    const sport = sports[b.sportIdx];
    return {
      id: `${tutorPrefix}_batch_${i + 1}`,
      tutor_id: tutor.id,
      title: b.title,
      sport_id: sport.id,
      sport_type: sport.name,
      schedule_time: b.time,
      schedule_days: b.days,
      capacity: b.capacity,
      monthly_fee: b.fee,
      color: sport.color,
      ...DEFAULT_PAYMENT_POLICY,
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
        tutor_id: tutor.id,
        name,
        age: 8 + (idx % 12),
        phone: `+91 9${(8000000000 + idx * 137).toString().slice(0, 9)}`,
        guardian: `${pick(firstNames, idx * 2 + 5)} ${pick(lastNames, idx * 3 + 2)}`,
        guardian_phone: `+91 8${(7000000000 + idx * 173).toString().slice(0, 9)}`,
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
          invoice_no: `INV-${tutorPrefix}-${(1000 + i * 4 + (3 - m)).toString()}`,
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
        tutor_id: tutor.id,
        note: t.note,
        tag: t.tag,
        created_at: iso(d),
      });
    }
  });

  return { sports, batches, students, attendance, payments, logs };
}

/** Sample data for local demo/testing only — never auto-loaded; a real app starts from `createEmptyDB()` and grows through tutor registration. */
export function createDemoDB(): DB {
  const tutor1: Tutor = {
    id: 'tutor_1',
    name: 'Marcus Reid',
    email: 'marcus@apexacademy.com',
    phone: '+91 98200 11122',
    postal_code: '400001',
    avatar_color: '#ccff00',
    academy_name: 'Apex Performance Academy',
    bio: 'Boxing, cricket and dance coaching for ages 8-18.',
    status: 'approved',
    verified: true,
    title_tags: ['12+ years experience', 'National-level boxing coach'],
    certification_image_uris: [],
  };

  const tutor2: Tutor = {
    id: 'tutor_2',
    name: 'Priya Sharma',
    email: 'priya@elevatesports.com',
    phone: '+91 98450 33344',
    postal_code: '560001',
    avatar_color: '#00e5ff',
    academy_name: 'Elevate Sports Academy',
    bio: 'Competitive swimming and gymnastics training.',
    status: 'approved',
    verified: true,
    title_tags: ['State finalist', '8+ years experience'],
    certification_image_uris: [],
  };

  const t1Data = buildTutorData(tutor1, 't1', [
    { title: 'Elite Boxing Squad', sportIdx: 0, time: '06:00 - 07:30', days: 'Mon, Wed, Fri', capacity: 16, fee: 4500, count: 12 },
    { title: 'Junior Cricket Academy', sportIdx: 1, time: '16:00 - 18:00', days: 'Tue, Thu, Sat', capacity: 20, fee: 3500, count: 15 },
    { title: 'Contemporary Dance Crew', sportIdx: 2, time: '18:00 - 19:30', days: 'Mon, Wed, Fri', capacity: 14, fee: 3000, count: 10 },
    { title: 'Piano & Music Theory', sportIdx: 3, time: '17:00 - 18:00', days: 'Tue, Thu', capacity: 10, fee: 4000, count: 8 },
    { title: 'Tennis Development', sportIdx: 4, time: '07:00 - 08:30', days: 'Mon, Wed, Fri', capacity: 12, fee: 5000, count: 9 },
    { title: 'Sprint & Swim Conditioning', sportIdx: 5, time: '05:30 - 07:00', days: 'Tue, Thu, Sat', capacity: 15, fee: 4200, count: 11 },
  ], 0);

  const t2Data = buildTutorData(tutor2, 't2', [
    { title: 'Advanced Cricket Clinic', sportIdx: 1, time: '06:00 - 08:00', days: 'Mon, Wed, Fri', capacity: 18, fee: 5000, count: 14 },
    { title: 'Rhythmic Gymnastics', sportIdx: 2, time: '16:00 - 17:30', days: 'Tue, Thu', capacity: 12, fee: 3800, count: 8 },
    { title: 'Competitive Swimming', sportIdx: 5, time: '05:00 - 06:30', days: 'Mon, Wed, Fri', capacity: 16, fee: 4800, count: 10 },
  ], 100);

  const events: EventItem[] = [
    {
      id: 'evt_1',
      tutor_id: tutor1.id,
      title: 'Inter-Batch Boxing Championship',
      date: ymd(daysAhead(14)),
      time: '09:00',
      description: 'Annual boxing tournament across all boxing batches. Medals and certificates for winners.',
      target_batch_ids: ['t1_batch_1'],
      target_student_ids: [],
      created_at: iso(daysAgo(5)),
    },
    {
      id: 'evt_2',
      tutor_id: tutor1.id,
      title: 'Cricket Selection Trials',
      date: ymd(daysAhead(7)),
      time: '07:00',
      description: 'Selection trials for the regional U-16 cricket tournament. Open to all cricket batch students.',
      target_batch_ids: ['t1_batch_2'],
      target_student_ids: [],
      created_at: iso(daysAgo(3)),
    },
    {
      id: 'evt_3',
      tutor_id: tutor2.id,
      title: 'State Swimming Qualifiers',
      date: ymd(daysAhead(21)),
      time: '06:00',
      description: 'Qualifying rounds for the state-level swimming championship.',
      target_batch_ids: ['t2_batch_3'],
      target_student_ids: [],
      created_at: iso(daysAgo(2)),
    },
  ];

  const notifications: NotificationLog[] = [
    {
      id: 'ntf_1',
      event_id: 'evt_1',
      tutor_id: tutor1.id,
      student_id: 't1_batch_1_stu_0',
      message: 'Reminder: Inter-Batch Boxing Championship on ' + ymd(daysAhead(14)),
      channel: 'push',
      status: 'sent',
      sent_at: iso(daysAgo(5)),
    },
  ];

  return {
    tutors: [tutor1, tutor2],
    sports: [...t1Data.sports, ...t2Data.sports],
    batches: [...t1Data.batches, ...t2Data.batches],
    students: [...t1Data.students, ...t2Data.students],
    attendance: [...t1Data.attendance, ...t2Data.attendance],
    payments: [...t1Data.payments, ...t2Data.payments],
    student_logs: [...t1Data.logs, ...t2Data.logs],
    events,
    notifications,
  };
}

// ===== Per-tutor filtered selectors =====

export function getTutorSports(db: DB, tutorId: string): Sport[] {
  return db.sports.filter((s) => s.tutor_id === tutorId);
}

export function getTutorBatches(db: DB, tutorId: string): Batch[] {
  return db.batches.filter((b) => b.tutor_id === tutorId);
}

export function getTutorStudents(db: DB, tutorId: string): Student[] {
  return db.students.filter((s) => s.tutor_id === tutorId);
}

export function getTutorPayments(db: DB, tutorId: string): Payment[] {
  return db.payments.filter((p) => {
    const student = db.students.find((s) => s.id === p.student_id);
    return student?.tutor_id === tutorId;
  });
}

export function getTutorAttendance(db: DB, tutorId: string): Attendance[] {
  const batchIds = new Set(getTutorBatches(db, tutorId).map((b) => b.id));
  return db.attendance.filter((a) => batchIds.has(a.batch_id));
}

export function getTutorEvents(db: DB, tutorId: string): EventItem[] {
  return db.events.filter((e) => e.tutor_id === tutorId);
}

export function getTutorNotifications(db: DB, tutorId: string): NotificationLog[] {
  return db.notifications.filter((n) => n.tutor_id === tutorId);
}

export function getMonthlyIncomeTrend(db: DB, tutorId: string): { month: string; amount: number }[] {
  const months: { month: string; amount: number }[] = [];
  const tutorPayments = getTutorPayments(db, tutorId);
  for (let m = 5; m >= 0; m--) {
    const d = monthsAgo(m);
    const label = d.toLocaleString('en-US', { month: 'short' });
    const monthStart = new Date(d.getFullYear(), d.getMonth(), 1);
    const monthEnd = new Date(d.getFullYear(), d.getMonth() + 1, 1);
    const amount = tutorPayments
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

export function getWeeklyAttendancePct(db: DB, tutorId: string): number {
  const weekAgo = daysAgo(7);
  const recent = getTutorAttendance(db, tutorId).filter((a) => new Date(a.date) >= weekAgo);
  if (recent.length === 0) return 0;
  const present = recent.filter((a) => a.status === 'present').length;
  return Math.round((present / recent.length) * 100);
}

export function getMonthlyRevenue(db: DB, tutorId: string): number {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  return getTutorPayments(db, tutorId)
    .filter((p) => p.status === 'paid' && p.paid_date)
    .filter((p) => new Date(p.paid_date!) >= monthStart)
    .reduce((sum, p) => sum + p.amount, 0);
}

export function getOverdueAmount(db: DB, tutorId: string): number {
  return getTutorPayments(db, tutorId)
    .filter((p) => p.status === 'overdue')
    .reduce((sum, p) => sum + p.amount, 0);
}

export function getOverduePayments(db: DB, tutorId: string): Payment[] {
  return getTutorPayments(db, tutorId).filter((p) => p.status === 'overdue');
}

export function getActiveStudentCount(db: DB, tutorId: string): number {
  return getTutorStudents(db, tutorId).filter((s) => s.status === 'active').length;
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

/** Derived (not persisted) reminder status for a payment, based on its batch's reminder policy and today's date. */
export type ReminderStatus =
  | { kind: 'paid' }
  | { kind: 'upcoming'; daysUntilDue: number; willRemindSoon: boolean }
  | { kind: 'due_today' }
  | { kind: 'overdue'; daysOverdue: number; reminderDue: boolean };

export function getPaymentReminderStatus(payment: Payment, policy: PaymentReminderPolicy): ReminderStatus {
  if (payment.status === 'paid') return { kind: 'paid' };

  const due = new Date(payment.due_date);
  const now = new Date();
  const msPerDay = 1000 * 60 * 60 * 24;
  const diffDays = Math.round((due.getTime() - now.getTime()) / msPerDay);

  if (diffDays > 0) {
    return {
      kind: 'upcoming',
      daysUntilDue: diffDays,
      willRemindSoon: diffDays <= policy.reminder_before_days,
    };
  }
  if (diffDays === 0) {
    return { kind: 'due_today' };
  }
  const daysOverdue = -diffDays;
  return {
    kind: 'overdue',
    daysOverdue,
    reminderDue: daysOverdue >= policy.reminder_overdue_after_days,
  };
}

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { repository } from '@/data';
import type { ParsedStudentRow } from '@/utils/studentImport';
import {
  createEmptyDB,
  DEFAULT_PAYMENT_POLICY,
  type Batch,
  type DB,
  type Payment,
  type PaymentReminderPolicy,
  type Sport,
  type Student,
  type StudentLog,
  type Tutor,
  type TutorApprovalStatus,
} from '@/data/mockDB';

interface StoreValue {
  db: DB;
  hydrated: boolean;
  hydrationError: string | null;
  currentTutorId: string;
  setCurrentTutorId: (id: string) => void;

  registerTutor: (input: Omit<Tutor, 'id' | 'status' | 'verified' | 'certification_image_uris'>) => Promise<Tutor>;
  updateTutorProfile: (id: string, patch: Partial<Omit<Tutor, 'id'>>) => Promise<void>;
  loadDemoData: () => Promise<void>;

  /** Admin (local demo) actions — see AdminConsole. */
  setTutorApprovalStatus: (tutorId: string, status: TutorApprovalStatus) => Promise<void>;
  setTutorVerified: (tutorId: string, verified: boolean) => Promise<void>;
  addCertificationImage: (tutorId: string, localUri: string) => Promise<void>;
  removeCertificationImage: (tutorId: string, storedUri: string) => Promise<void>;

  markAttendance: (studentId: string, batchId: string, date: string, status: 'present' | 'absent') => void;
  recordPayment: (paymentId: string, method: NonNullable<Payment['method']>) => void;
  addPayment: (studentId: string, batchId: string, amount: number, method: NonNullable<Payment['method']>) => void;
  addLog: (studentId: string, note: string, tag: StudentLog['tag']) => void;
  addSport: (name: string, color: string, emoji: string) => void;
  deleteSport: (sportId: string) => void;
  createBatch: (title: string, sportId: string, time: string, days: string, capacity: number, fee: number) => void;
  updateBatch: (
    batchId: string,
    patch: Partial<Pick<Batch, 'title' | 'schedule_time' | 'schedule_days' | 'capacity' | 'monthly_fee'>>
  ) => void;
  updateBatchPaymentPolicy: (batchId: string, policy: PaymentReminderPolicy) => void;
  addStudent: (
    name: string,
    age: number,
    phone: string,
    guardianPhone: string,
    email: string,
    guardian: string,
    batchId: string,
    joinedDate: string,
    avatarColor: string
  ) => void;
  addStudentsBulk: (batchId: string, rows: ParsedStudentRow[]) => Promise<number>;
  transferStudent: (studentId: string, newBatchId: string) => void;
  setStudentStatus: (studentId: string, status: Student['status']) => void;
  createEvent: (
    title: string,
    date: string,
    time: string,
    description: string,
    targetBatchIds: string[],
    targetStudentIds: string[]
  ) => Promise<string>;
  deleteEvent: (eventId: string) => void;
  sendEventNotifications: (eventId: string) => void;
}

const StoreContext = createContext<StoreValue | null>(null);

const sportEmojis = ['🥊', '🏏', '💃', '🎵', '🎾', '🏊', '🏆', '⚽', '🏀', '🤸', '🚴', '🏋️'];
const sportColors = ['#ccff00', '#00e5ff', '#ff4d9d', '#ffb020', '#7c5cff', '#00d4a8', '#ff6b3d', '#3d9eff'];

function upsertById<T extends { id: string }>(list: T[], record: T): T[] {
  const idx = list.findIndex((item) => item.id === record.id);
  if (idx === -1) return [...list, record];
  const next = [...list];
  next[idx] = record;
  return next;
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState<DB>(createEmptyDB());
  const [hydrated, setHydrated] = useState(false);
  const [hydrationError, setHydrationError] = useState<string | null>(null);
  const [currentTutorId, setCurrentTutorId] = useState<string>('');

  useEffect(() => {
    let cancelled = false;
    repository
      .getSnapshot()
      .then((snapshot) => {
        if (cancelled) return;
        setDb(snapshot);
        setCurrentTutorId((prev) => prev || snapshot.tutors[0]?.id || '');
        setHydrated(true);
      })
      .catch((err) => {
        if (cancelled) return;
        setHydrationError(err instanceof Error ? err.message : 'Failed to load saved data.');
        setHydrated(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const value = useMemo<StoreValue>(() => {
    return {
      db,
      hydrated,
      hydrationError,
      currentTutorId,
      setCurrentTutorId,

      registerTutor: async (input) => {
        const tutor = await repository.createTutor({
          ...input,
          status: 'pending',
          verified: false,
          certification_image_uris: [],
        });
        setDb((prev) => ({ ...prev, tutors: [...prev.tutors, tutor] }));
        setCurrentTutorId(tutor.id);
        return tutor;
      },

      updateTutorProfile: async (id, patch) => {
        const tutor = await repository.updateTutor(id, patch);
        setDb((prev) => ({ ...prev, tutors: upsertById(prev.tutors, tutor) }));
      },

      loadDemoData: async () => {
        const demo = await repository.loadDemoData();
        setDb(demo);
        setCurrentTutorId(demo.tutors[0]?.id ?? '');
      },

      setTutorApprovalStatus: async (tutorId, status) => {
        const tutor = await repository.setTutorApprovalStatus(tutorId, status);
        setDb((prev) => ({ ...prev, tutors: upsertById(prev.tutors, tutor) }));
      },

      setTutorVerified: async (tutorId, verified) => {
        const tutor = await repository.setTutorVerified(tutorId, verified);
        setDb((prev) => ({ ...prev, tutors: upsertById(prev.tutors, tutor) }));
      },

      addCertificationImage: async (tutorId, localUri) => {
        const existing = db.tutors.find((t) => t.id === tutorId)?.certification_image_uris ?? [];
        if (existing.length >= 3) return;
        const storedUri = await repository.saveTutorCertificationImage(tutorId, localUri);
        const tutor = await repository.updateTutor(tutorId, {
          certification_image_uris: [...existing, storedUri],
        });
        setDb((prev) => ({ ...prev, tutors: upsertById(prev.tutors, tutor) }));
      },

      removeCertificationImage: async (tutorId, storedUri) => {
        const existing = db.tutors.find((t) => t.id === tutorId)?.certification_image_uris ?? [];
        await repository.deleteTutorCertificationImage(storedUri);
        const tutor = await repository.updateTutor(tutorId, {
          certification_image_uris: existing.filter((u) => u !== storedUri),
        });
        setDb((prev) => ({ ...prev, tutors: upsertById(prev.tutors, tutor) }));
      },

      markAttendance: (studentId, batchId, date, status) => {
        repository.markAttendance(studentId, batchId, date, status).then((record) => {
          setDb((prev) => (prev ? { ...prev, attendance: upsertById(prev.attendance, record) } : prev));
        });
      },

      recordPayment: (paymentId, method) => {
        repository.recordPayment(paymentId, method).then((record) => {
          setDb((prev) => (prev ? { ...prev, payments: upsertById(prev.payments, record) } : prev));
        });
      },

      addPayment: (studentId, batchId, amount, method) => {
        const today = new Date().toISOString().slice(0, 10);
        const input: Omit<Payment, 'id'> = {
          student_id: studentId,
          batch_id: batchId,
          amount,
          due_date: today,
          paid_date: today,
          status: 'paid',
          method,
          invoice_no: `INV-MAN-${Math.floor(1000 + Math.random() * 9000)}`,
        };
        repository.createPayment(input).then((record) => {
          setDb((prev) => (prev ? { ...prev, payments: [record, ...prev.payments] } : prev));
        });
      },

      addLog: (studentId, note, tag) => {
        const input: Omit<StudentLog, 'id'> = {
          student_id: studentId,
          tutor_id: currentTutorId,
          note,
          tag,
          created_at: new Date().toISOString(),
        };
        repository.createStudentLog(input).then((record) => {
          setDb((prev) => (prev ? { ...prev, student_logs: [record, ...prev.student_logs] } : prev));
        });
      },

      addSport: (name, color, emoji) => {
        const input: Omit<Sport, 'id'> = { tutor_id: currentTutorId, name, color, emoji };
        repository.createSport(input).then((record) => {
          setDb((prev) => (prev ? { ...prev, sports: [...prev.sports, record] } : prev));
        });
      },

      deleteSport: (sportId) => {
        repository.deleteSport(sportId).then(() => {
          setDb((prev) => (prev ? { ...prev, sports: prev.sports.filter((s) => s.id !== sportId) } : prev));
        });
      },

      createBatch: (title, sportId, time, days, capacity, fee) => {
        const sport = db.sports.find((s) => s.id === sportId);
        if (!sport) return;
        const input: Omit<Batch, 'id'> = {
          tutor_id: currentTutorId,
          title,
          sport_id: sportId,
          sport_type: sport.name,
          schedule_time: time,
          schedule_days: days,
          capacity,
          monthly_fee: fee,
          color: sport.color,
          ...DEFAULT_PAYMENT_POLICY,
        };
        repository.createBatch(input).then((record) => {
          setDb((prev) => (prev ? { ...prev, batches: [...prev.batches, record] } : prev));
        });
      },

      updateBatch: (batchId, patch) => {
        repository.updateBatch(batchId, patch).then((record) => {
          setDb((prev) => ({ ...prev, batches: upsertById(prev.batches, record) }));
        });
      },

      updateBatchPaymentPolicy: (batchId, policy) => {
        repository.updateBatchPaymentPolicy(batchId, policy).then((record) => {
          setDb((prev) => (prev ? { ...prev, batches: upsertById(prev.batches, record) } : prev));
        });
      },

      addStudent: (name, age, phone, guardianPhone, email, guardian, batchId, joinedDate, avatarColor) => {
        const batch = db.batches.find((b) => b.id === batchId);
        if (!batch) return;
        const input: Omit<Student, 'id'> = {
          tutor_id: currentTutorId,
          name: name.trim(),
          age,
          phone: phone.trim(),
          guardian_phone: guardianPhone.trim(),
          email: email.trim(),
          guardian: guardian.trim(),
          batch_id: batchId,
          joined_date: joinedDate,
          avatar_color: avatarColor,
          status: 'active',
        };
        repository.createStudent(input).then((record) => {
          setDb((prev) => (prev ? { ...prev, students: [...prev.students, record] } : prev));
        });
      },

      addStudentsBulk: async (batchId, rows) => {
        const batch = db.batches.find((b) => b.id === batchId);
        if (!batch) return 0;
        const inputs: Omit<Student, 'id'>[] = rows.map((row, i) => ({
          tutor_id: currentTutorId,
          name: row.name,
          age: row.age,
          phone: row.phone,
          guardian_phone: row.guardianPhone,
          email: row.email,
          guardian: row.guardian,
          batch_id: batchId,
          joined_date: row.joinedDate,
          avatar_color: sportColors[i % sportColors.length],
          status: 'active',
        }));
        const created = await repository.createStudentsBulk(inputs);
        setDb((prev) => ({ ...prev, students: [...prev.students, ...created] }));
        return created.length;
      },

      transferStudent: (studentId, newBatchId) => {
        const newBatch = db.batches.find((b) => b.id === newBatchId);
        if (!newBatch) return;
        repository.updateStudentBatch(studentId, newBatchId).then((record) => {
          setDb((prev) => (prev ? { ...prev, students: upsertById(prev.students, record) } : prev));
        });
      },

      setStudentStatus: (studentId, status) => {
        repository.setStudentStatus(studentId, status).then((record) => {
          setDb((prev) => ({ ...prev, students: upsertById(prev.students, record) }));
        });
      },

      createEvent: async (title, date, time, description, targetBatchIds, targetStudentIds) => {
        const input = {
          tutor_id: currentTutorId,
          title,
          date,
          time,
          description,
          target_batch_ids: targetBatchIds,
          target_student_ids: targetStudentIds,
        };
        const record = await repository.createEvent(input);
        setDb((prev) => (prev ? { ...prev, events: [record, ...prev.events] } : prev));
        return record.id;
      },

      deleteEvent: (eventId) => {
        repository.deleteEvent(eventId).then(() => {
          setDb((prev) =>
            prev
              ? {
                  ...prev,
                  events: prev.events.filter((e) => e.id !== eventId),
                  notifications: prev.notifications.filter((n) => n.event_id !== eventId),
                }
              : prev
          );
        });
      },

      sendEventNotifications: (eventId) => {
        repository.sendEventNotifications(eventId, currentTutorId).then((created) => {
          setDb((prev) => (prev ? { ...prev, notifications: [...created, ...prev.notifications] } : prev));
        });
      },
    };
  }, [db, hydrated, hydrationError, currentTutorId]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}

export { sportEmojis, sportColors };

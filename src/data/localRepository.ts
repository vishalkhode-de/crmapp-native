import AsyncStorage from '@react-native-async-storage/async-storage';
import { Directory, File, Paths } from 'expo-file-system';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import type { Repository } from '@/data/repository';
import {
  createDemoDB,
  createEmptyDB,
  type Attendance,
  type Batch,
  type DB,
  type EventItem,
  type NotificationLog,
  type Payment,
  type PaymentReminderPolicy,
  type Sport,
  type Student,
  type StudentLog,
  type Tutor,
  type TutorApprovalStatus,
} from '@/data/mockDB';

const CERT_IMAGE_MAX_DIMENSION = 1000;
const CERT_IMAGE_COMPRESSION = 0.5;

const STORAGE_KEY = 'crm_db_v1';

function generateId(prefix: string): string {
  const random = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now().toString(36)}${random}`;
}

/**
 * Local, on-device implementation of `Repository`, backed by AsyncStorage.
 * Internally it keeps one persisted JSON blob (simplest thing that works for
 * a single-device mock phase), but every method is scoped and shaped like the
 * Supabase call it will become — `supabaseRepository.ts` implements the same
 * interface against real tables with no change required anywhere else.
 */
export class LocalRepository implements Repository {
  private cache: DB | null = null;
  private flushTimer: ReturnType<typeof setTimeout> | null = null;
  private pendingFlush: Promise<void> | null = null;

  private async readDB(): Promise<DB> {
    if (this.cache) return this.cache;
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      this.cache = raw ? (JSON.parse(raw) as DB) : createEmptyDB();
    } catch {
      // Corrupt or unreadable storage — fail safe to an empty, valid install
      // rather than crash the app on launch.
      this.cache = createEmptyDB();
    }
    return this.cache;
  }

  /**
   * Updates the in-memory cache immediately and returns as soon as that's
   * done, so callers (and the UI state they drive) never wait on the
   * AsyncStorage round-trip. The actual persistence is debounced — rapid
   * successive mutations (e.g. marking a whole class's attendance) coalesce
   * into a single JSON.stringify + write instead of one per tap.
   */
  private writeDB(db: DB): void {
    this.cache = db;
    if (this.flushTimer) clearTimeout(this.flushTimer);
    this.flushTimer = setTimeout(() => {
      this.flushTimer = null;
      this.pendingFlush = AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(db)).catch(() => {
        // Best-effort: an in-memory mutation that fails to persist is retried
        // on the next mutation's flush (this.cache already holds the latest state).
      });
    }, 300);
  }

  /** Immediately flushes any pending debounced write — call before anything that reads storage directly outside this class. */
  async flush(): Promise<void> {
    if (this.flushTimer) {
      clearTimeout(this.flushTimer);
      this.flushTimer = null;
      if (this.cache) {
        this.pendingFlush = AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(this.cache)).catch(() => {});
      }
    }
    await this.pendingFlush;
  }

  private async mutate<T>(fn: (db: DB) => { db: DB; result: T }): Promise<T> {
    const current = await this.readDB();
    const { db, result } = fn(current);
    this.writeDB(db);
    return result;
  }

  async getSnapshot(): Promise<DB> {
    return this.readDB();
  }

  async loadDemoData(): Promise<DB> {
    const demo = createDemoDB();
    this.writeDB(demo);
    await this.flush();
    return demo;
  }

  async reset(): Promise<void> {
    this.writeDB(createEmptyDB());
    await this.flush();
  }

  async getTutors(): Promise<Tutor[]> {
    return (await this.readDB()).tutors;
  }

  async getTutor(id: string): Promise<Tutor | null> {
    return (await this.readDB()).tutors.find((t) => t.id === id) ?? null;
  }

  async createTutor(input: Omit<Tutor, 'id'>): Promise<Tutor> {
    return this.mutate((db) => {
      const tutor: Tutor = { ...input, id: generateId('tutor') };
      return { db: { ...db, tutors: [...db.tutors, tutor] }, result: tutor };
    });
  }

  async updateTutor(id: string, patch: Partial<Omit<Tutor, 'id'>>): Promise<Tutor> {
    return this.mutate((db) => {
      let updated: Tutor | null = null;
      const tutors = db.tutors.map((t) => {
        if (t.id !== id) return t;
        updated = { ...t, ...patch };
        return updated;
      });
      if (!updated) throw new Error(`Tutor ${id} not found`);
      return { db: { ...db, tutors }, result: updated };
    });
  }

  async getAllTutorsForAdmin(): Promise<Tutor[]> {
    return (await this.readDB()).tutors;
  }

  async setTutorApprovalStatus(id: string, status: TutorApprovalStatus): Promise<Tutor> {
    return this.updateTutor(id, { status });
  }

  async setTutorVerified(id: string, verified: boolean): Promise<Tutor> {
    return this.updateTutor(id, { verified });
  }

  async saveTutorCertificationImage(tutorId: string, localUri: string): Promise<string> {
    const context = ImageManipulator.manipulate(localUri);
    const rendered = await context.resize({ width: CERT_IMAGE_MAX_DIMENSION }).renderAsync();
    const result = await rendered.saveAsync({ compress: CERT_IMAGE_COMPRESSION, format: SaveFormat.JPEG });

    const dir = new Directory(Paths.document, 'certifications', tutorId);
    if (!dir.exists) dir.create({ intermediates: true, idempotent: true });

    const destination = new File(dir, `${generateId('cert')}.jpg`);
    const tempFile = new File(result.uri);
    await tempFile.copy(destination);
    try {
      tempFile.delete();
    } catch {
      // Best-effort cache cleanup — the cache directory gets reclaimed by the OS regardless.
    }

    return destination.uri;
  }

  async deleteTutorCertificationImage(storedUri: string): Promise<void> {
    try {
      new File(storedUri).delete();
    } catch {
      // Already gone — nothing to do.
    }
  }

  async getSports(tutorId: string): Promise<Sport[]> {
    return (await this.readDB()).sports.filter((s) => s.tutor_id === tutorId);
  }

  async createSport(input: Omit<Sport, 'id'>): Promise<Sport> {
    return this.mutate((db) => {
      const sport: Sport = { ...input, id: generateId('sport') };
      return { db: { ...db, sports: [...db.sports, sport] }, result: sport };
    });
  }

  async deleteSport(id: string): Promise<void> {
    await this.mutate((db) => ({
      db: { ...db, sports: db.sports.filter((s) => s.id !== id) },
      result: undefined,
    }));
  }

  async getBatches(tutorId: string): Promise<Batch[]> {
    return (await this.readDB()).batches.filter((b) => b.tutor_id === tutorId);
  }

  async createBatch(input: Omit<Batch, 'id'>): Promise<Batch> {
    return this.mutate((db) => {
      const batch: Batch = { ...input, id: generateId('batch') };
      return { db: { ...db, batches: [...db.batches, batch] }, result: batch };
    });
  }

  async updateBatch(
    id: string,
    patch: Partial<Pick<Batch, 'title' | 'schedule_time' | 'schedule_days' | 'capacity' | 'monthly_fee'>>
  ): Promise<Batch> {
    return this.mutate((db) => {
      let updated: Batch | null = null;
      const batches = db.batches.map((b) => {
        if (b.id !== id) return b;
        updated = { ...b, ...patch };
        return updated;
      });
      if (!updated) throw new Error(`Batch ${id} not found`);
      return { db: { ...db, batches }, result: updated };
    });
  }

  async updateBatchPaymentPolicy(id: string, policy: PaymentReminderPolicy): Promise<Batch> {
    return this.mutate((db) => {
      let updated: Batch | null = null;
      const batches = db.batches.map((b) => {
        if (b.id !== id) return b;
        updated = { ...b, ...policy };
        return updated;
      });
      if (!updated) throw new Error(`Batch ${id} not found`);
      return { db: { ...db, batches }, result: updated };
    });
  }

  async getStudents(tutorId: string): Promise<Student[]> {
    return (await this.readDB()).students.filter((s) => s.tutor_id === tutorId);
  }

  async createStudent(input: Omit<Student, 'id'>): Promise<Student> {
    return this.mutate((db) => {
      const student: Student = { ...input, id: generateId('student') };
      return { db: { ...db, students: [...db.students, student] }, result: student };
    });
  }

  async createStudentsBulk(inputs: Omit<Student, 'id'>[]): Promise<Student[]> {
    return this.mutate((db) => {
      const created = inputs.map((input) => ({ ...input, id: generateId('student') }));
      return { db: { ...db, students: [...db.students, ...created] }, result: created };
    });
  }

  async updateStudentBatch(studentId: string, batchId: string): Promise<Student> {
    return this.mutate((db) => {
      let updated: Student | null = null;
      const students = db.students.map((s) => {
        if (s.id !== studentId) return s;
        updated = { ...s, batch_id: batchId };
        return updated;
      });
      if (!updated) throw new Error(`Student ${studentId} not found`);
      return { db: { ...db, students }, result: updated };
    });
  }

  async setStudentStatus(studentId: string, status: Student['status']): Promise<Student> {
    return this.mutate((db) => {
      let updated: Student | null = null;
      const students = db.students.map((s) => {
        if (s.id !== studentId) return s;
        updated = { ...s, status };
        return updated;
      });
      if (!updated) throw new Error(`Student ${studentId} not found`);
      return { db: { ...db, students }, result: updated };
    });
  }

  async getAttendance(tutorId: string): Promise<Attendance[]> {
    const db = await this.readDB();
    const batchIds = new Set(db.batches.filter((b) => b.tutor_id === tutorId).map((b) => b.id));
    return db.attendance.filter((a) => batchIds.has(a.batch_id));
  }

  async markAttendance(
    studentId: string,
    batchId: string,
    date: string,
    status: Attendance['status']
  ): Promise<Attendance> {
    return this.mutate((db) => {
      const idx = db.attendance.findIndex((a) => a.student_id === studentId && a.date === date);
      const attendance = [...db.attendance];
      let record: Attendance;
      if (idx >= 0) {
        record = { ...attendance[idx], status, batch_id: batchId };
        attendance[idx] = record;
      } else {
        record = { id: generateId('att'), student_id: studentId, batch_id: batchId, date, status };
        attendance.push(record);
      }
      return { db: { ...db, attendance }, result: record };
    });
  }

  async getPayments(tutorId: string): Promise<Payment[]> {
    const db = await this.readDB();
    const studentIds = new Set(db.students.filter((s) => s.tutor_id === tutorId).map((s) => s.id));
    return db.payments.filter((p) => studentIds.has(p.student_id));
  }

  async createPayment(input: Omit<Payment, 'id'>): Promise<Payment> {
    return this.mutate((db) => {
      const payment: Payment = { ...input, id: generateId('pay') };
      return { db: { ...db, payments: [payment, ...db.payments] }, result: payment };
    });
  }

  async recordPayment(paymentId: string, method: NonNullable<Payment['method']>): Promise<Payment> {
    return this.mutate((db) => {
      let updated: Payment | null = null;
      const payments = db.payments.map((p) => {
        if (p.id !== paymentId) return p;
        updated = {
          ...p,
          status: 'paid' as const,
          paid_date: new Date().toISOString().slice(0, 10),
          method,
        };
        return updated;
      });
      if (!updated) throw new Error(`Payment ${paymentId} not found`);
      return { db: { ...db, payments }, result: updated };
    });
  }

  async getStudentLogs(tutorId: string): Promise<StudentLog[]> {
    return (await this.readDB()).student_logs.filter((l) => l.tutor_id === tutorId);
  }

  async createStudentLog(input: Omit<StudentLog, 'id'>): Promise<StudentLog> {
    return this.mutate((db) => {
      const log: StudentLog = { ...input, id: generateId('log') };
      return { db: { ...db, student_logs: [log, ...db.student_logs] }, result: log };
    });
  }

  async getEvents(tutorId: string): Promise<EventItem[]> {
    return (await this.readDB()).events.filter((e) => e.tutor_id === tutorId);
  }

  async createEvent(input: Omit<EventItem, 'id' | 'created_at'>): Promise<EventItem> {
    return this.mutate((db) => {
      const event: EventItem = { ...input, id: generateId('evt'), created_at: new Date().toISOString() };
      return { db: { ...db, events: [event, ...db.events] }, result: event };
    });
  }

  async deleteEvent(id: string): Promise<void> {
    await this.mutate((db) => ({
      db: {
        ...db,
        events: db.events.filter((e) => e.id !== id),
        notifications: db.notifications.filter((n) => n.event_id !== id),
      },
      result: undefined,
    }));
  }

  async getNotifications(tutorId: string): Promise<NotificationLog[]> {
    return (await this.readDB()).notifications.filter((n) => n.tutor_id === tutorId);
  }

  async sendEventNotifications(eventId: string, tutorId: string): Promise<NotificationLog[]> {
    return this.mutate((db) => {
      const event = db.events.find((e) => e.id === eventId);
      if (!event) return { db, result: [] };
      const targetStudents = db.students.filter((s) => event.target_batch_ids.includes(s.batch_id));
      const created: NotificationLog[] = targetStudents.map((s) => ({
        id: generateId('ntf'),
        event_id: eventId,
        tutor_id: tutorId,
        student_id: s.id,
        message: `${event.title} on ${event.date} at ${event.time}. ${event.description}`,
        channel: 'push',
        status: 'sent',
        sent_at: new Date().toISOString(),
      }));
      return { db: { ...db, notifications: [...created, ...db.notifications] }, result: created };
    });
  }
}

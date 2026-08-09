import type {
  Attendance,
  Batch,
  DB,
  EventItem,
  NotificationLog,
  Payment,
  PaymentReminderPolicy,
  Sport,
  Student,
  StudentLog,
  Tutor,
  TutorApprovalStatus,
} from '@/data/mockDB';

/**
 * Data-access contract for the whole app. Every screen goes through `useStore()`,
 * which goes through whichever `Repository` implementation is active — never
 * directly through AsyncStorage or a Supabase client. Swapping the local
 * implementation for `supabaseRepository.ts` later means changing `src/data/index.ts`
 * only; no screen or the shape of `store.tsx`'s public API changes.
 *
 * Method shapes mirror what the eventual Supabase queries look like
 * (one table, scoped by tutor_id) rather than "load/save one big blob",
 * so the swap is mechanical.
 */
export interface Repository {
  getTutors(): Promise<Tutor[]>;
  getTutor(id: string): Promise<Tutor | null>;
  createTutor(input: Omit<Tutor, 'id'>): Promise<Tutor>;
  updateTutor(id: string, patch: Partial<Omit<Tutor, 'id'>>): Promise<Tutor>;

  /** Admin-only: every tutor regardless of approval status. */
  getAllTutorsForAdmin(): Promise<Tutor[]>;
  setTutorApprovalStatus(id: string, status: TutorApprovalStatus): Promise<Tutor>;
  setTutorVerified(id: string, verified: boolean): Promise<Tutor>;

  /** Compresses/resizes and persists a locally-picked image, returning its stored URI. Does not touch the Tutor record. */
  saveTutorCertificationImage(tutorId: string, localUri: string): Promise<string>;
  /** Deletes a previously-stored certification image file. Does not touch the Tutor record. */
  deleteTutorCertificationImage(storedUri: string): Promise<void>;

  getSports(tutorId: string): Promise<Sport[]>;
  createSport(input: Omit<Sport, 'id'>): Promise<Sport>;
  deleteSport(id: string): Promise<void>;

  getBatches(tutorId: string): Promise<Batch[]>;
  createBatch(input: Omit<Batch, 'id'>): Promise<Batch>;
  updateBatch(id: string, patch: Partial<Pick<Batch, 'title' | 'schedule_time' | 'schedule_days' | 'capacity' | 'monthly_fee'>>): Promise<Batch>;
  updateBatchPaymentPolicy(id: string, policy: PaymentReminderPolicy): Promise<Batch>;

  getStudents(tutorId: string): Promise<Student[]>;
  createStudent(input: Omit<Student, 'id'>): Promise<Student>;
  createStudentsBulk(inputs: Omit<Student, 'id'>[]): Promise<Student[]>;
  updateStudentBatch(studentId: string, batchId: string): Promise<Student>;
  setStudentStatus(studentId: string, status: Student['status']): Promise<Student>;

  getAttendance(tutorId: string): Promise<Attendance[]>;
  markAttendance(studentId: string, batchId: string, date: string, status: Attendance['status']): Promise<Attendance>;

  getPayments(tutorId: string): Promise<Payment[]>;
  createPayment(input: Omit<Payment, 'id'>): Promise<Payment>;
  recordPayment(paymentId: string, method: NonNullable<Payment['method']>): Promise<Payment>;

  getStudentLogs(tutorId: string): Promise<StudentLog[]>;
  createStudentLog(input: Omit<StudentLog, 'id'>): Promise<StudentLog>;

  getEvents(tutorId: string): Promise<EventItem[]>;
  createEvent(input: Omit<EventItem, 'id' | 'created_at'>): Promise<EventItem>;
  deleteEvent(id: string): Promise<void>;

  getNotifications(tutorId: string): Promise<NotificationLog[]>;
  sendEventNotifications(eventId: string, tutorId: string): Promise<NotificationLog[]>;

  /** One-time full read used by `StoreProvider` to hydrate in-memory state on launch. */
  getSnapshot(): Promise<DB>;

  /** Wipes all data and replaces it with the bundled sample dataset. Local/dev use only. */
  loadDemoData(): Promise<DB>;

  /** Wipes all data back to a fresh, empty install. */
  reset(): Promise<void>;
}

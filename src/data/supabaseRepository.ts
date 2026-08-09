import type { Repository } from '@/data/repository';
import { getSupabaseClient } from '@/lib/supabase';

/**
 * Not implemented yet — phase 1 runs on `LocalRepository` (mock/local data).
 * This class exists so the shape of the swap is already decided: once
 * Supabase tables + RLS policies exist, each method below becomes a real
 * `supabase.from('<table>')` call and `src/data/index.ts` flips
 * `EXPO_PUBLIC_DATA_SOURCE` to `supabase` — no screen or `store.tsx` changes.
 */
export class SupabaseRepository implements Repository {
  constructor() {
    // Touch the client getter eagerly so a missing configuration fails loudly
    // at startup instead of on the first user action.
    getSupabaseClient();
  }

  private notImplemented(method: string): never {
    throw new Error(`SupabaseRepository.${method} is not implemented yet — phase 1 uses local data only.`);
  }

  getTutors(): Promise<never> { this.notImplemented('getTutors'); }
  getTutor(): Promise<never> { this.notImplemented('getTutor'); }
  createTutor(): Promise<never> { this.notImplemented('createTutor'); }
  updateTutor(): Promise<never> { this.notImplemented('updateTutor'); }

  getAllTutorsForAdmin(): Promise<never> { this.notImplemented('getAllTutorsForAdmin'); }
  setTutorApprovalStatus(): Promise<never> { this.notImplemented('setTutorApprovalStatus'); }
  setTutorVerified(): Promise<never> { this.notImplemented('setTutorVerified'); }

  saveTutorCertificationImage(): Promise<never> { this.notImplemented('saveTutorCertificationImage'); }
  deleteTutorCertificationImage(): Promise<never> { this.notImplemented('deleteTutorCertificationImage'); }

  getSports(): Promise<never> { this.notImplemented('getSports'); }
  createSport(): Promise<never> { this.notImplemented('createSport'); }
  deleteSport(): Promise<never> { this.notImplemented('deleteSport'); }

  getBatches(): Promise<never> { this.notImplemented('getBatches'); }
  createBatch(): Promise<never> { this.notImplemented('createBatch'); }
  updateBatch(): Promise<never> { this.notImplemented('updateBatch'); }
  updateBatchPaymentPolicy(): Promise<never> { this.notImplemented('updateBatchPaymentPolicy'); }

  getStudents(): Promise<never> { this.notImplemented('getStudents'); }
  createStudent(): Promise<never> { this.notImplemented('createStudent'); }
  createStudentsBulk(): Promise<never> { this.notImplemented('createStudentsBulk'); }
  updateStudentBatch(): Promise<never> { this.notImplemented('updateStudentBatch'); }
  setStudentStatus(): Promise<never> { this.notImplemented('setStudentStatus'); }

  getAttendance(): Promise<never> { this.notImplemented('getAttendance'); }
  markAttendance(): Promise<never> { this.notImplemented('markAttendance'); }

  getPayments(): Promise<never> { this.notImplemented('getPayments'); }
  createPayment(): Promise<never> { this.notImplemented('createPayment'); }
  recordPayment(): Promise<never> { this.notImplemented('recordPayment'); }

  getStudentLogs(): Promise<never> { this.notImplemented('getStudentLogs'); }
  createStudentLog(): Promise<never> { this.notImplemented('createStudentLog'); }

  getEvents(): Promise<never> { this.notImplemented('getEvents'); }
  createEvent(): Promise<never> { this.notImplemented('createEvent'); }
  deleteEvent(): Promise<never> { this.notImplemented('deleteEvent'); }

  getNotifications(): Promise<never> { this.notImplemented('getNotifications'); }
  sendEventNotifications(): Promise<never> { this.notImplemented('sendEventNotifications'); }

  getSnapshot(): Promise<never> { this.notImplemented('getSnapshot'); }
  loadDemoData(): Promise<never> { this.notImplemented('loadDemoData'); }
  reset(): Promise<never> { this.notImplemented('reset'); }
}

// import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
// import {
//   seedDB,
//   type DB,
//   type Payment,
//   type Attendance,
//   type StudentLog,
//   type Sport,
//   type Batch,
//   type EventItem,
//   type NotificationLog,
// } from '@/data/mockDB';

// interface StoreValue {
//   db: DB;
//   currentCoachId: string;
//   setCurrentCoachId: (id: string) => void;
//   markAttendance: (studentId: string, batchId: string, date: string, status: 'present' | 'absent') => void;
//   recordPayment: (paymentId: string, method: Payment['method']) => void;
//   addPayment: (studentId: string, batchId: string, amount: number, method: Payment['method']) => void;
//   addLog: (studentId: string, note: string, tag: StudentLog['tag']) => void;
//   addSport: (name: string, color: string, emoji: string) => void;
//   deleteSport: (sportId: string) => void;
//   createBatch: (title: string, sportId: string, time: string, days: string, capacity: number, fee: number) => void;
//   transferStudent: (studentId: string, newBatchId: string) => void;
//   createEvent: (title: string, date: string, time: string, description: string, targetBatchIds: string[]) => void;
//   deleteEvent: (eventId: string) => void;
//   sendEventNotifications: (eventId: string) => void;
// }

// const StoreContext = createContext<StoreValue | null>(null);

// const sportEmojis = ['🥊', '🏏', '💃', '🎵', '🎾', '🏊', '🏆', '⚽', '🏀', '🤸', '🚴', '🏋️'];
// const sportColors = ['#ccff00', '#00e5ff', '#ff4d9d', '#ffb020', '#7c5cff', '#00d4a8', '#ff6b3d', '#3d9eff'];

// export function StoreProvider({ children }: { children: ReactNode }) {
//   const [db, setDb] = useState<DB>(seedDB);
//   const [currentCoachId, setCurrentCoachId] = useState<string>(seedDB.coaches[0].id);

//   const value = useMemo<StoreValue>(() => {
//     const update = (fn: (d: DB) => DB) => setDb((prev) => fn(prev));

//     return {
//       db,
//       currentCoachId,
//       setCurrentCoachId,

//       markAttendance: (studentId, batchId, date, status) => {
//         update((d) => {
//           const idx = d.attendance.findIndex((a) => a.student_id === studentId && a.date === date);
//           const attendance: Attendance[] = [...d.attendance];
//           if (idx >= 0) {
//             attendance[idx] = { ...attendance[idx], status };
//           } else {
//             attendance.push({ id: `att_${studentId}_${date}`, student_id: studentId, batch_id: batchId, date, status });
//           }
//           return { ...d, attendance };
//         });
//       },

//       recordPayment: (paymentId, method) => {
//         update((d) => ({
//           ...d,
//           payments: d.payments.map((p) =>
//             p.id === paymentId
//               ? { ...p, status: 'paid' as const, paid_date: new Date().toISOString().slice(0, 10), method }
//               : p
//           ),
//         }));
//       },

//       addPayment: (studentId, batchId, amount, method) => {
//         update((d) => {
//           const student = d.students.find((s) => s.id === studentId);
//           if (!student) return d;
//           const newPayment: Payment = {
//             id: `pay_manual_${Date.now()}`,
//             student_id: studentId,
//             batch_id: batchId,
//             amount,
//             due_date: new Date().toISOString().slice(0, 10),
//             paid_date: new Date().toISOString().slice(0, 10),
//             status: 'paid',
//             method,
//             invoice_no: `INV-MAN-${Math.floor(1000 + Math.random() * 9000)}`,
//           };
//           return { ...d, payments: [newPayment, ...d.payments] };
//         });
//       },

//       addLog: (studentId, note, tag) => {
//         update((d) => {
//           const newLog: StudentLog = {
//             id: `log_manual_${Date.now()}`,
//             student_id: studentId,
//             coach_id: currentCoachId,
//             note,
//             tag,
//             created_at: new Date().toISOString(),
//           };
//           return { ...d, student_logs: [newLog, ...d.student_logs] };
//         });
//       },

//       addSport: (name, color, emoji) => {
//         update((d) => {
//           const newSport: Sport = {
//             id: `sport_${Date.now()}`,
//             coach_id: currentCoachId,
//             name,
//             color,
//             emoji,
//           };
//           return { ...d, sports: [...d.sports, newSport] };
//         });
//       },

//       deleteSport: (sportId) => {
//         update((d) => ({
//           ...d,
//           sports: d.sports.filter((s) => s.id !== sportId),
//         }));
//       },

//       createBatch: (title, sportId, time, days, capacity, fee) => {
//         update((d) => {
//           const sport = d.sports.find((s) => s.id === sportId);
//           if (!sport) return d;
//           const newBatch: Batch = {
//             id: `batch_manual_${Date.now()}`,
//             coach_id: currentCoachId,
//             title,
//             sport_id: sportId,
//             sport_type: sport.name,
//             schedule_time: time,
//             schedule_days: days,
//             capacity,
//             monthly_fee: fee,
//             color: sport.color,
//           };
//           return { ...d, batches: [...d.batches, newBatch] };
//         });
//       },

//       transferStudent: (studentId, newBatchId) => {
//         update((d) => {
//           const newBatch = d.batches.find((b) => b.id === newBatchId);
//           if (!newBatch) return d;
//           return {
//             ...d,
//             students: d.students.map((s) =>
//               s.id === studentId ? { ...s, batch_id: newBatchId } : s
//             ),
//           };
//         });
//       },

//       createEvent: (title, date, time, description, targetBatchIds) => {
//         update((d) => {
//           const newEvent: EventItem = {
//             id: `evt_${Date.now()}`,
//             coach_id: currentCoachId,
//             title,
//             date,
//             time,
//             description,
//             target_batch_ids: targetBatchIds,
//             created_at: new Date().toISOString(),
//           };
//           return { ...d, events: [newEvent, ...d.events] };
//         });
//       },

//       deleteEvent: (eventId) => {
//         update((d) => ({
//           ...d,
//           events: d.events.filter((e) => e.id !== eventId),
//           notifications: d.notifications.filter((n) => n.event_id !== eventId),
//         }));
//       },

//       sendEventNotifications: (eventId) => {
//         update((d) => {
//           const event = d.events.find((e) => e.id === eventId);
//           if (!event) return d;
//           const targetStudents = d.students.filter((s) =>
//             event.target_batch_ids.includes(s.batch_id)
//           );
//           const newNotifications: NotificationLog[] = targetStudents.map((s) => ({
//             id: `ntf_${Date.now()}_${s.id}`,
//             event_id: eventId,
//             coach_id: currentCoachId,
//             student_id: s.id,
//             message: `${event.title} on ${event.date} at ${event.time}. ${event.description}`,
//             channel: 'push',
//             status: 'sent' as const,
//             sent_at: new Date().toISOString(),
//           }));
//           return { ...d, notifications: [...newNotifications, ...d.notifications] };
//         });
//       },
//     };
//   }, [db, currentCoachId]);

//   return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
// }

// export function useStore(): StoreValue {
//   const ctx = useContext(StoreContext);
//   if (!ctx) throw new Error('useStore must be used within StoreProvider');
//   return ctx;
// }

// export { sportEmojis, sportColors };












import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import {
  seedDB,
  type DB,
  type Payment,
  type Attendance,
  type Student,
  type StudentLog,
  type Sport,
  type Batch,
  type EventItem,
  type NotificationLog,
} from '@/data/mockDB';

interface StoreValue {
  db: DB;
  currentCoachId: string;
  setCurrentCoachId: (id: string) => void;

  markAttendance: (
    studentId: string,
    batchId: string,
    date: string,
    status: 'present' | 'absent'
  ) => void;

  recordPayment: (paymentId: string, method: Payment['method']) => void;

  addPayment: (
    studentId: string,
    batchId: string,
    amount: number,
    method: Payment['method']
  ) => void;

  addLog: (
    studentId: string,
    note: string,
    tag: StudentLog['tag']
  ) => void;

  addSport: (
    name: string,
    color: string,
    emoji: string
  ) => void;

  deleteSport: (sportId: string) => void;

  createBatch: (
    title: string,
    sportId: string,
    time: string,
    days: string,
    capacity: number,
    fee: number
  ) => void;

  addStudent: (
    name: string,
    age: number,
    phone: string,
    email: string,
    guardian: string,
    batchId: string,
    joinedDate: string,
    avatarColor: string
  ) => void;

  transferStudent: (
    studentId: string,
    newBatchId: string
  ) => void;

  createEvent: (
    title: string,
    date: string,
    time: string,
    description: string,
    targetBatchIds: string[]
  ) => void;

  deleteEvent: (eventId: string) => void;

  sendEventNotifications: (eventId: string) => void;
}

const StoreContext = createContext<StoreValue | null>(null);

const sportEmojis = [
  '🥊',
  '🏏',
  '💃',
  '🎵',
  '🎾',
  '🏊',
  '🏆',
  '⚽',
  '🏀',
  '🤸',
  '🚴',
  '🏋️',
];

const sportColors = [
  '#ccff00',
  '#00e5ff',
  '#ff4d9d',
  '#ffb020',
  '#7c5cff',
  '#00d4a8',
  '#ff6b3d',
  '#3d9eff',
];

export function StoreProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [db, setDb] = useState<DB>(seedDB);
  const [currentCoachId, setCurrentCoachId] = useState<string>(
    seedDB.coaches[0]?.id ?? ''
  );

  const value = useMemo<StoreValue>(() => {
    const update = (fn: (d: DB) => DB) => {
      setDb((prev) => fn(prev));
    };

    return {
      db,
      currentCoachId,
      setCurrentCoachId,

      markAttendance: (
        studentId: string,
        batchId: string,
        date: string,
        status: 'present' | 'absent'
      ) => {
        update((d) => {
          const idx = d.attendance.findIndex(
            (a) =>
              a.student_id === studentId &&
              a.date === date
          );

          const attendance: Attendance[] = [...d.attendance];

          if (idx >= 0) {
            attendance[idx] = {
              ...attendance[idx],
              status,
              batch_id: batchId,
            };
          } else {
            attendance.push({
              id: `att_${studentId}_${date}`,
              student_id: studentId,
              batch_id: batchId,
              date,
              status,
            });
          }

          return {
            ...d,
            attendance,
          };
        });
      },

      recordPayment: (
        paymentId: string,
        method: Payment['method']
      ) => {
        update((d) => ({
          ...d,
          payments: d.payments.map((p) =>
            p.id === paymentId
              ? {
                  ...p,
                  status: 'paid' as const,
                  paid_date: new Date()
                    .toISOString()
                    .slice(0, 10),
                  method,
                }
              : p
          ),
        }));
      },

      addPayment: (
        studentId: string,
        batchId: string,
        amount: number,
        method: Payment['method']
      ) => {
        update((d) => {
          const student = d.students.find(
            (s) => s.id === studentId
          );

          if (!student) return d;

          const today = new Date()
            .toISOString()
            .slice(0, 10);

          const newPayment: Payment = {
            id: `pay_manual_${Date.now()}`,
            student_id: studentId,
            batch_id: batchId,
            amount,
            due_date: today,
            paid_date: today,
            status: 'paid',
            method,
            invoice_no: `INV-MAN-${Math.floor(
              1000 + Math.random() * 9000
            )}`,
          };

          return {
            ...d,
            payments: [
              newPayment,
              ...d.payments,
            ],
          };
        });
      },

      addLog: (
        studentId: string,
        note: string,
        tag: StudentLog['tag']
      ) => {
        update((d) => {
          const newLog: StudentLog = {
            id: `log_manual_${Date.now()}`,
            student_id: studentId,
            coach_id: currentCoachId,
            note,
            tag,
            created_at: new Date().toISOString(),
          };

          return {
            ...d,
            student_logs: [
              newLog,
              ...d.student_logs,
            ],
          };
        });
      },

      addSport: (
        name: string,
        color: string,
        emoji: string
      ) => {
        update((d) => {
          const newSport: Sport = {
            id: `sport_${Date.now()}`,
            coach_id: currentCoachId,
            name,
            color,
            emoji,
          };

          return {
            ...d,
            sports: [
              ...d.sports,
              newSport,
            ],
          };
        });
      },

      deleteSport: (sportId: string) => {
        update((d) => ({
          ...d,
          sports: d.sports.filter(
            (s) => s.id !== sportId
          ),
        }));
      },

      createBatch: (
        title: string,
        sportId: string,
        time: string,
        days: string,
        capacity: number,
        fee: number
      ) => {
        update((d) => {
          const sport = d.sports.find(
            (s) => s.id === sportId
          );

          if (!sport) return d;

          const newBatch: Batch = {
            id: `batch_manual_${Date.now()}`,
            coach_id: currentCoachId,
            title,
            sport_id: sportId,
            sport_type: sport.name,
            schedule_time: time,
            schedule_days: days,
            capacity,
            monthly_fee: fee,
            color: sport.color,
          };

          return {
            ...d,
            batches: [
              ...d.batches,
              newBatch,
            ],
          };
        });
      },

      addStudent: (
        name: string,
        age: number,
        phone: string,
        email: string,
        guardian: string,
        batchId: string,
        joinedDate: string,
        avatarColor: string
      ) => {
        update((d) => {
          const batch = d.batches.find(
            (b) => b.id === batchId
          );

          if (!batch) return d;

          const newStudent: Student = {
            id: `student_manual_${Date.now()}`,
            coach_id: currentCoachId,
            name: name.trim(),
            age,
            phone: phone.trim(),
            email: email.trim(),
            guardian: guardian.trim(),
            batch_id: batchId,
            joined_date: joinedDate,
            avatar_color: avatarColor,
            status: 'active',
          };

          return {
            ...d,
            students: [
              ...d.students,
              newStudent,
            ],
          };
        });
      },

      transferStudent: (
        studentId: string,
        newBatchId: string
      ) => {
        update((d) => {
          const newBatch = d.batches.find(
            (b) => b.id === newBatchId
          );

          if (!newBatch) return d;

          return {
            ...d,
            students: d.students.map((s) =>
              s.id === studentId
                ? {
                    ...s,
                    batch_id: newBatchId,
                  }
                : s
            ),
          };
        });
      },

      createEvent: (
        title: string,
        date: string,
        time: string,
        description: string,
        targetBatchIds: string[]
      ) => {
        update((d) => {
          const newEvent: EventItem = {
            id: `evt_${Date.now()}`,
            coach_id: currentCoachId,
            title,
            date,
            time,
            description,
            target_batch_ids: targetBatchIds,
            created_at:
              new Date().toISOString(),
          };

          return {
            ...d,
            events: [
              newEvent,
              ...d.events,
            ],
          };
        });
      },

      deleteEvent: (eventId: string) => {
        update((d) => ({
          ...d,
          events: d.events.filter(
            (e) => e.id !== eventId
          ),
          notifications:
            d.notifications.filter(
              (n) => n.event_id !== eventId
            ),
        }));
      },

      sendEventNotifications: (
        eventId: string
      ) => {
        update((d) => {
          const event = d.events.find(
            (e) => e.id === eventId
          );

          if (!event) return d;

          const targetStudents =
            d.students.filter((s) =>
              event.target_batch_ids.includes(
                s.batch_id
              )
            );

          const newNotifications: NotificationLog[] =
            targetStudents.map((s) => ({
              id: `ntf_${Date.now()}_${s.id}`,
              event_id: eventId,
              coach_id: currentCoachId,
              student_id: s.id,
              message: `${event.title} on ${event.date} at ${event.time}. ${event.description}`,
              channel: 'push',
              status: 'sent' as const,
              sent_at:
                new Date().toISOString(),
            }));

          return {
            ...d,
            notifications: [
              ...newNotifications,
              ...d.notifications,
            ],
          };
        });
      },
    };
  }, [db, currentCoachId]);

  return (
    <StoreContext.Provider value={value}>
      {children}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext);

  if (!ctx) {
    throw new Error(
      'useStore must be used within StoreProvider'
    );
  }

  return ctx;
}

export {
  sportEmojis,
  sportColors,
};
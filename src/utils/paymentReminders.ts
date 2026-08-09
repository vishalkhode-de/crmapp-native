import { getPaymentReminderStatus, type Payment, type PaymentReminderPolicy } from '@/data/mockDB';

export interface ReminderBadge {
  label: string;
  color: string;
  /** 0-100, for a days-until-due / days-overdue progress visualization. */
  progress: number;
}

const LIME = '#ccff00';
const AMBER = '#ffb020';
const CRIMSON = '#ff4d4d';

/** Turns a payment + its batch's reminder policy into something renderable — a short label, a color, and a 0-100 progress value (day-based, not currency-based). */
export function getReminderBadge(payment: Payment, policy: PaymentReminderPolicy): ReminderBadge {
  const status = getPaymentReminderStatus(payment, policy);

  switch (status.kind) {
    case 'paid':
      return { label: 'Paid', color: LIME, progress: 100 };
    case 'upcoming':
      return {
        label: status.willRemindSoon ? `Reminder in ${status.daysUntilDue}d` : `Due in ${status.daysUntilDue}d`,
        color: status.willRemindSoon ? AMBER : '#6a6a6a',
        progress: Math.max(0, 100 - status.daysUntilDue * 10),
      };
    case 'due_today':
      return { label: 'Due today', color: AMBER, progress: 100 };
    case 'overdue': {
      const cappedDays = Math.min(status.daysOverdue, 10);
      return {
        label: status.reminderDue ? `Overdue reminder pending (${status.daysOverdue}d)` : `${status.daysOverdue}d overdue`,
        color: CRIMSON,
        progress: 40 + cappedDays * 6,
      };
    }
  }
}

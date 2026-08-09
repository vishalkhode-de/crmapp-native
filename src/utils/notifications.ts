import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import type { EventItem } from '@/data/mockDB';

const ANDROID_CHANNEL_ID = 'default';
const ATTENDANCE_NUDGE_ID = 'attendance-nudge-daily';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

/** Creates the Android notification channel. Safe to call repeatedly; no-op on iOS. */
export async function ensureAndroidNotificationChannel(): Promise<void> {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(ANDROID_CHANNEL_ID, {
    name: 'Reminders',
    importance: Notifications.AndroidImportance.DEFAULT,
    lightColor: '#ccff00',
  });
}

/** Requests OS notification permission. Call only on explicit user opt-in — never unconditionally at launch. */
export async function requestNotificationPermissions(): Promise<boolean> {
  const existing = await Notifications.getPermissionsAsync();
  if (existing.granted) return true;
  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

export async function hasNotificationPermission(): Promise<boolean> {
  const { granted } = await Notifications.getPermissionsAsync();
  return granted;
}

/** Schedules a local reminder ~1 hour before the event's date/time, if that moment is still in the future. Returns the notification id, or null if not scheduled. */
export async function scheduleEventReminder(event: Pick<EventItem, 'title' | 'date' | 'time'>): Promise<string | null> {
  const granted = await hasNotificationPermission();
  if (!granted) return null;

  const [hours, minutes] = event.time.split(':').map(Number);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return null;

  const eventDate = new Date(event.date);
  eventDate.setHours(hours, minutes, 0, 0);
  const reminderDate = new Date(eventDate.getTime() - 60 * 60 * 1000);
  if (reminderDate.getTime() <= Date.now()) return null;

  return Notifications.scheduleNotificationAsync({
    content: {
      title: event.title,
      body: `Starts at ${event.time} today.`,
    },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: reminderDate },
  });
}

/** Schedules (or reschedules) the opt-in daily "mark attendance" reminder. */
export async function scheduleDailyAttendanceNudge(hour: number, minute: number): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(ATTENDANCE_NUDGE_ID).catch(() => {});
  const granted = await hasNotificationPermission();
  if (!granted) return;
  await Notifications.scheduleNotificationAsync({
    identifier: ATTENDANCE_NUDGE_ID,
    content: {
      title: "Mark today's attendance",
      body: "Don't forget to update attendance for today's batches.",
    },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute },
  });
}

export async function cancelDailyAttendanceNudge(): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(ATTENDANCE_NUDGE_ID).catch(() => {});
}

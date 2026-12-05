import * as Notifications from "expo-notifications";
import type { ReminderSettings } from "../types/fitness";
import { DAILY_REMINDER_ID, WEEKLY_REMINDER_ID, defaultReminderPreferences, reminderRequests } from "../utils/reminders";

// Recovered build 41 factory 761 / handler 11127. Permission and scheduling
// remain explicit; this only defines presentation when a notification arrives.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: false,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function requestReminderPermission() {
  const current = await Notifications.getPermissionsAsync();
  return current.granted || (await Notifications.requestPermissionsAsync()).granted;
}
let revision = 0;
let queue: Promise<void> = Promise.resolve();
// Serialize native updates so an older render cannot overwrite the newest schedule.
export function updateReminderSchedule(preferences: ReminderSettings, dailyIncomplete: boolean, weeklyReady: boolean) {
  const token = ++revision;
  const run = queue.then(async () => {
    if (token !== revision) return;
    // Even a failed batch must finish every native cancellation before the queue advances.
    // Otherwise a late cancellation can erase a reminder scheduled by the next update.
    const cancellations = await Promise.allSettled(
      [DAILY_REMINDER_ID, WEEKLY_REMINDER_ID].map(async id => Notifications.cancelScheduledNotificationAsync(id)),
    );
    const failedCancellation = cancellations.find(result => result.status === "rejected");
    if (failedCancellation?.status === "rejected") throw failedCancellation.reason;
    if (token !== revision || !(await Notifications.getPermissionsAsync()).granted) return;
    for (const request of reminderRequests(preferences, dailyIncomplete, weeklyReady)) {
      if (token !== revision) return;
      await Notifications.scheduleNotificationAsync({ ...request, trigger: request.trigger.type === "daily"
        ? { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: request.trigger.hour, minute: 0 }
        : { type: Notifications.SchedulableTriggerInputTypes.WEEKLY, weekday: 2, hour: 10, minute: 0 } });
    }
  });
  queue = run.catch(() => undefined);
  return run;
}
export const clearAccountReminders = () => updateReminderSchedule(defaultReminderPreferences, false, false);

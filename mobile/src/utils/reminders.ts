import type { ReminderSettings } from "../types/fitness.ts";
export const defaultReminderPreferences: ReminderSettings = { dailyLogEnabled: false, weeklyReviewEnabled: false, dailyReminderHour: 20 };
export const DAILY_REMINDER_ID = "fitcheck-daily-log";
export const WEEKLY_REMINDER_ID = "fitcheck-weekly-review";
// Build 41 function 11126: daily reminders depend on incompleteness, weekly on review readiness.
export function reminderRequests(preferences: ReminderSettings, dailyIncomplete: boolean, weeklyReady: boolean) {
  const requests: Array<{ identifier: string; content: { title: string; body: string }; trigger: { type: "daily" | "weekly"; hour: number; minute: number; weekday?: number } }> = [];
  if (preferences.dailyLogEnabled && dailyIncomplete) requests.push({ identifier: DAILY_REMINDER_ID,
    content: { title: "FitCheck Coach", body: "Your daily log is still waiting when you're ready." },
    trigger: { type: "daily", hour: preferences.dailyReminderHour, minute: 0 } });
  if (preferences.weeklyReviewEnabled && weeklyReady) requests.push({ identifier: WEEKLY_REMINDER_ID,
    content: { title: "Weekly review ready", body: "Your completed week is ready to review in FitCheck Coach." },
    trigger: { type: "weekly", weekday: 2, hour: 10, minute: 0 } });
  return requests;
}

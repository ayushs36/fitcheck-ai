import type { MobileStorage } from "../storage/StorageProvider";
import type { ReminderSettings } from "../types/fitness.ts";
import { dailyCompletionSummary } from "./dailyCompletion.ts";
import { buildWeeklyReview } from "./weeklyReview.ts";

type Storage = Pick<MobileStorage, "loadUserSettings" | "saveUserSettings" | "loadDailyLogsDescending" | "loadTodayLogDraft">;
export async function loadAccountReminderContext(storage: Storage, today: string) {
  const [settings, logs, draft] = await Promise.all([
    storage.loadUserSettings(), storage.loadDailyLogsDescending(), storage.loadTodayLogDraft(today),
  ]);
  const log = logs.find(row => row.date === today);
  const field = (value?: number) => value === undefined ? "" : String(value);
  const completion = dailyCompletionSummary(draft ?? {
    weightLbs: field(log?.weightLbs), calories: field(log?.calories),
    proteinGrams: field(log?.proteinGrams), steps: field(log?.steps),
  });
  const review = buildWeeklyReview(logs, settings, today);
  return { settings, dailyIncomplete: completion.completed < completion.total,
    weeklyReady: review.enough && !settings?.weeklyReviews?.some(item => item.id === review.id) };
}

// Save only reminder preferences onto fresh settings so an older Account screen
// cannot replace newer goals/programs. No scheduling occurs until saving succeeds.
export async function saveAccountReminderPreferences(storage: Storage, today: string, reminders: ReminderSettings) {
  const context = await loadAccountReminderContext(storage, today);
  if (!context.settings) throw new Error("Open your account settings before changing reminders.");
  const settings = {...context.settings, reminders, updatedAt: new Date().toISOString()};
  await storage.saveUserSettings(settings, context.settings);
  return {...context, settings};
}

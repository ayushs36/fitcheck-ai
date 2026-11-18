// Reconstructed from build 41 functions 5852–5853 and exact object literals.
import type { TodayLogDraft } from "../types/fitness.ts";
export type DailyCompletionKey = "weightLbs" | "calories" | "proteinGrams" | "steps";
export type DailyCompletionItem = { key: DailyCompletionKey; label: string; icon: string; complete: boolean };
export function dailyCompletionItems(draft: Pick<TodayLogDraft, DailyCompletionKey>): DailyCompletionItem[] {
  return [
    { key: "weightLbs", label: "Weight", icon: "W", complete: Boolean(draft.weightLbs.trim()) },
    { key: "calories", label: "Calories", icon: "C", complete: Boolean(draft.calories.trim()) },
    { key: "proteinGrams", label: "Protein", icon: "P", complete: Boolean(draft.proteinGrams.trim()) },
    { key: "steps", label: "Steps", icon: "S", complete: Boolean(draft.steps.trim()) },
  ];
}
export function dailyCompletionSummary(draft: Pick<TodayLogDraft, DailyCompletionKey>) {
  const items = dailyCompletionItems(draft);
  return { items, completed: items.filter(item => item.complete).length, total: items.length };
}

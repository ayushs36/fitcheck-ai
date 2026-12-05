import { useEffect, useRef, useState } from "react";
import { AppState, Pressable, Text } from "react-native";
import { useMobileStorage } from "../storage/StorageProvider";
import { getTodayKey } from "../utils/date";
import { loadAccountReminderContext, saveAccountReminderPreferences } from "../utils/accountReminderSettings";
import { defaultReminderPreferences } from "../utils/reminders";
import { updateReminderSchedule } from "../notifications/remindersNative";
import { colors } from "../theme/colors";
import { RemindersAndWidgetCard } from "./RemindersAndWidgetCard";

// Account placement is recovered from build 41 renderer 6753. This loader uses
// the current storage provider, keeping local and signed-in records isolated.
export function AccountRemindersSection() {
  const storage = useMobileStorage();
  const [context, setContext] = useState<Awaited<ReturnType<typeof loadAccountReminderContext>> | null>(null);
  const [failed, setFailed] = useState(false);
  const revision = useRef(0);
  const mounted = useRef(false);
  async function refresh() {
    const token = ++revision.current;
    try {
      const next = await loadAccountReminderContext(storage, getTodayKey());
      if (token === revision.current) { setContext(next); setFailed(false); }
    } catch { if (token === revision.current) { setContext(null); setFailed(true); } }
  }
  useEffect(() => {
    mounted.current = true;
    void refresh();
    const listener = AppState.addEventListener("change", state => { if (state === "active") void refresh(); });
    return () => { mounted.current = false; revision.current++; listener.remove(); };
  }, [storage]);
  if (failed) return <Pressable accessibilityRole="button" onPress={() => void refresh()} style={{minHeight: 44, justifyContent: "center"}}>
    <Text style={{color: colors.danger}}>Reminders could not be loaded. Tap to retry.</Text>
  </Pressable>;
  if (!context?.settings) return null;
  return <RemindersAndWidgetCard settings={context.settings} onSave={async next => {
    if (!mounted.current) throw new Error("Account changed while updating reminders.");
    const token = ++revision.current;
    const saved = await saveAccountReminderPreferences(storage, getTodayKey(), next.reminders ?? defaultReminderPreferences);
    if (!mounted.current) return;
    if (token === revision.current) setContext(saved);
    await updateReminderSchedule(saved.settings.reminders, saved.dailyIncomplete, saved.weeklyReady);
  }} />;
}

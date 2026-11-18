import { useRef, useState } from "react";
import { Alert, Pressable, StyleSheet, Text } from "react-native";
import { Card } from "./Card";
import { colors } from "../theme/colors";
import type { UserSettings } from "../types/fitness";
import { defaultReminderPreferences } from "../utils/reminders";
import { requestReminderPermission, updateReminderSchedule } from "../notifications/remindersNative";

export function RemindersAndWidgetCard({ settings, dailyIncomplete, weeklyReady, onSave }: { settings: UserSettings;
  dailyIncomplete: boolean; weeklyReady: boolean; onSave(next: UserSettings): Promise<void> }) {
  const preferences = settings.reminders ?? defaultReminderPreferences;
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  async function toggle(enabled: boolean) {
    if (lock.current) return;
    lock.current = true; setBusy(true);
    try {
      if (enabled && !await requestReminderPermission()) {
        Alert.alert("Reminders are off", "Allow notifications for FitCheck Coach in iPhone Settings to enable reminders."); return;
      }
      const reminders = { ...preferences, dailyLogEnabled: enabled, weeklyReviewEnabled: enabled,
        ...(enabled ? { permissionAskedAt: new Date().toISOString() } : {}) };
      await onSave({ ...settings, reminders, updatedAt: new Date().toISOString() });
      await updateReminderSchedule(reminders, dailyIncomplete, weeklyReady);
    } catch { Alert.alert("Reminders need attention", "Your iPhone could not update reminders. Please try again."); }
    finally { lock.current = false; setBusy(false); }
  }
  return <Card><Text style={styles.title}>Reminders</Text>
    <Text style={styles.body}>Choose whether FitCheck Coach can remind you when a daily log is incomplete or a weekly review is ready. You stay in control and can change this any time.</Text>
    <Pressable accessibilityRole="button" disabled={busy || preferences.dailyLogEnabled} style={styles.button} onPress={() => void toggle(true)}><Text style={styles.link}>{preferences.dailyLogEnabled ? "Reminders enabled" : "Enable reminders"}</Text></Pressable>
    {(preferences.dailyLogEnabled || preferences.weeklyReviewEnabled) && <Pressable accessibilityRole="button" disabled={busy} style={styles.button} onPress={() => void toggle(false)}><Text style={styles.link}>Turn off reminders</Text></Pressable>}
    <Text style={styles.title}>Home Screen widget</Text>
    <Text style={styles.body}>See today's completion count at a glance. Widgets are optional and are added from your iPhone Home Screen.</Text>
    <Pressable accessibilityRole="button" style={styles.button} onPress={() => Alert.alert("Add the Daily Log widget", "Touch and hold your iPhone Home Screen, open the widget gallery, and search for FitCheck Coach. Choose Daily Log in the small or medium size, then add it.")}><Text style={styles.link}>How to add the widget</Text></Pressable>
  </Card>;
}
const styles = StyleSheet.create({ title: { color: colors.text, fontSize: 18, fontWeight: "700" }, body: { color: colors.textMuted, fontSize: 14, lineHeight: 21 },
  button: { minHeight: 44, justifyContent: "center" }, link: { color: colors.primary, fontSize: 16, fontWeight: "600" } });

import { StyleSheet, Text, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Card } from "./Card";
import { colors } from "../theme/colors";
import type { TodayLogDraft } from "../types/fitness";
import { dailyCompletionSummary, type DailyCompletionKey } from "../utils/dailyCompletion";

const icons = { weightLbs: "scale-outline", calories: "flame-outline", proteinGrams: "barbell-outline", steps: "footsteps-outline" } as const;
export function DailyCompletionCard({ draft }: { draft: TodayLogDraft }) {
  const summary = dailyCompletionSummary(draft);
  function tile(key: DailyCompletionKey) {
    const item = summary.items.find(item => item.key === key)!;
    return <View key={key} accessible accessibilityLabel={`${item.label}: ${item.complete ? "logged" : "not logged"}`}
      style={[styles.tile, item.complete && styles.completeTile]}>
      <View style={[styles.icon, item.complete && styles.completeIcon]}>
        <Ionicons accessible={false} name={icons[key]} size={24} color={item.complete ? colors.surface : colors.primary} />
      </View>
      <Text style={styles.label}>{item.label}</Text>
      <Ionicons accessible={false} name={item.complete ? "checkmark" : "add"} size={20} color={item.complete ? colors.success : colors.primary} />
    </View>;
  }
  return <Card>
    <View style={styles.header}>
      <View style={styles.copy}><Text style={styles.eyebrow}>TODAY'S CHECK-IN</Text><Text style={styles.title}>{summary.completed} of {summary.total} logged</Text></View>
      <Text style={styles.badge}>{summary.completed}/{summary.total}</Text>
    </View>
    <View style={styles.row}>{tile("weightLbs")}{tile("calories")}</View>
    <View style={styles.row}>{tile("proteinGrams")}{tile("steps")}</View>
  </Card>;
}
const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 4 }, copy: { flex: 1, gap: 4 },
  eyebrow: { color: colors.primary, fontSize: 12, fontWeight: "800" },
  title: { color: colors.text, fontSize: 22, fontWeight: "800" },
  badge: { color: colors.primary, backgroundColor: colors.primarySoft, borderRadius: 18, overflow: "hidden", padding: 16, fontSize: 18, fontWeight: "800" },
  row: { flexDirection: "row", gap: 8 },
  tile: { flex: 1, flexDirection: "row", alignItems: "center", gap: 8, padding: 10, minHeight: 64, borderRadius: 10, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surfaceMuted },
  completeTile: { backgroundColor: "#F0FAF7", borderColor: "#B8DDD4" },
  icon: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.surface, alignItems: "center", justifyContent: "center" },
  completeIcon: { backgroundColor: colors.success }, label: { flex: 1, color: colors.text, fontSize: 14, fontWeight: "800" },
});

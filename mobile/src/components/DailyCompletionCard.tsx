import { StyleSheet, Text, View } from "react-native";
import { Card } from "./Card";
import { colors } from "../theme/colors";
import type { TodayLogDraft } from "../types/fitness";
import { dailyCompletionSummary } from "../utils/dailyCompletion";

export function DailyCompletionCard({ draft }: { draft: TodayLogDraft }) {
  const summary = dailyCompletionSummary(draft);
  return <Card>
    <Text style={styles.title}>Today's check-in · {summary.completed}/{summary.total}</Text>
    <View style={styles.row}>{summary.items.map(item => <Text key={item.key} style={[styles.item, item.complete && styles.complete]}>
      {item.complete ? "✓" : "○"} {item.label}
    </Text>)}</View>
  </Card>;
}
const styles = StyleSheet.create({
  title: { fontSize: 18, fontWeight: "700", color: colors.text },
  row: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  item: { fontSize: 14, color: colors.textMuted }, complete: { color: colors.success },
});

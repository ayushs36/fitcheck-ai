// Current-app video (December 14, 00:04) and build-41 function 5849.
// This entry point only navigates. Starting/replacing a draft remains in Training.
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors } from "../theme/colors";
import type { TrainingProgramDay } from "../types/fitness";

export function NextPlannedWorkoutCard({ day, onOpenTraining }: {
  day: TrainingProgramDay;
  onOpenTraining: () => void;
}) {
  return <Pressable accessibilityRole="button" accessibilityLabel={`Open Training: ${day.name}`}
    onPress={onOpenTraining} style={styles.card}>
    <View style={styles.copy}>
      <Text style={styles.eyebrow}>FITCHECK COACH PLUS</Text>
      <Text style={styles.title}>Next planned: {day.name}</Text>
      <Text style={styles.detail}>{day.exercises.length} exercises · Open Training</Text>
    </View>
    <Text accessible={false} style={styles.arrow}>›</Text>
  </Pressable>;
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1,
    borderRadius: 8, padding: 16, minHeight: 44, flexDirection: "row", alignItems: "center", gap: 12 },
  copy: { flex: 1, gap: 4 },
  eyebrow: { color: colors.primary, fontSize: 12, fontWeight: "800" },
  title: { color: colors.text, fontSize: 18, fontWeight: "800" },
  detail: { color: colors.textMuted, fontSize: 14, fontWeight: "600" },
  arrow: { color: colors.primary, fontSize: 30, fontWeight: "700" },
});

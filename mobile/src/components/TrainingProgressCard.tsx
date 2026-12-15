import { Pressable, StyleSheet, Text, View } from "react-native";
import { Card } from "./Card";
import { Disclosure } from "./Disclosure";
import { FeatureCardHeader, SummaryTile } from "./FeatureCardHeader";
import { colors } from "../theme/colors";
import type { WorkoutSession } from "../types/fitness";
import { buildTrainingProgress } from "../utils/trainingProgress";
import { formatWeightFromLbs, getWeightUnitLabel, type UnitSystem } from "../utils/units";

export function TrainingProgressCard({ sessions, todayKey, unitSystem, onExport }: {
  sessions: WorkoutSession[]; todayKey: string; unitSystem: UnitSystem; onExport?: () => void;
}) {
  const progress = buildTrainingProgress(sessions, todayKey);
  const unit = getWeightUnitLabel(unitSystem);
  return <Card>
    <FeatureCardHeader title="Training progress" />
    <View style={styles.metrics}>
      <SummaryTile label="28-day workouts" value={progress.workoutsLast28Days} />
      <SummaryTile label="Sets this week" value={progress.weeklyVolume} />
      <SummaryTile label="vs. last week" value={`${progress.volumeChange > 0 ? "+" : ""}${progress.volumeChange}`} />
    </View>
    <Text style={styles.heading}>Recent records</Text>
    {progress.records.length ? progress.records.slice(0, 3).map((row, i) => <View key={i} style={styles.record}>
      <Text style={styles.name}>{row.exercise}</Text>
      <Text style={styles.result}>{row.loadLbs === undefined ? `${row.bestReps} reps` : `${formatWeightFromLbs(row.loadLbs, unitSystem)} ${unit} × ${row.bestReps}`}</Text>
    </View>) : <Text style={styles.body}>Log working sets to see your recent records.</Text>}
    <Disclosure title="Training details">
      <Text style={styles.body}>{progress.consistencyPercent}% consistency over the last 28 days</Text>
      <Disclosure title="Recent exercise records">{progress.records.map((row, i) => <Text style={styles.body} key={i}>
        {row.exercise} · {row.bestReps} reps{row.estimatedOneRepMax === undefined ? "" : ` · estimated 1RM ${formatWeightFromLbs(row.estimatedOneRepMax, unitSystem)} ${unit}`} · {row.date}
      </Text>)}</Disclosure>
      <Disclosure title="Working sets by muscle">{progress.muscleVolume.map(row => <Text key={row.muscleGroup} style={styles.body}>{row.muscleGroup}: {row.sets}</Text>)}</Disclosure>
      <Disclosure title="30 / 90 day comparisons">{progress.comparisons.map(row => <Text key={row.days} style={styles.body}>
        {row.days} days: {row.current} working sets vs {row.prior} previously · {row.currentWorkouts} logged workout days
      </Text>)}</Disclosure>
    </Disclosure>
    {onExport && <Pressable accessibilityRole="button" onPress={onExport} style={styles.action}><Text style={styles.link}>Export training CSV</Text></Pressable>}
  </Card>;
}
const styles = StyleSheet.create({
  metrics: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  heading: { color: colors.text, fontSize: 18, fontWeight: "800", marginTop: 6 },
  body: { color: colors.textMuted, fontSize: 14, lineHeight: 21 },
  record: { flexDirection: "row", flexWrap: "wrap", alignItems: "baseline", gap: 8 },
  name: { flex: 1, minWidth: 140, color: colors.text, fontSize: 15, fontWeight: "700" },
  result: { color: colors.primary, fontSize: 15, fontWeight: "800" },
  action: { minHeight: 44, justifyContent: "center" }, link: { color: colors.primary, fontSize: 16, fontWeight: "800" },
});

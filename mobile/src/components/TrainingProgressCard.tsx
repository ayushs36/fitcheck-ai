import { StyleSheet, Text } from "react-native";
import { Card } from "./Card";
import { Disclosure } from "./Disclosure";
import { colors } from "../theme/colors";
import type { WorkoutSession } from "../types/fitness";
import { buildTrainingProgress } from "../utils/trainingProgress";
import { formatWeightFromLbs, getWeightUnitLabel, type UnitSystem } from "../utils/units";

export function TrainingProgressCard({ sessions, todayKey, unitSystem }: { sessions: WorkoutSession[]; todayKey: string; unitSystem: UnitSystem }) {
  const progress = buildTrainingProgress(sessions, todayKey);
  return <Card><Text style={styles.title}>Training progress · Plus</Text>
    <Text style={styles.body}>{progress.workoutsLast28Days} logged workout days in the last 28 days · {progress.consistencyPercent}% consistency</Text>
    <Text style={styles.body}>{progress.weeklyVolume} working sets this week · {progress.volumeChange >= 0 ? "+" : ""}{progress.volumeChange} vs the previous 7 days</Text>
    <Disclosure title="Recent exercise records">{progress.records.length ? progress.records.map((row, i) => <Text style={styles.body} key={i}>
      {row.exercise} · {row.bestReps} reps{row.estimatedOneRepMax === undefined ? "" : ` · estimated 1RM ${formatWeightFromLbs(row.estimatedOneRepMax, unitSystem)} ${getWeightUnitLabel(unitSystem)}`} · {row.date}
    </Text>) : <Text style={styles.body}>Log working sets to see your recent records.</Text>}</Disclosure>
    <Disclosure title="Working sets by muscle">{progress.muscleVolume.map(row => <Text key={row.muscleGroup} style={styles.body}>{row.muscleGroup}: {row.sets}</Text>)}</Disclosure>
    <Disclosure title="30 / 90 day comparisons">{progress.comparisons.map(row => <Text key={row.days} style={styles.body}>
      {row.days} days: {row.current} working sets vs {row.prior} previously · {row.currentWorkouts} logged workout days
    </Text>)}</Disclosure>
  </Card>;
}
const styles = StyleSheet.create({ title: { color: colors.text, fontSize: 20, fontWeight: "700" }, body: { color: colors.textMuted, fontSize: 14, lineHeight: 21 } });

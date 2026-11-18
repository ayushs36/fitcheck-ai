import { StyleSheet, Text } from "react-native";
import { Card } from "./Card";
import { Disclosure } from "./Disclosure";
import { colors } from "../theme/colors";
import type { ProgressInsights } from "../utils/progressInsights";
import { formatWeightFromLbs, getWeightUnitLabel, type UnitSystem } from "../utils/units";

export function PlusGoalRoadmapCard({ insights, unitSystem }: { insights: ProgressInsights; unitSystem: UnitSystem }) {
  const timeline = insights.goalTimeline;
  const weight = (value?: number) => value === undefined ? "—" : `${formatWeightFromLbs(value, unitSystem)} ${getWeightUnitLabel(unitSystem)}`;
  const date = (value?: string) => value ? new Date(`${value}T12:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }) : "—";
  const status = timeline.status === "onTrack" ? "On track" : timeline.status === "reached" ? "Target reached" : timeline.status === "maintaining" ? "Maintaining" : "Review your pace";
  return <Card><Text style={styles.title}>Goal roadmap · Plus</Text><Text style={styles.status}>{status}</Text>
    <Text style={styles.body}>{timeline.summary}</Text>
    <Text style={styles.body}>Current trend: {weight(timeline.latestWeightLbs)} · Remaining: {weight(timeline.poundsRemaining)} · Target: {weight(timeline.targetWeightLbs)}</Text>
    <Text style={styles.body}>Planned date: {date(timeline.plannedDate)}</Text>
    <Text style={styles.body}>Trend projection: {date(timeline.projectedDate)}</Text>
    <Text style={styles.body}>Weekly pace: {insights.weightTrend.weeklyChange === undefined ? "Need more weigh-ins" : `${weight(insights.weightTrend.weeklyChange)} / week`}</Text>
    <Disclosure title="Roadmap details"><Text style={styles.body}>{insights.weightTrend.weighIns} recent weigh-ins · Logging quality: {insights.loggingQuality.status}</Text>
      <Text style={styles.body}>{timeline.nextAction}</Text></Disclosure>
  </Card>;
}
const styles = StyleSheet.create({ title: { color: colors.text, fontSize: 20, fontWeight: "700" }, status: { color: colors.primary, fontSize: 16, fontWeight: "600" }, body: { color: colors.textMuted, fontSize: 14, lineHeight: 21 } });

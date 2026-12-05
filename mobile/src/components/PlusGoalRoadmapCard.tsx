import { Pressable, StyleSheet, Text, View } from "react-native";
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

// Build 41 function 5678. The free preview does not unlock paid roadmap details.
export function PlusGoalRoadmapPreview({ insights, unitSystem, onPress }: {
  insights: ProgressInsights; unitSystem: UnitSystem; onPress?: () => void;
}) {
  const timeline = insights.goalTimeline;
  const weight = (value?: number) => value === undefined ? "Set a goal" : `${formatWeightFromLbs(value, unitSystem)} ${getWeightUnitLabel(unitSystem)}`;
  const change = insights.weightTrend.weeklyChange;
  const pace = change === undefined ? "Add weigh-ins" : `${change > 0 ? "+" : ""}${weight(change)} / week`;
  return <Card>
    <Text style={styles.status}>FITCHECK COACH PLUS</Text><Text style={styles.title}>Goal roadmap</Text>
    <Text style={styles.body}>Start with your current signal. Plus turns it into a clearer route to your target.</Text>
    <View style={{ gap: 6 }}>
      <Text style={styles.body}>Current trend: {weight(timeline.latestWeightLbs)}</Text>
      <Text style={styles.body}>Remaining: {weight(timeline.poundsRemaining)}</Text>
      <Text style={styles.body}>Weekly pace: {pace}</Text>
    </View>
    <Text style={styles.body}>Unlock planned dates, trend projections, and next-step guidance.</Text>
    {onPress && <Pressable accessibilityRole="button" accessibilityLabel="View FitCheck Coach Plus goal roadmap" onPress={onPress} style={{ minHeight: 44, justifyContent: "center" }}>
      <Text style={styles.status}>View Plus ›</Text>
    </Pressable>}
  </Card>;
}

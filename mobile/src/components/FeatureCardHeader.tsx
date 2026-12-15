import { StyleSheet, Text, View } from "react-native";
import { colors } from "../theme/colors";

// Reconstructed presentation from the December 14 current-app recording.
export function FeatureCardHeader({ title }: { title: string }) {
  return <View style={styles.row}>
    <View style={styles.copy}><Text style={styles.eyebrow}>FITCHECK COACH PLUS</Text><Text style={styles.title}>{title}</Text></View>
    <Text style={styles.badge}>PLUS</Text>
  </View>;
}
export function SummaryTile({ label, value, labelFirst = false }: { label: string; value: string | number; labelFirst?: boolean }) {
  const labelNode = <Text key="label" style={styles.label}>{label}</Text>;
  const valueNode = <Text key="value" style={styles.value}>{value}</Text>;
  return <View style={styles.tile}>{labelFirst ? [labelNode, valueNode] : [valueNode, labelNode]}</View>;
}
const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 12 }, copy: { flex: 1, gap: 4 },
  eyebrow: { color: colors.primary, fontSize: 12, fontWeight: "800" },
  title: { color: colors.text, fontSize: 23, fontWeight: "800" },
  badge: { color: colors.primary, backgroundColor: colors.primarySoft, borderRadius: 9, overflow: "hidden", paddingHorizontal: 10, paddingVertical: 6, fontSize: 12, fontWeight: "800" },
  tile: { flex: 1, minWidth: 75, padding: 12, borderRadius: 12, backgroundColor: colors.surfaceMuted, gap: 5 },
  label: { color: colors.textMuted, fontSize: 13, fontWeight: "700" },
  value: { color: colors.text, fontSize: 21, fontWeight: "800" },
});

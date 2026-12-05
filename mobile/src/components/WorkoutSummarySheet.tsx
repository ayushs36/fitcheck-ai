// Reconstructed interface from build 41 function 6466; layout parity is unverified.
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { colors } from "../theme/colors";
export type WorkoutSummary = { title: string; duration: string; exercises: number; workingSets: number; highlight?: string };
export function WorkoutSummarySheet({ summary, onClose }: { summary: WorkoutSummary | null; onClose(): void }) {
  return <Modal animationType="slide" transparent visible={Boolean(summary)} onRequestClose={onClose}>
    <View style={styles.backdrop}><View accessibilityViewIsModal style={styles.sheet}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.eyebrow}>WORKOUT COMPLETE</Text>
        <Text accessibilityRole="header" style={styles.title}>{summary?.title ?? "Workout saved"}</Text>
        <Text style={styles.body}>Your training record is saved and ready for the next session.</Text>
        <View style={styles.metrics}>{[
          ['Duration', summary?.duration], ['Exercises', summary?.exercises], ['Working sets', summary?.workingSets],
        ].map(([label, value]) => <View key={label} style={styles.metric}>
          <Text style={styles.value}>{value}</Text><Text style={styles.body}>{label}</Text>
        </View>)}</View>
        {summary?.highlight && <View style={styles.highlight}><Text style={styles.eyebrow}>HIGHLIGHT</Text><Text style={styles.body}>{summary.highlight}</Text></View>}
        <Pressable accessibilityRole="button" onPress={onClose} style={styles.button}><Text style={styles.buttonText}>Done</Text></Pressable>
      </ScrollView>
    </View></View>
  </Modal>;
}
const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0,0,0,0.35)" },
  sheet: { backgroundColor: colors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: "85%" },
  content: { padding: 24, paddingBottom: 40, gap: 16 },
  eyebrow: { color: colors.primary, fontSize: 12, fontWeight: "800" },
  title: { color: colors.text, fontSize: 26, fontWeight: "800" },
  body: { color: colors.textMuted, fontSize: 14, lineHeight: 21 },
  metrics: { flexDirection: "row", flexWrap: "wrap", gap: 12 }, metric: { flexGrow: 1, minWidth: 80, gap: 4 },
  value: { color: colors.text, fontSize: 20, fontWeight: "700" },
  highlight: { backgroundColor: colors.primarySoft, padding: 14, borderRadius: 12, gap: 6 },
  button: { backgroundColor: colors.primary, borderRadius: 12, padding: 14, minHeight: 44, alignItems: "center" },
  buttonText: { color: colors.surface, fontSize: 16, fontWeight: "700" },
});

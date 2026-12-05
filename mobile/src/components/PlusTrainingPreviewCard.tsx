// Content recovered from build 41 function 6467. Presentation is reconstructed.
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Card } from "./Card";
import { colors } from "../theme/colors";
export function PlusTrainingPreviewCard({ onPress }: { onPress?: () => void }) {
  return <Card>
    <Text style={styles.eyebrow}>FITCHECK COACH PLUS</Text>
    <Text style={styles.title}>Plan your next session with confidence</Text>
    <Text style={styles.body}>Keep your next workout clear, then build detail only when you need it.</Text>
    <View style={styles.preview}>
      <Text style={styles.eyebrow}>A SIMPLE PLAN, NOT A BIGGER TO-DO LIST</Text>
      <Text style={styles.body}>3 days</Text>
      <Text style={styles.heading}>Train, recover, repeat</Text>
      <Text style={styles.body}>Choose a starter plan or build your own. FitCheck keeps scheduled sessions, progression targets, and training comparisons together.</Text>
    </View>
    {onPress && <Pressable accessibilityRole="button" accessibilityLabel="View FitCheck Coach Plus" onPress={onPress} style={styles.button}>
      <Text style={styles.link}>See what Plus includes ›</Text>
    </Pressable>}
  </Card>;
}
const styles = StyleSheet.create({
  eyebrow: { color: colors.primary, fontSize: 12, fontWeight: "800" }, title: { color: colors.text, fontSize: 20, fontWeight: "800" },
  heading: { color: colors.text, fontSize: 17, fontWeight: "700" }, body: { color: colors.textMuted, fontSize: 14, lineHeight: 21 },
  preview: { backgroundColor: colors.surfaceMuted, borderRadius: 14, padding: 14, gap: 8 },
  button: { minHeight: 44, justifyContent: "center" }, link: { color: colors.primary, fontSize: 15, fontWeight: "700" },
});

import { Linking, Pressable, StyleSheet, Text } from "react-native";
import { Card } from "./Card";
import { usePlus } from "../billing/PlusProvider";
import { colors } from "../theme/colors";

export function PlusMembershipCard() {
  const plus = usePlus();
  return <Card>
    <Text style={styles.title}>FitCheck Coach Plus{plus.hasPlus ? " · Active" : ""}</Text>
    <Text style={styles.body}>{plus.hasPlus ? "Your guided training and deeper progress tools are unlocked for this account."
      : "Your existing daily logging, charts, goals, and workout history stay free. Plus adds guidance when you want more structure."}</Text>
    {!plus.hasPlus && <Text style={styles.body}>One-time in-app purchase</Text>}
    {!plus.available && <Text style={styles.body}>Sign in with a configured iPhone build to open Plus.</Text>}
    {!plus.hasPlus && plus.offering?.availablePackages.map(item => <Pressable accessibilityRole="button" key={item.identifier}
      disabled={plus.busy} style={styles.button} onPress={() => void plus.buy(item)}>
      <Text style={styles.link}>{item.product.title} · {item.product.priceString}</Text>
    </Pressable>)}
    {plus.available && <>
      <Pressable accessibilityRole="button" disabled={plus.busy} style={styles.button} onPress={() => void plus.restore()}><Text style={styles.link}>Restore Purchases</Text></Pressable>
      <Pressable accessibilityRole="button" disabled={plus.busy} style={styles.button} onPress={() => void plus.refresh()}><Text style={styles.link}>{plus.busy ? "Checking Plus…" : "Refresh Plus"}</Text></Pressable>
    </>}
    {plus.error && <Text accessibilityRole="alert" style={styles.error}>{plus.error}</Text>}
    <Pressable accessibilityRole="link" style={styles.button} onPress={() => void Linking.openURL("https://fitcheck-ai-psi.vercel.app/mobile-terms").catch(() => undefined)}><Text style={styles.link}>Terms of use</Text></Pressable>
  </Card>;
}
const styles = StyleSheet.create({ title: { color: colors.text, fontSize: 20, fontWeight: "700" },
  body: { color: colors.textMuted, fontSize: 15, lineHeight: 22 }, link: { color: colors.primary, fontSize: 16, fontWeight: "600" },
  button: { minHeight: 44, justifyContent: "center" }, error: { color: colors.danger } });

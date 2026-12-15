import { useState } from "react";
import { StyleSheet, Text } from "react-native";
import { Card } from "./Card";
import { FeatureCardHeader } from "./FeatureCardHeader";
import { Disclosure } from "./Disclosure";
import { SelectMenu } from "./SelectMenu";
import { TextField } from "./TextField";
import { colors } from "../theme/colors";
import { buildPlateBreakdown, buildWarmupLoads } from "../utils/liftingTools";
import type { UnitSystem } from "../utils/units";

export function PlusLiftingToolsCard({ unitSystem }: { unitSystem: UnitSystem }) {
  const metric = unitSystem === "metric";
  const unit = metric ? "kg" : "lb";
  const [mode, setMode] = useState("warmup");
  const [load, setLoad] = useState("");
  const [bar, setBar] = useState(metric ? "20" : "45");
  const valid = Boolean(load.trim() && bar.trim()) && Number.isFinite(Number(load)) && Number.isFinite(Number(bar)) && Number(bar) >= 0 && Number(load) >= Number(bar);
  const warmups = valid ? buildWarmupLoads(Number(load), Number(bar), metric ? 2.5 : 5) : [];
  const plates = valid ? buildPlateBreakdown(Number(load), Number(bar), metric ? [20, 15, 10, 5, 2.5, 1.25] : [45, 35, 25, 10, 5, 2.5]) : null;
  return <Card><FeatureCardHeader title="Lifting tools" /><Text style={styles.body}>Warm up and load a bar without leaving your workout.</Text><Disclosure title="Open lifting tools">
    <SelectMenu label="Tool" value={mode} onChange={setMode} options={[{ label: "Warm-up", value: "warmup" }, { label: "Plates", value: "plates" }]} />
    <TextField label={`Working load (${unit})`} value={load} keyboardType="decimal-pad" onChangeText={setLoad} />
    <TextField label={`Bar (${unit})`} value={bar} keyboardType="decimal-pad" onChangeText={setBar} />
    {!valid ? <Text style={styles.body}>Enter a working load at or above the bar weight to calculate.</Text>
      : mode === "warmup" ? <><Text style={styles.body}>Suggested warm-up sets</Text>
        <Text style={styles.body}>{warmups.length ? warmups.map(value => `${value} ${unit}`).join(" → ") : "Start with the empty bar, then move to your working sets."}</Text></>
      : <><Text style={styles.body}>Load each side</Text>
        <Text style={styles.body}>{plates!.plates.length ? plates!.plates.map(item => `${item.count} × ${item.plate} ${unit}`).join(" + ") : "No plates needed beyond the bar."}</Text>
        <Text style={styles.body}>{plates!.exact ? "Balanced for the working load entered." : "This load cannot be made exactly with the standard plates shown."}</Text></>}
    <Text style={styles.body}>Use the suggestions as a starting point and adjust for your experience, comfort, and the exercise.</Text>
  </Disclosure></Card>;
}
const styles = StyleSheet.create({ title: { color: colors.text, fontSize: 20, fontWeight: "700" }, body: { color: colors.textMuted, fontSize: 14, lineHeight: 21 } });

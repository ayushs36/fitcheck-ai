// Reconstructed interface around the decoded build-41 program data and rules.
import { useRef, useState } from "react";
import { Alert, Pressable, StyleSheet, Switch, Text, View } from "react-native";
import { Card } from "./Card";
import { FeatureCardHeader } from "./FeatureCardHeader";
import { Disclosure } from "./Disclosure";
import { SelectMenu } from "./SelectMenu";
import { TextField } from "./TextField";
import { colors } from "../theme/colors";
import type { TrainingProgram, TrainingProgramDay, UserSettings, WorkoutSession } from "../types/fitness";
import { activeTrainingProgram, buildProgramProgressionGuidance, buildProgramScorecard, createCustomTrainingProgram,
  createProgramFromTemplate, nextProgramDay, programTemplates, saveTrainingProgram, setActiveTrainingProgram } from "../utils/trainingPrograms";
import { formatWeightFromLbs, getWeightUnitLabel, parseWeightToLbs, type UnitSystem } from "../utils/units";

const weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
type Props = { settings: UserSettings; sessions: WorkoutSession[]; todayKey: string;
  onSave(settings: UserSettings): Promise<void>; onStart(day: TrainingProgramDay): void };
export function TrainingProgramsCard({ settings, sessions, todayKey, onSave, onStart }: Props) {
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const [editing, setEditing] = useState<TrainingProgram | "new" | null>(null);
  const program = activeTrainingProgram(settings);
  const next = program && nextProgramDay(program, new Date(`${todayKey}T12:00:00`).getDay());
  const score = program && buildProgramScorecard(program, sessions, todayKey);
  async function save(nextSettings: UserSettings) {
    if (lock.current) return;
    lock.current = true; setBusy(true);
    try { await onSave(nextSettings); setEditing(null); }
    catch (error) { Alert.alert("Plan not saved", error instanceof Error ? error.message : "Try again. Your plan was retained."); }
    finally { lock.current = false; setBusy(false); }
  }
  return <Card>
    <FeatureCardHeader title="Programs" />
    {program && <>
      <Text style={styles.heading}>{program.name}</Text>
      {next && <Text style={styles.body}>Next session: {next.name} · {next.exercises.length} exercises</Text>}
      <Text style={styles.body}>Schedule: {program.days.slice().sort((a, b) => (a.dayOfWeek + 6) % 7 - (b.dayOfWeek + 6) % 7).map(day => weekdays[day.dayOfWeek].slice(0, 3)).join(" · ")}</Text>
      {next && <Pressable accessibilityRole="button" disabled={busy} style={styles.startButton} onPress={() => onStart(next)}><Text style={styles.startText}>Start planned workout</Text></Pressable>}
      <Disclosure title="Plan details">
        {score && <><Text style={styles.heading}>Plan consistency · {score.thisWeek.percent}%</Text>
          <Text style={styles.body}>{score.thisWeek.completed} of {score.thisWeek.scheduled} planned sessions completed this week. {score.lastFourWeeks.completed} completed in the last 4 weeks.</Text></>}
        {next && <Disclosure title="Next workout guidance">{buildProgramProgressionGuidance(next, sessions).map((item, index) =>
          <Text key={index} style={styles.body}>{item.exercise}: {item.recommendation}</Text>)}</Disclosure>}
        {program.days.map(day => <View key={day.id} style={styles.section}>
          <Text style={styles.heading}>{weekdays[day.dayOfWeek]} · {day.name}</Text>
          {day.exercises.map(ex => <Text key={ex.id} style={styles.body}>{ex.name} · {ex.sets} × {ex.minReps}–{ex.maxReps}{ex.targetRir === undefined ? "" : ` · RIR ${ex.targetRir}`}</Text>)}
          <Action disabled={busy} label={`Start ${day.name}`} onPress={() => onStart(day)} />
        </View>)}
      </Disclosure>
      <Action disabled={busy} label="Edit plan" onPress={() => setEditing(program)} />
    </>}
    <Disclosure title={program ? "Choose another plan" : "Start with a simple plan"} initiallyOpen={!program}>
      <Text style={styles.body}>Choose a plan that fits your week. Every session stays editable.</Text>
      {(settings.trainingPrograms?.length ?? 0) > 1 && <SelectMenu label="Saved plans" value={program?.id}
        options={settings.trainingPrograms!.map(row => ({ label: row.name, value: row.id }))}
        onChange={id => { if (!busy) void save(setActiveTrainingProgram(settings, id)); }} />}
      {programTemplates.map(template => <View key={template.id} style={styles.section}>
        <Text style={styles.heading}>{template.name}</Text><Text style={styles.body}>{template.summary}</Text>
        <Action disabled={busy} label={`Choose ${template.name}`} onPress={() => {
          try { void save(saveTrainingProgram(settings, createProgramFromTemplate(template))); }
          catch (error) { Alert.alert("Plan not saved", (error as Error).message); }
        }} />
      </View>)}
      <Action disabled={busy} label="Build a custom plan" onPress={() => setEditing("new")} />
    </Disclosure>
    <Text style={styles.body}>Your workout stays editable after it opens.</Text>
    {editing && <CustomProgramBuilder key={editing === "new" ? "new" : editing.id} program={editing === "new" ? undefined : editing}
      unitSystem={settings.unitSystem} busy={busy} onClose={() => setEditing(null)} onSave={nextProgram => {
        try { void save(saveTrainingProgram(settings, nextProgram)); }
        catch (error) { Alert.alert("Plan not saved", (error as Error).message); }
      }} />}
  </Card>;
}

type ExerciseInput = { name: string; muscleGroup: string; sets: string; minReps: string; maxReps: string;
  targetRir: string; isBodyweight: boolean; load: string };
type DayInput = { name: string; dayOfWeek: number; exercises: ExerciseInput[] };
const blankExercise = (): ExerciseInput => ({ name: "", muscleGroup: "", sets: "3", minReps: "8", maxReps: "12", targetRir: "2", isBodyweight: false, load: "" });
function CustomProgramBuilder({ program, unitSystem, busy, onSave, onClose }: { program?: TrainingProgram; unitSystem: UnitSystem;
  busy: boolean; onSave(program: TrainingProgram): void; onClose(): void }) {
  const [name, setName] = useState(program?.name ?? "");
  const [days, setDays] = useState<DayInput[]>(() => program?.days.map(day => ({ name: day.name, dayOfWeek: day.dayOfWeek,
    exercises: day.exercises.map(ex => ({ name: ex.name, muscleGroup: ex.muscleGroup ?? "", sets: String(ex.sets), minReps: String(ex.minReps),
      maxReps: String(ex.maxReps), targetRir: ex.targetRir === undefined ? "" : String(ex.targetRir), isBodyweight: Boolean(ex.isBodyweight),
      load: formatWeightFromLbs(ex.startingWeightLbs, unitSystem) })) })) ?? [{ name: "", dayOfWeek: 1, exercises: [blankExercise()] }]);
  function updateDay(index: number, patch: Partial<DayInput>) { setDays(rows => rows.map((row, i) => i === index ? { ...row, ...patch } : row)); }
  function updateExercise(day: number, index: number, patch: Partial<ExerciseInput>) {
    setDays(rows => rows.map((row, d) => d !== day ? row : { ...row, exercises: row.exercises.map((ex, e) => e === index ? { ...ex, ...patch } : ex) }));
  }
  function moveExercise(day: number, index: number, direction: -1 | 1) {
    if (busy) return;
    setDays(rows => rows.map((row, d) => {
      if (d !== day) return row;
      const destination = index + direction;
      if (destination < 0 || destination >= row.exercises.length) return row;
      const exercises = [...row.exercises];
      [exercises[index], exercises[destination]] = [exercises[destination], exercises[index]];
      return { ...row, exercises };
    }));
  }
  function submit() {
    try {
      const input = days.map(day => ({ ...day, exercises: day.exercises.map(ex => {
        const load = ex.isBodyweight || !ex.load.trim() ? undefined : parseWeightToLbs(ex.load, unitSystem);
        if (!ex.isBodyweight && ex.load.trim() && (load === undefined || load <= 0)) throw new Error("Use a positive starting load, or leave it blank.");
        return { name: ex.name, muscleGroup: ex.muscleGroup, sets: Number(ex.sets), minReps: Number(ex.minReps), maxReps: Number(ex.maxReps),
          targetRir: ex.targetRir.trim() ? Number(ex.targetRir) : undefined, isBodyweight: ex.isBodyweight, startingWeightLbs: load };
      }) }));
      const next = createCustomTrainingProgram(name, input);
      onSave(program ? { ...next, id: program.id, createdAt: program.createdAt } : next);
    } catch (error) { Alert.alert("Check your plan", (error as Error).message); }
  }
  return <View style={styles.section} pointerEvents={busy ? "none" : "auto"}>
    <Text style={styles.title}>{program ? "Edit plan" : "Custom plan"}</Text>
    <TextField label="Plan name" value={name} onChangeText={setName} />
    {days.map((day, d) => <View key={d} style={styles.section}>
      <TextField label={`Day ${d + 1} name`} value={day.name} onChangeText={name => updateDay(d, { name })} />
      <SelectMenu label="Calendar day" value={String(day.dayOfWeek)} options={weekdays.map((label, i) => ({ label, value: String(i) }))}
        onChange={value => updateDay(d, { dayOfWeek: Number(value) })} />
      {day.exercises.map((ex, e) => <Disclosure key={e} title={ex.name || `Exercise ${e + 1}`} initiallyOpen={!ex.name}>
        <TextField label="Exercise name" value={ex.name} onChangeText={name => updateExercise(d, e, { name })} />
        <TextField label="Muscle group" value={ex.muscleGroup} onChangeText={muscleGroup => updateExercise(d, e, { muscleGroup })} />
        {([['sets', 'Sets'], ['minReps', 'Minimum reps'], ['maxReps', 'Maximum reps'], ['targetRir', 'Target RIR']] as const).map(([key, label]) =>
          <TextField key={key} label={label} keyboardType="number-pad" value={ex[key]} onChangeText={value => updateExercise(d, e, { [key]: value })} />)}
        <View style={styles.row}><Text style={styles.body}>Bodyweight</Text><Switch accessibilityLabel="Bodyweight exercise" value={ex.isBodyweight} onValueChange={isBodyweight => updateExercise(d, e, { isBodyweight })} /></View>
        {!ex.isBodyweight && <TextField label={`Starting load (${getWeightUnitLabel(unitSystem)})`} keyboardType="decimal-pad" value={ex.load} onChangeText={load => updateExercise(d, e, { load })} />}
        <View style={styles.row}>
          <Action label="Move up" disabled={busy || e === 0} onPress={() => moveExercise(d, e, -1)} />
          <Action label="Move down" disabled={busy || e === day.exercises.length - 1} onPress={() => moveExercise(d, e, 1)} />
        </View>
        {day.exercises.length > 1 && <Action label="Remove exercise" onPress={() => updateDay(d, { exercises: day.exercises.filter((_, i) => i !== e) })} />}
      </Disclosure>)}
      {day.exercises.length < 20 && <Action label="Add exercise" onPress={() => updateDay(d, { exercises: [...day.exercises, blankExercise()] })} />}
      {days.length > 1 && <Action label="Remove training day" onPress={() => setDays(rows => rows.filter((_, i) => i !== d))} />}
    </View>)}
    {days.length < 7 && <Action label="Add training day" onPress={() => setDays(rows => [...rows, { name: "", dayOfWeek: weekdays.findIndex((_, i) => !rows.some(day => day.dayOfWeek === i)), exercises: [blankExercise()] }])} />}
    <Action label={busy ? "Saving…" : program ? "Save plan changes" : "Save custom plan"} disabled={busy} onPress={submit} />
    <Action label="Close" disabled={busy} onPress={onClose} />
  </View>;
}
function Action({ label, onPress, disabled = false }: { label: string; onPress(): void; disabled?: boolean }) {
  return <Pressable accessibilityRole="button" disabled={disabled} style={styles.button} onPress={onPress}><Text style={styles.link}>{label}</Text></Pressable>;
}
const styles = StyleSheet.create({
  startButton: { backgroundColor: colors.primary, borderRadius: 12, minHeight: 48, padding: 14, alignItems: "center", justifyContent: "center" },
  startText: { color: colors.surface, fontSize: 16, fontWeight: "800" },
  title: { color: colors.text, fontSize: 20, fontWeight: "700" }, heading: { color: colors.text, fontSize: 16, fontWeight: "600" },
  body: { color: colors.textMuted, fontSize: 14, lineHeight: 21 }, section: { gap: 12, paddingVertical: 8 },
  button: { minHeight: 44, justifyContent: "center" }, link: { color: colors.primary, fontSize: 16, fontWeight: "600" },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
});

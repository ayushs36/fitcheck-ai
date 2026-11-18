import { useEffect, useRef, useState } from "react";
import { Alert, Pressable, Text } from "react-native";
import { Disclosure } from "./Disclosure";
import { TextField } from "./TextField";
import { colors } from "../theme/colors";
import { exerciseCueKey, saveExerciseCue } from "../utils/exerciseCues";
import type { UserSettings } from "../types/fitness";

export function ExerciseCueEditor({ name, settings, onSave }: { name: string; settings: UserSettings; onSave(next: UserSettings): Promise<void> }) {
  const key = exerciseCueKey(name);
  const saved = settings.exerciseCues?.find(cue => cue.key === key)?.text ?? "";
  const [text, setText] = useState(saved);
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  useEffect(() => { setText(saved); }, [key, saved]);
  async function save() {
    if (lock.current) return;
    lock.current = true; setBusy(true);
    try {
      const cues = text.trim() ? saveExerciseCue(settings.exerciseCues ?? [], { key, name, text })
        : (settings.exerciseCues ?? []).filter(cue => cue.key !== key);
      await onSave({ ...settings, exerciseCues: cues, updatedAt: new Date().toISOString() });
    } catch (error) { Alert.alert("Cue not saved", (error as Error).message); }
    finally { lock.current = false; setBusy(false); }
  }
  return <Disclosure title={saved ? `Exercise cue: ${saved}` : "Add an exercise cue"}>
    <TextField label="One short reminder" maxLength={180} value={text} onChangeText={setText} multiline />
    <Pressable accessibilityRole="button" disabled={busy} onPress={() => void save()} style={{ minHeight: 44, justifyContent: "center" }}>
      <Text style={{ color: colors.primary, fontWeight: "600" }}>{busy ? "Saving…" : text.trim() ? "Save cue" : "Remove cue"}</Text>
    </Pressable>
  </Disclosure>;
}

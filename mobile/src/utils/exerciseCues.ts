// Reconstructed from build 41 functions 6463–6464.
import type { ExerciseCue } from "../types/fitness.ts";

export function exerciseCueKey(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, " ");
}

export function saveExerciseCue(cues: ExerciseCue[], cue: ExerciseCue): ExerciseCue[] {
  const text = cue.text.trim();
  if (!cue.key || !cue.name.trim() || !text || text.length > 180) {
    throw new Error("Keep a cue under 180 characters.");
  }
  if (cues.length >= 100 && !cues.some(row => row.key === cue.key)) {
    throw new Error("Remove an unused cue before saving another.");
  }
  return [...cues.filter(row => row.key !== cue.key), { ...cue, name: cue.name.trim(), text }];
}

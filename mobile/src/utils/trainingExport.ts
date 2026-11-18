// Reconstructed from build 41 functions 6483–6484 and closures 8993/11327/13545.
import type { WorkoutSession } from "../types/fitness.ts";
export function csvCell(value: unknown): string {
  return `"${(value === undefined ? "" : String(value)).replaceAll('"', '""')}"`;
}
export function trainingCsv(workouts: WorkoutSession[]): string {
  const rows: unknown[][] = [["Date", "Workout", "Exercise", "Muscle group", "Set", "Reps", "Weight (lb)", "RIR", "Bodyweight", "Warm-up", "Form focus", "Notes"]];
  for (const workout of workouts.slice().sort((a, b) => a.date.localeCompare(b.date))) {
    for (const exercise of workout.exercises) {
      exercise.sets.forEach((set, index) => rows.push([
        workout.date, workout.type, exercise.name, exercise.muscleGroup, index + 1,
        set.reps, set.isBodyweight ? undefined : set.weightLbs, set.rir,
        set.isBodyweight ? "yes" : "no", set.isWarmup ? "yes" : "no", set.formFocus ? "yes" : "no", set.notes,
      ]));
    }
  }
  return rows.map(row => row.map(csvCell).join(",")).join("\n");
}

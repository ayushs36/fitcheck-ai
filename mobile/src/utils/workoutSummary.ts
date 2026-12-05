// Build 41 functions 6455/8895, 11230–11232 and 13498–13499.
import type { WorkoutSession } from "../types/fitness.ts";

export function getWorkoutHighlight(workout: WorkoutSession, history: WorkoutSession[]): string | undefined {
  for (const exercise of workout.exercises) {
    const previous = history.filter(session => session.type === workout.type)
      .flatMap(session => session.exercises)
      .find(item => item.name.trim().toLowerCase() === exercise.name.trim().toLowerCase());
    if (!previous) continue;
    const bestOutput = (item: typeof exercise) => item.sets
      .filter(set => !set.isWarmup && !set.isBodyweight && !set.formFocus)
      .reduce((best, set) => Math.max(best, (set.reps ?? 0) * (set.weightLbs ?? 0)), 0);
    const current = bestOutput(exercise);
    if (current > bestOutput(previous) && current > 0) {
      return `${exercise.name} improved on comparable working-set output.`;
    }
  }
  return undefined;
}

// Build 41 save-workout closures 14682/15446 count all non-warm-up sets.
export function workoutWorkingSetCount(workout: WorkoutSession): number {
  return workout.exercises.reduce((count, exercise) => count + exercise.sets.filter(set => !set.isWarmup).length, 0);
}

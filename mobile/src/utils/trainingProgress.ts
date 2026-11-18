// Reconstructed from build 41 functions 6480–6482, 8982–8992, 11323–11326.
import type { WorkoutSession } from "../types/fitness.ts";
type TrainingRecord = { exercise: string; estimatedOneRepMax?: number; bestReps: number; loadLbs?: number; date: string };
const normalized = (name: string) => name.trim().toLowerCase().replace(/\s+/g, " ");
function workingSets(workout: WorkoutSession) {
  return workout.exercises.flatMap(exercise => exercise.sets
    .filter(set => !set.isWarmup && !set.formFocus && typeof set.reps === "number" && set.reps > 0)
    .map(set => ({ exercise, set })));
}
export function buildTrainingProgress(workouts: WorkoutSession[], todayKey: string) {
  const age = (workout: WorkoutSession) => Math.floor((Date.parse(`${todayKey}T00:00:00Z`) - Date.parse(`${workout.date}T00:00:00Z`)) / 86400000);
  const period = (from: number, until: number) => workouts.filter(workout => age(workout) >= from && age(workout) < until);
  const recent = period(0, 28);
  const volume = (rows: WorkoutSession[]) => rows.flatMap(workingSets).length;
  const records = new Map<string, TrainingRecord>();
  const muscles = new Map<string, number>();
  for (const workout of recent) {
    for (const { exercise, set } of workingSets(workout)) {
      const key = normalized(exercise.name);
      const previous = records.get(key);
      const weighted = !set.isBodyweight && typeof set.weightLbs === "number" && set.weightLbs > 0;
      const estimatedOneRepMax = weighted ? Math.round(set.weightLbs! * (1 + set.reps! / 30) * 10) / 10 : undefined;
      const row: TrainingRecord = { exercise: exercise.name, estimatedOneRepMax, bestReps: set.reps!,
        ...(weighted ? { loadLbs: set.weightLbs } : {}), date: workout.date };
      const score = estimatedOneRepMax ?? set.reps!;
      const previousScore = previous?.estimatedOneRepMax ?? previous?.bestReps ?? -1;
      if (!previous || score > previousScore || (score === previousScore && row.date > previous.date)) records.set(key, row);
      const muscle = exercise.muscleGroup?.trim() || "Other";
      muscles.set(muscle, (muscles.get(muscle) ?? 0) + 1);
    }
  }
  const workoutsLast28Days = new Set(recent.map(workout => workout.date)).size;
  const volumeLast28Days = volume(recent);
  const previousVolumeLast28Days = volume(period(28, 56));
  const weeklyVolume = volume(period(0, 7));
  const previousWeeklyVolume = volume(period(7, 14));
  const comparison = (days: number) => {
    const rows = period(0, days);
    const current = volume(rows);
    const prior = volume(period(days, days * 2));
    return { days, current, prior, change: current - prior, currentWorkouts: new Set(rows.map(workout => workout.date)).size };
  };
  return {
    records: [...records.values()].sort((a, b) => b.date.localeCompare(a.date) || b.bestReps - a.bestReps),
    muscleVolume: [...muscles.entries()].map(([muscleGroup, sets]) => ({ muscleGroup, sets })).sort((a, b) => b.sets - a.sets),
    workoutsLast28Days, volumeLast28Days, previousVolumeLast28Days, volumeChangeLast28Days: volumeLast28Days - previousVolumeLast28Days,
    weeklyVolume, previousWeeklyVolume, volumeChange: weeklyVolume - previousWeeklyVolume,
    consistencyPercent: Math.round(workoutsLast28Days / 28 * 100), comparisons: [comparison(30), comparison(90)],
  };
}

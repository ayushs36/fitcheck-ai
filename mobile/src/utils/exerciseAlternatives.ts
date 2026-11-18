// Reconstructed from build 41 function 6465; maps decoded from its literals.
const byExercise: Record<string, string[]> = {
  "bench press": [
    "Dumbbell Bench Press",
    "Push-up",
    "Chest Press Machine"
  ],
  "dumbbell bench press": [
    "Bench Press",
    "Push-up",
    "Chest Press Machine"
  ],
  "squat": [
    "Goblet Squat",
    "Leg Press",
    "Split Squat"
  ],
  "goblet squat": [
    "Squat",
    "Leg Press",
    "Split Squat"
  ],
  "romanian deadlift": [
    "Dumbbell Romanian Deadlift",
    "Leg Curl",
    "Hip Thrust"
  ],
  "lat pulldown": [
    "Assisted Pull-up",
    "Cable Row",
    "Dumbbell Row"
  ],
  "cable row": [
    "Dumbbell Row",
    "Lat Pulldown",
    "Chest-Supported Row"
  ],
  "overhead press": [
    "Dumbbell Shoulder Press",
    "Machine Shoulder Press",
    "Landmine Press"
  ]
};
const byMuscleGroup: Record<string, string[]> = {
  "chest": [
    "Dumbbell Bench Press",
    "Push-up",
    "Chest Press Machine"
  ],
  "back": [
    "Dumbbell Row",
    "Lat Pulldown",
    "Cable Row"
  ],
  "quads": [
    "Goblet Squat",
    "Leg Press",
    "Split Squat"
  ],
  "hamstrings": [
    "Romanian Deadlift",
    "Leg Curl",
    "Hip Thrust"
  ],
  "shoulders": [
    "Dumbbell Shoulder Press",
    "Lateral Raise",
    "Machine Shoulder Press"
  ],
  "biceps": [
    "Dumbbell Curl",
    "Hammer Curl",
    "Cable Curl"
  ],
  "triceps": [
    "Triceps Pressdown",
    "Overhead Triceps Extension",
    "Close-Grip Push-up"
  ],
  "glutes": [
    "Hip Thrust",
    "Split Squat",
    "Romanian Deadlift"
  ]
};
const normalize = (value: string) => value.trim().toLowerCase().replace(/\s+/g, " ");
export function exerciseAlternatives(name: string, muscleGroup?: string): string[] {
  const key = normalize(name);
  return (byExercise[key] ?? byMuscleGroup[normalize(muscleGroup ?? "")] ?? [])
    .filter(alternative => normalize(alternative) !== key).slice(0, 3);
}

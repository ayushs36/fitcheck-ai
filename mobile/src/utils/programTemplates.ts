// Exact static data decoded from build 41; see docs/restoration/STATUS.md.
import type { TrainingProgramTemplate } from "../types/fitness";

export const programTemplates: TrainingProgramTemplate[] = [
  {
    "id": "full-body-2",
    "name": "Full Body 2-Day",
    "summary": "2 days per week \u00b7 simple full-body strength",
    "days": [
      {
        "name": "Full Body A",
        "dayOfWeek": 1,
        "exercises": [
          {
            "name": "Goblet Squat",
            "muscleGroup": "Quads",
            "sets": 3,
            "minReps": 8,
            "maxReps": 12,
            "targetRir": 2
          },
          {
            "name": "Dumbbell Bench Press",
            "muscleGroup": "Chest",
            "sets": 3,
            "minReps": 8,
            "maxReps": 12,
            "targetRir": 2
          },
          {
            "name": "Cable Row",
            "muscleGroup": "Back",
            "sets": 3,
            "minReps": 8,
            "maxReps": 12,
            "targetRir": 2
          }
        ]
      },
      {
        "name": "Full Body B",
        "dayOfWeek": 4,
        "exercises": [
          {
            "name": "Romanian Deadlift",
            "muscleGroup": "Hamstrings",
            "sets": 3,
            "minReps": 8,
            "maxReps": 12,
            "targetRir": 2
          },
          {
            "name": "Overhead Press",
            "muscleGroup": "Shoulders",
            "sets": 3,
            "minReps": 8,
            "maxReps": 12,
            "targetRir": 2
          },
          {
            "name": "Lat Pulldown",
            "muscleGroup": "Back",
            "sets": 3,
            "minReps": 8,
            "maxReps": 12,
            "targetRir": 2
          }
        ]
      }
    ]
  },
  {
    "id": "full-body-3",
    "name": "Full Body",
    "summary": "3 days per week \u00b7 balanced strength",
    "days": [
      {
        "name": "Full Body A",
        "dayOfWeek": 1,
        "exercises": [
          {
            "name": "Squat",
            "muscleGroup": "Quads",
            "sets": 3,
            "minReps": 6,
            "maxReps": 10,
            "targetRir": 2
          },
          {
            "name": "Bench Press",
            "muscleGroup": "Chest",
            "sets": 3,
            "minReps": 6,
            "maxReps": 10,
            "targetRir": 2
          },
          {
            "name": "Lat Pulldown",
            "muscleGroup": "Back",
            "sets": 3,
            "minReps": 8,
            "maxReps": 12,
            "targetRir": 2
          }
        ]
      },
      {
        "name": "Full Body B",
        "dayOfWeek": 3,
        "exercises": [
          {
            "name": "Romanian Deadlift",
            "muscleGroup": "Hamstrings",
            "sets": 3,
            "minReps": 6,
            "maxReps": 10,
            "targetRir": 2
          },
          {
            "name": "Overhead Press",
            "muscleGroup": "Shoulders",
            "sets": 3,
            "minReps": 6,
            "maxReps": 10,
            "targetRir": 2
          },
          {
            "name": "Cable Row",
            "muscleGroup": "Back",
            "sets": 3,
            "minReps": 8,
            "maxReps": 12,
            "targetRir": 2
          }
        ]
      },
      {
        "name": "Full Body C",
        "dayOfWeek": 5,
        "exercises": [
          {
            "name": "Leg Press",
            "muscleGroup": "Quads",
            "sets": 3,
            "minReps": 8,
            "maxReps": 12,
            "targetRir": 2
          },
          {
            "name": "Incline Dumbbell Press",
            "muscleGroup": "Chest",
            "sets": 3,
            "minReps": 8,
            "maxReps": 12,
            "targetRir": 2
          },
          {
            "name": "Dumbbell Row",
            "muscleGroup": "Back",
            "sets": 3,
            "minReps": 8,
            "maxReps": 12,
            "targetRir": 2
          }
        ]
      }
    ]
  },
  {
    "id": "upper-lower-4",
    "name": "Upper / Lower",
    "summary": "4 days per week \u00b7 strength and hypertrophy",
    "days": [
      {
        "name": "Upper A",
        "dayOfWeek": 1,
        "exercises": [
          {
            "name": "Bench Press",
            "muscleGroup": "Chest",
            "sets": 3,
            "minReps": 6,
            "maxReps": 10,
            "targetRir": 2
          },
          {
            "name": "Cable Row",
            "muscleGroup": "Back",
            "sets": 3,
            "minReps": 8,
            "maxReps": 12,
            "targetRir": 2
          },
          {
            "name": "Shoulder Press",
            "muscleGroup": "Shoulders",
            "sets": 3,
            "minReps": 8,
            "maxReps": 12,
            "targetRir": 2
          }
        ]
      },
      {
        "name": "Lower A",
        "dayOfWeek": 2,
        "exercises": [
          {
            "name": "Squat",
            "muscleGroup": "Quads",
            "sets": 3,
            "minReps": 6,
            "maxReps": 10,
            "targetRir": 2
          },
          {
            "name": "Romanian Deadlift",
            "muscleGroup": "Hamstrings",
            "sets": 3,
            "minReps": 6,
            "maxReps": 10,
            "targetRir": 2
          },
          {
            "name": "Calf Raise",
            "muscleGroup": "Calves",
            "sets": 3,
            "minReps": 10,
            "maxReps": 15,
            "targetRir": 2
          }
        ]
      },
      {
        "name": "Upper B",
        "dayOfWeek": 4,
        "exercises": [
          {
            "name": "Incline Dumbbell Press",
            "muscleGroup": "Chest",
            "sets": 3,
            "minReps": 8,
            "maxReps": 12,
            "targetRir": 2
          },
          {
            "name": "Lat Pulldown",
            "muscleGroup": "Back",
            "sets": 3,
            "minReps": 8,
            "maxReps": 12,
            "targetRir": 2
          },
          {
            "name": "Lateral Raise",
            "muscleGroup": "Shoulders",
            "sets": 3,
            "minReps": 10,
            "maxReps": 15,
            "targetRir": 2
          }
        ]
      },
      {
        "name": "Lower B",
        "dayOfWeek": 5,
        "exercises": [
          {
            "name": "Leg Press",
            "muscleGroup": "Quads",
            "sets": 3,
            "minReps": 8,
            "maxReps": 12,
            "targetRir": 2
          },
          {
            "name": "Leg Curl",
            "muscleGroup": "Hamstrings",
            "sets": 3,
            "minReps": 8,
            "maxReps": 12,
            "targetRir": 2
          },
          {
            "name": "Split Squat",
            "muscleGroup": "Glutes",
            "sets": 3,
            "minReps": 8,
            "maxReps": 12,
            "targetRir": 2
          }
        ]
      }
    ]
  },
  {
    "id": "dumbbell-3",
    "name": "Dumbbell Full Body",
    "summary": "3 days per week \u00b7 home or dumbbell-focused",
    "days": [
      {
        "name": "Dumbbell A",
        "dayOfWeek": 1,
        "exercises": [
          {
            "name": "Goblet Squat",
            "muscleGroup": "Quads",
            "sets": 3,
            "minReps": 8,
            "maxReps": 12,
            "targetRir": 2
          },
          {
            "name": "Dumbbell Bench Press",
            "muscleGroup": "Chest",
            "sets": 3,
            "minReps": 8,
            "maxReps": 12,
            "targetRir": 2
          },
          {
            "name": "Dumbbell Row",
            "muscleGroup": "Back",
            "sets": 3,
            "minReps": 8,
            "maxReps": 12,
            "targetRir": 2
          }
        ]
      },
      {
        "name": "Dumbbell B",
        "dayOfWeek": 3,
        "exercises": [
          {
            "name": "Dumbbell Romanian Deadlift",
            "muscleGroup": "Hamstrings",
            "sets": 3,
            "minReps": 8,
            "maxReps": 12,
            "targetRir": 2
          },
          {
            "name": "Dumbbell Shoulder Press",
            "muscleGroup": "Shoulders",
            "sets": 3,
            "minReps": 8,
            "maxReps": 12,
            "targetRir": 2
          },
          {
            "name": "Split Squat",
            "muscleGroup": "Glutes",
            "sets": 3,
            "minReps": 8,
            "maxReps": 12,
            "targetRir": 2
          }
        ]
      },
      {
        "name": "Dumbbell C",
        "dayOfWeek": 5,
        "exercises": [
          {
            "name": "Reverse Lunge",
            "muscleGroup": "Quads",
            "sets": 3,
            "minReps": 8,
            "maxReps": 12,
            "targetRir": 2
          },
          {
            "name": "Incline Dumbbell Press",
            "muscleGroup": "Chest",
            "sets": 3,
            "minReps": 8,
            "maxReps": 12,
            "targetRir": 2
          },
          {
            "name": "Dumbbell Curl",
            "muscleGroup": "Biceps",
            "sets": 3,
            "minReps": 10,
            "maxReps": 15,
            "targetRir": 2
          }
        ]
      }
    ]
  },
  {
    "id": "push-pull-legs-6",
    "name": "Push / Pull / Legs",
    "summary": "6 days per week \u00b7 higher training frequency",
    "days": [
      {
        "name": "Push A",
        "dayOfWeek": 1,
        "exercises": [
          {
            "name": "Bench Press",
            "muscleGroup": "Chest",
            "sets": 3,
            "minReps": 6,
            "maxReps": 10,
            "targetRir": 2
          },
          {
            "name": "Overhead Press",
            "muscleGroup": "Shoulders",
            "sets": 3,
            "minReps": 6,
            "maxReps": 10,
            "targetRir": 2
          },
          {
            "name": "Triceps Pressdown",
            "muscleGroup": "Triceps",
            "sets": 3,
            "minReps": 10,
            "maxReps": 15,
            "targetRir": 2
          }
        ]
      },
      {
        "name": "Pull A",
        "dayOfWeek": 2,
        "exercises": [
          {
            "name": "Lat Pulldown",
            "muscleGroup": "Back",
            "sets": 3,
            "minReps": 8,
            "maxReps": 12,
            "targetRir": 2
          },
          {
            "name": "Cable Row",
            "muscleGroup": "Back",
            "sets": 3,
            "minReps": 8,
            "maxReps": 12,
            "targetRir": 2
          },
          {
            "name": "Dumbbell Curl",
            "muscleGroup": "Biceps",
            "sets": 3,
            "minReps": 10,
            "maxReps": 15,
            "targetRir": 2
          }
        ]
      },
      {
        "name": "Legs A",
        "dayOfWeek": 3,
        "exercises": [
          {
            "name": "Squat",
            "muscleGroup": "Quads",
            "sets": 3,
            "minReps": 6,
            "maxReps": 10,
            "targetRir": 2
          },
          {
            "name": "Romanian Deadlift",
            "muscleGroup": "Hamstrings",
            "sets": 3,
            "minReps": 6,
            "maxReps": 10,
            "targetRir": 2
          },
          {
            "name": "Calf Raise",
            "muscleGroup": "Calves",
            "sets": 3,
            "minReps": 10,
            "maxReps": 15,
            "targetRir": 2
          }
        ]
      },
      {
        "name": "Push B",
        "dayOfWeek": 4,
        "exercises": [
          {
            "name": "Incline Dumbbell Press",
            "muscleGroup": "Chest",
            "sets": 3,
            "minReps": 8,
            "maxReps": 12,
            "targetRir": 2
          },
          {
            "name": "Lateral Raise",
            "muscleGroup": "Shoulders",
            "sets": 3,
            "minReps": 10,
            "maxReps": 15,
            "targetRir": 2
          },
          {
            "name": "Overhead Triceps Extension",
            "muscleGroup": "Triceps",
            "sets": 3,
            "minReps": 10,
            "maxReps": 15,
            "targetRir": 2
          }
        ]
      },
      {
        "name": "Pull B",
        "dayOfWeek": 5,
        "exercises": [
          {
            "name": "Dumbbell Row",
            "muscleGroup": "Back",
            "sets": 3,
            "minReps": 8,
            "maxReps": 12,
            "targetRir": 2
          },
          {
            "name": "Face Pull",
            "muscleGroup": "Shoulders",
            "sets": 3,
            "minReps": 10,
            "maxReps": 15,
            "targetRir": 2
          },
          {
            "name": "Hammer Curl",
            "muscleGroup": "Biceps",
            "sets": 3,
            "minReps": 10,
            "maxReps": 15,
            "targetRir": 2
          }
        ]
      },
      {
        "name": "Legs B",
        "dayOfWeek": 6,
        "exercises": [
          {
            "name": "Leg Press",
            "muscleGroup": "Quads",
            "sets": 3,
            "minReps": 8,
            "maxReps": 12,
            "targetRir": 2
          },
          {
            "name": "Leg Curl",
            "muscleGroup": "Hamstrings",
            "sets": 3,
            "minReps": 8,
            "maxReps": 12,
            "targetRir": 2
          },
          {
            "name": "Split Squat",
            "muscleGroup": "Glutes",
            "sets": 3,
            "minReps": 8,
            "maxReps": 12,
            "targetRir": 2
          }
        ]
      }
    ]
  }
];

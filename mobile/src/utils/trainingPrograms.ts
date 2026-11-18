// Reconstructed from build 41 functions 6441–6447 and their decoded closures.
import type {
  TrainingProgram, TrainingProgramDay, TrainingProgramExercise, TrainingProgramTemplate,
  UserSettings, WorkoutDraft, WorkoutSession,
} from "../types/fitness.ts";
export { programTemplates } from "./programTemplates.ts";

const createId = (prefix: string) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
export type CustomProgramDay = {
  name: string;
  dayOfWeek?: number;
  exercises?: Array<Omit<TrainingProgramExercise, "id">>;
  exerciseNames?: string[];
};

export function createProgramFromTemplate(template: TrainingProgramTemplate): TrainingProgram {
  const now = new Date().toISOString();
  return {
    id: createId("program"), name: template.name, active: true, createdAt: now, updatedAt: now,
    days: template.days.map(day => ({
      id: createId("program-day"), name: day.name, dayOfWeek: day.dayOfWeek,
      exercises: day.exercises.map(exercise => ({ ...exercise, id: createId("program-exercise") })),
    })),
  };
}

export function createCustomTrainingProgram(name: string, input: CustomProgramDay[]): TrainingProgram {
  const trimmedName = name.trim();
  const days: Array<{ name: string; dayOfWeek: number; exercises: Array<Omit<TrainingProgramExercise, "id">> }> = input.map((day, index) => ({
    name: day.name.trim(), dayOfWeek: day.dayOfWeek ?? (index + 1) % 7,
    exercises: day.exercises ?? (day.exerciseNames ?? []).map(value => value.trim()).filter(Boolean)
      .map(name => ({ name, sets: 3, minReps: 8, maxReps: 12, targetRir: 2 })),
  }));
  if (!trimmedName || !days.length || days.length > 7 || days.some(day =>
    !day.name || day.dayOfWeek < 0 || day.dayOfWeek > 6 || !day.exercises.length || day.exercises.some(ex => !ex.name.trim()))) {
    throw new Error("Name the program and every training day, then add at least one exercise to each day.");
  }
  if (days.some(day => day.exercises.some(ex =>
    !Number.isFinite(ex.sets) || !Number.isFinite(ex.minReps) || !Number.isFinite(ex.maxReps)
    || ex.sets < 1 || ex.sets > 20 || ex.minReps < 1 || ex.minReps > 100 || ex.maxReps < ex.minReps || ex.maxReps > 100
    || (ex.targetRir !== undefined && (!Number.isFinite(ex.targetRir) || ex.targetRir < 0 || ex.targetRir > 10))
    || (ex.startingWeightLbs !== undefined && (!Number.isFinite(ex.startingWeightLbs) || ex.startingWeightLbs < 0))))) {
    throw new Error("Each exercise needs 1-20 sets, a valid rep range, RIR from 0-10, and a non-negative starting load.");
  }
  if (new Set(days.map(day => day.dayOfWeek)).size !== days.length) {
    throw new Error("Choose a different calendar day for each training day.");
  }
  const now = new Date().toISOString();
  return {
    id: createId("program"), name: trimmedName, active: true, createdAt: now, updatedAt: now,
    days: days.map(day => ({
      id: createId("program-day"), name: day.name, dayOfWeek: day.dayOfWeek,
      exercises: day.exercises.map(ex => ({
        id: createId("program-exercise"), name: ex.name.trim(), muscleGroup: ex.muscleGroup?.trim() || undefined,
        sets: Math.max(1, Math.min(20, Math.round(ex.sets ?? 3))),
        minReps: Math.max(1, Math.min(100, Math.round(ex.minReps ?? 8))),
        maxReps: Math.max(1, Math.min(100, Math.round(ex.maxReps ?? 12))),
        targetRir: ex.targetRir === undefined ? 2 : Math.max(0, Math.min(10, Math.round(ex.targetRir))),
        isBodyweight: Boolean(ex.isBodyweight),
        startingWeightLbs: ex.isBodyweight || ex.startingWeightLbs === undefined ? undefined : Math.max(0, ex.startingWeightLbs),
      })),
    })),
  };
}

export function saveTrainingProgram(settings: UserSettings, program: TrainingProgram): UserSettings {
  const programs = settings.trainingPrograms ?? [];
  if (!programs.some(saved => saved.id === program.id) && programs.length >= 20) {
    throw new Error("Remove an unused program before saving another.");
  }
  const now = new Date().toISOString();
  const saved = { ...program, active: true, updatedAt: now };
  return {
    ...settings, trainingPrograms: [...programs.filter(row => row.id !== program.id).map(row => ({ ...row, active: false })), saved],
    activeTrainingProgramId: saved.id, updatedAt: now,
  };
}

export function setActiveTrainingProgram(settings: UserSettings, id: string): UserSettings {
  const programs = settings.trainingPrograms ?? [];
  if (!programs.some(row => row.id === id)) throw new Error("That program is not available in this account.");
  return { ...settings, trainingPrograms: programs.map(row => ({ ...row, active: row.id === id, updatedAt: new Date().toISOString() })),
    activeTrainingProgramId: id, updatedAt: new Date().toISOString() };
}

export function activeTrainingProgram(settings?: UserSettings | null): TrainingProgram | undefined {
  return settings?.trainingPrograms?.find(row => row.id === settings.activeTrainingProgramId)
    ?? settings?.trainingPrograms?.find(row => row.active);
}

export function workoutDraftFromProgramDay(day: TrainingProgramDay): WorkoutDraft {
  return { type: day.name, notes: "", exercises: day.exercises.map(ex => ({
    id: createId("exercise"), name: ex.name, muscleGroup: ex.muscleGroup ?? "",
    sets: Array.from({ length: ex.sets }, (_, index) => ({
      id: createId(`program-set-${index}`), reps: String(ex.minReps),
      weightLbs: ex.isBodyweight || ex.startingWeightLbs === undefined ? "" : String(ex.startingWeightLbs),
      isBodyweight: Boolean(ex.isBodyweight), formFocus: false, isWarmup: false,
      rir: ex.targetRir === undefined ? "" : String(ex.targetRir), notes: "",
    })),
  })) };
}

export function nextProgramDay(program: TrainingProgram, weekday: number): TrainingProgramDay | undefined {
  return program.days.slice().sort((a, b) => (a.dayOfWeek - weekday + 7) % 7 - (b.dayOfWeek - weekday + 7) % 7 || a.dayOfWeek - b.dayOfWeek)[0];
}

// Build 41 functions 6448, 8890, 11221 and 13497. Calendar days use local time.
export function buildProgramScorecard(program: TrainingProgram, workouts: WorkoutSession[], todayKey: string) {
  const today = new Date(`${todayKey}T12:00:00`);
  const monday = new Date(today);
  monday.setDate(today.getDate() - (today.getDay() + 6) % 7);
  const end = new Date(today);
  end.setDate(today.getDate() + 1);
  const fourWeeksStart = new Date(end);
  fourWeeksStart.setDate(end.getDate() - 28);
  const names = new Set(program.days.map(day => day.name.trim().toLowerCase()));
  function makePeriod(from: Date, until: Date) {
    const start = new Date(from); start.setHours(0, 0, 0, 0);
    const stop = new Date(until); stop.setHours(0, 0, 0, 0);
    let scheduled = 0;
    for (const cursor = new Date(start); cursor < stop; cursor.setDate(cursor.getDate() + 1)) {
      if (program.days.some(day => day.dayOfWeek === cursor.getDay())) scheduled++;
    }
    const completed = new Set(workouts.filter(workout => {
      const date = new Date(`${workout.date}T12:00:00`);
      const name = workout.type.trim().toLowerCase();
      return date >= start && date < stop && names.has(name)
        && program.days.some(day => day.dayOfWeek === date.getDay() && day.name.trim().toLowerCase() === name);
    }).map(workout => workout.date)).size;
    return { scheduled, completed, percent: scheduled ? Math.round(completed / scheduled * 100) : 0 };
  }
  return { thisWeek: makePeriod(monday, end), lastFourWeeks: makePeriod(fourWeeksStart, end) };
}

// Build 41 functions 6449, 8891–8893 and 11223–11229.
export function buildProgramProgressionGuidance(day: TrainingProgramDay, workouts: WorkoutSession[]) {
  const normalize = (name: string) => name.trim().toLowerCase().replace(/\s+/g, " ");
  const history = workouts.filter(workout => normalize(workout.type) === normalize(day.name)).slice()
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
  return day.exercises.map(exercise => {
    const sets = history.flatMap(workout => workout.exercises)
      .find(log => normalize(log.name) === normalize(exercise.name))?.sets
      .filter(set => !set.isWarmup && !set.formFocus && typeof set.reps === "number" && set.reps > 0) ?? [];
    let recommendation: string;
    if (!sets.length) {
      recommendation = `Start conservatively and work within ${exercise.minReps}-${exercise.maxReps} reps.`;
    } else {
      const bestReps = Math.max(...sets.map(set => set.reps!));
      if (exercise.isBodyweight || sets.every(set => set.isBodyweight)) {
        recommendation = bestReps >= exercise.maxReps
          ? `Add a small challenge or slow the tempo, then return to ${exercise.minReps} reps.`
          : `Keep bodyweight and aim for ${Math.min(exercise.maxReps, bestReps + 1)} reps.`;
      } else {
        const weighted = sets.filter(set => !set.isBodyweight && typeof set.weightLbs === "number" && set.weightLbs > 0);
        const load = weighted.length ? Math.max(...weighted.map(set => set.weightLbs!)) : exercise.startingWeightLbs;
        recommendation = !load ? `Choose a manageable load and work within ${exercise.minReps}-${exercise.maxReps} reps.`
          : bestReps >= exercise.maxReps ? `Add 5 lb and aim for ${exercise.minReps} reps.`
          : `Repeat ${load} lb and aim for ${Math.min(exercise.maxReps, bestReps + 1)} reps.`;
      }
    }
    return { exercise: exercise.name, recommendation };
  });
}

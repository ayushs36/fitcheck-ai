import { useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  AppState,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { WorkoutSummarySheet, type WorkoutSummary } from "../components/WorkoutSummarySheet";
import { PlusTrainingPreviewCard } from "../components/PlusTrainingPreviewCard";
import { getWorkoutHighlight, workoutWorkingSetCount } from "../utils/workoutSummary";
import { Card } from "../components/Card";
import { Screen } from "../components/Screen";
import { TextField } from "../components/TextField";
import { TrainingAnalyticsCard } from "../components/TrainingAnalyticsCard";
import { ExerciseProgression } from "../components/ExerciseProgression";
import { TrainingProgramsCard } from "../components/TrainingProgramsCard";
import { TrainingProgressCard } from "../components/TrainingProgressCard";
import { PlusLiftingToolsCard } from "../components/PlusLiftingToolsCard";
import { ExerciseCueEditor } from "../components/ExerciseCueEditor";
import { usePlus } from "../billing/PlusProvider";
import { workoutDraftFromProgramDay } from "../utils/trainingPrograms";
import { exerciseAlternatives } from "../utils/exerciseAlternatives";
import { trainingCsv } from "../utils/trainingExport";
import { useMobileStorage } from "../storage/StorageProvider";
import { SelectMenu } from "../components/SelectMenu";
import { Disclosure } from "../components/Disclosure";
import { WorkoutNameField } from "../components/WorkoutNameField";
import { loggedExercises } from "../utils/workoutSuggestions";
import { colors } from "../theme/colors";
import {
  ExerciseDraft,
  WorkoutDraft,
  WorkoutSession,
  WorkoutType,
  UserSettings,
  TrainingProgramDay,
} from "../types/fitness";
import { formatReadableDate, getTodayKey } from "../utils/date";
import {
  formatWeightFromLbs,
  getWeightUnitLabel,
  UnitSystem,
} from "../utils/units";
import {
  createBlankExercise,
  createBlankSet,
  createBlankWorkoutDraft,
  createWorkoutDraftFromSession,
  createWorkoutSessionFromDraft,
  hasLoggedSet,
} from "../utils/workoutDraft";

function normalizeExerciseName(name: string) {
  return name.trim().toLowerCase();
}

function formatSetPreview(
  set: WorkoutSession["exercises"][number]["sets"][number],
  unitSystem: UnitSystem,
) {
  const reps = typeof set.reps === "number" ? `${set.reps} reps` : "reps blank";
  const load = set.isBodyweight
    ? "bodyweight"
    : typeof set.weightLbs === "number"
      ? `${formatWeightFromLbs(set.weightLbs, unitSystem)} ${getWeightUnitLabel(unitSystem)}`
      : "load blank";

  const markers = [
    set.isWarmup ? "warm-up" : "",
    set.formFocus ? "form focus" : "",
    typeof set.rir === "number" ? `RIR ${set.rir}` : "",
  ].filter(Boolean);
  return `${reps} @ ${load}${markers.length ? ` - ${markers.join(", ")}` : ""}`;
}

function formatWorkoutDuration(durationSeconds: number) {
  const totalMinutes = Math.floor(durationSeconds / 60);
  if (totalMinutes < 1) return "Less than 1 min";

  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (!hours) return `${minutes} min`;
  if (!minutes) return `${hours} ${hours === 1 ? "hr" : "hrs"}`;
  return `${hours} ${hours === 1 ? "hr" : "hrs"} ${minutes} min`;
}

function formatRestTime(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
}

function describeWorkoutExercises(session: WorkoutSession) {
  if (!session.exercises.length) return "Rest day";
  const names = session.exercises.slice(0, 3).map((exercise) => exercise.name);
  const remaining = session.exercises.length - names.length;
  return `${names.join(", ")}${remaining > 0 ? ` +${remaining}` : ""}`;
}

function getLastExercisePerformance(
  exerciseName: string,
  workoutType: WorkoutType,
  sessions: WorkoutSession[],
  unitSystem: UnitSystem,
) {
  const normalizedExerciseName = normalizeExerciseName(exerciseName);

  if (!normalizedExerciseName || workoutType === "Rest") {
    return null;
  }

  for (const session of sessions) {
    if (session.type !== workoutType) {
      continue;
    }

    const matchedExercise = session.exercises.find(
      (exercise) =>
        normalizeExerciseName(exercise.name) === normalizedExerciseName,
    );

    if (!matchedExercise) {
      continue;
    }

    return {
      dateLabel: formatReadableDate(session.date),
      muscleGroup: matchedExercise.muscleGroup || "Saved exercise",
      sets: matchedExercise.sets,
    };
  }

  return null;
}

function getComparableSetReference(
  currentSets: ExerciseDraft["sets"],
  currentIndex: number,
  priorSets: WorkoutSession["exercises"][number]["sets"],
) {
  const current = currentSets[currentIndex];
  const sameKind = (set: { isBodyweight?: boolean; isWarmup?: boolean; formFocus?: boolean }) =>
    Boolean(set.isBodyweight) === Boolean(current.isBodyweight)
    && Boolean(set.isWarmup) === Boolean(current.isWarmup)
    && Boolean(set.formFocus) === Boolean(current.formFocus);
  const ordinal = currentSets.slice(0, currentIndex + 1).filter(sameKind).length - 1;
  return priorSets.filter(sameKind)[ordinal];
}

export function TrainingScreen({ active = true, onOpenPlus }: { active?: boolean; onOpenPlus?: () => void } = {}) {
  const plus = usePlus();
  const {
    addWorkoutSession,
    deleteWorkoutSessionById,
    loadWorkoutSessions,
    loadUserSettings,
    saveUserSettings,
    upsertWorkoutSession,
    clearTrainingWorkoutDraft,
    loadTrainingWorkoutDraft,
    saveTrainingWorkoutDraft,
  } = useMobileStorage();
  const [todayKey, setTodayKey] = useState(() => getTodayKey());
  const [draft, setDraft] = useState<WorkoutDraft>(() =>
    createBlankWorkoutDraft(),
  );
  const [recentSessions, setRecentSessions] = useState<WorkoutSession[]>([]);
  const [unitSystem, setUnitSystem] = useState<UnitSystem>("imperial");
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [editingSession, setEditingSession] = useState<WorkoutSession | null>(
    null,
  );
  const [workoutSummary, setWorkoutSummary] = useState<WorkoutSummary | null>(null);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [isComposerOpen, setIsComposerOpen] = useState(true);
  const [activeExerciseId, setActiveExerciseId] = useState<string | null>(null);
  const [savedExerciseIds, setSavedExerciseIds] = useState<Set<string>>(
    () => new Set(),
  );
  const saveLock = useRef(false);
  const scrollRef = useRef<ScrollView>(null);
  const composerOffsetRef = useRef(0);
  const exerciseOffsetsRef = useRef(new Map<string, number>());
  const [saving, setSaving] = useState(false);
  const [historyMonth, setHistoryMonth] = useState("");
  const workoutStartedAtRef = useRef<number | null>(null);
  const [restEndsAt, setRestEndsAt] = useState<number | null>(null);
  const [restSecondsLeft, setRestSecondsLeft] = useState(0);
  const trainingDraftLoaded = useRef(false);

  function startWorkoutTimer() {
    if (!editingSession && workoutStartedAtRef.current === null) {
      workoutStartedAtRef.current = Date.now();
    }
  }

  function getWorkoutDurationSeconds() {
    if (workoutStartedAtRef.current === null) return undefined;
    return Math.max(1, Math.floor((Date.now() - workoutStartedAtRef.current) / 1000));
  }

  function keepExerciseInView(exerciseId: string) {
    const exerciseOffset = exerciseOffsetsRef.current.get(exerciseId);
    if (exerciseOffset === undefined) return;
    requestAnimationFrame(() => {
      scrollRef.current?.scrollTo({
        y: Math.max(0, composerOffsetRef.current + exerciseOffset - 12),
        animated: false,
      });
    });
  }

  function returnToTrainingStart() {
    requestAnimationFrame(() => {
      scrollRef.current?.scrollTo({ y: 0, animated: false });
    });
  }

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    function refreshDate() {
      clearTimeout(timer);
      setTodayKey(getTodayKey());
      const now = new Date();
      const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      timer = setTimeout(refreshDate, midnight.getTime() - now.getTime() + 50);
    }
    refreshDate();
    const subscription = AppState.addEventListener("change", state => {
      if (state === "active") refreshDate();
    });
    return () => { clearTimeout(timer); subscription.remove(); };
  }, []);

  useEffect(() => {
    if (restEndsAt === null) {
      setRestSecondsLeft(0);
      return;
    }
    const endTime = restEndsAt;

    function updateRestTimer() {
      const seconds = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));
      setRestSecondsLeft(seconds);
      if (seconds === 0) {
        setRestEndsAt(null);
        Alert.alert("Rest complete", "Ready for your next set.");
      }
    }

    updateRestTimer();
    const interval = setInterval(updateRestTimer, 500);
    return () => clearInterval(interval);
  }, [restEndsAt]);

  async function refreshSessions() {
    const [sessions, settings] = await Promise.all([
      loadWorkoutSessions(),
      loadUserSettings(),
    ]);
    setRecentSessions(
      sessions.slice().sort((a, b) => b.date.localeCompare(a.date)),
    );
    setUnitSystem(settings?.unitSystem ?? "imperial");
    setSettings(settings);
  }

  async function persistSettings(next: UserSettings) {
    await saveUserSettings(next, settings);
    setSettings(next);
  }

  function startProgramWorkout(day: TrainingProgramDay) {
    if (saving || !trainingDraftLoaded.current) return;
    const start = () => {
      const next = workoutDraftFromProgramDay(day);
      if (unitSystem === "metric") {
        next.exercises.forEach(exercise => exercise.sets.forEach(set => {
          if (set.weightLbs) set.weightLbs = formatWeightFromLbs(Number(set.weightLbs), unitSystem);
        }));
      }
      endRestTimer(); workoutStartedAtRef.current = null;
      setEditingSession(null); setDraft(next); setSavedExerciseIds(new Set());
      setActiveExerciseId(next.exercises[0]?.id ?? null); setIsComposerOpen(true); setLastSavedAt(null);
      returnToTrainingStart();
    };
    const hasDraft = Boolean(draft.type.trim() || draft.notes.trim() || draft.exercises.some(ex => ex.name.trim() || hasLoggedSet(ex)));
    if (hasDraft || editingSession) Alert.alert("Replace the current draft?", "Your saved workout history stays available. Unsaved changes in this draft will be replaced by the planned workout.", [
      { text: "Cancel", style: "cancel" }, { text: "Start planned workout", onPress: start },
    ]);
    else start();
  }

  useEffect(() => {
    if (!active) return;
    void refreshSessions().catch(() =>
      Alert.alert(
        "Workouts unavailable",
        "Reopen Training to load your saved workouts.",
      ),
    );
  }, [active]);

  useEffect(() => {
    let active = true;
    void loadTrainingWorkoutDraft()
      .then((saved) => {
        if (!active || !saved) return;
        setDraft(saved.draft);
        setSavedExerciseIds(new Set(saved.savedExerciseIds));
        setActiveExerciseId(saved.activeExerciseId);
        workoutStartedAtRef.current = saved.startedAt;
        setIsComposerOpen(true);
      })
      .catch(() => undefined)
      .finally(() => { trainingDraftLoaded.current = true; });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!trainingDraftLoaded.current || editingSession || !isComposerOpen) return;
    const hasMeaningfulDraft = Boolean(draft.type.trim() || draft.notes.trim() || draft.exercises.some((exercise) =>
      exercise.name.trim() || exercise.sets.some((set) => set.reps || set.weightLbs || set.isBodyweight || set.formFocus || set.isWarmup || set.rir || set.notes.trim()),
    ));
    if (!hasMeaningfulDraft) return;
    const timeout = setTimeout(() => {
      void saveTrainingWorkoutDraft({
        draft,
        savedExerciseIds: [...savedExerciseIds],
        activeExerciseId,
        startedAt: workoutStartedAtRef.current,
      }).catch(() => undefined);
    }, 350);
    return () => clearTimeout(timeout);
  }, [activeExerciseId, draft, editingSession, isComposerOpen, savedExerciseIds]);

  function updateExercise(exerciseId: string, nextExercise: ExerciseDraft) {
    if (hasLoggedSet(nextExercise)) {
      startWorkoutTimer();
    }
    setActiveExerciseId(exerciseId);
    setSavedExerciseIds((currentIds) => {
      const nextIds = new Set(currentIds);
      nextIds.delete(exerciseId);
      return nextIds;
    });
    setDraft((currentDraft) => ({
      ...currentDraft,
      exercises: currentDraft.exercises.map((exercise) =>
        exercise.id === exerciseId ? nextExercise : exercise,
      ),
    }));
  }

  function addExercise() {
    const exercise = createBlankExercise();
    setDraft((currentDraft) => ({
      ...currentDraft,
      exercises: [...currentDraft.exercises, exercise],
    }));
    setActiveExerciseId(exercise.id);
  }

  function addSavedExercise(
    savedExercise: Pick<ExerciseDraft, "name" | "muscleGroup">,
  ) {
    const exercise = {
      ...createBlankExercise(),
      name: savedExercise.name,
      muscleGroup: savedExercise.muscleGroup,
    };
    setDraft((currentDraft) => ({
      ...currentDraft,
      exercises: [...currentDraft.exercises, exercise],
    }));
    setActiveExerciseId(exercise.id);
  }

  function removeExercise(exerciseId: string) {
    const remove = () => {
      setDraft((currentDraft) => ({
        ...currentDraft,
        exercises: currentDraft.exercises.filter(
          (exercise) => exercise.id !== exerciseId,
        ),
      }));
      setSavedExerciseIds((currentIds) => {
        const nextIds = new Set(currentIds);
        nextIds.delete(exerciseId);
        return nextIds;
      });
      setActiveExerciseId(null);
    };
    const exercise = draft.exercises.find((item) => item.id === exerciseId);
    if (
      !exercise?.name.trim() &&
      !exercise?.sets.some(
        (set) =>
          set.reps ||
          set.weightLbs ||
          set.isBodyweight ||
          set.formFocus ||
          set.isWarmup ||
          set.rir ||
          set.notes.trim(),
      )
    ) {
      remove();
      return;
    }
    Alert.alert(
      "Remove exercise?",
      "This removes the exercise from this draft. Save the workout to update its history.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Remove", style: "destructive", onPress: remove },
      ],
    );
  }

  function moveExercise(exerciseId: string, direction: -1 | 1) {
    setDraft((currentDraft) => {
      const currentIndex = currentDraft.exercises.findIndex(
        (exercise) => exercise.id === exerciseId,
      );
      const nextIndex = currentIndex + direction;
      if (currentIndex < 0 || nextIndex < 0 || nextIndex >= currentDraft.exercises.length) {
        return currentDraft;
      }
      const exercises = [...currentDraft.exercises];
      [exercises[currentIndex], exercises[nextIndex]] = [
        exercises[nextIndex],
        exercises[currentIndex],
      ];
      return { ...currentDraft, exercises };
    });
  }

  function duplicateExercise(exerciseId: string) {
    const source = draft.exercises.find((exercise) => exercise.id === exerciseId);
    if (!source) return;
    const duplicateId = createBlankExercise().id;
    const duplicate: ExerciseDraft = {
      ...source,
      id: duplicateId,
      sets: source.sets.map((set) => ({ ...set, id: createBlankSet().id })),
    };
    setDraft((currentDraft) => {
      const sourceIndex = currentDraft.exercises.findIndex(
        (exercise) => exercise.id === exerciseId,
      );
      if (sourceIndex < 0) return currentDraft;
      const exercises = [...currentDraft.exercises];
      exercises.splice(sourceIndex + 1, 0, duplicate);
      return { ...currentDraft, exercises };
    });
    setActiveExerciseId(duplicateId);
  }

  function startRestTimer(seconds: number) {
    setRestEndsAt(Date.now() + seconds * 1000);
  }

  function extendRestTimer() {
    const nextEnd = (restEndsAt ?? Date.now()) + 30_000;
    setRestEndsAt(nextEnd);
  }

  function endRestTimer() {
    setRestEndsAt(null);
  }

  function selectWorkoutType(type: WorkoutType) {
    // Naming a workout must not discard exercises already entered.
    setDraft((currentDraft) => {
      return {
        ...currentDraft,
        type,
      };
    });
  }

  function editWorkout(session: WorkoutSession) {
    workoutStartedAtRef.current = null;
    endRestTimer();
    const nextDraft = createWorkoutDraftFromSession(session, unitSystem);
    setEditingSession(session);
    setDraft(nextDraft);
    setLastSavedAt(null);
    setSavedExerciseIds(new Set(nextDraft.exercises.map((exercise) => exercise.id)));
    setActiveExerciseId(null);
    setIsComposerOpen(true);
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  }

  function cancelEditWorkout() {
    workoutStartedAtRef.current = null;
    endRestTimer();
    setEditingSession(null);
    setDraft(createBlankWorkoutDraft());
    setLastSavedAt(null);
    setSavedExerciseIds(new Set());
    setActiveExerciseId(null);
    setIsComposerOpen(false);
    void clearTrainingWorkoutDraft();
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  }

  function startWorkout() {
    workoutStartedAtRef.current = Date.now();
    endRestTimer();
    setEditingSession(null);
    setDraft(createBlankWorkoutDraft());
    setLastSavedAt(null);
    setSavedExerciseIds(new Set());
    setActiveExerciseId(null);
    setIsComposerOpen(true);
    void clearTrainingWorkoutDraft();
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  }

  function saveExercise(exercise: ExerciseDraft) {
    if (!exercise.name.trim()) {
      Alert.alert(
        "Name this exercise",
        "Enter an exercise name before saving it in this workout.",
      );
      return;
    }
    const invalidSetIndex = exercise.sets.findIndex((set) => {
      const trimmedReps = set.reps.trim();
      const numericReps = Number(trimmedReps);
      const numericRir = Number(set.rir.trim());
      const hasSetDetails = Boolean(
        set.weightLbs.trim() || set.isBodyweight || set.formFocus || set.isWarmup || set.rir.trim() || set.notes.trim(),
      );
      return (trimmedReps
        ? !Number.isInteger(numericReps) || numericReps <= 0
        : hasSetDetails)
        || (set.rir.trim() && (!Number.isInteger(numericRir) || numericRir < 0 || numericRir > 10));
    });
    if (invalidSetIndex >= 0) {
      Alert.alert(
        `Finish set ${invalidSetIndex + 1}`,
        "Enter positive whole-number reps and an RIR from 0 to 10, or remove the unfinished set.",
      );
      return;
    }
    const completedSets = exercise.sets.filter((set) => Number(set.reps) > 0);
    if (!completedSets.length) {
      Alert.alert(
        "Log a set",
        "Add reps for at least one set before saving this exercise.",
      );
      return;
    }
    startWorkoutTimer();
    setDraft((currentDraft) => ({
      ...currentDraft,
      exercises: currentDraft.exercises.map((currentExercise) =>
        currentExercise.id === exercise.id
          ? { ...currentExercise, sets: completedSets }
          : currentExercise,
      ),
    }));
    setSavedExerciseIds((currentIds) => new Set(currentIds).add(exercise.id));
    setActiveExerciseId(null);
    keepExerciseInView(exercise.id);
  }

  function editExercise(exerciseId: string) {
    setSavedExerciseIds((currentIds) => {
      const nextIds = new Set(currentIds);
      nextIds.delete(exerciseId);
      return nextIds;
    });
    setActiveExerciseId(exerciseId);
  }

  function addSet(exerciseId: string) {
    setDraft((currentDraft) => ({
      ...currentDraft,
      exercises: currentDraft.exercises.map((exercise) =>
        exercise.id === exerciseId
          ? { ...exercise, sets: [...exercise.sets, createBlankSet()] }
          : exercise,
      ),
    }));
  }

  function explainSetMarkers() {
    Alert.alert(
      "Set markers",
      "Bodyweight records a rep-only set without external load. Form focus marks technique work, and warm-ups are excluded from working-set progress comparisons. RIR means reps in reserve: 0 is no further good-form reps, while higher numbers indicate more room left.",
    );
  }

  async function saveWorkout() {
    if (saveLock.current) return;
    if (!draft.type.trim()) {
      Alert.alert("Name your workout", "Enter a workout name before saving.");
      return;
    }
    const isRest = draft.type.trim().toLowerCase() === "rest";
    if (isRest && draft.exercises.some((exercise) => exercise.name.trim())) {
      Alert.alert(
        "Exercises still in this draft",
        "Remove the exercises or choose a workout name before saving a rest day.",
      );
      return;
    }
    const unfinishedExercise = draft.exercises.find(
      (exercise) => exercise.name.trim() && !savedExerciseIds.has(exercise.id),
    );
    if (!isRest && unfinishedExercise) {
      Alert.alert(
        "Finish this exercise",
        `Save ${unfinishedExercise.name.trim()} before saving the workout.`,
      );
      return;
    }
    const workoutDurationSeconds = editingSession
      ? undefined
      : getWorkoutDurationSeconds();
    const draftedWorkoutSession = createWorkoutSessionFromDraft({
      date: editingSession?.date ?? getTodayKey(),
      draft: isRest ? { ...draft, type: "Rest", exercises: [] } : draft,
      unitSystem,
      durationSeconds: workoutDurationSeconds,
    });

    if (draftedWorkoutSession.exercises.length === 0 && !isRest) {
      Alert.alert(
        "Add an exercise",
        "Name at least one exercise before saving this workout.",
      );
      return;
    }

    const workoutSession = editingSession
      ? {
          ...draftedWorkoutSession,
          id: editingSession.id,
          date: editingSession.date,
          createdAt: editingSession.createdAt,
          durationSeconds: editingSession.durationSeconds,
        }
      : draftedWorkoutSession;
    let sessions: WorkoutSession[];
    saveLock.current = true;
    setSaving(true);
    try {
      sessions = editingSession
        ? await upsertWorkoutSession(workoutSession, editingSession)
        : await addWorkoutSession(workoutSession);
    } catch (error) {
      Alert.alert(
        "Workout not saved",
        error instanceof Error
          ? error.message
          : "Please try again. Your draft was kept.",
      );
      return;
    } finally {
      saveLock.current = false;
      setSaving(false);
    }

    setRecentSessions(
      sessions.slice().sort((a, b) => b.date.localeCompare(a.date)),
    );
    setEditingSession(null);
    setDraft(createBlankWorkoutDraft());
    setLastSavedAt(
      new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }),
    );
    setSavedExerciseIds(new Set());
    setActiveExerciseId(null);
    setIsComposerOpen(false);
    workoutStartedAtRef.current = null;
    endRestTimer();
    void clearTrainingWorkoutDraft();
    returnToTrainingStart();
    setWorkoutSummary({
      title: editingSession ? "Workout updated" : "Workout saved",
      duration: formatWorkoutDuration(workoutSession.durationSeconds ?? 0),
      exercises: workoutSession.exercises.length,
      workingSets: workoutWorkingSetCount(workoutSession),
      highlight: getWorkoutHighlight(workoutSession, recentSessions.filter(session => session.id !== workoutSession.id)),
    });
  }

  function deleteWorkout(session: WorkoutSession) {
    Alert.alert(
      "Delete this workout?",
      `${formatReadableDate(session.date)} ${session.type} will be removed from your training analytics.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            let sessions: WorkoutSession[];
            try {
              sessions = await deleteWorkoutSessionById(session.id, session);
            } catch (error) {
              Alert.alert(
                "Workout not deleted",
                error instanceof Error
                  ? error.message
                  : "Please reopen the record and try again.",
              );
              return;
            }
            setRecentSessions(
              sessions.slice().sort((a, b) => b.date.localeCompare(a.date)),
            );
            if (editingSession?.id === session.id) {
              setEditingSession(null);
              setDraft(createBlankWorkoutDraft());
              setSavedExerciseIds(new Set());
              setActiveExerciseId(null);
              setIsComposerOpen(false);
            }
            Alert.alert(
              "Workout deleted",
              "The workout was removed from your saved training history.",
            );
          },
        },
      ],
    );
  }

  const savedExercisesForWorkout = useMemo(
    () => loggedExercises(draft.type, recentSessions),
    [draft.type, recentSessions],
  );
  const availableSavedExercisesForWorkout = useMemo(() => {
    const completedNames = new Set(
      draft.exercises
        .filter((exercise) => savedExerciseIds.has(exercise.id))
        .map((exercise) => normalizeExerciseName(exercise.name)),
    );
    return savedExercisesForWorkout.filter(
      (exercise) => !completedNames.has(normalizeExerciseName(exercise.name)),
    );
  }, [draft.exercises, savedExerciseIds, savedExercisesForWorkout]);
  const isRestDay =
    draft.type.trim().toLowerCase() === "rest" &&
    !draft.exercises.some((exercise) => exercise.name.trim());
  const weightUnit = getWeightUnitLabel(unitSystem);
  const historyMonths = [
    ...new Set(recentSessions.map((session) => session.date.slice(0, 7))),
  ];
  const selectedMonth = historyMonths.includes(historyMonth)
    ? historyMonth
    : historyMonths[0];
  const visibleRecentSessions = recentSessions.filter((session) =>
    session.date.startsWith(selectedMonth ?? ""),
  );

  return (
    <Screen title="Training" scrollRef={scrollRef}>
      <WorkoutSummarySheet summary={workoutSummary} onClose={() => setWorkoutSummary(null)} />
      {plus.hasPlus && settings ? <TrainingProgramsCard settings={settings} sessions={recentSessions} todayKey={todayKey}
        onSave={persistSettings} onStart={startProgramWorkout} /> : <PlusTrainingPreviewCard onPress={onOpenPlus} />}
      <View
        pointerEvents={saving ? "none" : "auto"}
        onLayout={(event) => {
          composerOffsetRef.current = event.nativeEvent.layout.y;
        }}
      >
        {isComposerOpen ? (
          <Card>
            <View style={styles.header}>
              <Text style={styles.title}>
                {editingSession
                  ? formatReadableDate(editingSession.date)
                  : formatReadableDate(todayKey)}
              </Text>
              <Text style={styles.body}>
                {editingSession
                  ? `Editing saved ${editingSession.type} workout`
                  : "Workout session"}
              </Text>
            </View>

            <View style={styles.section}>
              <WorkoutNameField
                value={draft.type}
                onChange={selectWorkoutType}
                refreshKey={recentSessions}
              />
            </View>

            {!editingSession ? (
              <View style={styles.restTimer}>
                <View style={styles.restTimerCopy}>
                  <Text style={styles.restTimerTitle}>Rest timer</Text>
                  <Text style={styles.restTimerBody}>
                    {restEndsAt === null
                      ? "Use between sets when you want a quick reset."
                      : `Resting ${formatRestTime(restSecondsLeft)}`}
                  </Text>
                </View>
                {restEndsAt === null ? (
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => startRestTimer(90)}
                    style={styles.restTimerButton}
                  >
                    <Text style={styles.restTimerButtonText}>Start 90 sec</Text>
                  </Pressable>
                ) : (
                  <View style={styles.restTimerActions}>
                    <Pressable
                      accessibilityRole="button"
                      onPress={extendRestTimer}
                      style={styles.restTimerButton}
                    >
                      <Text style={styles.restTimerButtonText}>+30 sec</Text>
                    </Pressable>
                    <Pressable
                      accessibilityRole="button"
                      onPress={endRestTimer}
                      style={styles.restTimerEndButton}
                    >
                      <Text style={styles.restTimerEndText}>End</Text>
                    </Pressable>
                  </View>
                )}
              </View>
            ) : null}

            {isRestDay ? (
              <View style={styles.restState}>
                <Text style={styles.restTitle}>Rest day selected</Text>
                <Text style={styles.body}>
                  Save a rest day with notes for recovery, soreness, sleep, or
                  mobility. No exercises are needed.
                </Text>
              </View>
            ) : (
              <>
                <View style={styles.quickActions}>
                  <Pressable
                    accessibilityRole="button"
                    onPress={addExercise}
                    style={styles.secondaryButton}
                  >
                    <Text style={styles.secondaryButtonText}>Add exercise</Text>
                  </Pressable>
                </View>

                {availableSavedExercisesForWorkout.length ? (
                  <View style={styles.section}>
                    <Text style={styles.label}>
                      Previously logged for {draft.type}
                    </Text>
                    <SelectMenu
                      label="Choose a saved exercise"
                      options={availableSavedExercisesForWorkout.map((exercise) => ({
                        label: exercise.name,
                        value: exercise.name,
                      }))}
                      onChange={(name) => {
                        const exercise = availableSavedExercisesForWorkout.find(
                          (item) => item.name === name,
                        );
                        if (exercise) addSavedExercise(exercise);
                      }}
                    />
                  </View>
                ) : null}
              </>
            )}

            {!isRestDay &&
              draft.exercises.map((exercise, exerciseIndex) => {
                const exercisePreview = getLastExercisePerformance(
                  exercise.name,
                  draft.type,
                  recentSessions,
                  unitSystem,
                );
                const isSavedExercise = savedExerciseIds.has(exercise.id);
                const isExpanded =
                  !isSavedExercise || activeExerciseId === exercise.id;

                return (
                  <View
                    key={exercise.id}
                    onLayout={(event) => {
                      exerciseOffsetsRef.current.set(
                        exercise.id,
                        event.nativeEvent.layout.y,
                      );
                    }}
                    style={
                      isSavedExercise && !isExpanded
                        ? styles.savedExerciseBlock
                        : styles.exerciseBlock
                    }
                  >
                    {isSavedExercise && !isExpanded ? (
                      <Pressable
                        accessibilityRole="button"
                        onPress={() => editExercise(exercise.id)}
                        style={styles.savedExerciseSummary}
                      >
                        <View style={styles.savedExerciseCopy}>
                          <Text style={styles.savedExerciseTitle}>
                            {exercise.name}
                          </Text>
                          <Text style={styles.savedExerciseMeta}>
                            Logged - {exercise.sets.length}{" "}
                            {exercise.sets.length === 1 ? "set" : "sets"}
                          </Text>
                        </View>
                        <Text style={styles.savedExerciseEdit}>Edit</Text>
                      </Pressable>
                    ) : (
                      <>
                        <View style={styles.exerciseHeader}>
                          <Text style={styles.exerciseTitle}>
                            Exercise {exerciseIndex + 1}
                          </Text>
                          <Pressable
                            accessibilityRole="button"
                            onPress={() => removeExercise(exercise.id)}
                            style={styles.removeExerciseButton}
                          >
                            <Text style={styles.removeExerciseText}>
                              Delete
                            </Text>
                          </Pressable>
                        </View>

                        <View style={styles.exerciseActions}>
                          <Pressable
                            accessibilityRole="button"
                            disabled={exerciseIndex === 0}
                            onPress={() => moveExercise(exercise.id, -1)}
                            style={[
                              styles.exerciseActionButton,
                              exerciseIndex === 0 && styles.disabledActionButton,
                            ]}
                          >
                            <Text style={styles.exerciseActionText}>Move up</Text>
                          </Pressable>
                          <Pressable
                            accessibilityRole="button"
                            disabled={exerciseIndex === draft.exercises.length - 1}
                            onPress={() => moveExercise(exercise.id, 1)}
                            style={[
                              styles.exerciseActionButton,
                              exerciseIndex === draft.exercises.length - 1 && styles.disabledActionButton,
                            ]}
                          >
                            <Text style={styles.exerciseActionText}>Move down</Text>
                          </Pressable>
                          <Pressable
                            accessibilityRole="button"
                            onPress={() => duplicateExercise(exercise.id)}
                            style={styles.exerciseActionButton}
                          >
                            <Text style={styles.exerciseActionText}>Duplicate</Text>
                          </Pressable>
                        </View>

                        <TextField
                          label="Exercise name"
                          onChangeText={(value) =>
                            updateExercise(exercise.id, {
                              ...exercise,
                              name: value,
                            })
                          }
                          placeholder="Bench press, pull-up, squat"
                          value={exercise.name}
                        />
                        <Disclosure
                          title={
                            exercise.muscleGroup
                              ? `Muscle group: ${exercise.muscleGroup}`
                              : "Muscle group (optional)"
                          }
                          initiallyOpen={Boolean(exercise.muscleGroup)}
                        >
                          <TextField
                            label="Muscle group"
                            onChangeText={(value) =>
                              updateExercise(exercise.id, {
                                ...exercise,
                                muscleGroup: value,
                              })
                            }
                            placeholder="Chest, back, legs"
                            value={exercise.muscleGroup}
                          />
                        </Disclosure>

                        {exercise.name.trim() && settings && <ExerciseCueEditor name={exercise.name} settings={settings} onSave={persistSettings} />}
                        {exerciseAlternatives(exercise.name, exercise.muscleGroup).length > 0 && <SelectMenu
                          label="Exercise alternatives" options={exerciseAlternatives(exercise.name, exercise.muscleGroup).map(name => ({ label: name, value: name }))}
                          onChange={name => {
                            const change = () => updateExercise(exercise.id, { ...exercise, name });
                            if (hasLoggedSet(exercise)) Alert.alert("Change this exercise?", "The current sets will stay in this draft under the new exercise name.", [
                              { text: "Cancel", style: "cancel" }, { text: "Change exercise", onPress: change },
                            ]); else change();
                          }} />}
                        {exercisePreview ? (
                          <View style={styles.exercisePreview}>
                            <View style={styles.exercisePreviewHeader}>
                              <Text style={styles.exercisePreviewLabel}>
                                Last performance
                              </Text>
                              <Text style={styles.exercisePreviewDate}>
                                {exercisePreview.dateLabel}
                              </Text>
                            </View>
                            <Text style={styles.exercisePreviewTitle}>
                              {exercisePreview.muscleGroup}
                            </Text>
                            <Text style={styles.exercisePreviewBody}>
                              Set references are shown beside each set below.
                            </Text>
                          </View>
                        ) : null}

                        {exercise.name.trim() ? (
                          <ExerciseProgression
                            name={exercise.name}
                            sessions={recentSessions}
                            unitSystem={unitSystem}
                            beforeDate={editingSession?.date}
                          />
                        ) : null}

                        {exercise.sets.map((set, setIndex) => (
                          <View key={set.id} style={styles.setBlock}>
                            <View style={styles.exerciseHeader}>
                              <View style={styles.setHeadingCopy}>
                                <Text style={styles.setTitle}>
                                  Set {setIndex + 1}
                                </Text>
                                {exercisePreview && getComparableSetReference(exercise.sets, setIndex, exercisePreview.sets) ? (
                                  <Text style={styles.setReference}>
                                    Last: {formatSetPreview(getComparableSetReference(exercise.sets, setIndex, exercisePreview.sets)!, unitSystem)}
                                  </Text>
                                ) : exercisePreview ? (
                                  <Text style={styles.setReference}>Last: no matching set</Text>
                                ) : null}
                              </View>
                              {exercise.sets.length > 1 ? (
                                <Pressable
                                  accessibilityRole="button"
                                  accessibilityLabel={`Remove set ${setIndex + 1}`}
                                  style={styles.removeSetButton}
                                  onPress={() =>
                                    updateExercise(exercise.id, {
                                      ...exercise,
                                      sets: exercise.sets.filter(
                                        (item) => item.id !== set.id,
                                      ),
                                    })
                                  }
                                >
                                  <Text style={styles.removeExerciseText}>Remove</Text>
                                </Pressable>
                              ) : null}
                            </View>
                            <View style={styles.setGrid}>
                              <TextField
                                containerStyle={styles.setField}
                                keyboardType="number-pad"
                                label="Reps"
                                onChangeText={(value) =>
                                  updateExercise(exercise.id, {
                                    ...exercise,
                                    sets: exercise.sets.map((currentSet) =>
                                      currentSet.id === set.id
                                        ? { ...currentSet, reps: value }
                                        : currentSet,
                                    ),
                                  })
                                }
                                placeholder="blank"
                                value={set.reps}
                              />
                              <TextField
                                containerStyle={styles.setField}
                                editable={!set.isBodyweight}
                                keyboardType="decimal-pad"
                                label="Weight"
                                onChangeText={(value) =>
                                  updateExercise(exercise.id, {
                                    ...exercise,
                                    sets: exercise.sets.map((currentSet) =>
                                      currentSet.id === set.id
                                        ? { ...currentSet, weightLbs: value }
                                        : currentSet,
                                    ),
                                  })
                                }
                                placeholder={
                                  set.isBodyweight ? "bodyweight" : weightUnit
                                }
                                value={set.isBodyweight ? "" : set.weightLbs}
                              />
                              <TextField
                                containerStyle={styles.setField}
                                keyboardType="number-pad"
                                label="RIR"
                                onChangeText={(value) =>
                                  updateExercise(exercise.id, {
                                    ...exercise,
                                    sets: exercise.sets.map((currentSet) =>
                                      currentSet.id === set.id
                                        ? { ...currentSet, rir: value }
                                        : currentSet,
                                    ),
                                  })
                                }
                                placeholder="optional"
                                value={set.rir}
                              />
                            </View>

                            <View style={styles.toggleRow}>
                              <Pressable
                                accessibilityRole="button"
                                onPress={() =>
                                  updateExercise(exercise.id, {
                                    ...exercise,
                                    sets: exercise.sets.map((currentSet) =>
                                      currentSet.id === set.id
                                        ? {
                                            ...currentSet,
                                            isBodyweight:
                                              !currentSet.isBodyweight,
                                            weightLbs: currentSet.isBodyweight
                                              ? currentSet.weightLbs
                                              : "",
                                          }
                                        : currentSet,
                                    ),
                                  })
                                }
                                style={[
                                  styles.toggleChip,
                                  set.isBodyweight && styles.activeToggleChip,
                                ]}
                              >
                                <Text
                                  style={[
                                    styles.toggleText,
                                    set.isBodyweight && styles.activeToggleText,
                                  ]}
                                >
                                  Bodyweight
                                </Text>
                              </Pressable>
                              <Pressable
                                accessibilityRole="button"
                                onPress={() =>
                                  updateExercise(exercise.id, {
                                    ...exercise,
                                    sets: exercise.sets.map((currentSet) =>
                                      currentSet.id === set.id
                                        ? {
                                            ...currentSet,
                                            formFocus: !currentSet.formFocus,
                                          }
                                        : currentSet,
                                    ),
                                  })
                                }
                                style={[
                                  styles.toggleChip,
                                  set.formFocus && styles.activeToggleChip,
                                ]}
                              >
                                <Text
                                  style={[
                                    styles.toggleText,
                                    set.formFocus && styles.activeToggleText,
                                  ]}
                                >
                                  Form focus
                                </Text>
                              </Pressable>
                              <Pressable
                                accessibilityRole="button"
                                onPress={() =>
                                  updateExercise(exercise.id, {
                                    ...exercise,
                                    sets: exercise.sets.map((currentSet) =>
                                      currentSet.id === set.id
                                        ? { ...currentSet, isWarmup: !currentSet.isWarmup }
                                        : currentSet,
                                    ),
                                  })
                                }
                                style={[
                                  styles.toggleChip,
                                  set.isWarmup && styles.activeToggleChip,
                                ]}
                              >
                                <Text style={[styles.toggleText, set.isWarmup && styles.activeToggleText]}>
                                  Warm-up
                                </Text>
                              </Pressable>
                              <Pressable
                                accessibilityRole="button"
                                accessibilityLabel="Explain set markers and RIR"
                                onPress={explainSetMarkers}
                                style={styles.infoButton}
                              >
                              <Text style={styles.infoButtonText}>i</Text>
                              </Pressable>
                            </View>
                          </View>
                        ))}

                        <Pressable
                          accessibilityRole="button"
                          onPress={() => addSet(exercise.id)}
                          style={styles.secondaryButton}
                        >
                          <Text style={styles.secondaryButtonText}>
                            Add set
                          </Text>
                        </Pressable>

                        <Pressable
                          accessibilityRole="button"
                          onPress={() => saveExercise(exercise)}
                          style={styles.exerciseSaveButton}
                        >
                          <Text style={styles.exerciseSaveText}>
                            Save exercise
                          </Text>
                        </Pressable>
                      </>
                    )}
                  </View>
                );
              })}

            <Disclosure
              title={
                draft.notes ? "Workout notes (added)" : "Add workout notes"
              }
            >
              <TextField
                label="Workout notes"
                multiline
                onChangeText={(value) =>
                  setDraft((currentDraft) => ({
                    ...currentDraft,
                    notes: value,
                  }))
                }
                placeholder="Energy, soreness, pump, mind-muscle connection"
                style={styles.notesInput}
                value={draft.notes}
              />
            </Disclosure>

            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: saving }}
              disabled={saving}
              onPress={saveWorkout}
              style={[styles.saveButton, saving && styles.disabledSaveButton]}
            >
              <Text style={styles.saveButtonText}>
                {saving
                  ? "Saving..."
                  : editingSession
                    ? "Update Workout"
                    : "Save Workout"}
              </Text>
            </Pressable>

            {editingSession ? (
              <Pressable
                accessibilityRole="button"
                onPress={cancelEditWorkout}
                style={styles.secondaryButton}
              >
                <Text style={styles.secondaryButtonText}>Cancel Edit</Text>
              </Pressable>
            ) : null}

            {lastSavedAt ? (
              <Text style={styles.savedMeta}>Last saved at {lastSavedAt}</Text>
            ) : null}
          </Card>
        ) : (
          <Card>
            <View style={styles.header}>
              <Text style={styles.title}>Training</Text>
              <Text style={styles.body}>
                Log a workout one exercise at a time. Completed exercises stay
                visible but collapse out of your way.
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={startWorkout}
              style={styles.saveButton}
            >
              <Text style={styles.saveButtonText}>Start workout</Text>
            </Pressable>
            {lastSavedAt ? (
              <Text style={styles.savedMeta}>Last saved at {lastSavedAt}</Text>
            ) : null}
          </Card>
        )}

        <Card>
          <Disclosure title={`Saved workouts (${recentSessions.length})`}>
            {historyMonths.length > 0 && (
              <SelectMenu
                label="Month"
                value={selectedMonth}
                options={historyMonths.map((month) => ({
                  value: month,
                  label: new Date(`${month}-01T12:00:00`).toLocaleDateString(
                    undefined,
                    { month: "long", year: "numeric" },
                  ),
                }))}
                onChange={setHistoryMonth}
              />
            )}
            {visibleRecentSessions.length === 0 ? (
              <Text style={styles.body}>No workouts saved yet.</Text>
            ) : (
              <View style={styles.sessionList}>
                {visibleRecentSessions.map((session) => (
                  <View key={session.id} style={styles.sessionRow}>
                    <View style={styles.sessionHeader}>
                      <View style={styles.sessionCopy}>
                        <Text style={styles.sessionDate}>
                          {formatReadableDate(session.date)}
                        </Text>
                        <Text style={styles.body}>
                          {session.exercises.length}{" "}
                          {session.exercises.length === 1
                            ? "exercise"
                            : "exercises"}
                          {session.durationSeconds
                            ? ` - ${formatWorkoutDuration(session.durationSeconds)}`
                            : ""}
                        </Text>
                        <Text numberOfLines={1} style={styles.sessionExercises}>
                          {describeWorkoutExercises(session)}
                        </Text>
                        {session.notes ? (
                          <Text numberOfLines={2} style={styles.sessionNotes}>
                            {session.notes}
                          </Text>
                        ) : null}
                      </View>
                      <View style={styles.sessionActions}>
                        <Text style={styles.sessionType}>{session.type}</Text>
                        <Pressable
                          accessibilityRole="button"
                          onPress={() => editWorkout(session)}
                          style={styles.editSessionButton}
                        >
                          <Text style={styles.editSessionText}>Edit</Text>
                        </Pressable>
                        <Pressable
                          accessibilityRole="button"
                          onPress={() => deleteWorkout(session)}
                          style={styles.deleteSessionButton}
                        >
                          <Text style={styles.deleteSessionText}>Delete</Text>
                        </Pressable>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            )}
          </Disclosure>
        </Card>
      </View>

      {plus.hasPlus && <>
        <TrainingProgressCard sessions={recentSessions} todayKey={todayKey} unitSystem={unitSystem} />
        <PlusLiftingToolsCard key={unitSystem} unitSystem={unitSystem} />
        <Pressable accessibilityRole="button" style={styles.secondaryButton} onPress={() => void Share.share({ title: "FitCheck Coach Training CSV", message: trainingCsv(recentSessions) }).catch(() => Alert.alert("Export unavailable", "Try sharing your training CSV again."))}>
          <Text style={styles.secondaryButtonText}>Export training CSV</Text>
        </Pressable>
      </>}
      <TrainingAnalyticsCard
        sessions={recentSessions}
        unitSystem={unitSystem}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  activeToggleChip: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary,
  },
  activeToggleText: {
    color: colors.primary,
  },
  body: {
    color: colors.textMuted,
    fontSize: 15,
    lineHeight: 22,
  },
  deleteSessionButton: {
    alignItems: "center",
    borderColor: colors.danger,
    borderRadius: 999,
    borderWidth: 1,
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: 12,
  },
  deleteSessionText: {
    color: colors.danger,
    fontSize: 12,
    fontWeight: "800",
  },
  editSessionButton: {
    alignItems: "center",
    borderColor: colors.border,
    borderRadius: 999,
    borderWidth: 1,
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: 12,
  },
  editSessionText: {
    color: colors.text,
    fontSize: 12,
    fontWeight: "800",
  },
  savedExerciseBlock: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    padding: 12,
  },
  savedExerciseSummary: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    justifyContent: "space-between",
  },
  savedExerciseCopy: {
    flex: 1,
    gap: 4,
  },
  savedExerciseTitle: {
    color: colors.textMuted,
    fontSize: 16,
    fontWeight: "800",
  },
  savedExerciseMeta: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: "700",
  },
  savedExerciseEdit: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: "900",
  },
  exerciseSaveButton: {
    alignItems: "center",
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary,
    borderRadius: 14,
    borderWidth: 1,
    minHeight: 48,
    justifyContent: "center",
  },
  exerciseSaveText: {
    color: colors.primary,
    fontSize: 15,
    fontWeight: "900",
  },
  infoButton: {
    alignItems: "center",
    borderColor: colors.border,
    borderRadius: 18,
    borderWidth: 1,
    height: 36,
    justifyContent: "center",
    width: 36,
  },
  infoButtonText: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: "900",
  },
  exerciseBlock: {
    borderColor: colors.border,
    borderTopWidth: 1,
    gap: 12,
    padding: 14,
  },
  exerciseActions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  exerciseActionButton: {
    alignItems: "center",
    borderColor: colors.border,
    borderRadius: 999,
    borderWidth: 1,
    minHeight: 36,
    justifyContent: "center",
    paddingHorizontal: 12,
  },
  exerciseActionText: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: "800",
  },
  exerciseHeader: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  exercisePreview: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    gap: 4,
    padding: 12,
  },
  exercisePreviewBody: {
    color: colors.text,
    fontSize: 13,
    fontWeight: "700",
    lineHeight: 19,
  },
  exercisePreviewDate: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: "800",
  },
  exercisePreviewHeader: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
    justifyContent: "space-between",
  },
  exercisePreviewLabel: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: "900",
    textTransform: "uppercase",
  },
  exercisePreviewTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "900",
  },
  exerciseTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: "800",
  },
  header: {
    gap: 4,
  },
  label: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "800",
  },
  notesInput: {
    minHeight: 92,
    paddingTop: 14,
    textAlignVertical: "top",
  },
  disabledActionButton: {
    opacity: 0.4,
  },
  quickActions: {
    gap: 10,
  },
  restState: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.border,
    borderRadius: 18,
    borderWidth: 1,
    gap: 8,
    padding: 16,
  },
  restTimer: {
    alignItems: "center",
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
    gap: 12,
    justifyContent: "space-between",
    padding: 12,
  },
  restTimerActions: {
    flexDirection: "row",
    gap: 8,
  },
  restTimerBody: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: "700",
  },
  restTimerButton: {
    alignItems: "center",
    backgroundColor: colors.primarySoft,
    borderRadius: 999,
    minHeight: 38,
    justifyContent: "center",
    paddingHorizontal: 12,
  },
  restTimerButtonText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: "900",
  },
  restTimerCopy: {
    flex: 1,
    gap: 3,
  },
  restTimerEndButton: {
    alignItems: "center",
    borderColor: colors.border,
    borderRadius: 999,
    borderWidth: 1,
    minHeight: 38,
    justifyContent: "center",
    paddingHorizontal: 12,
  },
  restTimerEndText: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: "900",
  },
  restTimerTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "900",
  },
  restTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: "800",
  },
  removeExerciseButton: {
    alignItems: "center",
    backgroundColor: "#FEE4E2",
    borderRadius: 999,
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: 12,
  },
  removeExerciseText: {
    color: colors.danger,
    fontSize: 12,
    fontWeight: "800",
  },
  removeSetButton: {
    alignItems: "center",
    borderColor: colors.border,
    borderRadius: 999,
    borderWidth: 1,
    minHeight: 36,
    justifyContent: "center",
    paddingHorizontal: 10,
  },
  saveButton: {
    alignItems: "center",
    backgroundColor: colors.primary,
    borderRadius: 15,
    minHeight: 54,
    justifyContent: "center",
  },
  disabledSaveButton: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: colors.surface,
    fontSize: 16,
    fontWeight: "800",
  },
  savedMeta: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: "700",
    textAlign: "center",
  },
  savedExerciseChip: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    gap: 3,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  secondaryButton: {
    alignItems: "center",
    borderColor: colors.border,
    borderRadius: 14,
    borderWidth: 1,
    minHeight: 46,
    justifyContent: "center",
  },
  secondaryButtonText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "800",
  },
  section: {
    gap: 10,
  },
  selectedTypeChip: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  selectedTypeText: {
    color: colors.surface,
  },
  sessionDate: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "800",
  },
  sessionExercises: {
    color: colors.text,
    fontSize: 13,
    fontWeight: "800",
  },
  sessionActions: {
    alignItems: "flex-end",
    maxWidth: "45%",
    gap: 8,
  },
  sessionCopy: {
    flex: 1,
    gap: 4,
  },
  sessionHeader: {
    alignItems: "flex-start",
    flexDirection: "row",
    gap: 12,
    justifyContent: "space-between",
  },
  sessionList: {
    gap: 10,
  },
  sessionRow: {
    borderColor: colors.border,
    borderBottomWidth: 1,
    gap: 4,
    padding: 14,
  },
  sessionNotes: {
    color: colors.textMuted,
    fontSize: 13,
    lineHeight: 19,
  },
  sessionType: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: "800",
    textTransform: "uppercase",
  },
  setBlock: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: 12,
    gap: 8,
    padding: 10,
  },
  setField: {
    flex: 1,
  },
  setGrid: {
    flexDirection: "row",
    gap: 10,
  },
  setHeadingCopy: {
    flex: 1,
    gap: 2,
  },
  setReference: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: "700",
    lineHeight: 17,
  },
  setTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "800",
  },
  templateGrid: {
    gap: 8,
  },
  templateMeta: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: "700",
  },
  templateName: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "800",
  },
  title: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "800",
  },
  toggleChip: {
    alignItems: "center",
    borderColor: colors.border,
    borderRadius: 999,
    borderWidth: 1,
    minHeight: 38,
    justifyContent: "center",
    paddingHorizontal: 14,
  },
  toggleRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  toggleText: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: "800",
  },
  typeChip: {
    alignItems: "center",
    borderColor: colors.border,
    borderRadius: 999,
    borderWidth: 1,
    minHeight: 40,
    justifyContent: "center",
    paddingHorizontal: 14,
  },
  typeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  typeText: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "700",
  },
});

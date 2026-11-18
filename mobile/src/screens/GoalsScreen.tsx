import { useEffect, useMemo, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { Card } from "../components/Card";
import { GoalPhaseHistory } from "../components/GoalPhaseHistory";
import { Screen } from "../components/Screen";
import { SegmentedControl } from "../components/SegmentedControl";
import { TextField } from "../components/TextField";
import { useMobileStorage } from "../storage/StorageProvider";
import { colors } from "../theme/colors";
import { DailyLog, GoalType, UserSettings } from "../types/fitness";
import { parseOptionalNumber } from "../utils/logDraft";
import { getProteinTarget } from "../utils/proteinTargets";
import { savePhaseSettings } from "../utils/goalPhases";
import { getTodayKey } from "../utils/date";
import { isUserSettings } from "../storage/validateRecords";
import {
  convertWeightFromLbs,
  formatWeightFromLbs,
  getWeightUnitLabel,
  parseWeightToLbs,
  UnitSystem,
} from "../utils/units";

type GoalDraft = {
  unitSystem: UnitSystem;
  defaultGoal: GoalType;
  startingWeight: string;
  targetWeight: string;
  weeklyGoalPaceLbs: string;
  goalEndDate: string;
  calorieTarget: string;
  proteinTarget: string;
  stepTarget: string;
};

const goalOptions: { label: string; value: GoalType }[] = [
  { label: "Cut", value: "cut" },
  { label: "Maintain", value: "maintain" },
  { label: "Bulk", value: "bulk" },
];

const unitOptions: { label: string; value: UnitSystem }[] = [
  { label: "Imperial", value: "imperial" },
  { label: "Metric", value: "metric" },
];

const defaultDraft: GoalDraft = {
  unitSystem: "imperial",
  defaultGoal: "maintain",
  startingWeight: "",
  targetWeight: "",
  weeklyGoalPaceLbs: "",
  goalEndDate: "",
  calorieTarget: "",
  proteinTarget: "",
  stepTarget: "",
};

function formatOptionalValue(value?: number): string {
  return typeof value === "number" && Number.isFinite(value) ? String(value) : "";
}

function settingsToDraft(settings: UserSettings | null): GoalDraft {
  if (!settings) {
    return defaultDraft;
  }

  return {
    unitSystem: settings.unitSystem,
    defaultGoal: settings.defaultGoal,
    startingWeight: formatWeightFromLbs(settings.startingWeightLbs, settings.unitSystem),
    targetWeight: formatWeightFromLbs(settings.targetWeightLbs, settings.unitSystem),
    weeklyGoalPaceLbs: formatWeightFromLbs(settings.weeklyGoalPaceLbs, settings.unitSystem),
    goalEndDate: settings.goalEndDate ?? "",
    calorieTarget: formatOptionalValue(settings.calorieTarget),
    proteinTarget: formatOptionalValue(settings.proteinTarget),
    stepTarget: formatOptionalValue(settings.stepTarget),
  };
}

function getGoalCopy(goal: GoalType): string {
  if (goal === "cut") {
    return "Set a realistic weekly loss pace and the targets that support it.";
  }

  if (goal === "bulk") {
    return "Set a measured weekly gain pace and the targets that support it.";
  }

  return "Set steady targets that support stable weight and training.";
}

function getStepSuggestion(goal: GoalType): number {
  if (goal === "cut") {
    return 10000;
  }

  if (goal === "bulk") {
    return 8000;
  }

  return 9000;
}

function formatPaceRange(lowLbs: number, highLbs: number, unitSystem: UnitSystem): string {
  const unit = getWeightUnitLabel(unitSystem);
  const low = Math.round(convertWeightFromLbs(lowLbs, unitSystem) * 10) / 10;
  const high = Math.round(convertWeightFromLbs(highLbs, unitSystem) * 10) / 10;
  return `${low}-${high} ${unit}/week`;
}

function getPaceSuggestion(
  goal: GoalType,
  bodyWeightLbs: number | undefined,
  unitSystem: UnitSystem,
): string {
  if (!bodyWeightLbs || bodyWeightLbs <= 0) {
    return goal === "maintain"
      ? `Aim to keep weekly change close to 0 ${getWeightUnitLabel(unitSystem)}/week.`
      : "Add bodyweight to estimate a realistic weekly pace.";
  }

  if (goal === "cut") {
    return `A reasonable cut is about ${formatPaceRange(
      bodyWeightLbs * 0.005,
      bodyWeightLbs * 0.01,
      unitSystem,
    )}.`;
  }

  if (goal === "bulk") {
    return `A controlled bulk is about ${formatPaceRange(
      bodyWeightLbs * 0.0025,
      bodyWeightLbs * 0.005,
      unitSystem,
    )}.`;
  }

  return `Maintenance should stay near 0 ${getWeightUnitLabel(
    unitSystem,
  )}/week, with small normal fluctuations.`;
}

function getCalorieSuggestion(goal: GoalType): string {
  if (goal === "cut") {
    return "Set calories after 1-2 weeks of logs so FitCheck can compare intake to weight trend.";
  }

  if (goal === "bulk") {
    return "Start calories from your real intake trend, then add only a small surplus if weight and training stall.";
  }

  return "Use recent intake and stable weight trend to estimate maintenance before changing calories.";
}

export function GoalsScreen() {
  const { loadDailyLogsDescending, loadUserSettings, saveUserSettings } = useMobileStorage();
  const [draft, setDraft] = useState<GoalDraft>(defaultDraft);
  const [originalSettings, setOriginalSettings] = useState<UserSettings | null>(null);
  const [logs, setLogs] = useState<DailyLog[]>([]);
  const [startNewPhase, setStartNewPhase] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const weightUnit = getWeightUnitLabel(draft.unitSystem);
  const targetCoach = useMemo(() => {
    const referenceWeightLbs =
      parseWeightToLbs(draft.startingWeight, draft.unitSystem) ??
      parseWeightToLbs(draft.targetWeight, draft.unitSystem);
    const proteinTarget =
      referenceWeightLbs && referenceWeightLbs > 0
        ? getProteinTarget(draft.defaultGoal, referenceWeightLbs)
        : null;
    const stepTarget = getStepSuggestion(draft.defaultGoal);

    return {
      proteinTarget,
      stepTarget,
      pace: getPaceSuggestion(draft.defaultGoal, referenceWeightLbs, draft.unitSystem),
      calories: getCalorieSuggestion(draft.defaultGoal),
    };
  }, [draft.defaultGoal, draft.startingWeight, draft.targetWeight, draft.unitSystem]);

  useEffect(() => {
    let isMounted = true;

    async function loadSettings() {
      try {
        const [savedSettings, savedLogs] = await Promise.all([
          loadUserSettings(),
          loadDailyLogsDescending(),
        ]);
        if (isMounted) {
          setDraft(settingsToDraft(savedSettings));
          setOriginalSettings(savedSettings);
          setLogs(savedLogs);
        }
      } catch {
        if (isMounted) {
          setLoadError(true);
          Alert.alert("Goals unavailable", "Reopen Goals before changing your saved setup.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadSettings();

    return () => {
      isMounted = false;
    };
  }, []);

  function updateDraft<Value extends keyof GoalDraft>(key: Value, value: GoalDraft[Value]) {
    setDraft((currentDraft) => ({
      ...currentDraft,
      [key]: value,
    }));
  }

  async function persistGoalSettings() {
    if (isLoading || saving) return;
    if (loadError) {
      Alert.alert("Goal not saved", "Reopen Goals to load your current setup before making changes.");
      return;
    }
    const nextValues: UserSettings = {
      ...(originalSettings ?? {}),
      unitSystem: draft.unitSystem,
      defaultGoal: draft.defaultGoal,
      startingWeightLbs: parseWeightToLbs(draft.startingWeight, draft.unitSystem),
      targetWeightLbs: parseWeightToLbs(draft.targetWeight, draft.unitSystem),
      weeklyGoalPaceLbs: parseWeightToLbs(draft.weeklyGoalPaceLbs, draft.unitSystem),
      goalEndDate: draft.goalEndDate.trim() || undefined,
      calorieTarget: parseOptionalNumber(draft.calorieTarget),
      proteinTarget: parseOptionalNumber(draft.proteinTarget),
      stepTarget: parseOptionalNumber(draft.stepTarget),
      hasCompletedOnboarding: true,
      updatedAt: new Date().toISOString(),
    };

    if (!isUserSettings(nextValues)) {
      Alert.alert("Check your goal", "Use valid goal values and an optional target date in YYYY-MM-DD format.");
      return;
    }
    setSaving(true);
    let settings: UserSettings;
    try {
      settings = savePhaseSettings(
        originalSettings,
        nextValues,
        logs,
        getTodayKey(),
        `phase-${Date.now()}`,
        startNewPhase,
      );
      await saveUserSettings(settings, originalSettings);
    }
    catch (error) { Alert.alert("Goal not saved", error instanceof Error ? error.message : "Please try again. Your draft was kept."); return; }
    finally { setSaving(false); }
    setOriginalSettings(settings);
    setLastSavedAt(new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }));
    Alert.alert("Goal saved", "Your goal setup was saved.");
    setStartNewPhase(false);
  }

  function saveGoalSettings() {
    if (isLoading || saving || loadError) {
      return;
    }
    const activeGoal = originalSettings?.goalPhases?.find((phase) => !phase.endDate)?.targets.defaultGoal;
    const startsAnotherPhase = startNewPhase || (activeGoal !== undefined && activeGoal !== draft.defaultGoal);
    if (startsAnotherPhase) {
      Alert.alert(
        "Start a new goal phase?",
        "Today begins a new phase. Your completed phase and its saved targets will remain in Goal phases.",
        [
          { text: "Keep editing", style: "cancel" },
          { text: "Start new phase", onPress: () => { void persistGoalSettings(); } },
        ],
      );
      return;
    }
    void persistGoalSettings();
  }

  return (
    <Screen
      title="Goals"
      subtitle="Set targets for your current phase."
    >
      <Card>
        <View style={styles.header}>
          <Text style={styles.title}>Goal Setup</Text>
          <Text style={styles.body}>{isLoading ? "Loading saved goal" : getGoalCopy(draft.defaultGoal)}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Main goal</Text>
          <SegmentedControl
            options={goalOptions}
            value={draft.defaultGoal}
            onChange={(goal) => updateDraft("defaultGoal", goal)}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Units</Text>
          <SegmentedControl
            options={unitOptions}
            value={draft.unitSystem}
            onChange={(unitSystem) => setDraft((current) => ({
              ...current,
              unitSystem,
              startingWeight: formatWeightFromLbs(
                parseWeightToLbs(current.startingWeight, current.unitSystem),
                unitSystem,
              ),
              targetWeight: formatWeightFromLbs(
                parseWeightToLbs(current.targetWeight, current.unitSystem),
                unitSystem,
              ),
              weeklyGoalPaceLbs: formatWeightFromLbs(
                parseWeightToLbs(current.weeklyGoalPaceLbs, current.unitSystem),
                unitSystem,
              ),
            }))}
          />
        </View>

        <View style={styles.grid}>
          <TextField
            keyboardType="decimal-pad"
            label="Starting weight"
            onChangeText={(value) => updateDraft("startingWeight", value)}
            placeholder={weightUnit}
            value={draft.startingWeight}
          />
          <TextField
            keyboardType="decimal-pad"
            label="Target weight"
            onChangeText={(value) => updateDraft("targetWeight", value)}
            placeholder={draft.defaultGoal === "maintain" ? "optional" : weightUnit}
            value={draft.targetWeight}
          />
          <TextField
            keyboardType="decimal-pad"
            label="Weekly pace"
            onChangeText={(value) => updateDraft("weeklyGoalPaceLbs", value)}
            placeholder={draft.defaultGoal === "maintain" ? "0" : `${weightUnit}/week`}
            value={draft.weeklyGoalPaceLbs}
          />
          <TextField label="Target date (optional)" placeholder="YYYY-MM-DD" value={draft.goalEndDate}
            autoCapitalize="none" onChangeText={value => updateDraft("goalEndDate", value)} />
        </View>

        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: startNewPhase }}
          onPress={() => setStartNewPhase((value) => !value)}
          style={styles.phaseToggle}
        >
          <View style={[styles.checkbox, startNewPhase && styles.checkboxSelected]}>
            {startNewPhase ? <Text style={styles.checkboxMark}>✓</Text> : null}
          </View>
          <View style={styles.phaseToggleCopy}>
            <Text style={styles.phaseToggleTitle}>Start a new phase today</Text>
            <Text style={styles.phaseToggleBody}>Use this when moving between cut, maintenance, or bulk. Current targets remain editable without starting a phase.</Text>
          </View>
        </Pressable>

        <View style={styles.grid}>
          <TextField
            keyboardType="number-pad"
            label="Calorie target"
            onChangeText={(value) => updateDraft("calorieTarget", value)}
            placeholder="cal/day"
            value={draft.calorieTarget}
          />
          <TextField
            keyboardType="number-pad"
            label="Protein target"
            onChangeText={(value) => updateDraft("proteinTarget", value)}
            placeholder="g/day"
            value={draft.proteinTarget}
          />
          <TextField
            keyboardType="number-pad"
            label="Step target"
            onChangeText={(value) => updateDraft("stepTarget", value)}
            placeholder="steps/day"
            value={draft.stepTarget}
          />
        </View>

        <Pressable accessibilityRole="button" disabled={isLoading || saving || loadError} onPress={saveGoalSettings}
          style={[styles.saveButton, (isLoading || saving || loadError) && styles.disabledButton]}>
          <Text style={styles.saveButtonText}>{saving ? "Saving..." : "Save Goal Setup"}</Text>
        </Pressable>

        {lastSavedAt ? <Text style={styles.savedMeta}>Last saved at {lastSavedAt}</Text> : null}
      </Card>

      <Card>
        <View style={styles.header}>
          <Text style={styles.title}>Target Guidance</Text>
          <Text style={styles.body}>
            These references are optional. FitCheck only scores targets you choose and
            save above. Averages use your latest valid entries and skip blank fields.
          </Text>
        </View>

        <View style={styles.targetGrid}>
          <View style={styles.targetItem}>
            <Text style={styles.targetLabel}>Protein</Text>
            <Text style={styles.targetValue}>
              {targetCoach.proteinTarget?.range ?? "Add body weight"}
            </Text>
            <Text style={styles.targetMeta}>
              {targetCoach.proteinTarget
                ? "Reference range based on goal and body weight"
                : "Add starting or target weight for a reference range"}
            </Text>
          </View>
          <View style={styles.targetItem}>
            <Text style={styles.targetLabel}>Steps</Text>
            <Text style={styles.targetValue}>{targetCoach.stepTarget.toLocaleString()}</Text>
            <Text style={styles.targetMeta}>Optional starting reference</Text>
          </View>
        </View>

        <View style={styles.coachNote}>
          <Text style={styles.coachNoteLabel}>Pace</Text>
          <Text style={styles.coachNoteText}>{targetCoach.pace}</Text>
        </View>

        <View style={styles.coachNote}>
          <Text style={styles.coachNoteLabel}>Calories</Text>
          <Text style={styles.coachNoteText}>{targetCoach.calories}</Text>
        </View>

      </Card>

      <GoalPhaseHistory settings={originalSettings} logs={logs} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: {
    color: colors.textMuted,
    fontSize: 15,
    lineHeight: 22,
  },
  coachNote: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.border,
    borderRadius: 14,
    borderWidth: 1,
    gap: 4,
    padding: 12,
  },
  coachNoteLabel: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: "900",
    textTransform: "uppercase",
  },
  coachNoteText: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "700",
    lineHeight: 20,
  },
  checkbox: {
    alignItems: "center",
    borderColor: colors.border,
    borderRadius: 4,
    borderWidth: 1,
    height: 22,
    justifyContent: "center",
    marginTop: 1,
    width: 22,
  },
  checkboxMark: {
    color: colors.surface,
    fontSize: 14,
    fontWeight: "800",
  },
  checkboxSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  disabledButton: {
    opacity: 0.55,
  },
  grid: {
    gap: 12,
  },
  header: {
    gap: 6,
  },
  label: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "800",
  },
  phaseToggle: {
    alignItems: "flex-start",
    flexDirection: "row",
    gap: 10,
  },
  phaseToggleBody: {
    color: colors.textMuted,
    fontSize: 13,
    lineHeight: 18,
  },
  phaseToggleCopy: {
    flex: 1,
    gap: 2,
  },
  phaseToggleTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "700",
  },
  saveButton: {
    alignItems: "center",
    backgroundColor: colors.primary,
    borderRadius: 15,
    minHeight: 54,
    justifyContent: "center",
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
  section: {
    gap: 10,
  },
  targetGrid: {
    flexDirection: "row",
    gap: 10,
  },
  targetItem: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.border,
    borderRadius: 14,
    borderWidth: 1,
    flex: 1,
    gap: 4,
    padding: 12,
  },
  targetLabel: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: "800",
    textTransform: "uppercase",
  },
  targetMeta: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: "700",
    lineHeight: 17,
  },
  targetValue: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "900",
  },
  title: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "800",
  },
});

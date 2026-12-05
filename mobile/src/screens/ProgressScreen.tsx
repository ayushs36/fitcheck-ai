import { useEffect, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { Card } from "../components/Card";
import { ProgressChartsCard } from "../components/ProgressChartsCard";
import { LogEditorCard } from "../components/LogEditorCard";
import { ProgressDashboardCard } from "../components/ProgressDashboardCard";
import { WeeklyReviewCard } from "../components/WeeklyReviewCard";
import { ProgressPhotosCard } from "../components/ProgressPhotosCard";
import { PlusGoalRoadmapCard, PlusGoalRoadmapPreview } from "../components/PlusGoalRoadmapCard";
import { usePlus } from "../billing/PlusProvider";
import { LogHistory } from "../components/LogHistory";
import { Screen } from "../components/Screen";
import { SegmentedControl } from "../components/SegmentedControl";
import { useMobileStorage } from "../storage/StorageProvider";
import { colors } from "../theme/colors";
import { DailyLog, TodayLogDraft, UserSettings } from "../types/fitness";
import { formatReadableDate } from "../utils/date";
import { blankTodayDraft, createDailyLogFromDraft, dailyLogToDraft } from "../utils/logDraft";
import { calculateProgressInsights } from "../utils/progressInsights";
import { activePhase, logsForActivePhase } from "../utils/goalPhases";
import { getWeightUnitLabel } from "../utils/units";

export function ProgressScreen({ onOpenPlus }: { onOpenPlus?: () => void } = {}) {
  const plus = usePlus();
  const { deleteDailyLogByDate, loadDailyLogsDescending, loadUserSettings, upsertDailyLog } = useMobileStorage();
  const [logs, setLogs] = useState<DailyLog[]>([]);
  const [selectedLog, setSelectedLog] = useState<DailyLog | undefined>();
  const [editDraft, setEditDraft] = useState<TodayLogDraft>(blankTodayDraft);
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [view, setView] = useState<"overview" | "charts" | "history">("overview");
  const [lastEditedDate, setLastEditedDate] = useState<string | null>(null);

  async function refreshLogs() {
    setIsLoading(true);
    setLoadError(null);
    try {
      const [savedLogs, savedSettings] = await Promise.all([
        loadDailyLogsDescending(),
        loadUserSettings(),
      ]);
      setLogs(savedLogs);
      setSettings(savedSettings);

      if (selectedLog) {
        const refreshedSelectedLog = savedLogs.find((log) => log.date === selectedLog.date);
        setSelectedLog(refreshedSelectedLog);
        setEditDraft(dailyLogToDraft(refreshedSelectedLog, savedSettings?.unitSystem ?? "imperial"));
      }
    } catch {
      setLoadError("Saved progress could not be loaded. Your records were not changed.");
    } finally {
      setIsLoading(false);
    }
  }

  function selectLog(log: DailyLog) {
    setSelectedLog(log);
    setEditDraft(dailyLogToDraft(log, settings?.unitSystem ?? "imperial"));
    setLastEditedDate(null);
  }

  function cancelEdit() {
    setSelectedLog(undefined);
    setEditDraft(blankTodayDraft);
    setLastEditedDate(null);
  }

  async function savePastLog() {
    if (!selectedLog) {
      return;
    }

    const updatedLog = createDailyLogFromDraft({
      date: selectedLog.date,
      draft: editDraft,
      existingLog: selectedLog,
      unitSystem: settings?.unitSystem ?? "imperial",
    });

    let updatedLogs: DailyLog[];
    try { updatedLogs = await upsertDailyLog(updatedLog, selectedLog); }
    catch (error) { Alert.alert("Log not saved", error instanceof Error ? error.message : "Please try again. Your draft was kept."); return; }
    const sortedLogs = updatedLogs.slice().sort((a, b) => b.date.localeCompare(a.date));
    setLogs(sortedLogs);
    setSelectedLog(updatedLog);
    setEditDraft(dailyLogToDraft(updatedLog, settings?.unitSystem ?? "imperial"));
    setLastEditedDate(updatedLog.date);
    Alert.alert("Past log updated", `${formatReadableDate(updatedLog.date)} was updated.`);
  }

  function deleteSelectedLog() {
    if (!selectedLog) {
      return;
    }

    const logDate = selectedLog.date;

    Alert.alert(
      "Delete this log?",
      `${formatReadableDate(logDate)} will be removed from your trends, averages, and charts.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            let updatedLogs: DailyLog[];
            try { updatedLogs = await deleteDailyLogByDate(logDate, selectedLog); }
            catch (error) { Alert.alert("Log not deleted", error instanceof Error ? error.message : "Please reopen the record and try again."); return; }
            setLogs(updatedLogs);
            setSelectedLog(undefined);
            setEditDraft(blankTodayDraft);
            setLastEditedDate(null);
            Alert.alert("Log deleted", `${formatReadableDate(logDate)} was removed.`);
          },
        },
      ],
    );
  }

  useEffect(() => {
    void refreshLogs();
  }, []);

  // Current coaching should not blend a completed cut or bulk into a new phase.
  // Charts and the history tab still show every saved record.
  const insights = calculateProgressInsights(logsForActivePhase(logs, settings), settings);
  const unitSystem = settings?.unitSystem ?? "imperial";
  const weightUnit = getWeightUnitLabel(unitSystem);

  return (
    <Screen
      title="Progress"
    >
      <SegmentedControl value={view} onChange={setView} options={[
        {label: "Overview", value: "overview"}, {label: "Charts", value: "charts"}, {label: "History", value: "history"},
      ]} />
      {loadError ? (
        <Card>
          <Text accessibilityRole="alert" style={styles.errorText}>{loadError}</Text>
          <Pressable accessibilityRole="button" disabled={isLoading} onPress={refreshLogs} style={styles.refreshButton}>
            <Text style={styles.refreshText}>{isLoading ? "Retrying..." : "Retry"}</Text>
          </Pressable>
        </Card>
      ) : null}
      {view === "overview" && <>
        <ProgressDashboardCard insights={insights} unitSystem={unitSystem} />
        {plus.hasPlus ? <PlusGoalRoadmapCard insights={insights} unitSystem={unitSystem} />
          : <PlusGoalRoadmapPreview insights={insights} unitSystem={unitSystem} onPress={onOpenPlus} />}
        {!isLoading && <WeeklyReviewCard logs={logs} settings={settings} onSaved={setSettings} />}
        <ProgressPhotosCard />
      </>}
      {view === "charts" && <ProgressChartsCard logs={logs} settings={settings} unitSystem={unitSystem} currentPhaseStartDate={activePhase(settings)?.startDate} />}

      {view === "history" && <Card>
        <View style={styles.headerRow}>
          <View style={styles.headerCopy}>
            <Text style={styles.title}>Log History</Text>
            <Text style={styles.body}>
              {isLoading ? "Loading saved logs" : `${logs.length} saved ${logs.length === 1 ? "day" : "days"}`}
            </Text>
          </View>
          <Pressable accessibilityRole="button" disabled={isLoading} onPress={refreshLogs} style={[styles.refreshButton, isLoading && styles.disabledButton]}>
            <Text style={styles.refreshText}>{isLoading ? "Loading..." : "Refresh"}</Text>
          </Pressable>
        </View>
        <LogHistory
          logs={logs}
          unitSystem={unitSystem}
          onSelectLog={selectLog}
          selectedDate={selectedLog?.date}
        />
      </Card>}

      {view === "history" && selectedLog ? (
        <LogEditorCard
          dateLabel={formatReadableDate(selectedLog.date)}
          draft={editDraft}
          onDraftChange={setEditDraft}
          onSubmit={savePastLog}
          weightUnit={weightUnit}
          measurementUnit={unitSystem === "metric" ? "cm" : "in"}
          statusLabel="Editing past log"
          submitLabel="Update Past Log"
          footer={
            <View style={styles.editFooter}>
              {lastEditedDate ? (
                <Text style={styles.savedMeta}>
                  Updated {formatReadableDate(lastEditedDate)}
                </Text>
              ) : (
                <Text style={styles.editNote}>
                  Changes only apply to this selected day.
                </Text>
              )}
              <Pressable accessibilityRole="button" onPress={cancelEdit} style={styles.cancelButton}>
                <Text style={styles.cancelText}>Close Editor</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={deleteSelectedLog}
                style={styles.deleteButton}
              >
                <Text style={styles.deleteText}>Delete This Log</Text>
              </Pressable>
            </View>
          }
        />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: {
    color: colors.textMuted,
    fontSize: 15,
    lineHeight: 22,
  },
  cancelButton: {
    alignItems: "center",
    borderColor: colors.border,
    borderRadius: 14,
    borderWidth: 1,
    minHeight: 46,
    justifyContent: "center",
  },
  cancelText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "800",
  },
  deleteButton: {
    alignItems: "center",
    borderColor: colors.danger,
    borderRadius: 14,
    borderWidth: 1,
    minHeight: 46,
    justifyContent: "center",
  },
  deleteText: {
    color: colors.danger,
    fontSize: 15,
    fontWeight: "800",
  },
  disabledButton: {
    opacity: 0.55,
  },
  errorText: {
    color: colors.danger,
    fontSize: 14,
    lineHeight: 21,
  },
  editFooter: {
    gap: 10,
  },
  editNote: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: "700",
    textAlign: "center",
  },
  headerCopy: {
    flex: 1,
    gap: 4,
  },
  headerRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    justifyContent: "space-between",
  },
  refreshButton: {
    alignItems: "center",
    backgroundColor: colors.primarySoft,
    borderRadius: 999,
    minHeight: 40,
    justifyContent: "center",
    paddingHorizontal: 14,
  },
  refreshText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: "800",
  },
  savedMeta: {
    color: colors.success,
    fontSize: 13,
    fontWeight: "800",
    textAlign: "center",
  },
  title: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "800",
  },
});

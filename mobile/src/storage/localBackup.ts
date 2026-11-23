import type { DailyLog, MobileAccount, UserSettings, WorkoutSession } from "../types/fitness.ts";
import { isDailyLog, isWorkoutSession, isUserSettings, validateRecordArray } from "./validateRecords.ts";

export type MobileDataBackup = {
  exportedAt: string;
  logs: DailyLog[];
  workouts: WorkoutSession[];
  settings: UserSettings | null;
  account: MobileAccount | null;
};

type BackupKeys = Record<"logs" | "workouts" | "settings" | "account", string>;
type BackupStorage = {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  multiSet(entries: [string, string][]): Promise<void>;
  multiRemove(keys: string[]): Promise<void>;
};
const activeRestores = new WeakSet<BackupStorage>();
export const localRestoreSnapshotPrefix = "fitcheck-mobile:before-restore:v1:";

export class LocalRestoreError extends Error {}

function object(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
function validAccount(value: unknown): value is MobileAccount {
  if (!object(value) || value.authProvider !== "local" || value.privateAIAccess !== "backend-required") return false;
  return ["id", "displayName", "email"].every(key => typeof value[key] === "string" && value[key].trim().length > 0)
    && ["createdAt", "updatedAt"].every(key => typeof value[key] === "string" && Number.isFinite(Date.parse(value[key])));
}

// Newly authored preservation guard. Keep entire valid records/settings so newer
// fields are not silently stripped; this is still a record export, not a photo backup.
export function validateMobileDataBackup(value: unknown): MobileDataBackup {
  try {
    if (!object(value) || !("settings" in value)) throw new Error();
    validateRecordArray(value.logs, isDailyLog, log => log.date);
    validateRecordArray(value.logs, isDailyLog, log => log.id);
    validateRecordArray(value.workouts, isWorkoutSession, workout => workout.id);
    if (value.settings !== null && !isUserSettings(value.settings)) throw new Error();
    const account = value.account ?? null;
    if (account !== null && !validAccount(account)) throw new Error();
    if (value.exportedAt !== undefined && (typeof value.exportedAt !== "string" || !Number.isFinite(Date.parse(value.exportedAt)))) throw new Error();
    return {
      exportedAt: typeof value.exportedAt === "string" ? value.exportedAt : new Date().toISOString(),
      logs: value.logs, workouts: value.workouts, settings: value.settings, account,
    };
  } catch {
    throw new LocalRestoreError("This backup contains invalid or duplicate records. Nothing was replaced.");
  }
}

export function parseMobileDataBackup(text: string): MobileDataBackup | null {
  try { return validateMobileDataBackup(JSON.parse(text)); } catch { return null; }
}

export function createLocalBackupRestore(storage: BackupStorage, keys: BackupKeys) {
  return async function restore(value: MobileDataBackup): Promise<void> {
    if (activeRestores.has(storage)) throw new LocalRestoreError("A restore is already running. Wait for it to finish.");
    // Capture before the first await so callers cannot change a validated import.
    let backup: MobileDataBackup;
    try { backup = validateMobileDataBackup(JSON.parse(JSON.stringify(value))); }
    catch { throw new LocalRestoreError("This backup contains invalid or duplicate records. Nothing was replaced."); }
    activeRestores.add(storage);
    try {
      const fields = ["logs", "workouts", "settings", "account"] as const;
      const entries = fields.map(field => [field, keys[field]] as const);
      const replacement: [string, string][] = entries.map(([field, key]) => [key, JSON.stringify(backup[field])]);
      let previous: [string, string | null][];
      try {
        previous = await Promise.all(entries.map(async ([, key]): Promise<[string, string | null]> => [key, await storage.getItem(key)]));
        const stem = `${localRestoreSnapshotPrefix}${Date.now()}`;
        let snapshotKey = stem;
        let suffix = 0;
        while (await storage.getItem(snapshotKey) !== null) snapshotKey = `${stem}-${++suffix}`;
        const snapshot = JSON.stringify({version: 1, createdAt: new Date().toISOString(), entries: previous});
        await storage.setItem(snapshotKey, snapshot);
        if (await storage.getItem(snapshotKey) !== snapshot) throw new Error();
      } catch {
        throw new LocalRestoreError("Could not preserve your current records. Nothing was replaced.");
      }
      try {
        await storage.multiSet(replacement);
        const actual = await Promise.all(replacement.map(([key]) => storage.getItem(key)));
        if (actual.some((raw, index) => raw !== replacement[index][1])) throw new Error();
      } catch {
        try {
          const present = previous.filter((entry): entry is [string, string] => entry[1] !== null);
          const absent = previous.filter(([, raw]) => raw === null).map(([key]) => key);
          if (present.length) await storage.multiSet(present);
          if (absent.length) await storage.multiRemove(absent);
          const actual = await Promise.all(previous.map(([key]) => storage.getItem(key)));
          if (actual.some((raw, index) => raw !== previous[index][1])) throw new Error();
        } catch {
          throw new LocalRestoreError("Restore could not finish. A recovery copy of your previous records is kept on this device. Stop editing data until it is recovered.");
        }
        throw new LocalRestoreError("Restore failed. Your previous records were restored.");
      }
      // Retain the verified pre-restore snapshot even on success. AsyncStorage
      // is not a transaction: a process crash can require manual recovery.
    } finally {
      activeRestores.delete(storage);
    }
  };
}

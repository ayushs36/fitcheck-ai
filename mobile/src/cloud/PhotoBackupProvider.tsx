import { createContext, useContext, useEffect, useMemo, useRef, type ReactNode } from "react";
import * as FileSystem from "expo-file-system/legacy";
import { progressPhotoDirectory } from "../storage/progressPhotoFiles";
import { createProgressPhotoBackup } from "./progressPhotoBackup";
import { getMobileCloudClient } from "./client";
import type { AccountSession } from "./session";

const Context = createContext<ReturnType<typeof createProgressPhotoBackup> | null>(null);
export const usePhotoBackup = () => useContext(Context);
export function PhotoBackupProvider({ session, children }: { session: AccountSession; children: ReactNode }) {
  const active = useRef(true);
  useEffect(() => {
    active.current = true;
    const unsubscribe = session.onClosed(() => { active.current = false; });
    return () => { active.current = false; unsubscribe(); };
  }, [session]);
  const backup = useMemo(() => createProgressPhotoBackup(getMobileCloudClient(), session.userId, {
    exists: async uri => Boolean(uri && (await FileSystem.getInfoAsync(uri)).exists),
    read: async uri => { const response = await fetch(uri); if (!response.ok) throw new Error("The selected photo could not be read."); return response.arrayBuffer(); },
    destination: async (id, extension) => `${await progressPhotoDirectory()}${id}.${extension}`,
    download: async (url, destination) => { const result = await FileSystem.downloadAsync(url, destination); if (result.status < 200 || result.status >= 300) throw new Error("Could not restore the saved photo."); },
  }, () => active.current), [session]);
  return <Context.Provider value={backup}>{children}</Context.Provider>;
}

import * as FileSystem from "expo-file-system/legacy";
import type { ProgressPhoto } from "./progressPhotos";

const extension = (uri: string) => uri.match(/\.([a-zA-Z0-9]{2,5})(?:[?#].*)?$/)?.[1]?.toLowerCase() ?? "jpg";
export async function progressPhotoDirectory() {
  if (!FileSystem.documentDirectory) throw new Error("Private photo storage is unavailable on this device.");
  const directory = `${FileSystem.documentDirectory}fitcheck-progress-photos/`;
  await FileSystem.makeDirectoryAsync(directory, { intermediates: true });
  return directory;
}
export async function createPersistentPhoto(uri: string): Promise<ProgressPhoto> {
  const id = `photo-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const destination = `${await progressPhotoDirectory()}${id}.${extension(uri)}`;
  await FileSystem.copyAsync({ from: uri, to: destination });
  return { id, uri: destination, createdAt: new Date().toISOString() };
}
export async function migrateProgressPhoto(photo: ProgressPhoto): Promise<ProgressPhoto> {
  if (photo.uri.startsWith(`${FileSystem.documentDirectory}fitcheck-progress-photos/`)) return photo;
  if (!photo.uri || !/^[a-zA-Z0-9_-]+$/.test(photo.id)) return photo;
  const info = await FileSystem.getInfoAsync(photo.uri);
  if (!info.exists) return photo;
  const destination = `${await progressPhotoDirectory()}${photo.id}.${extension(photo.uri)}`;
  await FileSystem.copyAsync({ from: photo.uri, to: destination });
  return { ...photo, uri: destination };
}

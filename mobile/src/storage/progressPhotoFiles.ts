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
  if (!FileSystem.documentDirectory || !photo.uri || !/^[a-zA-Z0-9_-]+$/.test(photo.id)) return photo;
  const directory = `${FileSystem.documentDirectory}fitcheck-progress-photos/`;
  if (photo.uri.startsWith(directory)) return photo;
  // iOS can relocate Documents when installing an update. Keep the exact
  // private filename, including any cloud-owner prefix, rather than guessing
  // from the photo ID or copying a file that already survived the move.
  const privateFilename = photo.uri.match(/^file:\/\/\/.*\/fitcheck-progress-photos\/([a-zA-Z0-9_-]+\.[a-zA-Z0-9]{2,5})$/)?.[1];
  const destination = `${directory}${privateFilename ?? `${photo.id}.${extension(photo.uri)}`}`;
  if (privateFilename) {
    const relocated = await FileSystem.getInfoAsync(destination);
    if (relocated.exists && !relocated.isDirectory) return { ...photo, uri: destination };
  }
  const info = await FileSystem.getInfoAsync(photo.uri);
  if (!info.exists || info.isDirectory) return photo;
  await progressPhotoDirectory();
  await FileSystem.copyAsync({ from: photo.uri, to: destination });
  return { ...photo, uri: destination };
}

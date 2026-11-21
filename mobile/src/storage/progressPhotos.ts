export type ProgressPhoto = {
  id: string;
  uri: string;
  createdAt: string;
  remotePath?: string;
};

type PhotoStorage = {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
};

export const localProgressPhotoKey = "fitcheck-mobile:progress-photos:v1";

export function accountProgressPhotoKey(accountKey: string) {
  return `${accountKey}:progress-photos:v1`;
}

export async function loadProgressPhotos(storage: PhotoStorage, key: string): Promise<ProgressPhoto[]> {
  const raw = await storage.getItem(key);
  if (raw === null) return [];
  let photos: unknown;
  try {
    photos = JSON.parse(raw);
  } catch {
    throw new Error("Saved photo records could not be read.");
  }
  // Progress persists migrated metadata after loading. Never turn unreadable
  // records into an empty/partial collection that would overwrite the original.
  if (!Array.isArray(photos) || !photos.every((photo): photo is ProgressPhoto => Boolean(
    photo && typeof photo.id === "string" && typeof photo.uri === "string" && typeof photo.createdAt === "string"
    && (photo.remotePath === undefined || typeof photo.remotePath === "string"),
  ))) throw new Error("Saved photo records could not be read.");
  return photos;
}

export async function saveProgressPhotos(storage: PhotoStorage, key: string, photos: ProgressPhoto[]) {
  await storage.setItem(key, JSON.stringify(photos.slice(0, 12)));
}

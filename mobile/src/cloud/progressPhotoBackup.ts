// Reconstructs build 41 functions 4758–4766. Explicit owner/path checks are
// restoration safeguards, not claims about the missing original TypeScript.
import type { SupabaseClient } from "@supabase/supabase-js";
import type { ProgressPhoto } from "../storage/progressPhotos.ts";
type Files = {
  exists(uri: string): Promise<boolean>;
  read(uri: string): Promise<ArrayBuffer>;
  destination(id: string, extension: string): Promise<string>;
  download(url: string, destination: string): Promise<void>;
};
const BUCKET = "progress-photos";
const mimeTypes: Record<string, string> = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", heic: "image/heic", heif: "image/heif" };
function extension(uri: string) { return uri.match(/\.([a-zA-Z0-9]{2,5})(?:[?#].*)?$/)?.[1]?.toLowerCase() ?? "jpg"; }
export function progressPhotoPath(owner: string, photo: ProgressPhoto) {
  if (!/^[a-zA-Z0-9_-]+$/.test(owner) || !/^[a-zA-Z0-9_-]+$/.test(photo.id)) throw new Error("Invalid photo owner or identifier.");
  const path = photo.remotePath ?? `${owner}/${photo.id}.${extension(photo.uri)}`;
  if (!path.startsWith(`${owner}/`) || !/^[a-zA-Z0-9_-]+\.(?:jpg|jpeg|png|webp|heic|heif)$/i.test(path.slice(owner.length + 1))) throw new Error("This photo does not belong to this account.");
  return path;
}
export function createProgressPhotoBackup(client: SupabaseClient, owner: string, files: Files, isActive: () => boolean) {
  function active() { if (!isActive()) throw new Error("Account session closed."); }
  async function verify() {
    active();
    const { data, error } = await client.auth.getUser();
    active();
    if (error || data.user?.id !== owner) throw new Error("Sign in to this account before syncing photos.");
  }
  const bucket = () => client.storage.from(BUCKET);
  async function upload(photo: ProgressPhoto): Promise<ProgressPhoto> {
    const path = progressPhotoPath(owner, photo);
    if (photo.remotePath) return photo;
    if (!await files.exists(photo.uri)) throw new Error("The selected photo is no longer available on this device.");
    const bytes = await files.read(photo.uri);
    if (bytes.byteLength > 8 * 1024 * 1024) throw new Error("Choose a photo smaller than 8 MB.");
    active();
    const { error } = await bucket().upload(path, bytes, { contentType: mimeTypes[extension(path)], upsert: false });
    active();
    if (error && !/already exists|duplicate/i.test(error.message)) throw new Error("The photo could not be backed up.");
    return { ...photo, remotePath: path };
  }
  async function restore(photo: ProgressPhoto): Promise<ProgressPhoto> {
    const path = progressPhotoPath(owner, photo);
    if (photo.uri && await files.exists(photo.uri)) return photo;
    active();
    const { data, error } = await bucket().createSignedUrl(path, 600);
    if (error || !data?.signedUrl) throw new Error("Could not access the saved photo.");
    const destination = await files.destination(`${owner}-${photo.id}`, extension(path));
    active();
    await files.download(data.signedUrl, destination);
    active();
    return { ...photo, uri: destination, remotePath: path };
  }
  return {
    async backUp(photo: ProgressPhoto) { await verify(); return upload(photo); },
    async restoreAll(local: ProgressPhoto[]) {
      await verify();
      local.forEach(photo => progressPhotoPath(owner, photo));
      const uploaded = await Promise.all(local.map(photo => upload(photo).catch(() => photo)));
      active();
      const { data, error } = await bucket().list(owner, { limit: 100, sortBy: { column: "created_at", order: "desc" } });
      active();
      if (error) throw new Error("Saved photos could not be loaded. Device photos were retained.");
      const photos = new Map(uploaded.map(photo => [photo.id, photo]));
      for (const item of data ?? []) {
        if (!/^[a-zA-Z0-9_-]+\.(?:jpg|jpeg|png|webp|heic|heif)$/i.test(item.name)) continue;
        const id = item.name.replace(/\.[a-zA-Z0-9]{2,5}$/, "");
        if (!photos.has(id)) photos.set(id, { id, uri: "", createdAt: item.created_at ?? new Date().toISOString(), remotePath: `${owner}/${item.name}` });
      }
      const restored = await Promise.all([...photos.values()].map(photo => restore(photo).catch(() => photo)));
      active();
      return restored.sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 12);
    },
    async remove(photo: ProgressPhoto) {
      if (!photo.remotePath) return;
      await verify();
      const { error } = await bucket().remove([progressPhotoPath(owner, photo)]);
      active();
      if (error) throw new Error("The photo backup could not be removed. Please try again.");
    },
  };
}

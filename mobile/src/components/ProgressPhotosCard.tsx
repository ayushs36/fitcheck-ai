import { useEffect, useRef, useState } from "react";
import { Alert, Image, Pressable, StyleSheet, Text, View } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Card } from "./Card";
import { useMobileStorage } from "../storage/StorageProvider";
import type { ProgressPhoto } from "../storage/progressPhotos";
import { colors } from "../theme/colors";
import { createPersistentPhoto, migrateProgressPhoto } from "../storage/progressPhotoFiles";
import { usePhotoBackup } from "../cloud/PhotoBackupProvider";

export function ProgressPhotosCard() {
  const { loadProgressPhotos, saveProgressPhotos } = useMobileStorage();
  const [photos, setPhotos] = useState<ProgressPhoto[]>([]);
  const [adding, setAdding] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const mounted = useRef(false);
  const lock = useRef(false);
  const backup = usePhotoBackup();

  useEffect(() => {
    mounted.current = true;
    async function load() {
      let metadataLoaded = false;
      try {
        const saved = await loadProgressPhotos();
        metadataLoaded = true;
        let next = await Promise.all(saved.map(photo => migrateProgressPhoto(photo).catch(() => photo)));
        if (!mounted.current) return;
        setPhotos(next);
        await saveProgressPhotos(next);
        if (backup) {
          next = await backup.restoreAll(next);
          if (!mounted.current) return;
          await saveProgressPhotos(next);
          if (mounted.current) {
            setPhotos(next);
            if (next.some(photo => !photo.remotePath || !photo.uri)) setMessage("Some photos still need backup or restoration. Reopen Progress when connected.");
          }
        }
      } catch { if (mounted.current) { setLoadFailed(!metadataLoaded); setMessage("Photos could not finish loading. Device photos were retained; reopen Progress to retry."); } }
      finally { if (mounted.current) setLoading(false); }
    }
    void load();
    return () => { mounted.current = false; };
  }, [backup, loadProgressPhotos, saveProgressPhotos]);

  async function addPhoto() {
    if (loading || loadFailed || lock.current) return;
    lock.current = true;
    setAdding(true);
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert("Photos unavailable", "Allow photo access in iPhone Settings to add a private progress photo.");
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], allowsEditing: true, aspect: [3, 4], quality: 0.8 });
      if (result.canceled || !result.assets[0]) return;
      const photo = await createPersistentPhoto(result.assets[0].uri);
      if (!mounted.current) return;
      const next = [photo, ...photos].slice(0, 12);
      await saveProgressPhotos(next);
      if (!mounted.current) return;
      setPhotos(next);
      if (backup) {
        try {
          const backedUp = await backup.backUp(photo);
          if (!mounted.current) return;
          const updated = next.map(item => item.id === photo.id ? backedUp : item);
          await saveProgressPhotos(updated);
          if (mounted.current) { setPhotos(updated); setMessage(null); }
        } catch { if (mounted.current) setMessage("Photo saved on this device. Reopen Progress when connected to finish its backup."); }
      }
    } catch {
      Alert.alert("Photo not added", "Please try choosing the photo again.");
    } finally {
      lock.current = false;
      if (mounted.current) setAdding(false);
    }
  }

  function removePhoto(photo: ProgressPhoto) {
    Alert.alert("Remove progress photo?", "This removes it from FitCheck Coach. The original stays in your photo library.", [
      { text: "Cancel", style: "cancel" },
      { text: "Remove", style: "destructive", onPress: () => {
        if (lock.current || loading) return;
        lock.current = true; setAdding(true);
        void (async () => {
          try {
            await backup?.remove(photo);
            if (!mounted.current) return;
            const next = photos.filter(item => item.id !== photo.id);
            await saveProgressPhotos(next);
            if (mounted.current) setPhotos(next);
          } catch { if (mounted.current) Alert.alert("Photo not removed", "Please reconnect and try again. The photo was retained."); }
          finally { lock.current = false; if (mounted.current) setAdding(false); }
        })();
      } },
    ]);
  }

  return <Card>
    <View style={styles.header}>
      <View style={styles.copy}>
        <Text style={styles.title}>Progress photos</Text>
        <Text style={styles.body}>{backup ? "Private photos are saved on this device and backed up to your signed-in account." : "Stored privately on this device."}</Text>
      </View>
      <Pressable accessibilityRole="button" disabled={adding || loading || loadFailed} onPress={addPhoto} style={styles.addButton}>
        <Text style={styles.addText}>{loading ? "Loading..." : adding ? "Saving..." : "Add photo"}</Text>
      </Pressable>
    </View>
    {message && <Text accessibilityRole="alert" style={styles.body}>{message}</Text>}
    {photos.length ? <View style={styles.photoGrid}>
      {photos.map((photo) => <View key={photo.id} style={styles.photoWrap}>
        {photo.uri ? <Image source={{ uri: photo.uri }} style={styles.photo} /> : <Text style={styles.body}>Waiting to restore</Text>}
        <Text style={styles.photoDate}>{new Date(photo.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</Text>
        <Pressable accessibilityRole="button" disabled={adding || loading} accessibilityLabel="Remove progress photo" onPress={() => removePhoto(photo)} hitSlop={8}>
          <Text style={styles.removeText}>Remove</Text>
        </Pressable>
      </View>)}
    </View> : <Text style={styles.empty}>Add a photo whenever it helps you see change beyond the scale.</Text>}
  </Card>;
}

const styles = StyleSheet.create({
  addButton: { alignItems: "center", borderColor: colors.primary, borderRadius: 12, borderWidth: 1, justifyContent: "center", minHeight: 40, paddingHorizontal: 11 },
  addText: { color: colors.primary, fontSize: 13, fontWeight: "800" },
  body: { color: colors.textMuted, fontSize: 13, lineHeight: 19 },
  copy: { flex: 1, gap: 3 },
  empty: { color: colors.textMuted, fontSize: 13, lineHeight: 19 },
  header: { alignItems: "flex-start", flexDirection: "row", gap: 12, justifyContent: "space-between" },
  photo: { aspectRatio: 3 / 4, backgroundColor: colors.surfaceMuted, borderRadius: 8, width: "100%" },
  photoDate: { color: colors.textMuted, fontSize: 11, fontWeight: "700", textAlign: "center" },
  photoGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  photoWrap: { gap: 5, width: "31.5%" },
  removeText: { color: colors.danger, fontSize: 11, fontWeight: "800", textAlign: "center" },
  title: { color: colors.text, fontSize: 17, fontWeight: "900" },
});

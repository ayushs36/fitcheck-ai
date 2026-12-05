import AsyncStorage from "@react-native-async-storage/async-storage";
import { confirmAppleAccountDeletion } from "./appleAuth";
import { runStandardAccountDeletion } from "./accountDeletionFlow";
import { createAccountDeletionRemote } from "./accountDeletionRemote";
import { getMobileCloudClient } from "./client";
import { createDeletionRecovery } from "./deletionRecovery";

// Provider dispatch recovered from build 41 callback 15987. The preserved
// server still rejects non-Apple requests; this does not change its contract.
export async function confirmAccountDeletion(userId: string, provider: string | null, confirmed: boolean) {
  if (!confirmed || !userId) throw new Error("Confirm account deletion before continuing.");
  if (provider === "apple") return confirmAppleAccountDeletion(userId, confirmed);
  // Apply the existing Apple-path writable-journal safeguard to the restored
  // standard path too. This preflight is a reconstruction safeguard.
  await createDeletionRecovery(AsyncStorage, async () => {}).verifyWritable();
  return runStandardAccountDeletion(userId, confirmed, createAccountDeletionRemote(getMobileCloudClient(), userId));
}

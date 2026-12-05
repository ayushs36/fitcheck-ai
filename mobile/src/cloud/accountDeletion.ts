import AsyncStorage from "@react-native-async-storage/async-storage";
import { confirmAppleAccountDeletion } from "./appleAuth";
import { runStandardAccountDeletion } from "./accountDeletionFlow";
import { createAccountDeletionRemote } from "./accountDeletionRemote";
import { getMobileCloudClient } from "./client";
import { createDeletionRecovery } from "./deletionRecovery";

// New linked-identity safeguard around the recovered build 41 flows.
// The server independently verifies identity; this lookup chooses the prompt.
export async function confirmAccountDeletion(userId: string, confirmed: boolean) {
  if (!confirmed || !userId) throw new Error("Confirm account deletion before continuing.");
  const remote = createAccountDeletionRemote(getMobileCloudClient(), userId);
  if (await remote.requiresAppleConfirmation()) return confirmAppleAccountDeletion(userId, confirmed);
  // Apply the existing Apple-path writable-journal safeguard to the restored
  // standard path too. This preflight is a reconstruction safeguard.
  await createDeletionRecovery(AsyncStorage, async () => {}).verifyWritable();
  return runStandardAccountDeletion(userId, confirmed, remote);
}

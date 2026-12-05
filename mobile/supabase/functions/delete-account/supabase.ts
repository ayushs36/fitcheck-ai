import type { SupabaseClient } from "@supabase/supabase-js";
import type { DeletionServices } from "./handler.ts";

type AuthClient = {
  getUser: SupabaseClient["auth"]["getUser"];
  admin: Pick<SupabaseClient["auth"]["admin"], "deleteUser">;
};
type StorageClient = Pick<SupabaseClient["storage"], "from">;

// Create this adapter per request, never share an authenticated deletion target.
export function createSupabaseDeletionAdapter(auth: AuthClient, storage: StorageClient): Pick<DeletionServices, "authenticate" | "deleteProgressPhotos" | "deleteUser"> {
  let verifiedId: string | null = null;
  return {
    async authenticate(bearer: string) {
      verifiedId = null;
      if (!bearer.trim()) return null;
      const { data, error } = await auth.getUser(bearer);
      if (error) {
        if (error.status === 401 || error.status === 403) return null;
        throw new Error("Account verification unavailable.");
      }
      const user = data.user;
      if (!user || user.is_anonymous) return null;
      // New recovery fix: support verified Google/email accounts while keeping
      // Apple revocation mandatory whenever an Apple identity is linked.
      const identities = user.identities;
      if (!Array.isArray(identities) || identities.length === 0
        || identities.some(identity => identity.user_id !== user.id
          || !["apple", "google", "email"].includes(identity.provider))) return null;
      const appleIdentities = identities.filter(identity => identity.provider === "apple");
      if (appleIdentities.length > 1) return null;
      let subject: string | null = null;
      if (appleIdentities.length) {
        const value = appleIdentities[0].identity_data?.sub;
        if (typeof value !== "string" || !value.trim()) return null;
        subject = value;
      }
      // Never derive identity or Apple's subject from editable metadata/email.
      verifiedId = user.id;
      return { id: user.id, appleSubject: subject };
    },
    async deleteUser(id: string) {
      if (!verifiedId || id !== verifiedId) throw new Error("Account was not verified for deletion.");
      verifiedId = null;
      const { error } = await auth.admin.deleteUser(id, false);
      if (error) throw new Error("Account deletion unavailable.");
    },
    async deleteProgressPhotos(id: string) {
      if (!verifiedId || id !== verifiedId) throw new Error("Account was not verified for deletion.");
      const bucket = storage.from("progress-photos");
      // Recovery fix: drain the first page after each removal. Advancing the
      // offset would skip files as earlier objects disappear from the listing.
      const attempted = new Set<string>();
      while (true) {
        const { data, error } = await bucket.list(id, {
          limit: 100, offset: 0, sortBy: { column: "name", order: "asc" },
        });
        if (error || !Array.isArray(data)) throw new Error("Progress photo deletion unavailable.");
        const paths = data.map(photo => {
          const name = photo?.name;
          if (typeof name !== "string" || !name.trim() || name === "." || name === ".." || /[/\\]/.test(name)) {
            throw new Error("Progress photo deletion unavailable.");
          }
          return `${id}/${name}`;
        });
        if (!paths.length) return;
        // A successful response must be followed by progress. Stop safely if
        // objects remain visible instead of looping or reporting completion.
        if (paths.some(path => attempted.has(path))) throw new Error("Progress photo deletion unavailable.");
        const removed = await bucket.remove(paths);
        if (removed.error) throw new Error("Progress photo deletion unavailable.");
        for (const path of paths) attempted.add(path);
      }
    },
  };
}

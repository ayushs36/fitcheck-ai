import { createClient } from "npm:@supabase/supabase-js";
import { createRevenueCatWebhookHandler } from "./handler.ts";

export function createRevenueCatWebhookServer(readEnv: (name: string) => string | undefined) {
  const url = readEnv("SUPABASE_URL"); const serviceRole = readEnv("SUPABASE_SERVICE_ROLE_KEY");
  const authorization = readEnv("REVENUECAT_WEBHOOK_AUTHORIZATION");
  if (!url || !serviceRole || !authorization) throw new Error("Missing server configuration.");
  const admin = createClient(url, serviceRole, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
  return createRevenueCatWebhookHandler(authorization, {
    async updateEntitlement(input) {
      const { error } = await admin.rpc("record_mobile_plus_entitlement", {
        target_user_id: input.userId,
        next_active: input.active,
        next_event_id: input.eventId,
        next_event_at: input.eventAt,
      });
      if (error) throw error;
    },
  });
}

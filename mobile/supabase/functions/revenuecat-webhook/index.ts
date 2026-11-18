import { createRevenueCatWebhookServer } from "./server.ts";

let handler: ReturnType<typeof createRevenueCatWebhookServer> | undefined;
Deno.serve(async request => {
  try { handler ??= createRevenueCatWebhookServer(name => Deno.env.get(name)); return await handler(request); }
  catch { return new Response(JSON.stringify({ error: "entitlement_update_unavailable" }), { status: 503, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } }); }
});

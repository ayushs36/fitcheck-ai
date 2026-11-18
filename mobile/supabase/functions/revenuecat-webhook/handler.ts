export type RevenueCatEvent = {
  id: string;
  app_user_id: string;
  type: "INITIAL_PURCHASE" | "NON_RENEWING_PURCHASE" | "CANCELLATION" | string;
  entitlement_ids?: string[];
  event_timestamp_ms?: number;
};
export type RevenueCatWebhookServices = {
  updateEntitlement: (input: { userId: string; active: boolean; eventId: string; eventAt: string }) => Promise<void>;
};

function response(status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
}
function validUuid(value: unknown) {
  return typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}
function eventFrom(value: unknown): RevenueCatEvent | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined;
  const event = (value as Record<string, unknown>).event;
  if (!event || typeof event !== "object" || Array.isArray(event)) return undefined;
  const row = event as Record<string, unknown>;
  if (typeof row.id !== "string" || row.id.length < 1 || row.id.length > 200 || !validUuid(row.app_user_id)) return undefined;
  if (row.entitlement_ids !== undefined && (!Array.isArray(row.entitlement_ids) || row.entitlement_ids.some(id => typeof id !== "string" || id.length > 120))) return undefined;
  if (typeof row.type !== "string" || row.type.length < 1 || row.type.length > 80) return undefined;
  const timestamp = row.event_timestamp_ms;
  if (timestamp !== undefined && (typeof timestamp !== "number" || !Number.isSafeInteger(timestamp) || timestamp < 0)) return undefined;
  return { id: row.id, app_user_id: row.app_user_id as string, type: row.type, entitlement_ids: row.entitlement_ids as string[] | undefined, event_timestamp_ms: timestamp as number | undefined };
}

export function createRevenueCatWebhookHandler(authorizationSecret: string, services: RevenueCatWebhookServices, now = () => Date.now()) {
  return async (request: Request): Promise<Response> => {
    if (request.method !== "POST") return response(405, { error: "method_not_allowed" });
    if (!authorizationSecret || request.headers.get("authorization") !== authorizationSecret) return response(401, { error: "unauthorized" });
    let payload: unknown;
    try { const raw = await request.text(); if (raw.length > 16_384) throw new Error("too_large"); payload = JSON.parse(raw); }
    catch { return response(400, { error: "invalid_event" }); }
    const event = eventFrom(payload);
    if (!event) return response(400, { error: "invalid_event" });
    if (!event.entitlement_ids?.includes("plus")) return response(200, { received: true });
    const active = event.type === "INITIAL_PURCHASE" || event.type === "NON_RENEWING_PURCHASE";
    const revoked = event.type === "CANCELLATION";
    if (!active && !revoked) return response(200, { received: true });
    try { await services.updateEntitlement({ userId: event.app_user_id, active, eventId: event.id, eventAt: new Date(event.event_timestamp_ms ?? now()).toISOString() }); }
    catch { return response(503, { error: "entitlement_update_unavailable" }); }
    return response(200, { received: true });
  };
}

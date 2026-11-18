import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { AppState, Platform } from "react-native";
import Purchases, { type PurchasesOffering, type PurchasesPackage } from "react-native-purchases";
import { createPlusBilling, hasPlus } from "./plusBilling";
import type { AccountSession } from "../cloud/session";

declare const process: { env: { EXPO_PUBLIC_REVENUECAT_APPLE_API_KEY?: string } };
const billing = createPlusBilling(Purchases, Platform.OS === "ios" ? process.env.EXPO_PUBLIC_REVENUECAT_APPLE_API_KEY : undefined);
type PlusState = {
  hasPlus: boolean; busy: boolean; available: boolean; error: string | null;
  offering: PurchasesOffering | null;
  refresh(): Promise<void>; buy(item: PurchasesPackage): Promise<void>; restore(): Promise<void>;
};
const unavailable = async () => {};
const PlusContext = createContext<PlusState>({ hasPlus: false, busy: false, available: false, error: null, offering: null,
  refresh: unavailable, buy: unavailable, restore: unavailable });
export const usePlus = () => useContext(PlusContext);

export function PlusProvider({ session, children }: { session: AccountSession; children: ReactNode }) {
  const [access, setAccess] = useState(false);
  const [offering, setOffering] = useState<PurchasesOffering | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const active = useRef(false);
  const working = useRef(false);
  const refresh = useCallback(async () => {
    if (!billing.available || !active.current || working.current) return;
    working.current = true; setBusy(true); setError(null);
    try {
      const result = await billing.open(session.userId);
      if (active.current) { setAccess(hasPlus(result.customer)); setOffering(result.offering); }
    } catch { if (active.current) setError("Plus could not be checked. Try again when connected."); }
    finally { working.current = false; if (active.current) setBusy(false); }
  }, [session]);
  useEffect(() => {
    active.current = true;
    billing.activate(session.userId);
    void refresh();
    const close = () => { active.current = false; setAccess(false); void billing.close(session.userId).catch(() => undefined); };
    const unsubscribe = session.onClosed(close);
    const subscription = AppState.addEventListener("change", state => { if (state === "active") void refresh(); });
    return () => { active.current = false; unsubscribe(); subscription.remove(); void billing.close(session.userId).catch(() => undefined); };
  }, [session, refresh]);
  async function purchase(action: () => ReturnType<typeof billing.restore>) {
    if (!active.current || working.current) return;
    working.current = true; setBusy(true); setError(null);
    try { const info = await action(); if (active.current) setAccess(hasPlus(info)); }
    catch (failure) {
      const cancelled = typeof failure === "object" && failure !== null && "userCancelled" in failure && failure.userCancelled;
      if (active.current && !cancelled) setError("The purchase could not be completed. You can retry or restore purchases.");
    } finally { working.current = false; if (active.current) setBusy(false); }
  }
  return <PlusContext.Provider value={{ hasPlus: access, offering, busy, error, available: billing.available, refresh,
    buy: item => purchase(() => billing.buy(session.userId, item)), restore: () => purchase(() => billing.restore(session.userId)) }}>
    {children}
  </PlusContext.Provider>;
}

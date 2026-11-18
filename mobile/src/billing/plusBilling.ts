import type { CustomerInfo, PurchasesOffering, PurchasesPackage } from "react-native-purchases";

export type BillingSDK = {
  configure(options: { apiKey: string; appUserID: string }): void;
  logIn(owner: string): Promise<unknown>;
  logOut(): Promise<unknown>;
  getOfferings(): Promise<{ current: PurchasesOffering | null }>;
  getCustomerInfo(): Promise<CustomerInfo>;
  purchasePackage(item: PurchasesPackage): Promise<{ customerInfo: CustomerInfo }>;
  restorePurchases(): Promise<CustomerInfo>;
};
export const hasPlus = (customer?: CustomerInfo | null) => Boolean(customer?.entitlements.active.plus);

// Build 41 billing operations, with explicit account ownership/serialization added
// during reconstruction. This guard is not claimed as recovered original source.
export function createPlusBilling(sdk: BillingSDK, apiKey?: string) {
  let activeOwner: string | null = null;
  let configuredOwner: string | null = null;
  let configured = false;
  let queue: Promise<unknown> = Promise.resolve();
  function serial<T>(action: () => Promise<T>): Promise<T> {
    const result = queue.then(action);
    queue = result.catch(() => undefined);
    return result;
  }
  function assertOwner(owner: string) {
    if (!owner || activeOwner !== owner) throw new Error("Sign in again before opening Plus.");
    if (!apiKey) throw new Error("Plus purchases are not configured in this build.");
  }
  async function identify(owner: string) {
    assertOwner(owner);
    if (!configured) {
      sdk.configure({ apiKey: apiKey!, appUserID: owner });
      configured = true;
      configuredOwner = owner;
    } else if (configuredOwner !== owner) {
      await sdk.logIn(owner);
      configuredOwner = owner;
    }
    assertOwner(owner);
  }
  return {
    available: Boolean(apiKey),
    activate(owner: string) { activeOwner = owner; },
    open(owner: string) {
      return serial(async () => {
        await identify(owner);
        const [offerings, customer] = await Promise.all([sdk.getOfferings(), sdk.getCustomerInfo()]);
        assertOwner(owner);
        return { offering: offerings.current, customer };
      });
    },
    buy(owner: string, item: PurchasesPackage) {
      return serial(async () => {
        await identify(owner);
        const { customerInfo } = await sdk.purchasePackage(item);
        assertOwner(owner);
        return customerInfo;
      });
    },
    restore(owner: string) {
      return serial(async () => {
        await identify(owner);
        const customer = await sdk.restorePurchases();
        assertOwner(owner);
        return customer;
      });
    },
    close(owner: string) {
      if (activeOwner === owner) activeOwner = null;
      return serial(async () => {
        if (activeOwner !== null || configuredOwner !== owner) return;
        try { await sdk.logOut(); }
        finally { configuredOwner = null; }
      });
    },
  };
}

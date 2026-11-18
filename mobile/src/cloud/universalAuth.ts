// Reconstructed from build 41 functions 6762–6764 and 13116–13118.
// Inject browser/auth services to test cancellation and failures without live accounts.
import type { SupabaseClient } from "@supabase/supabase-js";
import { authorizationCodeFromUrl, mobileAuthRedirectUrl, validateEmailAddress } from "./authRedirect.ts";
type Auth = Pick<SupabaseClient["auth"], "exchangeCodeForSession" | "signInWithOtp" | "signInWithOAuth">;
export type AuthBrowser = {
  openAuthSessionAsync(url: string, redirectUrl: string): Promise<{ type: string; url?: string }>;
};
export async function completeAuthRedirect(auth: Auth, url?: string | null): Promise<boolean> {
  const code = authorizationCodeFromUrl(url);
  if (!code) return false;
  const { error } = await auth.exchangeCodeForSession(code);
  if (error) throw new Error("That sign-in link could not be completed.");
  return true;
}
export async function sendEmailSignInLink(auth: Auth, email: string): Promise<void> {
  const { error } = await auth.signInWithOtp({ email: validateEmailAddress(email), options: { emailRedirectTo: mobileAuthRedirectUrl() } });
  if (error) throw new Error("Could not send the sign-in link.");
}
export async function signInWithGoogle(auth: Auth, browser: AuthBrowser): Promise<boolean> {
  const redirect = mobileAuthRedirectUrl();
  const { data, error } = await auth.signInWithOAuth({ provider: "google", options: { redirectTo: redirect, skipBrowserRedirect: true } });
  if (error || !data.url) throw new Error("Google sign-in could not start.");
  const result = await browser.openAuthSessionAsync(data.url, redirect);
  if (result.type === "cancel" || result.type === "dismiss") return false;
  if (result.type !== "success" || !result.url) throw new Error("Google sign-in did not finish. Please try again.");
  return completeAuthRedirect(auth, result.url);
}

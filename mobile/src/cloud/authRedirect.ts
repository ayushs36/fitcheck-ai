// Reconstructed from build 41 functions 6786–6788.
export function mobileAuthRedirectUrl(): string { return "fitcheckai://auth/callback"; }
export function validateEmailAddress(value: string): string {
  const email = value.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Enter a valid email address.");
  return email;
}
export function authorizationCodeFromUrl(value?: string | null): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "fitcheckai:" || url.hostname !== "auth" || url.pathname !== "/callback") return null;
    return url.searchParams.get("code");
  } catch { return null; }
}

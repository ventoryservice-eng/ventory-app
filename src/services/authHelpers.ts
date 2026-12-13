import type { BusinessModelId, PlanId } from "../types/market";

const PENDING_AUTH_KEY = "ventory_pending_google_auth";

export interface PendingGoogleAuthContext {
  mode: "signup" | "login";
  businessModel?: BusinessModelId;
  niche?: string;
  workspaceName?: string;
  planId?: PlanId;
  acceptedTermsAt?: string;
}

export function savePendingGoogleAuth(ctx: PendingGoogleAuthContext): void {
  try {
    sessionStorage.setItem(PENDING_AUTH_KEY, JSON.stringify(ctx));
  } catch {
    // Ignore storage restrictions
  }
}

export function consumePendingGoogleAuth(): PendingGoogleAuthContext | null {
  try {
    const raw = sessionStorage.getItem(PENDING_AUTH_KEY);
    if (!raw) return null;
    sessionStorage.removeItem(PENDING_AUTH_KEY);
    return JSON.parse(raw) as PendingGoogleAuthContext;
  } catch {
    return null;
  }
}

export function canUseRedirectAuth(): boolean {
  try {
    return typeof window !== "undefined" && window.self === window.top;
  } catch {
    return false;
  }
}

export function extractFirebaseAuthCode(err: unknown): string {
  if (typeof err === "object" && err !== null && "code" in err) {
    const raw = (err as { code?: unknown }).code;
    if (typeof raw === "string" && raw.trim()) {
      return raw.trim();
    }
  }
  const msg = err instanceof Error ? err.message : typeof err === "string" ? err : "";
  const match = msg.match(/auth\/[a-z0-9-]+/i);
  return match ? match[0].toLowerCase() : "";
}

export function shouldFallbackToRedirect(err: unknown): boolean {
  if (!canUseRedirectAuth()) return false;
  const code = extractFirebaseAuthCode(err);
  return (
    code === "auth/popup-blocked" ||
    code === "auth/operation-not-supported-in-this-environment" ||
    code === "auth/cancelled-popup-request" ||
    code === "auth/internal-error"
  );
}

export function formatAuthErrorMessage(err: unknown): string {
  const code = extractFirebaseAuthCode(err);
  const host = typeof window !== "undefined" ? window.location.hostname : "this domain";

  switch (code) {
    case "auth/popup-closed-by-user":
      return "Google sign-in was closed before completing. Please try again (or use redirect sign-in below if popups close automatically on mobile).";
    case "auth/popup-blocked":
      return "Your browser blocked the Google sign-in popup. Please allow popups for this site or use redirect sign-in.";
    case "auth/unauthorized-domain":
      return `Google sign-in is not authorized for "${host}". Please open https://ventory-app-vert.vercel.app/ or add "${host}" to Firebase Authentication → Settings → Authorized domains.`;
    case "auth/operation-not-allowed":
      return "Google sign-in is currently disabled in Firebase Authentication → Sign-in method.";
    case "auth/operation-not-supported-in-this-environment":
      return "Google popup sign-in is not supported in this browser view. Please open the site in Chrome/Safari or use redirect sign-in.";
    case "auth/network-request-failed":
      return "Network error while contacting Google Sign-In. Please check your internet connection and retry.";
    case "auth/user-disabled":
      return "This Google account has been disabled in Firebase Authentication.";
    case "auth/account-exists-with-different-credential":
      return "An account already exists with this email using a different sign-in method.";
    case "auth/too-many-requests":
      return "Too many sign-in attempts. Please wait a moment and try again.";
  }

  const rawMsg = err instanceof Error ? err.message : String(err || "");
  if (rawMsg.startsWith("{") && rawMsg.includes('"operationType"')) {
    try {
      const parsed = JSON.parse(rawMsg) as { error?: string };
      if (parsed.error) {
        if (parsed.error.toLowerCase().includes("quota")) {
          return "Daily database quota exceeded. Please try again tomorrow.";
        }
        if (parsed.error.toLowerCase().includes("permission")) {
          return "Could not save your workspace because your Google account email could not be verified or permission was denied.";
        }
        if (parsed.error.toLowerCase().includes("offline")) {
          return "Could not reach the workspace database. Please check your internet connection and retry.";
        }
        return `Workspace setup error: ${parsed.error}`;
      }
    } catch {
      // Fall through to default message
    }
  }

  return rawMsg || "Could not sign in with Google. Please try again.";
}

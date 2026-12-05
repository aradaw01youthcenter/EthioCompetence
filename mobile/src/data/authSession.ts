/**
 * Supabase Auth REST adapter for the native learner app.
 *
 * Tokens intentionally remain in process memory in this first slice. Do not
 * persist refresh tokens in AsyncStorage or plain files. A follow-up must add
 * Expo SecureStore (with a lockfile/CI-verified dependency) before persistence.
 * This adapter never accepts a learner/user ID from callers for authorization.
 */
const SUPABASE_URL = (process.env.EXPO_PUBLIC_SUPABASE_URL || "https://hlrfgsgzzuugpvoruijd.supabase.co").replace(/\/$/, "");
const SUPABASE_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || "sb_publishable_yLWUvw4e4_5IT57dJZltIQ_OxBB6ZeI";

export type LearnerSession = {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
  userId: string;
  email?: string;
};

type AuthPayload = {
  access_token?: unknown;
  refresh_token?: unknown;
  expires_in?: unknown;
  user?: { id?: unknown; email?: unknown };
  error_description?: unknown;
  msg?: unknown;
};

let currentSession: LearnerSession | null = null;
let refreshInFlight: Promise<LearnerSession> | null = null;

function parseSession(payload: AuthPayload): LearnerSession {
  if (typeof payload.access_token !== "string" ||
      typeof payload.refresh_token !== "string" ||
      typeof payload.user?.id !== "string") {
    throw new Error("Authentication response did not contain a valid learner session.");
  }
  const lifetime = typeof payload.expires_in === "number" && payload.expires_in > 0
    ? payload.expires_in : 3600;
  return {
    accessToken: payload.access_token,
    refreshToken: payload.refresh_token,
    expiresAt: Date.now() + lifetime * 1000,
    userId: payload.user.id,
    email: typeof payload.user.email === "string" ? payload.user.email : undefined,
  };
}

async function authRequest(path: string, body: Record<string, unknown>): Promise<AuthPayload> {
  const response = await fetch(`${SUPABASE_URL}/auth/v1/${path}`, {
    method: "POST",
    redirect: "error",
    headers: { apikey: SUPABASE_KEY, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  let payload: AuthPayload;
  try { payload = await response.json() as AuthPayload; }
  catch { throw new Error("Authentication service returned an invalid response."); }
  if (!response.ok) {
    // Avoid provider diagnostics and account-enumeration details in client errors.
    throw new Error(response.status === 400 || response.status === 401
      ? "Email or password was not accepted. Check your details and try again."
      : "Authentication service is temporarily unavailable. Please try again.");
  }
  return payload;
}

export async function signInWithPassword(email: string, password: string): Promise<LearnerSession> {
  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail || password.length < 1) throw new Error("Email and password are required.");
  const payload = await authRequest("token?grant_type=password", { email: normalizedEmail, password });
  currentSession = parseSession(payload);
  return { ...currentSession };
}

export async function signUpLearner(email: string, password: string): Promise<LearnerSession | null> {
  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail || password.length < 8) throw new Error("Use a valid email and a password of at least 8 characters.");
  const payload = await authRequest("signup", { email: normalizedEmail, password });
  // Supabase may require email confirmation and return no access token.
  if (typeof payload.access_token !== "string") return null;
  currentSession = parseSession(payload);
  return { ...currentSession };
}

export async function refreshLearnerSession(): Promise<LearnerSession> {
  if (!currentSession) throw new Error("No active learner session.");
  if (refreshInFlight) return refreshInFlight;
  const refreshToken = currentSession.refreshToken;
  refreshInFlight = (async () => {
    try {
      const payload = await authRequest("token?grant_type=refresh_token", { refresh_token: refreshToken });
      const next = parseSession(payload);
      // Bind refresh completion to the exact session that initiated it.
      // A sign-out or account switch must never receive/overwrite another session.
      if (!currentSession || currentSession.refreshToken !== refreshToken) {
        throw new Error("Session changed while refreshing. Please retry.");
      }
      currentSession = next;
      return { ...next };
    } catch (error) {
      if (currentSession?.refreshToken === refreshToken) currentSession = null;
      throw error;
    } finally {
      refreshInFlight = null;
    }
  })();
  return refreshInFlight;
}

export function getLearnerSession(): LearnerSession | null {
  // Keep an expired session's refresh token in memory so callers can renew it.
  return currentSession && currentSession.expiresAt > Date.now()
    ? { ...currentSession } : null;
}

export function clearLearnerSession(): void {
  currentSession = null;
}

export async function authenticatedFetch(input: string, init: RequestInit = {}): Promise<Response> {
  // Never attach a bearer token to an arbitrary caller-controlled origin.
  let target: URL;
  try { target = new URL(input, SUPABASE_URL + "/"); }
  catch { throw new Error("Invalid authenticated request URL."); }
  let configured: URL;
  try { configured = new URL(SUPABASE_URL); }
  catch { throw new Error("Supabase URL configuration is invalid."); }
  const localDevelopment = configured.hostname === "localhost" || configured.hostname === "127.0.0.1";
  if (target.origin !== configured.origin || target.username || target.password ||
      (target.protocol !== "https:" && !(localDevelopment && target.protocol === "http:"))) {
    throw new Error("Authenticated requests are restricted to the configured Supabase origin.");
  }
  let session = currentSession;
  if (!session) throw new Error("Sign in is required.");
  if (session.expiresAt - Date.now() < 60_000) session = await refreshLearnerSession();
  const headers = new Headers(init.headers);
  headers.set("apikey", SUPABASE_KEY);
  headers.set("Authorization", `Bearer ${session.accessToken}`);
  return fetch(target.toString(), { ...init, headers, redirect: "error" });
}

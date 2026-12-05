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
    headers: { apikey: SUPABASE_KEY, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  let payload: AuthPayload;
  try { payload = await response.json() as AuthPayload; }
  catch { throw new Error("Authentication service returned an invalid response."); }
  if (!response.ok) {
    // Do not include raw provider response (may contain sensitive diagnostics).
    const message = typeof payload.error_description === "string" ? payload.error_description
      : typeof payload.msg === "string" ? payload.msg : "Authentication request failed.";
    throw new Error(message.slice(0, 180));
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
  if (!currentSession) throw new Error("No active in-memory learner session.");
  const payload = await authRequest("token?grant_type=refresh_token", {
    refresh_token: currentSession.refreshToken,
  });
  currentSession = parseSession(payload);
  return { ...currentSession };
}

export function getLearnerSession(): LearnerSession | null {
  if (currentSession && currentSession.expiresAt <= Date.now()) currentSession = null;
  return currentSession ? { ...currentSession } : null;
}

export function clearLearnerSession(): void {
  currentSession = null;
}

export async function authenticatedFetch(input: string, init: RequestInit = {}): Promise<Response> {
  let session = getLearnerSession();
  if (!session) throw new Error("Sign in is required.");
  if (session.expiresAt - Date.now() < 60_000) session = await refreshLearnerSession();
  const headers = new Headers(init.headers);
  headers.set("apikey", SUPABASE_KEY);
  headers.set("Authorization", `Bearer ${session.accessToken}`);
  return fetch(input, { ...init, headers });
}

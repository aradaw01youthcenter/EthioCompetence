import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json(405, { error: "method_not_allowed" });

  const authorization = req.headers.get("Authorization") ?? "";
  const token = authorization.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) return json(401, { error: "authentication_required" });

  let payload: { section_id?: unknown; submission_id?: unknown; answers?: unknown };
  try { payload = await req.json(); } catch { return json(400, { error: "invalid_json" }); }

  const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  if (typeof payload.section_id !== "string" || !uuid.test(payload.section_id) ||
      typeof payload.submission_id !== "string" || !uuid.test(payload.submission_id) ||
      !payload.answers || typeof payload.answers !== "object" || Array.isArray(payload.answers)) {
    return json(400, { error: "invalid_submission_shape" });
  }

  const url = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !anonKey || !serviceKey) return json(500, { error: "server_configuration_error" });

  const authClient = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: userData, error: authError } = await authClient.auth.getUser(token);
  if (authError || !userData.user) return json(401, { error: "invalid_session" });

  const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await admin.rpc("submit_section_quiz_trusted", {
    p_user_id: userData.user.id,
    p_section_id: payload.section_id,
    p_submission_key: payload.submission_id,
    p_answers: payload.answers,
  });

  if (error) {
    if (error.message.includes("submission_rate_limit_exceeded")) return json(429, { error: "rate_limited" });
    if (error.code === "22023" || error.message.includes("question_not_available") ||
        error.message.includes("choice_not_in_question") || error.message.includes("section_not_available")) {
      return json(400, { error: "submission_rejected" });
    }
    // Do not expose database details or answer-key data to the client.
    console.error("Trusted quiz RPC failed", error.code);
    return json(500, { error: "grading_unavailable" });
  }

  return json(200, data);
});

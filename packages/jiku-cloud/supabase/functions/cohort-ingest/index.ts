// Supabase Edge Function: cohort-ingest
// Accepts anonymous CohortEvent payloads from all 9 apps & Jiku Sports.
// Deploy: supabase functions deploy cohort-ingest --no-verify-jwt

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

const VALID_BUCKETS = new Set(["d0", "d1", "d2_3", "d4_7", "d8_14", "d15_30", "d31_plus"]);

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

  if (req.method === "POST") {
    try {
      const payload = await req.json();
      const events = Array.isArray(payload) ? payload.slice(0, 50) : [payload];
      const rows = events
        .filter((e) => e && typeof e.appId === "string" && typeof e.event === "string" && e.cohort?.anonId)
        .map((e) => ({
          app_id: String(e.appId).slice(0, 48),
          event_name: String(e.event).slice(0, 64),
          anon_id: String(e.cohort.anonId).slice(0, 80),
          first_seen_day: String(e.cohort.firstSeenDay ?? new Date().toISOString().slice(0, 10)),
          days_since_install: Math.max(0, Math.round(Number(e.cohort.daysSinceInstall ?? 0))),
          retention_bucket: VALID_BUCKETS.has(e.cohort.retentionBucket) ? e.cohort.retentionBucket : "d0",
          session_count: Math.max(0, Math.round(Number(e.cohort.sessionCount ?? 0))),
          core_action_count: Math.max(0, Math.round(Number(e.cohort.coreActionCount ?? 0))),
          repeat_core_user: Boolean(e.cohort.repeatCoreUser),
          experiment_key: typeof e.props?.experiment_key === "string" ? e.props.experiment_key.slice(0, 64) : null,
          experiment_arm: typeof e.props?.experiment_arm === "string" ? e.props.experiment_arm.slice(0, 48) : null,
          props: typeof e.props === "object" && e.props ? e.props : {},
          recorded_at: typeof e.recordedAt === "string" ? e.recordedAt : new Date().toISOString(),
        }));

      if (rows.length === 0) {
        return Response.json({ error: "No valid events" }, { status: 400, headers: corsHeaders });
      }

      if (supabaseUrl && serviceKey) {
        const res = await fetch(`${supabaseUrl}/rest/v1/cohort_events`, {
          method: "POST",
          headers: {
            apikey: serviceKey,
            Authorization: `Bearer ${serviceKey}`,
            "Content-Type": "application/json",
            Prefer: "return=minimal",
          },
          body: JSON.stringify(rows),
        });
        if (!res.ok) {
          return Response.json({ error: "Storage error" }, { status: 502, headers: corsHeaders });
        }
      }

      return Response.json({ accepted: rows.length }, { status: 202, headers: corsHeaders });
    } catch {
      return Response.json({ error: "Invalid JSON" }, { status: 400, headers: corsHeaders });
    }
  }

  return Response.json({ ok: true, service: "jiku-cohort-ingest" }, { headers: corsHeaders });
});

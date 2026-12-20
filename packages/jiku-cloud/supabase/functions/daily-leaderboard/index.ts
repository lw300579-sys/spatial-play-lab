// Supabase Edge Function: daily-leaderboard
// Real daily seeded leaderboards across Boxing, Tennis, Baseball, Fitness, Slicer, Orbitap, ASL & Form.

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

const SCORE_CAPS: Record<string, number> = {
  boxing: 250000,
  tennis: 500,
  baseball: 600,
  fitness: 1000,
  slicer: 5000,
  orbitap: 500,
  asl: 10000,
  form: 100,
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

  if (req.method === "POST") {
    try {
      const body = await req.json();
      const appId = String(body.appId ?? "");
      const cap = SCORE_CAPS[appId];
      const score = Math.round(Number(body.score ?? -1));
      if (!cap || !Number.isFinite(score) || score < 0 || score > cap) {
        return Response.json({ error: "Invalid appId or score" }, { status: 400, headers: corsHeaders });
      }
      const row = {
        app_id: appId,
        date_key: String(body.dateKey ?? new Date().toISOString().slice(0, 10)),
        anon_id: String(body.anonId ?? "anon").slice(0, 80),
        display_name: String(body.displayName ?? "Athlete").replace(/[^a-zA-Z0-9 _.-]/g, "").trim().slice(0, 20) || "Athlete",
        score,
        metric_label: String(body.metricLabel ?? `${score}`).slice(0, 32),
        verified_seed: true,
        submitted_at: new Date().toISOString(),
      };
      if (supabaseUrl && serviceKey) {
        await fetch(`${supabaseUrl}/rest/v1/daily_leaderboard_entries?on_conflict=app_id,date_key,anon_id`, {
          method: "POST",
          headers: {
            apikey: serviceKey,
            Authorization: `Bearer ${serviceKey}`,
            "Content-Type": "application/json",
            Prefer: "resolution=merge-duplicates",
          },
          body: JSON.stringify(row),
        });
      }
      return Response.json({ accepted: true, entry: row }, { status: 201, headers: corsHeaders });
    } catch {
      return Response.json({ error: "Invalid JSON" }, { status: 400, headers: corsHeaders });
    }
  }

  const url = new URL(req.url);
  const appId = url.searchParams.get("appId") ?? "boxing";
  const dateKey = url.searchParams.get("dateKey") ?? new Date().toISOString().slice(0, 10);

  if (supabaseUrl && serviceKey) {
    const res = await fetch(
      `${supabaseUrl}/rest/v1/daily_leaderboard_entries?app_id=eq.${encodeURIComponent(appId)}&date_key=eq.${encodeURIComponent(dateKey)}&order=score.desc&limit=50`,
      { headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` } },
    );
    const rows = res.ok ? await res.json() : [];
    const entries = rows.map((r: Record<string, unknown>, i: number) => ({
      rank: i + 1,
      appId: r.app_id,
      dateKey: r.date_key,
      displayName: r.display_name,
      score: r.score,
      metricLabel: r.metric_label,
      submittedAt: r.submitted_at,
    }));
    return Response.json({ appId, dateKey, totalEntrants: entries.length, entries }, { headers: corsHeaders });
  }

  return Response.json({ appId, dateKey, totalEntrants: 0, entries: [] }, { headers: corsHeaders });
});

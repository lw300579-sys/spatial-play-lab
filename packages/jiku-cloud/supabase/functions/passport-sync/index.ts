// Supabase Edge Function: passport-sync
// Synchronizes cross-sport Jiku Movement Passports across web & iOS.

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

  if (req.method === "POST") {
    try {
      const body = await req.json();
      if (!body || typeof body.passportId !== "string" || !body.state) {
        return Response.json({ error: "Invalid passport payload" }, { status: 400, headers: corsHeaders });
      }
      if (supabaseUrl && serviceKey) {
        await fetch(`${supabaseUrl}/rest/v1/jiku_passports?on_conflict=passport_id`, {
          method: "POST",
          headers: {
            apikey: serviceKey,
            Authorization: `Bearer ${serviceKey}`,
            "Content-Type": "application/json",
            Prefer: "resolution=merge-duplicates",
          },
          body: JSON.stringify({
            passport_id: body.passportId.slice(0, 80),
            display_name: String(body.displayName ?? "Athlete").slice(0, 24),
            current_streak: Math.max(0, Math.round(Number(body.currentStreak ?? 0))),
            best_streak: Math.max(0, Math.round(Number(body.bestStreak ?? 0))),
            grace_shields: Math.max(0, Math.min(2, Math.round(Number(body.graceShields ?? 1)))),
            triathlon_rings_closed: Math.max(0, Math.round(Number(body.triathlonRingsClosed ?? 0))),
            athlete_index: Math.max(0, Math.min(99, Math.round(Number(body.athleteIndex ?? 0)))),
            state_json: body.state,
            updated_at: new Date().toISOString(),
          }),
        });
      }
      return Response.json({ synced: true, passportId: body.passportId }, { headers: corsHeaders });
    } catch {
      return Response.json({ error: "Invalid JSON" }, { status: 400, headers: corsHeaders });
    }
  }

  const passportId = new URL(req.url).searchParams.get("passportId");
  if (!passportId) return Response.json({ error: "Missing passportId" }, { status: 400, headers: corsHeaders });
  if (supabaseUrl && serviceKey) {
    const res = await fetch(
      `${supabaseUrl}/rest/v1/jiku_passports?passport_id=eq.${encodeURIComponent(passportId)}&limit=1`,
      { headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` } },
    );
    const rows = res.ok ? await res.json() : [];
    return Response.json({ passport: rows[0]?.state_json ?? null }, { headers: corsHeaders });
  }
  return Response.json({ passport: null }, { headers: corsHeaders });
});

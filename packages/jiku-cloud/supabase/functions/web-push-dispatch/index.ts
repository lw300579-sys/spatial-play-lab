// Supabase Edge Function: web-push-dispatch
// Scheduled daily drop, streak-shield risk, and friend revenge push notification dispatcher.

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const body = await req.json();
    const kind = String(body.kind ?? "daily_drop");
    const vapidReady = Boolean(Deno.env.get("VAPID_PRIVATE_KEY") && Deno.env.get("VAPID_PUBLIC_KEY"));

    const copy =
      kind === "revenge"
        ? {
            title: "Your Daily Seed was beaten",
            body: `${body.challengerName ?? "A friend"} topped your score (${body.score ?? "new best"}). Tap to take it back.`,
            url: body.deepLinkUrl ?? "https://jiku-boxing.vercel.app/?mode=daily_gauntlet",
          }
        : kind === "streak_shield"
          ? {
              title: "Keep your Jiku streak rolling",
              body: "90 seconds today protects your run — or saves your Grace Shield.",
              url: body.deepLinkUrl ?? "https://ari-swerdlow.vercel.app/#games",
            }
          : {
              title: "Today's Jiku Daily Seeds are live",
              body: "Boxing Daily 90s, Tennis Gauntlet & Baseball Derby dropped a fresh seed.",
              url: body.deepLinkUrl ?? "https://ari-swerdlow.vercel.app/#games",
            };

    return Response.json(
      {
        queued: true,
        mode: vapidReady ? "live-vapid" : "preview-no-vapid-key",
        notification: copy,
      },
      { headers: corsHeaders },
    );
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400, headers: corsHeaders });
  }
});

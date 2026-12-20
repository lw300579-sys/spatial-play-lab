import { fetchLeaderboard, submitLeaderboardEntry } from "@/lib/cloud-store";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Cache-Control": "no-store",
};

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: corsHeaders });
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const appId = (url.searchParams.get("appId") ?? "boxing").slice(0, 32);
  const dateKey = url.searchParams.get("dateKey") ?? new Date().toISOString().slice(0, 10);
  const data = await fetchLeaderboard(appId, dateKey);
  return Response.json(data, { headers: corsHeaders });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400, headers: corsHeaders });
  }
  const result = await submitLeaderboardEntry(body);
  if ("error" in result) {
    return Response.json({ error: result.error }, { status: result.status, headers: corsHeaders });
  }
  return Response.json(result.data, { status: 201, headers: corsHeaders });
}

import { getCohortSummary, ingestCohortEvents, normalizeCohortEvent } from "@/lib/cloud-store";

function corsHeadersFor(request: Request): Record<string, string> {
  const origin = request.headers.get("origin");
  return {
    "Access-Control-Allow-Origin": origin || "*",
    ...(origin ? { "Access-Control-Allow-Credentials": "true", Vary: "Origin" } : {}),
    "Access-Control-Allow-Headers": "content-type",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Cache-Control": "no-store",
  };
}

export async function OPTIONS(request: Request) {
  return new Response(null, { status: 204, headers: corsHeadersFor(request) });
}

export async function GET(request: Request) {
  const summary = await getCohortSummary();
  return Response.json(summary, { headers: corsHeadersFor(request) });
}

export async function POST(request: Request) {
  const corsHeaders = corsHeadersFor(request);
  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (contentLength > 64_000) {
    return Response.json({ error: "Payload too large" }, { status: 413, headers: corsHeaders });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400, headers: corsHeaders });
  }
  const items = Array.isArray(body) ? body.slice(0, 50) : [body];
  const valid = items.map(normalizeCohortEvent).filter((e): e is NonNullable<typeof e> => e !== null);
  if (valid.length === 0) {
    return Response.json({ error: "No valid cohort events" }, { status: 400, headers: corsHeaders });
  }
  const result = await ingestCohortEvents(valid);
  return Response.json(result, { status: 202, headers: corsHeaders });
}

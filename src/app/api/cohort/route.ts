import { getCohortSummary, ingestCohortEvents, normalizeCohortEvent } from "@/lib/cloud-store";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Cache-Control": "no-store",
};

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: corsHeaders });
}

export async function GET() {
  const summary = await getCohortSummary();
  return Response.json(summary, { headers: corsHeaders });
}

export async function POST(request: Request) {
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

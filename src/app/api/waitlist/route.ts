import { getWaitlistHealth, submitWaitlistSignup } from "@/lib/cloud-store";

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
  const health = await getWaitlistHealth();
  return Response.json(health, { headers: corsHeadersFor(request) });
}

export async function POST(request: Request) {
  const corsHeaders = corsHeadersFor(request);
  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (contentLength > 2_048) {
    return Response.json(
      { error: "Payload too large" },
      { status: 413, headers: corsHeaders },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400, headers: corsHeaders });
  }

  const result = await submitWaitlistSignup(body);
  if ("error" in result) {
    return Response.json(
      { error: result.error },
      { status: result.status, headers: corsHeaders },
    );
  }

  return Response.json(result.data, { status: 201, headers: corsHeaders });
}

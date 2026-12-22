import { submitWaitlistSignup } from "@/lib/cloud-store";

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
  return Response.json({ ok: true, service: "jiku-waitlist" }, { headers: corsHeaders });
}

export async function POST(request: Request) {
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

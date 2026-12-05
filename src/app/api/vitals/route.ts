const METRICS = new Set(["TTFB", "FCP", "LCP", "FID", "CLS", "INP"]);
const RATINGS = new Set(["good", "needs-improvement", "poor"]);
const NAVIGATION_TYPES = new Set(["navigate", "reload", "prerender", "back-forward", "back-forward-cache", "restore"]);

export async function POST(request: Request) {
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > 4_096) return new Response(null, { status: 413 });

  try {
    const value = (await request.json()) as Record<string, unknown>;
    const path = typeof value.path === "string" && value.path.startsWith("/") ? value.path.slice(0, 160) : null;
    const metric = {
      name: typeof value.name === "string" && METRICS.has(value.name) ? value.name : null,
      value: typeof value.value === "number" && Number.isFinite(value.value) && value.value >= 0 ? value.value : null,
      rating: typeof value.rating === "string" && RATINGS.has(value.rating) ? value.rating : null,
      navigationType:
        typeof value.navigationType === "string" && NAVIGATION_TYPES.has(value.navigationType)
          ? value.navigationType
          : null,
      path,
    };

    if (Object.values(metric).some((item) => item === null)) {
      return Response.json({ error: "invalid metric" }, { status: 400 });
    }

    console.info("web-vital", metric);
    return new Response(null, { status: 204 });
  } catch {
    return Response.json({ error: "invalid JSON" }, { status: 400 });
  }
}

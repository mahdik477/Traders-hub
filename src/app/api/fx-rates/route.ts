import { getFxRates } from "@/lib/fx-rates";

export const dynamic = "force-dynamic";

export async function GET() {
  const body = await getFxRates();
  if (!body) return Response.json({ error: "rates unavailable" }, { status: 503 });
  return Response.json(body, {
    headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=900" },
  });
}

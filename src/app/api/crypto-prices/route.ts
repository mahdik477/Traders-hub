import { getCryptoPrices } from "@/lib/crypto-quotes";
import type { CryptoPricePayload } from "@/lib/crypto-quote-types";

export const dynamic = "force-dynamic";

const EMPTY: CryptoPricePayload = {
  source: "none",
  updatedAt: null,
  quotes: {},
  movers: [],
  moversScope: "listed",
  delayed: true,
};

export async function GET() {
  try {
    const body = await getCryptoPrices();
    const failed = body.source === "none";
    return Response.json(body, {
      headers: {
        "Cache-Control": failed
          ? "no-store"
          : "public, s-maxage=45, max-age=30, stale-while-revalidate=120",
      },
    });
  } catch {
    return Response.json(EMPTY, { headers: { "Cache-Control": "no-store" } });
  }
}

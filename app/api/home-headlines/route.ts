import type { NextRequest } from "next/server";
import { fetchHomeHeadlines } from "@/lib/api/news-server";
import { isLocale } from "@/lib/i18n";
import { isRegion } from "@/lib/stores/region";

export async function GET(request: NextRequest) {
  const locale = request.nextUrl.searchParams.get("locale");
  const region = request.nextUrl.searchParams.get("region");
  if (!locale || !isLocale(locale) || !isRegion(region)) return new Response(null, { status: 400 });

  const headlines = await fetchHomeHeadlines(locale, region);
  if (!headlines) return new Response(null, { status: 503 });
  return Response.json(headlines);
}

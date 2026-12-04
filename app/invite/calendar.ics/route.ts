import { NextRequest, NextResponse } from "next/server";
import { buildIcsContent } from "@/lib/calendar";

export async function GET(request: NextRequest) {
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || request.nextUrl.origin;
  const ics = buildIcsContent(siteUrl);

  return new NextResponse(ics, {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="MOSOPE27.ics"',
      "Cache-Control": "public, max-age=3600",
    },
  });
}

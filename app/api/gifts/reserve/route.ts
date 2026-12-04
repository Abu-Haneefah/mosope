import { NextRequest, NextResponse } from "next/server";
import {
  createPublicClient,
  isSupabasePublicConfigured,
} from "@/lib/supabase/public";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { giftReserveSchema } from "@/lib/schemas";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(request: NextRequest) {
  const ip = getClientIp(request.headers);
  const rl = checkRateLimit(`reserve:${ip}`, 12, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a few minutes and try again." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
    );
  }

  if (!isSupabasePublicConfigured()) {
    return NextResponse.json(
      { error: "Gift registry database is not configured yet." },
      { status: 503 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  if (String(body.website || "").trim()) {
    return NextResponse.json({ ok: true });
  }

  const itemId = String(body.itemId || "").trim();
  if (!UUID_RE.test(itemId)) {
    return NextResponse.json({ error: "Invalid gift item." }, { status: 400 });
  }

  const parsed = giftReserveSchema.safeParse({
    giverName: String(body.giverName || ""),
    giverPhone: String(body.giverPhone || ""),
    giverEmail: String(body.giverEmail || ""),
    deliveryMethod: body.deliveryMethod === "deliver" ? "deliver" : "bring",
    note: String(body.note || ""),
    website: String(body.website || ""),
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid reservation details." },
      { status: 400 }
    );
  }

  const supabase = createPublicClient();

  const { data: reservationId, error: rpcError } = await supabase.rpc(
    "reserve_gift_item",
    {
      p_item_id: itemId,
      p_giver_name: parsed.data.giverName,
      p_giver_phone: parsed.data.giverPhone,
      p_giver_email: parsed.data.giverEmail || null,
      p_delivery_method: parsed.data.deliveryMethod,
      p_note: parsed.data.note || null,
    }
  );

  if (rpcError) {
    if (rpcError.message.includes("ITEM_UNAVAILABLE")) {
      return NextResponse.json(
        { error: "Sorry, someone just reserved this." },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: "Could not reserve this gift right now. Please try again." },
      { status: 500 }
    );
  }

  return NextResponse.json(
    { ok: true, id: reservationId },
    { status: 201 }
  );
}

import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";

export async function POST(request: NextRequest) {
  const session = await requireAdminApi();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const action = String(body.action || "");
  const id = String(body.id || "");
  if (!id) {
    return NextResponse.json({ error: "Missing record id" }, { status: 400 });
  }

  const { supabase } = session;

  switch (action) {
    case "confirm_cash": {
      const { error } = await supabase
        .from("cash_gifts")
        .update({
          status: "confirmed",
          confirmed_at: new Date().toISOString(),
        })
        .eq("id", id);
      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }
      return NextResponse.json({ ok: true });
    }

    case "toggle_cash_thanked": {
      const thanked = Boolean(body.thanked);
      const { error } = await supabase
        .from("cash_gifts")
        .update({ thanked })
        .eq("id", id);
      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }
      return NextResponse.json({ ok: true });
    }

    case "save_cash_note": {
      const note = String(body.note || "").trim();
      const { error } = await supabase
        .from("cash_gifts")
        .update({ admin_note: note || null })
        .eq("id", id);
      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }
      return NextResponse.json({ ok: true });
    }

    case "mark_pledge_received": {
      const { error } = await supabase.rpc("mark_pledge_received", {
        p_reservation_id: id,
      });
      if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }
      return NextResponse.json({ ok: true });
    }

    case "cancel_pledge": {
      const { error } = await supabase.rpc("cancel_gift_pledge", {
        p_reservation_id: id,
      });
      if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }
      return NextResponse.json({ ok: true });
    }

    case "toggle_pledge_thanked": {
      const thanked = Boolean(body.thanked);
      const { error } = await supabase
        .from("gift_reservations")
        .update({ thanked })
        .eq("id", id);
      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }
      return NextResponse.json({ ok: true });
    }

    case "save_pledge_note": {
      const note = String(body.note || "").trim();
      const { error } = await supabase
        .from("gift_reservations")
        .update({ admin_note: note || null })
        .eq("id", id);
      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }
      return NextResponse.json({ ok: true });
    }

    default:
      return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  }
}

import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { giftCategorySchema } from "@/lib/schemas";

export async function POST(request: NextRequest) {
  const session = await requireAdminApi();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = giftCategorySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid category name." },
      { status: 400 }
    );
  }

  const { supabase } = session;

  const { data: existing } = await supabase
    .from("gift_categories")
    .select("id, name")
    .ilike("name", parsed.data.name)
    .limit(1);

  if (existing && existing.length > 0) {
    return NextResponse.json(
      { error: `Category "${existing[0].name}" already exists.` },
      { status: 409 }
    );
  }

  const { data: created, error } = await supabase
    .from("gift_categories")
    .insert({ name: parsed.data.name })
    .select("id, name, created_at")
    .single();

  if (error || !created) {
    return NextResponse.json(
      { error: error?.message || "Could not create category." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true, category: created }, { status: 201 });
}

export async function DELETE(request: NextRequest) {
  const session = await requireAdminApi();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const id = request.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing category id." }, { status: 400 });
  }

  const { supabase } = session;
  const { error } = await supabase
    .from("gift_categories")
    .delete()
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

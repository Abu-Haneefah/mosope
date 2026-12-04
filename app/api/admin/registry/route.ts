import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { registryItemSchema } from "@/lib/schemas";

const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export async function POST(request: NextRequest) {
  const session = await requireAdminApi();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { supabase } = session;
  const contentType = request.headers.get("content-type") || "";

  if (contentType.includes("application/json")) {
    const body = await request.json();
    if (body.action === "release" && body.itemId) {
      const { error } = await supabase.rpc("release_item_reservation", {
        p_item_id: String(body.itemId),
      });
      if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }
      return NextResponse.json({ ok: true });
    }
    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  }

  const formData = await request.formData();
  const id = String(formData.get("id") || "").trim();
  const existingImageUrl = String(formData.get("imageUrl") || "").trim();
  const imageFile = formData.get("image");

  const parsed = registryItemSchema.safeParse({
    title: String(formData.get("title") || ""),
    description: String(formData.get("description") || ""),
    category: String(formData.get("category") || "Others"),
    priceEstimate: String(formData.get("priceEstimate") || ""),
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid item details." },
      { status: 400 }
    );
  }

  const priceEstimate = parsed.data.priceEstimate
    ? Number(parsed.data.priceEstimate)
    : null;

  let finalImageUrl: string | null = existingImageUrl || null;

  if (imageFile instanceof File && imageFile.size > 0) {
    if (imageFile.size > MAX_IMAGE_BYTES) {
      return NextResponse.json(
        { error: "Gift image must be 5 MB or smaller." },
        { status: 400 }
      );
    }
    if (!ALLOWED_IMAGE_TYPES.has(imageFile.type)) {
      return NextResponse.json(
        { error: "Image must be JPG, PNG, or WebP." },
        { status: 400 }
      );
    }

    const ext = imageFile.type.split("/")[1] || "jpg";
    const filePath = `items/${Date.now()}-${crypto.randomUUID()}.${ext}`;
    const buffer = Buffer.from(await imageFile.arrayBuffer());
    const { error: uploadError } = await supabase.storage
      .from("gift-images")
      .upload(filePath, buffer, {
        contentType: imageFile.type,
        upsert: false,
      });

    if (uploadError) {
      return NextResponse.json(
        { error: "Failed to upload gift image." },
        { status: 500 }
      );
    }

    const { data: pub } = supabase.storage
      .from("gift-images")
      .getPublicUrl(filePath);
    finalImageUrl = pub.publicUrl;
  }

  if (id) {
    const { error } = await supabase
      .from("gift_items")
      .update({
        title: parsed.data.title,
        description: parsed.data.description || null,
        category: parsed.data.category,
        price_estimate: priceEstimate,
        image_url: finalImageUrl,
      })
      .eq("id", id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ ok: true });
  }

  const { error } = await supabase.from("gift_items").insert({
    title: parsed.data.title,
    description: parsed.data.description || null,
    category: parsed.data.category,
    price_estimate: priceEstimate,
    image_url: finalImageUrl,
    status: "available",
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true }, { status: 201 });
}

export async function DELETE(request: NextRequest) {
  const session = await requireAdminApi();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const id = request.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing item id" }, { status: 400 });
  }

  const { supabase } = session;
  const { error } = await supabase.from("gift_items").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}

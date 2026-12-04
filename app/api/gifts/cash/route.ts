import { NextRequest, NextResponse } from "next/server";
import {
  createPublicClient,
  isSupabasePublicConfigured,
} from "@/lib/supabase/public";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { cashGiftSchema } from "@/lib/schemas";

const ALLOWED_PROOF_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
]);
const MAX_PROOF_BYTES = 5 * 1024 * 1024;

export async function POST(request: NextRequest) {
  const ip = getClientIp(request.headers);
  const rl = checkRateLimit(`cash:${ip}`, 10, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many submissions. Please wait a few minutes and try again." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
    );
  }

  if (!isSupabasePublicConfigured()) {
    return NextResponse.json(
      { error: "Gift database is not configured yet." },
      { status: 503 }
    );
  }

  let rawInput: Record<string, string> = {};
  let proofFile: File | null = null;

  const contentType = request.headers.get("content-type") || "";
  try {
    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      rawInput = {
        giverName: String(formData.get("giverName") || ""),
        giverPhone: String(formData.get("giverPhone") || ""),
        giverEmail: String(formData.get("giverEmail") || ""),
        amount: String(formData.get("amount") || ""),
        message: String(formData.get("message") || ""),
        website: String(formData.get("website") || ""),
      };
      const fileEntry = formData.get("proof");
      if (fileEntry instanceof File && fileEntry.size > 0) {
        proofFile = fileEntry;
      }
    } else {
      const body = await request.json();
      rawInput = {
        giverName: String(body.giverName || ""),
        giverPhone: String(body.giverPhone || ""),
        giverEmail: String(body.giverEmail || ""),
        amount: String(body.amount || ""),
        message: String(body.message || ""),
        website: String(body.website || ""),
      };
    }
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }

  if (rawInput.website.trim()) {
    return NextResponse.json({ ok: true });
  }

  const parsed = cashGiftSchema.safeParse(rawInput);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid gift details." },
      { status: 400 }
    );
  }

  const supabase = createPublicClient();
  let proofPath: string | null = null;

  if (proofFile) {
    if (proofFile.size > MAX_PROOF_BYTES) {
      return NextResponse.json(
        { error: "Payment proof must be 5 MB or smaller." },
        { status: 400 }
      );
    }
    if (!ALLOWED_PROOF_TYPES.has(proofFile.type)) {
      return NextResponse.json(
        { error: "Payment proof must be a JPG, PNG, WebP, or PDF file." },
        { status: 400 }
      );
    }

    const ext =
      proofFile.type === "application/pdf"
        ? "pdf"
        : proofFile.type.split("/")[1] || "jpg";
    const filePath = `proofs/${Date.now()}-${crypto.randomUUID()}.${ext}`;
    const arrayBuffer = await proofFile.arrayBuffer();

    const { error: uploadError } = await supabase.storage
      .from("payment-proofs")
      .upload(filePath, Buffer.from(arrayBuffer), {
        contentType: proofFile.type,
        upsert: false,
      });

    if (uploadError) {
      return NextResponse.json(
        { error: "Could not upload payment proof. Please try again." },
        { status: 500 }
      );
    }

    proofPath = filePath;
  }

  const { error: insertError } = await supabase.from("cash_gifts").insert({
    giver_name: parsed.data.giverName,
    giver_phone: parsed.data.giverPhone,
    giver_email: parsed.data.giverEmail || null,
    amount: Number(parsed.data.amount),
    message: parsed.data.message || null,
    proof_url: proofPath,
    status: "pending",
  });

  if (insertError) {
    return NextResponse.json(
      { error: "Could not save your cash gift details. Please try again." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true }, { status: 201 });
}

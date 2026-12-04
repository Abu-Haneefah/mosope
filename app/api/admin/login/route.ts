import { NextRequest, NextResponse } from "next/server";
import {
  ACCESS_COOKIE_NAME,
  REFRESH_COOKIE_NAME,
} from "@/lib/admin-auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { adminLoginSchema } from "@/lib/schemas";
import {
  createPublicClient,
  isSupabasePublicConfigured,
} from "@/lib/supabase/public";
import { createAuthenticatedClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const ip = getClientIp(request.headers);
  const rl = checkRateLimit(`admin-login:${ip}`, 8, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many login attempts. Please wait a few minutes." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
    );
  }

  if (!isSupabasePublicConfigured()) {
    return NextResponse.json(
      { error: "Supabase environment variables are not configured." },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const parsed = adminLoginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid credentials." },
      { status: 400 }
    );
  }

  const publicClient = createPublicClient();
  const { data, error } = await publicClient.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.session || !data.user) {
    return NextResponse.json(
      { error: "Invalid email or password." },
      { status: 401 }
    );
  }

  const authedClient = createAuthenticatedClient(data.session.access_token);
  const { data: profile } = await authedClient
    .from("profiles")
    .select("role")
    .eq("id", data.user.id)
    .single();

  if (profile?.role !== "superadmin") {
    return NextResponse.json(
      { error: "This account has not been promoted to superadmin." },
      { status: 403 }
    );
  }

  const response = NextResponse.json({ ok: true });
  const cookieOpts = {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  };

  response.cookies.set(
    ACCESS_COOKIE_NAME,
    data.session.access_token,
    cookieOpts
  );
  response.cookies.set(
    REFRESH_COOKIE_NAME,
    data.session.refresh_token,
    cookieOpts
  );

  return response;
}

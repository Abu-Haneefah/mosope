import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createPublicClient, isSupabasePublicConfigured } from "./supabase/public";
import { createAuthenticatedClient } from "./supabase/server";

export const ACCESS_COOKIE_NAME = "mosope_sb_access";
export const REFRESH_COOKIE_NAME = "mosope_sb_refresh";

export async function getSuperadminClient() {
  if (!isSupabasePublicConfigured()) return null;

  const cookieStore = await cookies();
  let accessToken = cookieStore.get(ACCESS_COOKIE_NAME)?.value;
  const refreshToken = cookieStore.get(REFRESH_COOKIE_NAME)?.value;

  if (!accessToken && !refreshToken) return null;

  const publicClient = createPublicClient();

  if (accessToken) {
    const { data, error } = await publicClient.auth.getUser(accessToken);
    if (!error && data.user) {
      const authedClient = createAuthenticatedClient(accessToken);
      const { data: profile } = await authedClient
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .single();

      if (profile?.role === "superadmin") {
        return { supabase: authedClient, user: data.user };
      }
      return null;
    }
  }

  if (refreshToken) {
    const { data, error } = await publicClient.auth.refreshSession({
      refresh_token: refreshToken,
    });
    if (!error && data.session?.access_token && data.user) {
      accessToken = data.session.access_token;
      const authedClient = createAuthenticatedClient(accessToken);
      const { data: profile } = await authedClient
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .single();

      if (profile?.role === "superadmin") {
        return { supabase: authedClient, user: data.user };
      }
    }
  }

  return null;
}

export async function requireAdminPage() {
  const session = await getSuperadminClient();
  if (!session) {
    redirect("/admin/login");
  }
  return session;
}

export async function requireAdminApi() {
  return getSuperadminClient();
}

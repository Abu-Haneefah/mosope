import { Suspense } from "react";
import { requireAdminPage } from "@/lib/admin-auth";
import { isSupabaseConfigured } from "@/lib/supabase/server";
import type { CashGift, GiftItem, GiftReservation } from "@/lib/types";
import { formatNaira } from "@/lib/utils";
import { AdminNav } from "@/components/admin/AdminNav";
import { OverviewClient } from "@/components/admin/OverviewClient";
import { HeartLoader } from "@/components/HeartLoader";

async function AdminOverviewContent() {
  const { supabase } = await requireAdminPage();
  const configured = isSupabaseConfigured();

  const [cashRes, pledgesRes, itemsRes] = await Promise.all([
    supabase
      .from("cash_gifts")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase
      .from("gift_reservations")
      .select(
        "*, gift_items(id, title, image_url, category, price_estimate, status)"
      )
      .order("created_at", { ascending: false }),
    supabase.from("gift_items").select("*"),
  ]);

  const cash = (cashRes.data as CashGift[]) || [];
  const pledges = (pledgesRes.data as GiftReservation[]) || [];
  const items = (itemsRes.data as GiftItem[]) || [];

  const confirmedCash = cash.filter((c) => c.status === "confirmed");
  const pendingCashRaw = cash.filter((c) => c.status === "pending");

  const pendingCash = await Promise.all(
    pendingCashRaw.map(async (c) => {
      if (!c.proof_url) return { ...c, proofSignedUrl: null };
      const { data: signed } = await supabase.storage
        .from("payment-proofs")
        .createSignedUrl(c.proof_url, 60 * 60);
      return { ...c, proofSignedUrl: signed?.signedUrl ?? null };
    })
  );

  const promisedPledges = pledges.filter((p) => p.status === "promised");

  const recentActivity = [
    ...cash.map((c) => ({
      id: c.id,
      kind: "cash" as const,
      giverName: c.giver_name,
      giverPhone: c.giver_phone,
      detail: formatNaira(c.amount),
      subDetail: c.proof_url ? "Cash transfer · Proof attached" : "Cash transfer",
      status: c.status,
      thanked: c.thanked,
      createdAt: c.created_at,
    })),
    ...pledges.map((p) => ({
      id: p.id,
      kind: "physical" as const,
      giverName: p.giver_name,
      giverPhone: p.giver_phone,
      detail: p.gift_items?.title || "Physical gift",
      subDetail:
        p.delivery_method === "bring" ? "Bring on the day" : "Deliver",
      status: p.status,
      thanked: p.thanked,
      createdAt: p.created_at,
    })),
  ]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 10);

  return (
    <AdminNav
      counts={{
        cashPending: pendingCashRaw.length,
        pledgesPromised: promisedPledges.length,
        registryTotal: items.length,
      }}
    >
      <OverviewClient
        configured={configured}
        stats={{
          cashConfirmedTotal: confirmedCash.reduce(
            (sum, c) => sum + Number(c.amount || 0),
            0
          ),
          cashConfirmedCount: confirmedCash.length,
          cashPendingTotal: pendingCashRaw.reduce(
            (sum, c) => sum + Number(c.amount || 0),
            0
          ),
          cashPendingCount: pendingCashRaw.length,
          cashCount: cash.length,
          cashThankedCount: cash.filter((c) => c.thanked).length,
          pledgesPromised: promisedPledges.length,
          pledgesBring: promisedPledges.filter(
            (p) => p.delivery_method === "bring"
          ).length,
          pledgesDeliver: promisedPledges.filter(
            (p) => p.delivery_method === "deliver"
          ).length,
          pledgesReceived: pledges.filter((p) => p.status === "received").length,
          itemsAvailable: items.filter((i) => i.status === "available").length,
          itemsTotal: items.length,
        }}
        pendingCash={pendingCash}
        recentActivity={recentActivity}
      />
    </AdminNav>
  );
}

export default function AdminOverviewPage() {
  return (
    <Suspense fallback={<HeartLoader label="Loading dashboard..." />}>
      <AdminOverviewContent />
    </Suspense>
  );
}

import { Suspense } from "react";
import { requireAdminPage } from "@/lib/admin-auth";
import type { CashGift } from "@/lib/types";
import { AdminNav } from "@/components/admin/AdminNav";
import { CashTableClient } from "@/components/admin/CashTableClient";
import { HeartLoader } from "@/components/HeartLoader";

async function AdminCashContent() {
  const { supabase } = await requireAdminPage();
  const { data } = await supabase
    .from("cash_gifts")
    .select("*")
    .order("created_at", { ascending: false });

  const list = (data as CashGift[]) || [];
  const rows: Array<CashGift & { proofSignedUrl?: string | null }> =
    await Promise.all(
      list.map(async (item) => {
        if (!item.proof_url) return { ...item, proofSignedUrl: null };
        const { data: signed } = await supabase.storage
          .from("payment-proofs")
          .createSignedUrl(item.proof_url, 60 * 60);
        return { ...item, proofSignedUrl: signed?.signedUrl ?? null };
      })
    );

  return (
    <AdminNav
      counts={{
        cashPending: list.filter((c) => c.status === "pending").length,
      }}
    >
      <CashTableClient rows={rows} />
    </AdminNav>
  );
}

export default function AdminCashPage() {
  return (
    <Suspense fallback={<HeartLoader label="Loading cash gifts..." />}>
      <AdminCashContent />
    </Suspense>
  );
}

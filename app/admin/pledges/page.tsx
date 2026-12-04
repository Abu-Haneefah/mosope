import { Suspense } from "react";
import { requireAdminPage } from "@/lib/admin-auth";
import type { GiftReservation } from "@/lib/types";
import { AdminNav } from "@/components/admin/AdminNav";
import { PledgesTableClient } from "@/components/admin/PledgesTableClient";
import { HeartLoader } from "@/components/HeartLoader";

async function AdminPledgesContent() {
  const { supabase } = await requireAdminPage();
  const { data } = await supabase
    .from("gift_reservations")
    .select("*, gift_items(id, title, image_url, category, price_estimate, status)")
    .order("created_at", { ascending: false });
  const rows = (data as GiftReservation[]) || [];

  return (
    <AdminNav
      counts={{
        pledgesPromised: rows.filter((r) => r.status === "promised").length,
      }}
    >
      <PledgesTableClient rows={rows} />
    </AdminNav>
  );
}

export default function AdminPledgesPage() {
  return (
    <Suspense fallback={<HeartLoader label="Loading physical pledges..." />}>
      <AdminPledgesContent />
    </Suspense>
  );
}

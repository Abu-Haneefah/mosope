import { Suspense } from "react";
import { requireAdminPage } from "@/lib/admin-auth";
import type { GiftCategory, GiftItem, GiftReservation } from "@/lib/types";
import { AdminNav } from "@/components/admin/AdminNav";
import {
  RegistryClient,
  type RegistryAdminItem,
} from "@/components/admin/RegistryClient";
import { HeartLoader } from "@/components/HeartLoader";

async function AdminRegistryContent() {
  const { supabase } = await requireAdminPage();

  const [{ data: rawItems }, { data: rawReservations }, { data: rawCategories }] =
    await Promise.all([
      supabase
        .from("gift_items")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("gift_reservations")
        .select("id, item_id, giver_name, giver_phone, status")
        .in("status", ["promised", "received"]),
      supabase
        .from("gift_categories")
        .select("id, name, created_at")
        .order("created_at", { ascending: true }),
    ]);

  const resMap = new Map<
    string,
    { id: string; giver_name: string; giver_phone: string }
  >();
  for (const r of (rawReservations as Pick<
    GiftReservation,
    "id" | "item_id" | "giver_name" | "giver_phone" | "status"
  >[]) || []) {
    resMap.set(r.item_id, {
      id: r.id,
      giver_name: r.giver_name,
      giver_phone: r.giver_phone,
    });
  }

  const items: RegistryAdminItem[] = ((rawItems as GiftItem[]) || []).map(
    (item) => ({
      ...item,
      reservedBy: resMap.get(item.id) || null,
    })
  );

  const categories = (rawCategories as GiftCategory[]) || [];

  return (
    <AdminNav counts={{ registryTotal: items.length }}>
      <RegistryClient items={items} initialCategories={categories} />
    </AdminNav>
  );
}

export default function AdminRegistryPage() {
  return (
    <Suspense fallback={<HeartLoader label="Loading registry..." />}>
      <AdminRegistryContent />
    </Suspense>
  );
}

import { Suspense } from "react";
import { connection } from "next/server";
import {
  createPublicClient,
  isSupabasePublicConfigured,
} from "@/lib/supabase/public";
import type { GiftCategory, GiftItem } from "@/lib/types";
import { GiftsClient } from "@/components/gifts/GiftsClient";
import { HeartLoader } from "@/components/HeartLoader";

async function GiftsContent() {
  await connection();
  const configured = isSupabasePublicConfigured();
  let items: GiftItem[] = [];
  let categories: GiftCategory[] = [];

  if (configured) {
    try {
      const supabase = createPublicClient();
      const [itemsRes, categoriesRes] = await Promise.all([
        supabase
          .from("gift_items")
          .select(
            "id, title, description, image_url, category, price_estimate, status, created_at"
          )
          .order("created_at", { ascending: true }),
        supabase
          .from("gift_categories")
          .select("id, name, created_at")
          .order("created_at", { ascending: true }),
      ]);
      items = (itemsRes.data as GiftItem[]) || [];
      categories = (categoriesRes.data as GiftCategory[]) || [];
    } catch {
      items = [];
      categories = [];
    }
  }

  return (
    <GiftsClient
      initialItems={items}
      initialCategories={categories}
      configured={configured}
    />
  );
}

export default function GiftsPage() {
  return (
    <main
      style={{ background: "var(--grad-section)" }}
      className="min-h-screen flex-1"
    >
      <Suspense fallback={<HeartLoader label="Loading gifts..." />}>
        <GiftsContent />
      </Suspense>
    </main>
  );
}

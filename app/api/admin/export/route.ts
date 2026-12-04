import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import type { CashGift, GiftReservation } from "@/lib/types";
import { formatLagosDate } from "@/lib/utils";

function sanitizeCsvCell(
  raw: string | number | boolean | null | undefined
): string {
  if (raw === null || raw === undefined) return "";
  let str = String(raw);
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function toCsvRow(
  cells: Array<string | number | boolean | null | undefined>
): string {
  return cells.map(sanitizeCsvCell).join(",");
}

function todayLagosDate(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export async function GET(request: NextRequest) {
  const session = await requireAdminApi();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const params = request.nextUrl.searchParams;
  const exportType = (params.get("type") || "all") as
    | "all"
    | "cash"
    | "physical";
  const q = (params.get("q") || "").trim().toLowerCase();
  const statusFilter = params.get("status") || "all";
  const deliveryFilter = params.get("delivery") || "all";
  const thankedFilter = params.get("thanked") || "all";
  const fromDate = params.get("from") || "";
  const toDate = params.get("to") || "";

  const { supabase } = session;

  let cashRows: Array<CashGift & { proofSignedUrl: string }> = [];
  let pledgeRows: GiftReservation[] = [];

  if (exportType === "all" || exportType === "cash") {
    const { data } = await supabase
      .from("cash_gifts")
      .select("*")
      .order("created_at", { ascending: false });

    const filteredCash = ((data as CashGift[]) || []).filter((r) => {
      if (q) {
        const hay =
          `${r.giver_name} ${r.giver_phone} ${r.giver_email || ""} ${r.message || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (statusFilter !== "all" && r.status !== statusFilter) return false;
      if (thankedFilter === "yes" && !r.thanked) return false;
      if (thankedFilter === "no" && r.thanked) return false;
      const day = formatLagosDate(r.created_at).slice(0, 10);
      if (fromDate && day < fromDate) return false;
      if (toDate && day > toDate) return false;
      return true;
    });

    cashRows = await Promise.all(
      filteredCash.map(async (r) => {
        let proofSignedUrl = "";
        if (r.proof_url) {
          const { data: signed } = await supabase.storage
            .from("payment-proofs")
            .createSignedUrl(r.proof_url, 60 * 60 * 24 * 7);
          proofSignedUrl = signed?.signedUrl ?? "";
        }
        return { ...r, proofSignedUrl };
      })
    );
  }

  if (exportType === "all" || exportType === "physical") {
    const { data } = await supabase
      .from("gift_reservations")
      .select(
        "*, gift_items(id, title, image_url, category, price_estimate, status)"
      )
      .order("created_at", { ascending: false });

    pledgeRows = ((data as GiftReservation[]) || []).filter((r) => {
      if (q) {
        const hay =
          `${r.giver_name} ${r.giver_phone} ${r.gift_items?.title || ""} ${r.note || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (statusFilter !== "all" && r.status !== statusFilter) return false;
      if (deliveryFilter !== "all" && r.delivery_method !== deliveryFilter)
        return false;
      if (thankedFilter === "yes" && !r.thanked) return false;
      if (thankedFilter === "no" && r.thanked) return false;
      const day = formatLagosDate(r.created_at).slice(0, 10);
      if (fromDate && day < fromDate) return false;
      if (toDate && day > toDate) return false;
      return true;
    });
  }

  const lines: string[] = [];
  const today = todayLagosDate();
  let filename = `MOSOPE27-all-gifts-${today}.csv`;

  if (exportType === "cash") {
    filename = `MOSOPE27-cash-gifts-${today}.csv`;
    lines.push(
      toCsvRow([
        "Type",
        "Date",
        "Giver Name",
        "Phone",
        "Email",
        "Amount (NGN)",
        "Status",
        "Thanked",
        "Message / Note",
        "Admin Note",
        "Proof Link",
      ])
    );
    for (const c of cashRows) {
      lines.push(
        toCsvRow([
          "Cash",
          formatLagosDate(c.created_at),
          c.giver_name,
          c.giver_phone,
          c.giver_email || "",
          Number(c.amount),
          c.status,
          c.thanked ? "Yes" : "No",
          c.message || "",
          c.admin_note || "",
          c.proofSignedUrl,
        ])
      );
    }
  } else if (exportType === "physical") {
    filename = `MOSOPE27-physical-gifts-${today}.csv`;
    lines.push(
      toCsvRow([
        "Type",
        "Date",
        "Giver Name",
        "Phone",
        "Email",
        "Gift / Item",
        "Delivery Method",
        "Status",
        "Thanked",
        "Message / Note",
        "Admin Note",
      ])
    );
    for (const p of pledgeRows) {
      lines.push(
        toCsvRow([
          "Physical",
          formatLagosDate(p.created_at),
          p.giver_name,
          p.giver_phone,
          p.giver_email || "",
          p.gift_items?.title || "",
          p.delivery_method === "bring" ? "Bring on the day" : "Deliver",
          p.status,
          p.thanked ? "Yes" : "No",
          p.note || "",
          p.admin_note || "",
        ])
      );
    }
  } else {
    lines.push(
      toCsvRow([
        "Type",
        "Date",
        "Giver Name",
        "Phone",
        "Email",
        "Gift / Item",
        "Amount (NGN)",
        "Delivery Method",
        "Status",
        "Thanked",
        "Message / Note",
        "Admin Note",
        "Proof Link",
      ])
    );

    const combined = [
      ...cashRows.map((c) => ({
        sortKey: c.created_at,
        row: [
          "Cash",
          formatLagosDate(c.created_at),
          c.giver_name,
          c.giver_phone,
          c.giver_email || "",
          "",
          Number(c.amount),
          "",
          c.status,
          c.thanked ? "Yes" : "No",
          c.message || "",
          c.admin_note || "",
          c.proofSignedUrl,
        ],
      })),
      ...pledgeRows.map((p) => ({
        sortKey: p.created_at,
        row: [
          "Physical",
          formatLagosDate(p.created_at),
          p.giver_name,
          p.giver_phone,
          p.giver_email || "",
          p.gift_items?.title || "",
          "",
          p.delivery_method === "bring" ? "Bring on the day" : "Deliver",
          p.status,
          p.thanked ? "Yes" : "No",
          p.note || "",
          p.admin_note || "",
          "",
        ],
      })),
    ].sort((a, b) => b.sortKey.localeCompare(a.sortKey));

    for (const entry of combined) {
      lines.push(toCsvRow(entry.row));
    }
  }

  const csvBody = "\uFEFF" + lines.join("\r\n") + "\r\n";

  return new NextResponse(csvBody, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}

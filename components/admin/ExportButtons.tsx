"use client";

import { useState } from "react";
import { ConfirmModal } from "@/components/ConfirmModal";

export type ExportScope = "all" | "cash" | "physical";

export function ExportButtons({
  filterQuery,
  hasActiveFilters = false,
  defaultScope = "all",
}: {
  filterQuery?: string;
  hasActiveFilters?: boolean;
  defaultScope?: ExportScope;
}) {
  const [exportAllOverride, setExportAllOverride] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [pendingScope, setPendingScope] = useState<ExportScope | null>(null);

  const buildHref = (type: ExportScope) => {
    const params = new URLSearchParams(
      !exportAllOverride && filterQuery ? filterQuery : ""
    );
    params.set("type", type);
    return `/api/admin/export?${params.toString()}`;
  };

  const handleDownload = (type: ExportScope) => {
    const url = buildHref(type);
    const a = document.createElement("a");
    a.href = url;
    a.download = "";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setPendingScope(null);
    setToast("Export ready.");
    setTimeout(() => setToast(null), 4000);
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => setPendingScope("all")}
          style={
            defaultScope === "all"
              ? { background: "var(--grad-button)" }
              : undefined
          }
          className={`cursor-pointer rounded-full px-4 py-2 font-sans text-[12px] font-semibold tracking-wider uppercase transition-transform hover:-translate-y-0.5 ${
            defaultScope === "all"
              ? "text-porcelain"
              : "border border-petal bg-white text-plum hover:bg-mist/50"
          }`}
        >
          Export everything
        </button>

        <button
          type="button"
          onClick={() => setPendingScope("cash")}
          style={
            defaultScope === "cash"
              ? { background: "var(--grad-button)" }
              : undefined
          }
          className={`cursor-pointer rounded-full px-4 py-2 font-sans text-[12px] font-semibold tracking-wider uppercase transition-transform hover:-translate-y-0.5 ${
            defaultScope === "cash"
              ? "text-porcelain"
              : "border border-petal bg-white text-plum hover:bg-mist/50"
          }`}
        >
          Export cash gifts
        </button>

        <button
          type="button"
          onClick={() => setPendingScope("physical")}
          style={
            defaultScope === "physical"
              ? { background: "var(--grad-button)" }
              : undefined
          }
          className={`cursor-pointer rounded-full px-4 py-2 font-sans text-[12px] font-semibold tracking-wider uppercase transition-transform hover:-translate-y-0.5 ${
            defaultScope === "physical"
              ? "text-porcelain"
              : "border border-petal bg-white text-plum hover:bg-mist/50"
          }`}
        >
          Export physical gifts
        </button>

        <span
          title="Payment proof links in exported CSV files are Supabase signed URLs valid for 7 days."
          className="inline-flex cursor-help items-center gap-1 rounded-full border border-sage-soft bg-white px-3 py-1.5 text-[11px] text-lilac"
        >
          <span aria-hidden="true">ⓘ</span>
          <span>Proof links valid 7 days</span>
        </span>
      </div>

      {hasActiveFilters && (
        <label className="inline-flex cursor-pointer items-center gap-2 text-[12px] text-plum-deep">
          <input
            type="checkbox"
            checked={exportAllOverride}
            onChange={(e) => setExportAllOverride(e.target.checked)}
            className="accent-plum"
          />
          <span>Export all instead of filtered</span>
        </label>
      )}

      {toast && (
        <p
          role="status"
          className="inline-block rounded-full bg-sage-soft px-4 py-1.5 text-[12px] font-semibold text-berry"
        >
          {toast}
        </p>
      )}

      <ConfirmModal
        open={pendingScope !== null}
        title="Download CSV Export?"
        description={`Export ${pendingScope === "all" ? "all gifts and pledges" : pendingScope === "cash" ? "cash gifts" : "physical gift pledges"} as a CSV file. Proof links inside remain valid for 7 days.`}
        confirmLabel="Download CSV"
        onConfirm={() => {
          if (pendingScope) handleDownload(pendingScope);
        }}
        onCancel={() => setPendingScope(null)}
      />
    </div>
  );
}

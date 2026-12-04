"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { CashGift } from "@/lib/types";
import { formatLagosDate, formatNaira } from "@/lib/utils";
import { ConfirmModal } from "@/components/ConfirmModal";
import { ExportButtons } from "./ExportButtons";
import { StatusBadge } from "./StatusBadge";

type CashRow = CashGift & { proofSignedUrl?: string | null };

const PAGE_SIZE = 25;

export function CashTableClient({ rows }: { rows: CashRow[] }) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "pending" | "confirmed">("all");
  const [thankedFilter, setThankedFilter] = useState<"all" | "yes" | "no">("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [sortBy, setSortBy] = useState<"date_desc" | "date_asc" | "amount_desc" | "name_asc">("date_desc");
  const [page, setPage] = useState(1);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmState, setConfirmState] = useState<{
    action: string;
    id: string;
    extra?: Record<string, unknown>;
    title: string;
    description: string;
    confirmLabel: string;
  } | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = rows.filter((r) => {
      if (q) {
        const hay = `${r.giver_name} ${r.giver_phone} ${r.giver_email || ""} ${r.message || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (statusFilter !== "all" && r.status !== statusFilter) return false;
      if (thankedFilter === "yes" && !r.thanked) return false;
      if (thankedFilter === "no" && r.thanked) return false;
      const lagosDay = formatLagosDate(r.created_at).slice(0, 10);
      if (dateFrom && lagosDay < dateFrom) return false;
      if (dateTo && lagosDay > dateTo) return false;
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "date_asc") return a.created_at.localeCompare(b.created_at);
      if (sortBy === "amount_desc") return Number(b.amount) - Number(a.amount);
      if (sortBy === "name_asc") return a.giver_name.localeCompare(b.giver_name);
      return b.created_at.localeCompare(a.created_at);
    });
  }, [rows, search, statusFilter, thankedFilter, dateFrom, dateTo, sortBy]);

  const totalNaira = useMemo(
    () => filtered.reduce((acc, r) => acc + Number(r.amount || 0), 0),
    [filtered]
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageRows = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const hasFilters = Boolean(
    search ||
      statusFilter !== "all" ||
      thankedFilter !== "all" ||
      dateFrom ||
      dateTo
  );

  const filterQuery = useMemo(() => {
    const p = new URLSearchParams();
    if (search) p.set("q", search);
    if (statusFilter !== "all") p.set("status", statusFilter);
    if (thankedFilter !== "all") p.set("thanked", thankedFilter);
    if (dateFrom) p.set("from", dateFrom);
    if (dateTo) p.set("to", dateTo);
    return p.toString();
  }, [search, statusFilter, thankedFilter, dateFrom, dateTo]);

  const executeConfirmedAction = async () => {
    if (!confirmState) return;
    setBusyId(confirmState.id);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/admin/actions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: confirmState.action,
          id: confirmState.id,
          ...confirmState.extra,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Action failed.");
        return;
      }
      setEditingNoteId(null);
      setConfirmState(null);
      router.refresh();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-5 py-8">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h1 className="font-display text-[28px] text-plum md:text-[36px]">
            Cash Gifts
          </h1>
          <p className="mt-1 text-[14px] text-lilac">
            Verify bank alerts, track thank-you messages, and add private notes.
          </p>
        </div>
        <ExportButtons
          defaultScope="cash"
          filterQuery={filterQuery}
          hasActiveFilters={hasFilters}
        />
      </div>

      {/* Search & Filters */}
      <div
        style={{ boxShadow: "var(--shadow-card)" }}
        className="space-y-4 rounded-[20px] border border-petal bg-white p-5"
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search name or phone..."
            className="rounded-xl border border-petal bg-porcelain px-3.5 py-2 text-[13px] outline-none focus:border-plum lg:col-span-2"
          />
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as typeof statusFilter);
              setPage(1);
            }}
            className="rounded-xl border border-petal bg-porcelain px-3 py-2 text-[13px] outline-none focus:border-plum"
          >
            <option value="all">All statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
          </select>
          <select
            value={thankedFilter}
            onChange={(e) => {
              setThankedFilter(e.target.value as typeof thankedFilter);
              setPage(1);
            }}
            className="rounded-xl border border-petal bg-porcelain px-3 py-2 text-[13px] outline-none focus:border-plum"
          >
            <option value="all">Thanked: All</option>
            <option value="yes">Thanked</option>
            <option value="no">Not thanked</option>
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="rounded-xl border border-petal bg-porcelain px-3 py-2 text-[13px] outline-none focus:border-plum"
          >
            <option value="date_desc">Newest first</option>
            <option value="date_asc">Oldest first</option>
            <option value="amount_desc">Highest amount</option>
            <option value="name_asc">Name (A–Z)</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 text-[13px]">
          <div className="flex flex-wrap items-center gap-2">
            <label className="text-lilac">
              From{" "}
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => {
                  setDateFrom(e.target.value);
                  setPage(1);
                }}
                className="ml-1 rounded-lg border border-petal bg-porcelain px-2 py-1 text-[12px]"
              />
            </label>
            <label className="text-lilac">
              To{" "}
              <input
                type="date"
                value={dateTo}
                onChange={(e) => {
                  setDateTo(e.target.value);
                  setPage(1);
                }}
                className="ml-1 rounded-lg border border-petal bg-porcelain px-2 py-1 text-[12px]"
              />
            </label>
          </div>
          <p className="font-semibold text-plum">
            Showing {filtered.length} gift{filtered.length === 1 ? "" : "s"} ·{" "}
            {formatNaira(totalNaira)}
          </p>
        </div>
      </div>

      {errorMsg && (
        <p className="rounded-xl bg-mist px-4 py-2.5 text-[13px] font-medium text-plum-deep">
          {errorMsg}
        </p>
      )}

      {pageRows.length === 0 ? (
        <div
          style={{ boxShadow: "var(--shadow-card)" }}
          className="rounded-[20px] border border-petal bg-white p-10 text-center text-[15px] text-lilac"
        >
          No gifts yet. Barakallahu feekum when they start coming in.
        </div>
      ) : (
        <>
          <div
            style={{ boxShadow: "var(--shadow-card)" }}
            className="hidden overflow-x-auto rounded-[20px] border border-petal bg-white lg:block"
          >
            <table className="w-full border-collapse text-left text-[13px]">
              <thead className="sticky top-0 bg-mist/70 text-[11px] font-semibold tracking-wider text-plum-deep uppercase">
                <tr>
                  <th className="px-4 py-3.5">Date</th>
                  <th className="px-4 py-3.5">Giver</th>
                  <th className="px-4 py-3.5">Phone / Email</th>
                  <th className="px-4 py-3.5">Amount</th>
                  <th className="px-4 py-3.5">Message &amp; Note</th>
                  <th className="px-4 py-3.5">Proof</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Thanked</th>
                  <th className="px-4 py-3.5">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-petal/40">
                {pageRows.map((r) => (
                  <tr key={r.id} className="align-top hover:bg-porcelain/60">
                    <td className="px-4 py-3.5 whitespace-nowrap text-lilac">
                      {formatLagosDate(r.created_at)}
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-berry">
                      {r.giver_name}
                    </td>
                    <td className="px-4 py-3.5">
                      <p>{r.giver_phone}</p>
                      {r.giver_email && (
                        <p className="text-[11px] text-lilac">{r.giver_email}</p>
                      )}
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-plum tabular-nums">
                      {formatNaira(r.amount)}
                    </td>
                    <td className="max-w-xs px-4 py-3.5">
                      {r.message && <p className="text-berry">{r.message}</p>}
                      {editingNoteId === r.id ? (
                        <div className="mt-2 flex gap-1.5">
                          <input
                            type="text"
                            value={noteDraft}
                            onChange={(e) => setNoteDraft(e.target.value)}
                            placeholder="Private note..."
                            className="w-full rounded-lg border border-petal px-2 py-1 text-[12px]"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmState({
                                action: "save_cash_note",
                                id: r.id,
                                extra: { note: noteDraft },
                                title: "Save Private Note?",
                                description: `Save this private admin note for ${r.giver_name}'s gift?`,
                                confirmLabel: "Save Note",
                              })
                            }
                            className="cursor-pointer rounded-lg bg-plum px-2.5 py-1 text-[11px] font-semibold text-porcelain"
                          >
                            Save
                          </button>
                        </div>
                      ) : (
                        <p className="mt-1 text-[12px] text-lilac">
                          {r.admin_note ? `Note: ${r.admin_note}` : ""}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      {r.proofSignedUrl ? (
                        <a
                          href={r.proofSignedUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-semibold text-plum underline"
                        >
                          View
                        </a>
                      ) : (
                        <span className="text-lilac">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge
                        variant={r.status === "confirmed" ? "confirmed" : "pending"}
                        label={r.status}
                      />
                    </td>
                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        disabled={busyId === r.id}
                        onClick={() =>
                          setConfirmState({
                            action: "toggle_cash_thanked",
                            id: r.id,
                            extra: { thanked: !r.thanked },
                            title: r.thanked
                              ? "Unmark Thanked?"
                              : "Mark as Thanked?",
                            description: r.thanked
                              ? `Remove the thanked checkmark for ${r.giver_name}?`
                              : `Mark ${r.giver_name} as thanked?`,
                            confirmLabel: r.thanked ? "Unmark" : "Mark Thanked",
                          })
                        }
                        className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                          r.thanked
                            ? "bg-plum text-porcelain"
                            : "border border-petal text-lilac"
                        }`}
                      >
                        {r.thanked ? "✓ Thanked" : "Mark"}
                      </button>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-col gap-1.5">
                        {r.status === "pending" && (
                          <button
                            type="button"
                            disabled={busyId === r.id}
                            onClick={() =>
                              setConfirmState({
                                action: "confirm_cash",
                                id: r.id,
                                title: "Confirm Cash Gift?",
                                description: `Confirm that you have received ${formatNaira(r.amount)} from ${r.giver_name}?`,
                                confirmLabel: "Confirm Received",
                              })
                            }
                            className="cursor-pointer rounded-full bg-plum px-3 py-1 text-[11px] font-semibold text-porcelain hover:bg-plum-deep"
                          >
                            Confirm
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setEditingNoteId(r.id);
                            setNoteDraft(r.admin_note || "");
                          }}
                          className="cursor-pointer rounded-full border border-petal px-3 py-1 text-[11px] font-semibold text-plum hover:bg-mist/50"
                        >
                          Note
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="border-t border-petal bg-porcelain font-semibold text-plum">
                <tr>
                  <td colSpan={3} className="px-4 py-3">
                    Filtered Total ({filtered.length})
                  </td>
                  <td colSpan={6} className="px-4 py-3 tabular-nums">
                    {formatNaira(totalNaira)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          <div className="space-y-4 lg:hidden">
            {pageRows.map((r) => (
              <article
                key={r.id}
                style={{ boxShadow: "var(--shadow-card)" }}
                className="space-y-3 rounded-[20px] border border-petal bg-white p-5 text-[13px]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-berry">{r.giver_name}</p>
                    <p className="text-[12px] text-lilac">
                      {formatLagosDate(r.created_at)}
                    </p>
                  </div>
                  <StatusBadge
                    variant={r.status === "confirmed" ? "confirmed" : "pending"}
                    label={r.status}
                  />
                </div>
                <p className="font-display text-[22px] text-plum">
                  {formatNaira(r.amount)}
                </p>
                <p className="text-lilac">
                  {r.giver_phone} {r.giver_email ? `· ${r.giver_email}` : ""}
                </p>
                {r.message && <p className="text-berry">{r.message}</p>}
                {r.admin_note && (
                  <p className="text-[12px] text-plum-deep">
                    Note: {r.admin_note}
                  </p>
                )}
                {editingNoteId === r.id && (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={noteDraft}
                      onChange={(e) => setNoteDraft(e.target.value)}
                      placeholder="Private note..."
                      className="w-full rounded-lg border border-petal px-3 py-1.5 text-[12px]"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmState({
                          action: "save_cash_note",
                          id: r.id,
                          extra: { note: noteDraft },
                          title: "Save Private Note?",
                          description: `Save this private admin note for ${r.giver_name}'s gift?`,
                          confirmLabel: "Save Note",
                        })
                      }
                      className="rounded-lg bg-plum px-3 py-1.5 text-[11px] font-semibold text-porcelain"
                    >
                      Save
                    </button>
                  </div>
                )}
                <div className="flex flex-wrap gap-2 pt-1">
                  {r.status === "pending" && (
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmState({
                          action: "confirm_cash",
                          id: r.id,
                          title: "Confirm Cash Gift?",
                          description: `Confirm that you have received ${formatNaira(r.amount)} from ${r.giver_name}?`,
                          confirmLabel: "Confirm Received",
                        })
                      }
                      className="rounded-full bg-plum px-3.5 py-1.5 text-[11px] font-semibold text-porcelain"
                    >
                      Confirm received
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      setConfirmState({
                        action: "toggle_cash_thanked",
                        id: r.id,
                        extra: { thanked: !r.thanked },
                        title: r.thanked
                          ? "Unmark Thanked?"
                          : "Mark as Thanked?",
                        description: r.thanked
                          ? `Remove the thanked checkmark for ${r.giver_name}?`
                          : `Mark ${r.giver_name} as thanked?`,
                        confirmLabel: r.thanked ? "Unmark" : "Mark Thanked",
                      })
                    }
                    className="rounded-full border border-petal px-3.5 py-1.5 text-[11px] font-semibold text-plum"
                  >
                    {r.thanked ? "✓ Thanked" : "Mark Thanked"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingNoteId(r.id);
                      setNoteDraft(r.admin_note || "");
                    }}
                    className="rounded-full border border-petal px-3.5 py-1.5 text-[11px] font-semibold text-plum"
                  >
                    Note
                  </button>
                  {r.proofSignedUrl && (
                    <a
                      href={r.proofSignedUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full border border-petal px-3.5 py-1.5 text-[11px] font-semibold text-plum"
                    >
                      View Proof
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="cursor-pointer rounded-full border border-petal bg-white px-4 py-1.5 text-[12px] font-semibold text-plum disabled:opacity-40"
              >
                Previous
              </button>
              <span className="text-[12px] text-lilac">
                Page {currentPage} of {totalPages}
              </span>
              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="cursor-pointer rounded-full border border-petal bg-white px-4 py-1.5 text-[12px] font-semibold text-plum disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}

      <ConfirmModal
        open={confirmState !== null}
        title={confirmState?.title || ""}
        description={confirmState?.description || ""}
        confirmLabel={confirmState?.confirmLabel}
        loading={busyId !== null}
        onConfirm={executeConfirmedAction}
        onCancel={() => setConfirmState(null)}
      />
    </div>
  );
}

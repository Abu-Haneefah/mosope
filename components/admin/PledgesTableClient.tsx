"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { GiftReservation } from "@/lib/types";
import { formatLagosDate, toWhatsAppNumber } from "@/lib/utils";
import { ConfirmModal } from "@/components/ConfirmModal";
import { ExportButtons } from "./ExportButtons";
import { StatusBadge } from "./StatusBadge";

const PAGE_SIZE = 25;

export function PledgesTableClient({ rows }: { rows: GiftReservation[] }) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "promised" | "received" | "cancelled"
  >("all");
  const [deliveryFilter, setDeliveryFilter] = useState<
    "all" | "bring" | "deliver"
  >("all");
  const [thankedFilter, setThankedFilter] = useState<"all" | "yes" | "no">(
    "all"
  );
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [sortBy, setSortBy] = useState<"date_desc" | "date_asc" | "name_asc">(
    "date_desc"
  );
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
    variant?: "primary" | "danger";
  } | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = rows.filter((r) => {
      if (q) {
        const hay = `${r.giver_name} ${r.giver_phone} ${r.gift_items?.title || ""} ${r.note || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (statusFilter !== "all" && r.status !== statusFilter) return false;
      if (deliveryFilter !== "all" && r.delivery_method !== deliveryFilter)
        return false;
      if (thankedFilter === "yes" && !r.thanked) return false;
      if (thankedFilter === "no" && r.thanked) return false;
      const lagosDay = formatLagosDate(r.created_at).slice(0, 10);
      if (dateFrom && lagosDay < dateFrom) return false;
      if (dateTo && lagosDay > dateTo) return false;
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "date_asc") return a.created_at.localeCompare(b.created_at);
      if (sortBy === "name_asc") return a.giver_name.localeCompare(b.giver_name);
      return b.created_at.localeCompare(a.created_at);
    });
  }, [
    rows,
    search,
    statusFilter,
    deliveryFilter,
    thankedFilter,
    dateFrom,
    dateTo,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageRows = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const hasFilters = Boolean(
    search ||
      statusFilter !== "all" ||
      deliveryFilter !== "all" ||
      thankedFilter !== "all" ||
      dateFrom ||
      dateTo
  );

  const filterQuery = useMemo(() => {
    const p = new URLSearchParams();
    if (search) p.set("q", search);
    if (statusFilter !== "all") p.set("status", statusFilter);
    if (deliveryFilter !== "all") p.set("delivery", deliveryFilter);
    if (thankedFilter !== "all") p.set("thanked", thankedFilter);
    if (dateFrom) p.set("from", dateFrom);
    if (dateTo) p.set("to", dateTo);
    return p.toString();
  }, [search, statusFilter, deliveryFilter, thankedFilter, dateFrom, dateTo]);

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
            Physical Gift Pledges
          </h1>
          <p className="mt-1 text-[14px] text-lilac">
            Mark received gifts, release cancelled pledges, and contact givers.
          </p>
        </div>
        <ExportButtons
          defaultScope="physical"
          filterQuery={filterQuery}
          hasActiveFilters={hasFilters}
        />
      </div>

      {/* Filters */}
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
            placeholder="Search name, phone, or item..."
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
            <option value="promised">Promised</option>
            <option value="received">Received</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <select
            value={deliveryFilter}
            onChange={(e) => {
              setDeliveryFilter(e.target.value as typeof deliveryFilter);
              setPage(1);
            }}
            className="rounded-xl border border-petal bg-porcelain px-3 py-2 text-[13px] outline-none focus:border-plum"
          >
            <option value="all">Delivery: All</option>
            <option value="bring">Bring on the day</option>
            <option value="deliver">Deliver</option>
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
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 text-[13px]">
          <div className="flex flex-wrap items-center gap-3">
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
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="rounded-lg border border-petal bg-porcelain px-2.5 py-1 text-[12px]"
            >
              <option value="date_desc">Newest first</option>
              <option value="date_asc">Oldest first</option>
              <option value="name_asc">Name (A–Z)</option>
            </select>
          </div>
          <p className="font-semibold text-plum">
            Showing {filtered.length} pledge{filtered.length === 1 ? "" : "s"}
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
                  <th className="px-4 py-3.5">Contact</th>
                  <th className="px-4 py-3.5">Item</th>
                  <th className="px-4 py-3.5">Delivery</th>
                  <th className="px-4 py-3.5">Note</th>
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
                      <div className="mt-1.5 flex gap-1.5">
                        <a
                          href={`tel:${r.giver_phone}`}
                          className="rounded-full border border-petal px-2 py-0.5 text-[10px] font-semibold text-plum hover:bg-mist/50"
                        >
                          Call
                        </a>
                        <a
                          href={`https://wa.me/${toWhatsAppNumber(r.giver_phone)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-full bg-plum px-2 py-0.5 text-[10px] font-semibold text-porcelain"
                        >
                          WhatsApp
                        </a>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2.5">
                        {r.gift_items?.image_url && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={r.gift_items.image_url}
                            alt=""
                            className="h-9 w-9 rounded-lg object-cover"
                          />
                        )}
                        <span className="font-semibold text-plum">
                          {r.gift_items?.title || "Gift item"}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      {r.delivery_method === "bring"
                        ? "Bring on the day"
                        : "Deliver"}
                    </td>
                    <td className="max-w-xs px-4 py-3.5">
                      {r.note && <p>{r.note}</p>}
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
                                action: "save_pledge_note",
                                id: r.id,
                                extra: { note: noteDraft },
                                title: "Save Private Note?",
                                description: `Save this private note on ${r.giver_name}'s pledge?`,
                                confirmLabel: "Save Note",
                              })
                            }
                            className="cursor-pointer rounded-lg bg-plum px-2.5 py-1 text-[11px] font-semibold text-porcelain"
                          >
                            Save
                          </button>
                        </div>
                      ) : (
                        r.admin_note && (
                          <p className="mt-1 text-[12px] text-lilac">
                            Note: {r.admin_note}
                          </p>
                        )
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge
                        variant={
                          r.status === "received"
                            ? "confirmed"
                            : r.status === "cancelled"
                              ? "cancelled"
                              : "pending"
                        }
                        label={r.status}
                      />
                    </td>
                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        disabled={busyId === r.id}
                        onClick={() =>
                          setConfirmState({
                            action: "toggle_pledge_thanked",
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
                        {r.status === "promised" && (
                          <>
                            <button
                              type="button"
                              disabled={busyId === r.id}
                              onClick={() =>
                                setConfirmState({
                                  action: "mark_pledge_received",
                                  id: r.id,
                                  title: "Mark Gift Received?",
                                  description: `Mark "${r.gift_items?.title || "this gift"}" from ${r.giver_name} as received? This sets the registry item status to Gifted.`,
                                  confirmLabel: "Mark Received",
                                })
                              }
                              className="cursor-pointer rounded-full bg-plum px-3 py-1 text-[11px] font-semibold text-porcelain hover:bg-plum-deep"
                            >
                              Mark received
                            </button>
                            <button
                              type="button"
                              disabled={busyId === r.id}
                              onClick={() =>
                                setConfirmState({
                                  action: "cancel_pledge",
                                  id: r.id,
                                  title: "Cancel Gift Pledge?",
                                  description: `Cancel ${r.giver_name}'s pledge for "${r.gift_items?.title || "this gift"}"? The item will return to Available on the public registry.`,
                                  confirmLabel: "Cancel Pledge",
                                  variant: "danger",
                                })
                              }
                              className="cursor-pointer rounded-full border border-rose px-3 py-1 text-[11px] font-semibold text-rose hover:bg-mist/50"
                            >
                              Cancel pledge
                            </button>
                          </>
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
                    variant={
                      r.status === "received"
                        ? "confirmed"
                        : r.status === "cancelled"
                          ? "cancelled"
                          : "pending"
                    }
                    label={r.status}
                  />
                </div>
                <p className="font-display text-[20px] text-plum">
                  {r.gift_items?.title || "Gift item"}
                </p>
                <p className="text-lilac">
                  {r.delivery_method === "bring"
                    ? "Bring on the day"
                    : "Deliver"}{" "}
                  · {r.giver_phone}
                </p>
                {r.note && <p>{r.note}</p>}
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
                          action: "save_pledge_note",
                          id: r.id,
                          extra: { note: noteDraft },
                          title: "Save Private Note?",
                          description: `Save this private note on ${r.giver_name}'s pledge?`,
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
                  <a
                    href={`tel:${r.giver_phone}`}
                    className="rounded-full border border-petal px-3 py-1.5 text-[11px] font-semibold text-plum"
                  >
                    Call
                  </a>
                  <a
                    href={`https://wa.me/${toWhatsAppNumber(r.giver_phone)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full bg-plum px-3 py-1.5 text-[11px] font-semibold text-porcelain"
                  >
                    WhatsApp
                  </a>
                  {r.status === "promised" && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmState({
                            action: "mark_pledge_received",
                            id: r.id,
                            title: "Mark Gift Received?",
                            description: `Mark "${r.gift_items?.title || "this gift"}" from ${r.giver_name} as received?`,
                            confirmLabel: "Mark Received",
                          })
                        }
                        className="rounded-full bg-plum px-3 py-1.5 text-[11px] font-semibold text-porcelain"
                      >
                        Mark Received
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmState({
                            action: "cancel_pledge",
                            id: r.id,
                            title: "Cancel Gift Pledge?",
                            description: `Cancel ${r.giver_name}'s pledge? The item will become Available again.`,
                            confirmLabel: "Cancel Pledge",
                            variant: "danger",
                          })
                        }
                        className="rounded-full border border-rose px-3 py-1.5 text-[11px] font-semibold text-rose"
                      >
                        Cancel
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      setConfirmState({
                        action: "toggle_pledge_thanked",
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
                    className="rounded-full border border-petal px-3 py-1.5 text-[11px] font-semibold text-plum"
                  >
                    {r.thanked ? "✓ Thanked" : "Mark Thanked"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingNoteId(r.id);
                      setNoteDraft(r.admin_note || "");
                    }}
                    className="rounded-full border border-petal px-3 py-1.5 text-[11px] font-semibold text-plum"
                  >
                    Note
                  </button>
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
        variant={confirmState?.variant || "primary"}
        loading={busyId !== null}
        onConfirm={executeConfirmedAction}
        onCancel={() => setConfirmState(null)}
      />
    </div>
  );
}

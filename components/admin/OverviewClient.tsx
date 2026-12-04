"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import type { CashGift } from "@/lib/types";
import { formatLagosDate, formatNaira, toWhatsAppNumber } from "@/lib/utils";
import { ConfirmModal } from "@/components/ConfirmModal";
import { ExportButtons } from "./ExportButtons";
import { StatusBadge } from "./StatusBadge";

function CountUp({
  target,
  isCurrency = false,
}: {
  target: number;
  isCurrency?: boolean;
}) {
  const [val, setVal] = useState(0);

  useEffect(() => {
    let raf = 0;
    const duration = 650;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(target * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);

  return <>{isCurrency ? formatNaira(val) : val.toLocaleString("en-NG")}</>;
}

type ActivityRow = {
  id: string;
  kind: "cash" | "physical";
  giverName: string;
  giverPhone: string;
  detail: string;
  subDetail: string;
  status: string;
  thanked: boolean;
  createdAt: string;
};

type OverviewProps = {
  configured: boolean;
  stats: {
    cashConfirmedTotal: number;
    cashConfirmedCount: number;
    cashPendingTotal: number;
    cashPendingCount: number;
    cashCount: number;
    cashThankedCount: number;
    pledgesPromised: number;
    pledgesBring: number;
    pledgesDeliver: number;
    pledgesReceived: number;
    itemsAvailable: number;
    itemsTotal: number;
  };
  pendingCash: Array<CashGift & { proofSignedUrl?: string | null }>;
  recentActivity: ActivityRow[];
};

export function OverviewClient({
  configured,
  stats,
  pendingCash,
  recentActivity,
}: OverviewProps) {
  const router = useRouter();
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [activitySearch, setActivitySearch] = useState("");
  const [activityFilter, setActivityFilter] = useState<
    "all" | "cash" | "physical"
  >("all");
  const [pendingConfirm, setPendingConfirm] = useState<{
    id: string;
    giverName: string;
    amountLabel: string;
    key: string;
  } | null>(null);

  const runConfirmCash = async () => {
    if (!pendingConfirm) return;
    setBusyKey(pendingConfirm.key);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/actions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "confirm_cash", id: pendingConfirm.id }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback(data.error || "Action failed.");
        return;
      }
      setPendingConfirm(null);
      router.refresh();
    } finally {
      setBusyKey(null);
    }
  };

  const filteredActivity = useMemo(() => {
    const q = activitySearch.trim().toLowerCase();
    return recentActivity.filter((item) => {
      if (activityFilter !== "all" && item.kind !== activityFilter) return false;
      if (!q) return true;
      return `${item.giverName} ${item.giverPhone} ${item.detail}`
        .toLowerCase()
        .includes(q);
    });
  }, [recentActivity, activitySearch, activityFilter]);

  const statCards = [
    {
      label: "Total cash confirmed",
      value: stats.cashConfirmedTotal,
      isCurrency: true,
      sub: `${stats.cashConfirmedCount} confirmed bank alert${stats.cashConfirmedCount === 1 ? "" : "s"}`,
      icon: (
        <svg className="h-4 w-4 text-rose" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <rect x="2" y="6" width="20" height="12" rx="2" />
          <circle cx="12" cy="12" r="2" />
        </svg>
      ),
    },
    {
      label: "Cash pending confirmation",
      value: stats.cashPendingTotal,
      isCurrency: true,
      sub: `${stats.cashPendingCount} transfer${stats.cashPendingCount === 1 ? "" : "s"} awaiting check`,
      icon: (
        <svg className="h-4 w-4 text-rose" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
      ),
    },
    {
      label: "Number of cash gifts",
      value: stats.cashCount,
      isCurrency: false,
      sub: `${stats.cashThankedCount} thanked · ${stats.cashCount - stats.cashThankedCount} pending du'a`,
      icon: (
        <svg className="h-4 w-4 text-rose" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M20.8 4.6a5.5 5.5 0 0 0-7.78 0L12 5.6l-1.02-1a5.5 5.5 0 0 0-7.78 7.78l1.02 1.02L12 21.2l7.78-7.78 1.02-1.02a5.5 5.5 0 0 0 0-7.8Z" />
        </svg>
      ),
    },
    {
      label: "Physical gifts promised",
      value: stats.pledgesPromised,
      isCurrency: false,
      sub: `${stats.pledgesBring} bring on day · ${stats.pledgesDeliver} deliver`,
      icon: (
        <svg className="h-4 w-4 text-rose" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <polyline points="20 12 20 22 4 22 4 12" />
          <rect x="2" y="7" width="20" height="5" />
          <line x1="12" y1="22" x2="12" y2="7" />
        </svg>
      ),
    },
    {
      label: "Physical gifts received",
      value: stats.pledgesReceived,
      isCurrency: false,
      sub: "Marked gifted in registry",
      icon: (
        <svg className="h-4 w-4 text-rose" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      ),
    },
    {
      label: "Items still available",
      value: stats.itemsAvailable,
      isCurrency: false,
      sub: `Out of ${stats.itemsTotal} registry item${stats.itemsTotal === 1 ? "" : "s"}`,
      icon: (
        <svg className="h-4 w-4 text-rose" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <line x1="8" y1="6" x2="21" y2="6" />
          <line x1="8" y1="12" x2="21" y2="12" />
          <line x1="8" y1="18" x2="21" y2="18" />
        </svg>
      ),
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-9 px-5 py-8 sm:px-8">
      {/* Header + Export Controls */}
      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.16em] text-lilac uppercase">
            Assalamu Alaykum, Mustopha
          </p>
          <h1 className="mt-1 font-display text-[28px] leading-tight text-plum md:text-[36px]">
            Super Admin Overview
          </h1>
          <p className="mt-1 font-body text-[18px] italic text-lilac">
            Real-time gift ledger, bank confirmations, and CSV exports.
          </p>
        </div>
        <ExportButtons defaultScope="all" />
      </div>

      {!configured && (
        <div
          style={{ boxShadow: "var(--shadow-card)" }}
          className="rounded-[20px] border border-petal bg-white p-6 text-[14px] text-plum-deep"
        >
          Supabase environment variables are not configured yet. Add them in{" "}
          <code>.env.local</code> and run <code>supabase/schema.sql</code> to
          start recording gifts.
        </div>
      )}

      {feedback && (
        <p className="rounded-xl bg-mist px-4 py-3 text-[13px] font-medium text-plum-deep">
          {feedback}
        </p>
      )}

      {/* 6 Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {statCards.map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: i * 0.05 }}
            style={{ boxShadow: "var(--shadow-card)" }}
            className="rounded-[20px] border border-petal bg-white p-5 sm:p-6"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="text-[11px] font-semibold tracking-[0.13em] text-lilac uppercase">
                {card.label}
              </p>
              {card.icon}
            </div>
            <p className="mt-2 font-display text-[28px] font-bold text-plum tabular-nums">
              <CountUp target={card.value} isCurrency={card.isCurrency} />
            </p>
            <p className="mt-1 font-body text-[14px] text-lilac">{card.sub}</p>
          </motion.div>
        ))}
      </div>

      {/* Needs Attention */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <h2 className="font-display text-[22px] text-plum">
              Needs Attention
            </h2>
            <span className="rounded-full bg-mist px-3 py-0.5 text-[11px] font-semibold tracking-wider text-plum uppercase">
              {pendingCash.length} item{pendingCash.length === 1 ? "" : "s"}
            </span>
          </div>
          <Link
            href="/admin/cash"
            className="text-[12px] font-semibold text-plum underline"
          >
            View all cash
          </Link>
        </div>

        {pendingCash.length === 0 ? (
          <div
            style={{ boxShadow: "var(--shadow-card)" }}
            className="rounded-[20px] border border-petal bg-white p-6 text-[14px] text-lilac"
          >
            All cash transfers have been confirmed.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {pendingCash.slice(0, 6).map((c) => (
              <article
                key={c.id}
                style={{ boxShadow: "var(--shadow-card)" }}
                className="flex flex-col justify-between rounded-[20px] border border-petal bg-white p-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[15px] font-semibold text-berry">
                        {c.giver_name}
                      </p>
                      <p className="text-[12px] text-lilac">
                        Cash · {formatNaira(c.amount)}
                      </p>
                    </div>
                    <StatusBadge variant="pending" label="Pending" />
                  </div>
                  {c.message && (
                    <p className="mt-3 font-body text-[15px] italic text-lilac">
                      &ldquo;{c.message}&rdquo;
                    </p>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={busyKey === `confirm-${c.id}`}
                    onClick={() =>
                      setPendingConfirm({
                        id: c.id,
                        giverName: c.giver_name,
                        amountLabel: formatNaira(c.amount),
                        key: `confirm-${c.id}`,
                      })
                    }
                    className="cursor-pointer rounded-full bg-plum px-4 py-1.5 text-[11px] font-semibold tracking-wider text-porcelain uppercase hover:bg-plum-deep disabled:opacity-50"
                  >
                    {busyKey === `confirm-${c.id}` ? "Saving..." : "✓ Confirm"}
                  </button>
                  {c.proofSignedUrl && (
                    <a
                      href={c.proofSignedUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full border border-petal bg-porcelain px-4 py-1.5 text-[11px] font-semibold tracking-wider text-plum uppercase hover:bg-mist/60"
                    >
                      Proof
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Latest Activity */}
      <section className="space-y-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-[22px] text-plum">
              Latest Activity
            </h2>
            <p className="text-[12px] text-lilac">
              Showing {filteredActivity.length} recent gifts &amp; pledges ·
              Africa/Lagos (WAT)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="search"
              value={activitySearch}
              onChange={(e) => setActivitySearch(e.target.value)}
              placeholder="Search guest, phone, or item..."
              className="rounded-full border border-petal bg-white px-4 py-1.5 text-[12px] outline-none focus:border-plum"
            />
            <div className="inline-flex rounded-full border border-petal bg-white p-0.5">
              {(["all", "cash", "physical"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActivityFilter(tab)}
                  className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-semibold uppercase transition-colors ${
                    activityFilter === tab
                      ? "bg-plum text-porcelain"
                      : "text-lilac hover:text-plum"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredActivity.length === 0 ? (
          <div
            style={{ boxShadow: "var(--shadow-card)" }}
            className="rounded-[20px] border border-petal bg-white p-8 text-center text-[14px] text-lilac"
          >
            No gifts yet. Barakallahu feekum when they start coming in.
          </div>
        ) : (
          <div
            style={{ boxShadow: "var(--shadow-card)" }}
            className="overflow-x-auto rounded-[20px] border border-petal bg-white"
          >
            <table className="w-full border-collapse text-left text-[13px]">
              <thead className="bg-mist/60 text-[11px] font-semibold tracking-wider text-plum-deep uppercase">
                <tr>
                  <th className="px-4 py-3">Date (WAT)</th>
                  <th className="px-4 py-3">Guest</th>
                  <th className="px-4 py-3">Gift</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Thanked</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-petal/40">
                {filteredActivity.map((act) => (
                  <tr key={`${act.kind}-${act.id}`} className="hover:bg-porcelain/60">
                    <td className="px-4 py-3.5 whitespace-nowrap text-lilac">
                      {formatLagosDate(act.createdAt)}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-berry">{act.giverName}</p>
                      <p className="text-[11px] text-lilac">{act.giverPhone}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-plum">{act.detail}</p>
                      <p className="text-[11px] text-lilac">{act.subDetail}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge
                        variant={
                          act.status === "confirmed" || act.status === "received"
                            ? "confirmed"
                            : act.status === "cancelled"
                              ? "cancelled"
                              : "pending"
                        }
                        label={act.status}
                      />
                    </td>
                    <td className="px-4 py-3.5 text-[12px] text-plum-deep">
                      {act.thanked ? "✓ Yes" : "—"}
                    </td>
                    <td className="px-4 py-3.5">
                      {act.kind === "cash" && act.status === "pending" ? (
                        <button
                          type="button"
                          disabled={busyKey === `act-${act.id}`}
                          onClick={() =>
                            setPendingConfirm({
                              id: act.id,
                              giverName: act.giverName,
                              amountLabel: act.detail,
                              key: `act-${act.id}`,
                            })
                          }
                          className="cursor-pointer rounded-full bg-plum px-3.5 py-1 text-[11px] font-semibold tracking-wider text-porcelain uppercase"
                        >
                          Confirm
                        </button>
                      ) : (
                        <a
                          href={`https://wa.me/${toWhatsAppNumber(act.giverPhone)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-block rounded-full border border-petal px-3.5 py-1 text-[11px] font-semibold tracking-wider text-plum uppercase hover:bg-mist/50"
                        >
                          WhatsApp
                        </a>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <ConfirmModal
        open={pendingConfirm !== null}
        title="Confirm Cash Gift?"
        description={
          pendingConfirm
            ? `Confirm that you have received ${pendingConfirm.amountLabel} from ${pendingConfirm.giverName}?`
            : ""
        }
        confirmLabel="Confirm Received"
        loading={busyKey !== null}
        onConfirm={runConfirmCash}
        onCancel={() => setPendingConfirm(null)}
      />
    </div>
  );
}

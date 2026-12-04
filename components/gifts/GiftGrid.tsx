"use client";

import { useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { GiftCategory, GiftItem } from "@/lib/types";
import { formatNaira } from "@/lib/utils";
import { WEDDING } from "@/lib/constants";
import { GiftModal } from "./GiftModal";
import { PetalBurst } from "./PetalBurst";

const DEFAULT_CATEGORIES = [
  "Kitchen",
  "Home",
  "Bedding",
  "Appliances",
  "Personal",
  "Others",
];

function StatusBadge({ status }: { status: GiftItem["status"] }) {
  if (status === "available") {
    return (
      <span className="rounded-full bg-mist px-3 py-1 font-sans text-[11px] font-semibold tracking-wider text-plum uppercase">
        Available
      </span>
    );
  }
  if (status === "reserved") {
    return (
      <span className="rounded-full bg-petal/70 px-3 py-1 font-sans text-[11px] font-semibold tracking-wider text-plum-deep uppercase">
        Reserved
      </span>
    );
  }
  return (
    <span className="rounded-full bg-sage-soft px-3 py-1 font-sans text-[11px] font-semibold tracking-wider text-berry uppercase">
      Gifted
    </span>
  );
}

export function GiftGrid({
  initialItems,
  initialCategories,
  configured,
}: {
  initialItems: GiftItem[];
  initialCategories: GiftCategory[];
  configured: boolean;
}) {
  const prefersReduced = useReducedMotion();
  const [items, setItems] = useState<GiftItem[]>(initialItems);
  const [category, setCategory] = useState("All");
  const [selectedItem, setSelectedItem] = useState<GiftItem | null>(null);
  const [reservedTitle, setReservedTitle] = useState<string | null>(null);
  const [burstActive, setBurstActive] = useState(false);

  const categoryTabs = useMemo(() => {
    const base =
      initialCategories.length > 0
        ? initialCategories.map((c) => c.name)
        : DEFAULT_CATEGORIES;
    const seen = new Set<string>(["all"]);
    const result = ["All"];
    for (const name of base) {
      const key = name.trim().toLowerCase();
      if (key && !seen.has(key)) {
        seen.add(key);
        result.push(name.trim());
      }
    }
    for (const item of items) {
      const cat = item.category?.trim();
      if (cat && !seen.has(cat.toLowerCase())) {
        seen.add(cat.toLowerCase());
        result.push(cat);
      }
    }
    return result;
  }, [initialCategories, items]);

  const filtered = useMemo(() => {
    if (category === "All") return items;
    return items.filter(
      (it) => (it.category || "Others").toLowerCase() === category.toLowerCase()
    );
  }, [items, category]);

  const handleReserved = (itemId: string) => {
    const found = items.find((i) => i.id === itemId);
    setItems((prev) =>
      prev.map((i) => (i.id === itemId ? { ...i, status: "reserved" } : i))
    );
    setSelectedItem(null);
    setReservedTitle(found?.title || "this gift");
    setBurstActive(true);
  };

  return (
    <div className="space-y-6">
      <PetalBurst active={burstActive} onDone={() => setBurstActive(false)} />

      {/* Delivery / drop-off info */}
      <div
        style={{ boxShadow: "var(--shadow-card)" }}
        className="rounded-[20px] border border-petal bg-white px-6 py-5"
      >
        <p className="font-sans text-[11px] font-semibold tracking-[0.15em] text-lilac uppercase">
          Physical Gift Drop-Off &amp; Coordination
        </p>
        <p className="mt-1.5 font-body text-[18px] text-berry">
          You may bring your gift on the wedding day or deliver it to{" "}
          <span className="font-semibold text-plum">
            {WEDDING.dropOffAddress}
          </span>
          . For delivery coordination, call or WhatsApp Mustopha on{" "}
          <a
            href={`tel:${WEDDING.groom.phone}`}
            className="font-semibold text-plum underline"
          >
            {WEDDING.groom.phone}
          </a>
          .
        </p>
      </div>

      {reservedTitle && (
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-[20px] border border-plum/30 bg-mist/60 px-6 py-5 text-center"
        >
          <p className="font-display text-[22px] text-plum">
            Jazakumullahu Khayran!
          </p>
          <p className="mt-1 font-body text-[18px] text-berry">
            You reserved <span className="font-semibold">{reservedTitle}</span>.
            Your gift pledge has been recorded.
          </p>
        </motion.div>
      )}

      {/* Category filters */}
      <div className="flex flex-wrap gap-2">
        {categoryTabs.map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`cursor-pointer rounded-full px-4 py-2 font-sans text-[12px] font-semibold tracking-[0.1em] uppercase transition-colors ${
                active
                  ? "bg-plum text-porcelain"
                  : "border border-petal bg-white text-plum hover:bg-mist/50"
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {!configured ? (
        <div
          style={{ boxShadow: "var(--shadow-card)" }}
          className="rounded-[20px] border border-petal bg-white p-8 text-center"
        >
          <p className="font-display text-[22px] text-plum">
            Registry Connecting Soon
          </p>
          <p className="mt-2 font-body text-[18px] text-lilac">
            Supabase environment variables are not configured yet. Once
            connected, physical gift items added in the admin dashboard will
            appear here.
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div
          style={{ boxShadow: "var(--shadow-card)" }}
          className="rounded-[20px] border border-petal bg-white p-8 text-center"
        >
          <p className="font-display text-[20px] text-plum">
            No items in this category yet
          </p>
          <p className="mt-1 font-body text-[17px] text-lilac">
            Try selecting &ldquo;All&rdquo; or check back soon, in sha Allah.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => {
            const isAvailable = item.status === "available";
            return (
              <motion.article
                key={item.id}
                whileHover={
                  prefersReduced
                    ? undefined
                    : { y: -4, rotateX: 2, rotateY: -2 }
                }
                transition={{ duration: 0.25 }}
                style={{
                  boxShadow: "var(--shadow-card)",
                  transformPerspective: 900,
                }}
                className="group flex flex-col overflow-hidden rounded-[20px] border border-petal bg-white"
              >
                <div className="relative h-48 w-full overflow-hidden bg-mist/60">
                  {item.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.image_url}
                      alt={item.title}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-rose/60">
                      <svg
                        className="h-12 w-12"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.4"
                      >
                        <polyline points="20 12 20 22 4 22 4 12" />
                        <rect x="2" y="7" width="20" height="5" />
                        <line x1="12" y1="22" x2="12" y2="7" />
                        <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" />
                        <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" />
                      </svg>
                    </div>
                  )}
                  <div className="absolute top-3 right-3">
                    <StatusBadge status={item.status} />
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-sans text-[11px] font-semibold tracking-[0.14em] text-lilac uppercase">
                      {item.category || "Others"}
                    </span>
                    {item.price_estimate ? (
                      <span className="font-sans text-[13px] font-semibold text-plum">
                        {formatNaira(item.price_estimate)}
                      </span>
                    ) : null}
                  </div>

                  <h3 className="mt-1.5 font-display text-[20px] text-plum">
                    {item.title}
                  </h3>
                  {item.description ? (
                    <p className="mt-1.5 flex-1 font-body text-[17px] leading-snug text-lilac">
                      {item.description}
                    </p>
                  ) : (
                    <div className="flex-1" />
                  )}

                  <button
                    type="button"
                    disabled={!isAvailable}
                    onClick={() => setSelectedItem(item)}
                    style={
                      isAvailable
                        ? { background: "var(--grad-button)" }
                        : undefined
                    }
                    className={`mt-5 w-full rounded-full px-5 py-3 font-sans text-[12px] font-semibold tracking-[0.12em] uppercase transition-transform ${
                      isAvailable
                        ? "cursor-pointer text-porcelain hover:-translate-y-0.5"
                        : "cursor-not-allowed bg-mist text-lilac"
                    }`}
                  >
                    {isAvailable
                      ? "I'll get this"
                      : item.status === "reserved"
                        ? "Already Reserved"
                        : "Already Gifted"}
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}

      <GiftModal
        item={selectedItem}
        onClose={() => setSelectedItem(null)}
        onReserved={handleReserved}
      />
    </div>
  );
}

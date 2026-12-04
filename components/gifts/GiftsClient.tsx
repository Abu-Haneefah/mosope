"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import type { GiftCategory, GiftItem } from "@/lib/types";
import { CashCard } from "./CashCard";
import { GiftGrid } from "./GiftGrid";

export function GiftsClient({
  initialItems,
  initialCategories,
  configured,
}: {
  initialItems: GiftItem[];
  initialCategories: GiftCategory[];
  configured: boolean;
}) {
  const prefersReduced = useReducedMotion();
  const [tab, setTab] = useState<"cash" | "physical">("cash");

  return (
    <div className="mx-auto w-full max-w-5xl px-5 py-12 sm:py-16">
      <div className="mb-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-sans text-[12px] font-semibold tracking-[0.14em] text-plum uppercase hover:text-plum-deep"
        >
          <span aria-hidden="true">←</span>
          <span>Back to Invitation</span>
        </Link>
      </div>

      <div className="text-center">
        <p className="font-sans text-[12px] font-medium tracking-[0.2em] text-lilac uppercase">
          #MOSOPE&rsquo;27 · Mustopha &amp; Īmān
        </p>
        <h1 className="mt-2 font-display text-[32px] text-plum md:text-[48px]">
          Send a Wedding Gift
        </h1>
        <p className="mx-auto mt-3 max-w-xl font-body text-[19px] leading-relaxed text-lilac">
          Your du&rsquo;a and presence are our greatest joy. If you wish to
          honour us with a gift, choose an option below.
        </p>
      </div>

      {/* Two big choice cards */}
      <div className="mt-10 grid gap-5 sm:grid-cols-2">
        <motion.button
          type="button"
          onClick={() => setTab("cash")}
          whileHover={prefersReduced ? undefined : { y: -2 }}
          whileTap={prefersReduced ? undefined : { scale: 0.99 }}
          style={{ boxShadow: "var(--shadow-card)" }}
          className={`cursor-pointer rounded-[20px] border p-6 text-left transition-all sm:p-7 ${
            tab === "cash"
              ? "border-plum bg-white ring-2 ring-plum/30"
              : "border-petal bg-white/80 hover:bg-white"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-mist font-display text-lg text-plum">
              ₦
            </span>
            <span className="rounded-full bg-porcelain px-3 py-1 font-sans text-[11px] font-semibold tracking-wider text-plum uppercase">
              {tab === "cash" ? "Selected" : "Choose"}
            </span>
          </div>
          <h2 className="mt-4 font-display text-[22px] text-plum">
            Send Cash
          </h2>
          <p className="mt-1 font-body text-[17px] text-lilac">
            Transfer directly and record your gift with a personal du&rsquo;a.
          </p>
        </motion.button>

        <motion.button
          type="button"
          onClick={() => setTab("physical")}
          whileHover={prefersReduced ? undefined : { y: -2 }}
          whileTap={prefersReduced ? undefined : { scale: 0.99 }}
          style={{ boxShadow: "var(--shadow-card)" }}
          className={`cursor-pointer rounded-[20px] border p-6 text-left transition-all sm:p-7 ${
            tab === "physical"
              ? "border-plum bg-white ring-2 ring-plum/30"
              : "border-petal bg-white/80 hover:bg-white"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-mist text-rose">
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <polyline points="20 12 20 22 4 22 4 12" />
                <rect x="2" y="7" width="20" height="5" />
                <line x1="12" y1="22" x2="12" y2="7" />
                <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" />
                <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" />
              </svg>
            </span>
            <span className="rounded-full bg-porcelain px-3 py-1 font-sans text-[11px] font-semibold tracking-wider text-plum uppercase">
              {tab === "physical" ? "Selected" : "Choose"}
            </span>
          </div>
          <h2 className="mt-4 font-display text-[22px] text-plum">
            Give a Physical Gift
          </h2>
          <p className="mt-1 font-body text-[17px] text-lilac">
            Pick an item from our registry so nothing is duplicated.
          </p>
        </motion.button>
      </div>

      {/* Selected gift flow */}
      <div className="mt-10">
        {tab === "cash" ? (
          <CashCard />
        ) : (
          <GiftGrid
            initialItems={initialItems}
            initialCategories={initialCategories}
            configured={configured}
          />
        )}
      </div>
    </div>
  );
}

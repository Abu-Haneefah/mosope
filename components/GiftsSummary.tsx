"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { SectionDivider } from "./SectionDivider";

export function GiftsSummary() {
  const prefersReduced = useReducedMotion();

  return (
    <section
      id="gifts"
      aria-labelledby="gifts-heading"
      style={{ background: "var(--grad-section)" }}
      className="relative z-20 px-5 py-20 sm:py-24"
    >
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className="mx-auto max-w-3xl text-center"
      >
        <p className="font-sans text-[12px] font-medium tracking-[0.2em] text-lilac uppercase">
          With Gratitude
        </p>
        <h2
          id="gifts-heading"
          className="mt-2 font-display text-[28px] text-plum md:text-[44px]"
        >
          Wedding Gifts &amp; Registry
        </h2>
        <SectionDivider />

        <div
          style={{ boxShadow: "var(--shadow-card)" }}
          className="mt-10 rounded-[20px] border border-petal bg-white px-7 py-10 sm:px-12"
        >
          <p className="font-body text-[19px] leading-[1.7] text-berry md:text-[21px]">
            Your presence and sincere prayers are more than enough. For loved
            ones who have asked how to honour us with a gift, we have created
            both a cash gift option and a physical gift registry.
          </p>

          <div className="mt-8 flex justify-center">
            <motion.div
              whileHover={prefersReduced ? undefined : { y: -2 }}
              whileTap={prefersReduced ? undefined : { scale: 0.97 }}
            >
              <Link
                href="/invite/gift"
                style={{
                  background: "var(--grad-button)",
                  boxShadow: "var(--shadow-soft)",
                }}
                className="inline-flex items-center gap-2.5 rounded-full px-8 py-4 font-sans text-[13px] font-semibold tracking-[0.14em] text-porcelain uppercase md:text-[15px]"
              >
                <svg
                  aria-hidden="true"
                  className="h-4 w-4"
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
                <span>Send a gift</span>
              </Link>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

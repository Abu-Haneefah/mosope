"use client";

import { useState, useSyncExternalStore } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { SectionDivider } from "./SectionDivider";

const emptySubscribe = () => () => {};
const getServerOrigin = () =>
  process.env.NEXT_PUBLIC_SITE_URL || "https://mosope27.com";

export function ShareSection() {
  const prefersReduced = useReducedMotion();
  const [copied, setCopied] = useState(false);
  const siteUrl = useSyncExternalStore(
    emptySubscribe,
    () => window.location.origin,
    getServerOrigin
  );

  const shareText = `Assalamu alaykum! You are warmly invited to the Aqd & Waleematun-Nikaah of Mustopha (Abū Chioma) & Īmān (Umm Umaymah) — #MOSOPE'27 on 30th January, 2027. View details: ${siteUrl}`;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(siteUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <section
      id="share"
      aria-labelledby="share-heading"
      className="relative z-20 bg-porcelain px-5 py-16 sm:py-20"
    >
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 36 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className="mx-auto max-w-2xl text-center"
      >
        <p className="font-sans text-[12px] font-medium tracking-[0.2em] text-lilac uppercase">
          Spread the Joy
        </p>
        <h2
          id="share-heading"
          className="mt-2 font-display text-[26px] text-plum md:text-[38px]"
        >
          Share the Invitation
        </h2>
        <SectionDivider />

        <p className="mt-4 font-body text-[18px] text-lilac md:text-[20px]">
          Help share our wedding notification with family and mutual friends.
        </p>

        <div className="mt-7 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
          <motion.a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            whileHover={prefersReduced ? undefined : { y: -2 }}
            whileTap={prefersReduced ? undefined : { scale: 0.97 }}
            style={{
              background: "var(--grad-button)",
              boxShadow: "var(--shadow-soft)",
            }}
            className="inline-flex min-w-[220px] items-center justify-center gap-2.5 rounded-full px-7 py-3.5 font-sans text-[13px] font-semibold tracking-[0.12em] text-porcelain uppercase"
          >
            <span>Share on WhatsApp</span>
          </motion.a>

          <motion.button
            type="button"
            onClick={copyLink}
            whileHover={prefersReduced ? undefined : { y: -2 }}
            whileTap={prefersReduced ? undefined : { scale: 0.97 }}
            style={{ boxShadow: "var(--shadow-card)" }}
            className="inline-flex min-w-[220px] cursor-pointer items-center justify-center gap-2 rounded-full border border-petal bg-white px-7 py-3.5 font-sans text-[13px] font-semibold tracking-[0.12em] text-plum uppercase hover:bg-mist/50"
          >
            <span>{copied ? "Link Copied ✓" : "Copy Invitation Link"}</span>
          </motion.button>
        </div>
      </motion.div>
    </section>
  );
}

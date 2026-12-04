"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { WEDDING } from "@/lib/constants";
import { SectionDivider } from "./SectionDivider";

type TimeLeft = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
};

const TARGET_MS = new Date(WEDDING.isoTarget).getTime();

function computeTimeLeft(): TimeLeft {
  const diff = TARGET_MS - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds, isPast: false };
}

function FlipDigit({ value, label }: { value: string; label: string }) {
  const prefersReduced = useReducedMotion();

  return (
    <div
      style={{ boxShadow: "var(--shadow-card)" }}
      className="flex flex-col items-center justify-center rounded-[20px] border border-petal bg-white px-4 py-6 sm:px-6 sm:py-8"
    >
      <div className="relative flex h-12 items-center justify-center overflow-hidden sm:h-16">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={value}
            initial={prefersReduced ? false : { y: 18, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={prefersReduced ? undefined : { y: -18, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="font-display text-[32px] leading-none font-bold text-plum tabular-nums sm:text-[48px]"
          >
            {value}
          </motion.span>
        </AnimatePresence>
      </div>
      <span className="mt-2 font-sans text-[11px] font-medium tracking-[0.18em] text-lilac uppercase sm:text-[12px]">
        {label}
      </span>
    </div>
  );
}

export function Countdown({
  onOpenCalendar,
}: {
  onOpenCalendar?: () => void;
}) {
  const prefersReduced = useReducedMotion();
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);

  useEffect(() => {
    const initialTimer = setTimeout(() => {
      setTimeLeft(computeTimeLeft());
    }, 0);
    const timer = setInterval(() => {
      setTimeLeft(computeTimeLeft());
    }, 1000);
    return () => {
      clearTimeout(initialTimer);
      clearInterval(timer);
    };
  }, []);

  const pad = (n: number | undefined) =>
    n === undefined ? "--" : String(n).padStart(2, "0");

  return (
    <section
      id="countdown"
      aria-labelledby="countdown-heading"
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
          Counting Down, In Sha Allah
        </p>
        <h2
          id="countdown-heading"
          className="mt-2 font-display text-[28px] text-plum md:text-[44px]"
        >
          Until We Say Qabiltu
        </h2>
        <SectionDivider />

        {timeLeft?.isPast ? (
          <div
            style={{ boxShadow: "var(--shadow-card)" }}
            className="mx-auto mt-10 max-w-lg rounded-[20px] border border-petal bg-white px-6 py-8"
          >
            <p className="font-display text-2xl text-plum">
              Alhamdulillah — Today Is The Day
            </p>
            <p className="mt-2 text-lg text-berry">
              May Allah bless Mustopha &amp; Īmān with barakah and lifelong
              tranquility.
            </p>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-5">
            <FlipDigit value={pad(timeLeft?.days)} label="Days" />
            <FlipDigit value={pad(timeLeft?.hours)} label="Hours" />
            <FlipDigit value={pad(timeLeft?.minutes)} label="Minutes" />
            <FlipDigit value={pad(timeLeft?.seconds)} label="Seconds" />
          </div>
        )}

        <div className="mt-10 flex flex-col items-center gap-3">
          <p className="font-body text-[18px] italic text-plum-deep md:text-[20px]">
            {WEDDING.dateFull} · Africa/Lagos
          </p>
          <motion.button
            type="button"
            onClick={onOpenCalendar}
            whileHover={prefersReduced ? undefined : { y: -2 }}
            whileTap={prefersReduced ? undefined : { scale: 0.97 }}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-petal bg-white px-6 py-3 font-sans text-[13px] font-semibold tracking-[0.12em] text-plum uppercase transition-colors hover:bg-mist/50"
            style={{ boxShadow: "var(--shadow-card)" }}
          >
            <svg
              aria-hidden="true"
              className="h-4 w-4 text-rose"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" />
            </svg>
            <span>Save the date with reminders</span>
          </motion.button>
        </div>
      </motion.div>
    </section>
  );
}

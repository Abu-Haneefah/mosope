"use client";

import { motion, useReducedMotion } from "framer-motion";
import { WEDDING } from "@/lib/constants";
import { SectionDivider } from "./SectionDivider";

const PROGRAM_ITEMS = [
  {
    time: WEDDING.times.arrival,
    title: "Arrival & Guest Welcome",
    description:
      "Warm reception of families, elders, and well-wishers before the solemnization.",
  },
  {
    time: WEDDING.times.aqd,
    title: "Aqd Nikaah (Solemnization)",
    description:
      "Khutbah, recitation of the Noble Qur'an, and the sacred marriage contract.",
  },
  {
    time: WEDDING.times.waleemah,
    title: "Waleematun-Nikaah",
    description:
      "Shared wedding banquet, goodwill messages, and joyful fellowship.",
  },
  {
    time: WEDDING.times.closing,
    title: "Closing Du'a & Send-off",
    description:
      "Collective supplication for barakah and safe journeys home.",
  },
];

export function Timeline() {
  const prefersReduced = useReducedMotion();

  return (
    <section
      id="program"
      aria-labelledby="program-heading"
      className="relative z-20 bg-porcelain px-5 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-3xl">
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 36 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="text-center"
        >
          <p className="font-sans text-[12px] font-medium tracking-[0.2em] text-lilac uppercase">
            Order of Events
          </p>
          <h2
            id="program-heading"
            className="mt-2 font-display text-[28px] text-plum md:text-[44px]"
          >
            The Day&rsquo;s Program
          </h2>
          <SectionDivider />
        </motion.div>

        <div className="relative mt-12 pl-8 sm:pl-10">
          {/* Vertical timeline line */}
          <motion.div
            aria-hidden="true"
            initial={prefersReduced ? false : { scaleY: 0 }}
            whileInView={{ scaleY: 1 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.9, ease: "easeOut" }}
            className="absolute top-2 bottom-2 left-3 w-px origin-top bg-sage-soft sm:left-4"
          />

          <div className="space-y-6">
            {PROGRAM_ITEMS.map((item, idx) => (
              <motion.div
                key={item.title}
                initial={prefersReduced ? false : { opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{
                  duration: 0.55,
                  delay: prefersReduced ? 0 : idx * 0.12,
                  ease: "easeOut",
                }}
                className="relative"
              >
                {/* Rose timeline node */}
                <span
                  aria-hidden="true"
                  className="absolute top-7 -left-[25px] flex h-3.5 w-3.5 items-center justify-center rounded-full border-2 border-porcelain bg-rose ring-4 ring-petal/50 sm:-left-[29px]"
                />
                <div
                  style={{ boxShadow: "var(--shadow-card)" }}
                  className="rounded-[20px] border border-petal bg-white p-6 sm:p-7"
                >
                  <span className="inline-block rounded-full bg-mist px-3.5 py-1 font-sans text-[11px] font-semibold tracking-[0.14em] text-plum uppercase">
                    {item.time}
                  </span>
                  <h3 className="mt-3 font-display text-[20px] text-plum md:text-[24px]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 font-body text-[18px] leading-[1.65] text-lilac">
                    {item.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

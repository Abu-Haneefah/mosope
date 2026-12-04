"use client";

import { motion, useReducedMotion } from "framer-motion";
import { SectionDivider } from "./SectionDivider";

export function DuaSection() {
  const prefersReduced = useReducedMotion();

  return (
    <section
      id="dua"
      aria-labelledby="dua-heading"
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
          Prayers For The Couple
        </p>
        <h2
          id="dua-heading"
          className="mt-2 font-display text-[28px] text-plum md:text-[42px]"
        >
          Du&rsquo;a for Barakah
        </h2>
        <SectionDivider />

        <div
          style={{ boxShadow: "var(--shadow-card)" }}
          className="mt-8 rounded-[20px] border border-petal bg-white px-6 py-10 sm:px-12"
        >
          <p
            dir="rtl"
            lang="ar"
            className="font-arabic text-[30px] leading-[1.9] text-berry sm:text-[38px]"
          >
            بَارَكَ اللَّهُ لَكُمَا وَبَارَكَ عَلَيْكُمَا وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ
          </p>
          <p className="mt-4 font-body text-[18px] italic text-plum-deep md:text-[20px]">
            Bārakallāhu lakumā wa bāraka &lsquo;alaykumā wa jama&lsquo;a
            baynakumā fī khayr.
          </p>
          <p className="mx-auto mt-3 max-w-xl font-body text-[18px] leading-[1.7] text-lilac md:text-[20px]">
            &ldquo;May Allah bless you both, shower His blessings upon you, and
            unite you together in goodness.&rdquo;
          </p>
        </div>
      </motion.div>
    </section>
  );
}

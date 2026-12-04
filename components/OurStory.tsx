"use client";

import { motion, useReducedMotion } from "framer-motion";
import { SectionDivider } from "./SectionDivider";

export function OurStory() {
  const prefersReduced = useReducedMotion();

  return (
    <section
      id="story"
      aria-labelledby="story-heading"
      className="relative z-20 bg-porcelain px-5 py-20 sm:py-24"
    >
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className="mx-auto max-w-2xl text-center"
      >
        <p className="font-sans text-[12px] font-medium tracking-[0.2em] text-lilac uppercase">
          A Note From Us
        </p>
        <h2
          id="story-heading"
          className="mt-2 font-display text-[28px] text-plum md:text-[44px]"
        >
          Two Hearts, One Du&rsquo;a
        </h2>
        <SectionDivider />

        <div
          style={{ boxShadow: "var(--shadow-card)" }}
          className="mt-8 rounded-[20px] border border-petal bg-white px-7 py-9 sm:px-12 sm:py-12"
        >
          <p className="font-body text-[19px] leading-[1.75] italic text-berry md:text-[22px]">
            &ldquo;All praise is due to Allah, Who brings together hearts in
            mercy and tranquility. With joyful gratitude, we invite our beloved
            family, teachers, and friends to witness our Aqd and share in our
            Waleematun-Nikaah.&rdquo;
          </p>
          <p className="mt-5 font-body text-[18px] leading-[1.7] text-lilac md:text-[20px]">
            Your presence and sincere prayers are the dearest gifts we could ask
            for as we begin this sacred chapter together, in sha Allah.
          </p>
          <p className="mt-6 font-display text-[16px] tracking-wider text-plum">
            Mustopha &amp; Īmān
          </p>
        </div>
      </motion.div>
    </section>
  );
}

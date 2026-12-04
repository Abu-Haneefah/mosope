"use client";

import { motion, useReducedMotion } from "framer-motion";

export function SectionDivider() {
  const prefersReduced = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="mx-auto my-2 flex w-full max-w-xs items-center justify-center gap-3 sm:max-w-sm"
    >
      <motion.div
        initial={prefersReduced ? false : { scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className="h-px flex-1 origin-right bg-sage-soft"
      />
      <motion.div
        initial={prefersReduced ? false : { scale: 0, opacity: 0 }}
        whileInView={{ scale: 1, opacity: 1 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{
          type: "spring",
          stiffness: 240,
          damping: 16,
          delay: 0.25,
        }}
        className="text-rose"
      >
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 3C13.7 3 15 4.4 15 6C16.8 5.5 18.6 6.6 19 8.4C20.5 9.2 21 11.1 20 12.6C20.4 14.3 19.3 16 17.5 16.5C16.5 18.2 14.2 19 12 19C9.8 19 7.5 18.2 6.5 16.5C4.7 16 3.6 14.3 4 12.6C3 11.1 3.5 9.2 5 8.4C5.4 6.6 7.2 5.5 9 6C9 4.4 10.3 3 12 3ZM12 7.5C10.1 7.5 8.5 9.1 8.5 11C8.5 12.9 10.1 14.5 12 14.5C13.9 14.5 15.5 12.9 15.5 11C15.5 9.1 13.9 7.5 12 7.5Z" />
        </svg>
      </motion.div>
      <motion.div
        initial={prefersReduced ? false : { scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className="h-px flex-1 origin-left bg-sage-soft"
      />
    </div>
  );
}

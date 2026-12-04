"use client";

import { motion, useReducedMotion } from "framer-motion";

export function HeartLoader({ label = "Loading..." }: { label?: string }) {
  const prefersReduced = useReducedMotion();

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[45vh] flex-col items-center justify-center gap-3 px-4 py-12"
    >
      <motion.div
        animate={
          prefersReduced
            ? undefined
            : { scale: [1, 1.09, 1, 1.06, 1] }
        }
        transition={{
          duration: 1.6,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="relative flex h-24 w-24 items-center justify-center"
      >
        {/* Soft lavender glow */}
        <span
          aria-hidden="true"
          className="absolute inset-2 rounded-full bg-mist blur-md"
        />

        {/* Love / Heart outline + soft gradient fill */}
        <svg
          aria-hidden="true"
          viewBox="0 0 100 92"
          className="relative h-24 w-24 drop-shadow-[0_6px_18px_rgba(113,88,143,0.28)]"
        >
          <defs>
            <linearGradient id="mosope-heart" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#E0C3FB" />
              <stop offset="55%" stopColor="#7E61A3" />
              <stop offset="100%" stopColor="#71588F" />
            </linearGradient>
          </defs>
          <path
            d="M50 86C50 86 8 59 8 29C8 15 19 5 32 5C40.5 5 46.8 9.5 50 15.2C53.2 9.5 59.5 5 68 5C81 5 92 15 92 29C92 59 50 86 50 86Z"
            fill="url(#mosope-heart)"
            stroke="#5A4574"
            strokeWidth="2"
          />
        </svg>

        {/* Couple initials inside the love sign */}
        <span className="absolute inset-0 flex items-center justify-center pb-2 font-display text-[17px] font-bold tracking-wider text-porcelain select-none">
          M&nbsp;&amp;&nbsp;Ī
        </span>
      </motion.div>

      <p className="font-sans text-[11px] font-medium tracking-[0.18em] text-lilac uppercase">
        {label}
      </p>
    </div>
  );
}

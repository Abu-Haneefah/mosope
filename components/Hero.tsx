"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { FloralFrame } from "./FloralFrame";

function AnimatedName({
  text,
  baseDelay,
  className,
}: {
  text: string;
  baseDelay: number;
  className: string;
}) {
  const prefersReduced = useReducedMotion();
  const letters = Array.from(text);

  if (prefersReduced) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span className={className} aria-label={text}>
      {letters.map((char, index) => (
        <motion.span
          key={`${char}-${index}`}
          aria-hidden="true"
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{
            duration: 0.55,
            delay: baseDelay + index * 0.05,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="inline-block"
        >
          {char === " " ? "\u00A0" : char}
        </motion.span>
      ))}
    </span>
  );
}

export function Hero({
  onOpenCalendar,
}: {
  onOpenCalendar?: () => void;
}) {
  const prefersReduced = useReducedMotion();

  const scrollToCountdown = () => {
    const el = document.getElementById("countdown");
    if (el) {
      el.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth" });
    }
  };

  return (
    <motion.section
      aria-label="Wedding Invitation Hero"
      initial={prefersReduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.7, ease: "easeOut" }}
      style={{ background: "var(--grad-hero)" }}
      className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden px-5 pt-36 pb-20 sm:pt-44 md:pt-52 md:pb-24"
    >
      <FloralFrame />

      {/* Soft lavender watercolor wash behind the names — slow ambient morph */}
      <motion.div
        aria-hidden="true"
        animate={
          prefersReduced
            ? undefined
            : { scale: [1, 1.08] }
        }
        transition={{
          duration: 12,
          repeat: Infinity,
          repeatType: "reverse",
          ease: "easeInOut",
        }}
        className="pointer-events-none absolute top-1/3 left-1/2 h-[340px] w-[340px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-mist/70 blur-3xl sm:h-[460px] sm:w-[460px] md:h-[560px] md:w-[560px]"
      />

      <div className="relative z-20 mx-auto flex w-full max-w-3xl flex-col items-center text-center">
        {/* Bismillah calligraphy — fade and blur in */}
        <motion.div
          initial={
            prefersReduced
              ? false
              : { opacity: 0, filter: "blur(8px)", y: -6 }
          }
          animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
          transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
          className="mb-5 sm:mb-6"
        >
          <Image
            src="/images/bismillah.png"
            alt="Bismillahir-Rahmanir-Rahim"
            width={262}
            height={66}
            priority
            className="h-[40px] w-auto object-contain sm:h-[52px] md:h-[64px]"
          />
        </motion.div>

        {/* Event line — fades up */}
        <motion.p
          initial={prefersReduced ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.4, ease: "easeOut" }}
          className="mb-8 font-sans text-[12px] leading-relaxed font-medium tracking-[0.2em] text-lilac uppercase sm:mb-10 md:text-[14px]"
        >
          Aqd and Waleematun-Nikaah
          <br />
          Notification Between
        </motion.p>

        {/* Groom */}
        <div className="flex flex-col items-center">
          <h1>
            <AnimatedName
              text="MUSTOPHA"
              baseDelay={0.6}
              className="font-display text-[44px] leading-[1.08] font-bold tracking-wide text-plum sm:text-[68px] md:text-[96px]"
            />
          </h1>
          <motion.p
            initial={prefersReduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 1.0, ease: "easeOut" }}
            className="mt-2 font-sans text-[14px] tracking-[0.15em] text-lilac uppercase md:text-[18px]"
          >
            Abū Chioma
          </motion.p>
        </div>

        {/* Ampersand — spring scale then slow pulse */}
        <motion.span
          aria-hidden="true"
          initial={prefersReduced ? false : { scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{
            type: "spring",
            stiffness: 180,
            damping: 14,
            delay: 1.1,
          }}
          className="my-4 inline-block font-display text-[56px] leading-none text-rose sm:my-5 md:my-6 md:text-[110px]"
        >
          <motion.span
            animate={
              prefersReduced
                ? undefined
                : { scale: [1, 1.05, 1] }
            }
            transition={{
              duration: 4.5,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 1.8,
            }}
            className="inline-block"
          >
            &amp;
          </motion.span>
        </motion.span>

        {/* Bride */}
        <div className="flex flex-col items-center">
          <p>
            <AnimatedName
              text="ĪMĀN"
              baseDelay={1.2}
              className="font-display text-[44px] leading-[1.08] font-bold tracking-wide text-plum sm:text-[68px] md:text-[96px]"
            />
          </p>
          <motion.p
            initial={prefersReduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 1.5, ease: "easeOut" }}
            className="mt-2 font-sans text-[14px] tracking-[0.15em] text-lilac uppercase md:text-[18px]"
          >
            Umm Umaymah
          </motion.p>
        </div>

        {/* Hashtag with thin lines drawing from center */}
        <div className="mt-10 flex flex-col items-center sm:mt-12">
          <motion.div
            initial={prefersReduced ? false : { scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.8, delay: 1.65, ease: "easeOut" }}
            className="h-px w-48 origin-center bg-sage-soft sm:w-64"
          />
          <motion.p
            initial={prefersReduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 1.75, ease: "easeOut" }}
            className="py-2.5 font-display text-[22px] tracking-wide text-plum md:text-[32px]"
          >
            #MOSOPE&rsquo;27
          </motion.p>
          <motion.div
            initial={prefersReduced ? false : { scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.8, delay: 1.65, ease: "easeOut" }}
            className="h-px w-48 origin-center bg-sage-soft sm:w-64"
          />
        </div>

        {/* Date pill — pops in with shimmer sweep every 5s */}
        <motion.div
          initial={prefersReduced ? false : { scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{
            type: "spring",
            stiffness: 220,
            damping: 18,
            delay: 1.9,
          }}
          className="mt-7 sm:mt-8"
        >
          <div
            className="relative inline-flex overflow-hidden rounded-full bg-plum p-1.5"
            style={{ boxShadow: "var(--shadow-soft)" }}
          >
            <span className="relative z-10 rounded-full border border-dashed border-petal px-8 py-2 font-display text-[14px] tracking-[0.14em] text-porcelain md:px-10 md:py-2.5 md:text-[18px]">
              30TH JAN, 2027
            </span>
            {!prefersReduced && (
              <motion.span
                aria-hidden="true"
                initial={{ x: "-130%" }}
                animate={{ x: ["-130%", "230%"] }}
                transition={{
                  duration: 1.4,
                  repeat: Infinity,
                  repeatDelay: 3.6,
                  ease: "easeInOut",
                  delay: 2.5,
                }}
                className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-porcelain/25 to-transparent"
              />
            )}
          </div>
        </motion.div>

        {/* Action buttons */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 2.05, ease: "easeOut" }}
          className="mt-9 flex flex-col items-center gap-3.5 sm:mt-10 sm:flex-row sm:gap-4"
        >
          <motion.button
            type="button"
            onClick={onOpenCalendar}
            whileHover={prefersReduced ? undefined : { y: -2 }}
            whileTap={prefersReduced ? undefined : { scale: 0.97 }}
            style={{
              background: "var(--grad-button)",
              boxShadow: "var(--shadow-soft)",
            }}
            className="inline-flex min-w-[215px] cursor-pointer items-center justify-center gap-2.5 rounded-full px-7 py-3.5 font-sans text-[13px] font-semibold tracking-[0.12em] text-porcelain uppercase transition-shadow hover:shadow-lg md:text-[15px]"
          >
            <svg
              aria-hidden="true"
              className="h-4 w-4 shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="4" width="18" height="18" rx="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            <span>Add to calendar</span>
          </motion.button>

          <motion.div
            whileHover={prefersReduced ? undefined : { y: -2 }}
            whileTap={prefersReduced ? undefined : { scale: 0.97 }}
          >
            <Link
              href="/invite/gift"
              style={{ boxShadow: "var(--shadow-card)" }}
              className="inline-flex min-w-[215px] items-center justify-center gap-2.5 rounded-full border border-petal bg-white px-7 py-3.5 font-sans text-[13px] font-semibold tracking-[0.12em] text-plum uppercase transition-colors hover:bg-mist/50 md:text-[15px]"
            >
              <svg
                aria-hidden="true"
                className="h-4 w-4 shrink-0 text-rose"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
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
        </motion.div>
      </div>

      {/* Bouncing scroll chevron at the bottom */}
      <motion.button
        type="button"
        onClick={scrollToCountdown}
        aria-label="Scroll to countdown"
        initial={prefersReduced ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.3, duration: 0.6 }}
        className="relative z-20 mt-10 flex cursor-pointer flex-col items-center gap-1 text-lilac transition-colors hover:text-plum"
      >
        <span className="font-sans text-[11px] font-medium tracking-[0.22em] uppercase">
          Scroll
        </span>
        <motion.svg
          aria-hidden="true"
          animate={prefersReduced ? undefined : { y: [0, 6, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          className="h-5 w-5 text-rose"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="6 9 12 15 18 9" />
        </motion.svg>
      </motion.button>
    </motion.section>
  );
}

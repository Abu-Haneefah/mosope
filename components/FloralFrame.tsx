"use client";

import Image from "next/image";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

export function FloralFrame() {
  const prefersReduced = useReducedMotion();
  const { scrollY } = useScroll();
  const parallaxY = useTransform(scrollY, [0, 700], [0, prefersReduced ? 0 : 90]);

  return (
    <motion.div
      aria-hidden="true"
      style={{ y: parallaxY }}
      className="pointer-events-none absolute inset-x-0 top-0 z-10 overflow-hidden select-none"
    >
      <div className="relative mx-auto flex w-full max-w-6xl justify-between">
        {/* Top-left floral cluster: swing in then gentle sway */}
        <motion.div
          initial={prefersReduced ? false : { x: -70, y: -40, rotate: -8, opacity: 0 }}
          animate={{ x: 0, y: 0, rotate: 0, opacity: 1 }}
          transition={{ duration: 1.4, ease: "easeOut" }}
          className="w-[48%] max-w-[380px] origin-top-left sm:w-[44%] md:w-[415px]"
        >
          <motion.div
            animate={
              prefersReduced
                ? undefined
                : { rotate: [-1.2, 1.5] }
            }
            transition={{
              duration: 6,
              repeat: Infinity,
              repeatType: "reverse",
              ease: "easeInOut",
              delay: 1.4,
            }}
            className="origin-top-left"
          >
            <Image
              src="/images/floral-left.png"
              alt=""
              width={415}
              height={385}
              priority
              className="h-auto w-full object-contain object-top-left mix-blend-multiply"
            />
          </motion.div>
        </motion.div>

        {/* Top-right floral cluster: swing in then gentle sway */}
        <motion.div
          initial={prefersReduced ? false : { x: 70, y: -40, rotate: 8, opacity: 0 }}
          animate={{ x: 0, y: 0, rotate: 0, opacity: 1 }}
          transition={{ duration: 1.4, ease: "easeOut" }}
          className="w-[54%] max-w-[460px] origin-top-right sm:w-[50%] md:w-[500px]"
        >
          <motion.div
            animate={
              prefersReduced
                ? undefined
                : { rotate: [1.5, -1.2] }
            }
            transition={{
              duration: 6.4,
              repeat: Infinity,
              repeatType: "reverse",
              ease: "easeInOut",
              delay: 1.4,
            }}
            className="origin-top-right"
          >
            <Image
              src="/images/floral-right.png"
              alt=""
              width={520}
              height={385}
              priority
              className="h-auto w-full object-contain object-top-right mix-blend-multiply"
            />
          </motion.div>
        </motion.div>
      </div>
    </motion.div>
  );
}

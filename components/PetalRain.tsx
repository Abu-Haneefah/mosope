"use client";

import { useMemo, useSyncExternalStore } from "react";
import { motion, useReducedMotion } from "framer-motion";

type Petal = {
  id: number;
  left: number;
  size: number;
  duration: number;
  delay: number;
  driftX: number;
  rotateStart: number;
  rotateEnd: number;
  opacity: number;
  color: string;
};

const PETAL_COLORS = ["#E0C3FB", "#7E61A3", "#E0C3FB", "#9D7EC2"];

function createPetals(count: number): Petal[] {
  return Array.from({ length: count }, (_, i) => {
    const seed = (i * 37 + 13) % 100;
    return {
      id: i,
      left: (i * 100) / count + ((seed % 7) - 3),
      size: 10 + (seed % 10),
      duration: 11 + (seed % 8),
      delay: -(seed % 12),
      driftX: (seed % 2 === 0 ? 1 : -1) * (18 + (seed % 28)),
      rotateStart: seed * 3,
      rotateEnd: seed * 3 + (seed % 2 === 0 ? 220 : -220),
      opacity: 0.3 + (seed % 30) / 100,
      color: PETAL_COLORS[i % PETAL_COLORS.length],
    };
  });
}

function subscribeViewport(cb: () => void) {
  window.addEventListener("resize", cb);
  return () => window.removeEventListener("resize", cb);
}

export function PetalRain() {
  const prefersReduced = useReducedMotion();
  const mode = useSyncExternalStore<"ssr" | "mobile" | "desktop">(
    subscribeViewport,
    () => (window.innerWidth < 768 ? "mobile" : "desktop"),
    () => "ssr"
  );

  const petals = useMemo(() => {
    if (prefersReduced || mode === "ssr") return [];
    return createPetals(mode === "mobile" ? 9 : 16);
  }, [prefersReduced, mode]);

  if (prefersReduced || petals.length === 0) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
    >
      {petals.map((petal) => (
        <motion.div
          key={petal.id}
          initial={{
            y: "-8vh",
            x: 0,
            rotate: petal.rotateStart,
            opacity: 0,
          }}
          animate={{
            y: "108vh",
            x: [0, petal.driftX, -petal.driftX * 0.6, petal.driftX * 0.4, 0],
            rotate: petal.rotateEnd,
            opacity: [0, petal.opacity, petal.opacity, 0],
          }}
          transition={{
            duration: petal.duration,
            delay: petal.delay,
            repeat: Infinity,
            ease: "linear",
          }}
          style={{
            position: "absolute",
            left: `${Math.max(2, Math.min(96, petal.left))}%`,
            width: petal.size,
            height: petal.size * 1.3,
          }}
        >
          <svg viewBox="0 0 24 32" fill="none" className="h-full w-full">
            <path
              d="M12 1C18 7 23 14 21 22C19.5 28 15 31 12 31C9 31 4.5 28 3 22C1 14 6 7 12 1Z"
              fill={petal.color}
            />
          </svg>
        </motion.div>
      ))}
    </div>
  );
}

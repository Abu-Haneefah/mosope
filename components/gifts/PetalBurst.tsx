"use client";

import { useEffect } from "react";
import { motion, useReducedMotion } from "framer-motion";

const BURST_PETALS = Array.from({ length: 24 }, (_, i) => {
  const angle = (i / 24) * Math.PI * 2;
  const dist = 110 + ((i * 43) % 190);
  return {
    id: i,
    x: Math.cos(angle) * dist,
    y: Math.sin(angle) * dist - 40,
    rotate: (i % 2 === 0 ? 1 : -1) * (90 + (i * 27) % 180),
    color: i % 3 === 0 ? "#7E61A3" : i % 2 === 0 ? "#E0C3FB" : "#71588F",
    size: 10 + (i % 7),
  };
});

export function PetalBurst({
  active,
  onDone,
}: {
  active: boolean;
  onDone?: () => void;
}) {
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (!active) return;
    const timer = setTimeout(() => {
      onDone?.();
    }, 1500);
    return () => clearTimeout(timer);
  }, [active, onDone]);

  if (!active || prefersReduced) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center overflow-hidden"
    >
      {BURST_PETALS.map((p) => (
        <motion.span
          key={p.id}
          initial={{ x: 0, y: 0, scale: 0.4, opacity: 1, rotate: 0 }}
          animate={{
            x: p.x,
            y: p.y,
            scale: [0.4, 1.15, 0.85],
            opacity: [1, 1, 0],
            rotate: p.rotate,
          }}
          transition={{ duration: 1.25, ease: "easeOut" }}
          style={{
            position: "absolute",
            width: p.size,
            height: p.size * 1.35,
            backgroundColor: p.color,
            borderRadius: "60% 40% 60% 40%",
          }}
        />
      ))}
    </div>
  );
}

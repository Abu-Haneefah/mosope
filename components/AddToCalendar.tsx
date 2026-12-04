"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  buildGoogleCalendarUrl,
  buildOutlookCalendarUrl,
} from "@/lib/calendar";
import { WEDDING } from "@/lib/constants";

const MINI_PETALS = [
  { x: -32, y: -24, r: -30 },
  { x: 34, y: -22, r: 35 },
  { x: -24, y: 20, r: -18 },
  { x: 28, y: 22, r: 24 },
  { x: 0, y: -34, r: 10 },
];

const emptySubscribe = () => () => {};
const getServerOrigin = () =>
  process.env.NEXT_PUBLIC_SITE_URL || "https://mosope27.com";

export function AddToCalendar({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const prefersReduced = useReducedMotion();
  const [added, setAdded] = useState(false);
  const siteUrl = useSyncExternalStore(
    emptySubscribe,
    () => window.location.origin,
    getServerOrigin
  );

  const handleClose = () => {
    setAdded(false);
    onClose();
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setAdded(false);
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  const markAdded = () => {
    setAdded(true);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="calendar-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-berry/45 px-4 backdrop-blur-xs"
          onClick={handleClose}
        >
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
            style={{ boxShadow: "var(--shadow-soft)" }}
            className="relative w-full max-w-md rounded-[20px] border border-petal bg-porcelain p-6 sm:p-8"
          >
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close calendar modal"
              className="absolute top-4 right-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-lilac transition-colors hover:bg-mist hover:text-plum"
            >
              ✕
            </button>

            <div className="text-center">
              <div className="relative mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-mist text-plum">
                {added ? (
                  <motion.svg
                    initial={prefersReduced ? false : { scale: 0.5 }}
                    animate={{ scale: 1 }}
                    className="h-6 w-6 text-plum"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </motion.svg>
                ) : (
                  <svg
                    className="h-6 w-6 text-rose"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <rect x="3" y="4" width="18" height="18" rx="2" />
                    <line x1="16" y1="2" x2="16" y2="6" />
                    <line x1="8" y1="2" x2="8" y2="6" />
                    <line x1="3" y1="10" x2="21" y2="10" />
                  </svg>
                )}

                {added &&
                  !prefersReduced &&
                  MINI_PETALS.map((p, idx) => (
                    <motion.span
                      key={idx}
                      initial={{ x: 0, y: 0, opacity: 1, scale: 0.6 }}
                      animate={{
                        x: p.x,
                        y: p.y,
                        opacity: 0,
                        scale: 1,
                        rotate: p.r,
                      }}
                      transition={{ duration: 0.7, ease: "easeOut" }}
                      className="pointer-events-none absolute h-2.5 w-2 rounded-full bg-petal"
                    />
                  ))}
              </div>

              <h3
                id="calendar-modal-title"
                className="mt-4 font-display text-[24px] text-plum"
              >
                {added ? "Added. See you there, in sha Allah." : "Add to Calendar"}
              </h3>
              <p className="mt-1 font-body text-[17px] text-lilac">
                {WEDDING.dateFull} · {WEDDING.venue.name}
              </p>
            </div>

            <div className="mt-6 space-y-3">
              <a
                href="/invite/calendar.ics"
                download="MOSOPE27.ics"
                onClick={markAdded}
                style={{ background: "var(--grad-button)" }}
                className="flex w-full items-center justify-between rounded-full px-5 py-3.5 font-sans text-[13px] font-semibold tracking-[0.08em] text-porcelain uppercase transition-transform hover:-translate-y-0.5"
              >
                <span>Apple Calendar / Outlook (.ics)</span>
                <span className="text-[11px] font-normal opacity-90">
                  With reminders
                </span>
              </a>

              <a
                href={buildGoogleCalendarUrl(siteUrl)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={markAdded}
                className="flex w-full items-center justify-between rounded-full border border-petal bg-white px-5 py-3.5 font-sans text-[13px] font-semibold tracking-[0.08em] text-plum uppercase transition-colors hover:bg-mist/50"
              >
                <span>Google Calendar</span>
                <span aria-hidden="true">↗</span>
              </a>

              <a
                href={buildOutlookCalendarUrl(siteUrl)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={markAdded}
                className="flex w-full items-center justify-between rounded-full border border-petal bg-white px-5 py-3.5 font-sans text-[13px] font-semibold tracking-[0.08em] text-plum uppercase transition-colors hover:bg-mist/50"
              >
                <span>Outlook.com</span>
                <span aria-hidden="true">↗</span>
              </a>
            </div>

            <p className="mt-5 rounded-xl bg-mist/60 px-4 py-3 text-center font-body text-[15px] leading-snug text-plum-deep">
              Apple Calendar &amp; Outlook include reminders (1 week, 1 day, and
              2 hours before). On Google Calendar, tap the event in your
              calendar to adjust your reminder.
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

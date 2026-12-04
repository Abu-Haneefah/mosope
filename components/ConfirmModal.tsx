"use client";

import { useEffect } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

export type ConfirmModalProps = {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "primary" | "danger";
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

export function ConfirmModal({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "primary",
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !loading) {
        onCancel();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, loading, onCancel]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={() => {
            if (!loading) onCancel();
          }}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-berry/45 px-4 backdrop-blur-xs"
        >
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, scale: 0.94, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, scale: 0.96, y: 6 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
            style={{ boxShadow: "var(--shadow-soft)" }}
            className="w-full max-w-md rounded-[20px] border border-petal bg-white p-6 sm:p-7"
          >
            <h3
              id="confirm-modal-title"
              className="font-display text-[22px] text-plum"
            >
              {title}
            </h3>
            <p className="mt-2 font-sans text-[14px] leading-relaxed text-lilac">
              {description}
            </p>

            <div className="mt-6 flex flex-wrap justify-end gap-2.5">
              <button
                type="button"
                disabled={loading}
                onClick={onCancel}
                className="cursor-pointer rounded-full border border-petal bg-porcelain px-5 py-2 font-sans text-[12px] font-semibold tracking-wider text-plum uppercase hover:bg-mist/50 disabled:opacity-50"
              >
                {cancelLabel}
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={onConfirm}
                style={
                  variant === "primary"
                    ? { background: "var(--grad-button)" }
                    : undefined
                }
                className={`cursor-pointer rounded-full px-5 py-2 font-sans text-[12px] font-semibold tracking-wider uppercase disabled:opacity-50 ${
                  variant === "danger"
                    ? "bg-plum-deep text-porcelain hover:bg-berry"
                    : "text-porcelain"
                }`}
              >
                {loading ? "Please wait..." : confirmLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

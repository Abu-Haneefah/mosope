"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { GiftItem } from "@/lib/types";
import { giftReserveSchema, type GiftReserveValues } from "@/lib/schemas";
import { formatNaira } from "@/lib/utils";
import { WEDDING } from "@/lib/constants";
import { ConfirmModal } from "@/components/ConfirmModal";

export function GiftModal({
  item,
  onClose,
  onReserved,
}: {
  item: GiftItem | null;
  onClose: () => void;
  onReserved: (itemId: string) => void;
}) {
  const prefersReduced = useReducedMotion();
  const [serverError, setServerError] = useState<string | null>(null);
  const [pendingValues, setPendingValues] = useState<GiftReserveValues | null>(
    null
  );
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    formState: { errors },
  } = useForm<GiftReserveValues>({
    resolver: zodResolver(giftReserveSchema),
    defaultValues: {
      giverName: "",
      giverPhone: "",
      giverEmail: "",
      deliveryMethod: "bring",
      note: "",
      website: "",
    },
  });

  const deliveryMethod = useWatch({ control, name: "deliveryMethod" });

  const confirmAndSubmit = async () => {
    if (!item || !pendingValues) return;
    setServerError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/gifts/reserve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          itemId: item.id,
          ...pendingValues,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setServerError(data.error || "Could not reserve this gift.");
        setPendingValues(null);
        return;
      }

      setPendingValues(null);
      onReserved(item.id);
      reset();
    } catch {
      setServerError("Network error. Please try again.");
      setPendingValues(null);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reserve-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-berry/45 px-4 py-6 backdrop-blur-xs"
          onClick={onClose}
        >
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
            style={{ boxShadow: "var(--shadow-soft)" }}
            className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-[20px] border border-petal bg-porcelain p-6 sm:p-8"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="absolute top-4 right-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-lilac hover:bg-mist hover:text-plum"
            >
              ✕
            </button>

            <p className="font-sans text-[11px] font-semibold tracking-[0.16em] text-lilac uppercase">
              Reserve Physical Gift
            </p>
            <h3
              id="reserve-modal-title"
              className="mt-1 font-display text-[24px] text-plum"
            >
              {item.title}
            </h3>
            {item.price_estimate ? (
              <p className="mt-0.5 font-sans text-[13px] font-semibold text-rose">
                Est. {formatNaira(item.price_estimate)}
              </p>
            ) : null}

            <form
              onSubmit={handleSubmit((values) => setPendingValues(values))}
              noValidate
              className="mt-5 space-y-4"
            >
              <input
                type="text"
                {...register("website")}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="hidden"
              />

              <div>
                <label
                  htmlFor="res-name"
                  className="block font-sans text-[12px] font-semibold tracking-[0.12em] text-lilac uppercase"
                >
                  Full Name *
                </label>
                <input
                  id="res-name"
                  type="text"
                  {...register("giverName")}
                  placeholder="Your full name"
                  className="mt-1.5 w-full rounded-xl border border-petal bg-white px-4 py-2.5 font-sans text-[14px] text-berry outline-none focus:border-plum"
                />
                {errors.giverName && (
                  <p className="mt-1 font-sans text-[12px] text-plum-deep">
                    {errors.giverName.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="res-phone"
                  className="block font-sans text-[12px] font-semibold tracking-[0.12em] text-lilac uppercase"
                >
                  Phone Number *
                </label>
                <input
                  id="res-phone"
                  type="tel"
                  {...register("giverPhone")}
                  placeholder="e.g. 08012345678"
                  className="mt-1.5 w-full rounded-xl border border-petal bg-white px-4 py-2.5 font-sans text-[14px] text-berry outline-none focus:border-plum"
                />
                {errors.giverPhone && (
                  <p className="mt-1 font-sans text-[12px] text-plum-deep">
                    {errors.giverPhone.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="res-email"
                  className="block font-sans text-[12px] font-semibold tracking-[0.12em] text-lilac uppercase"
                >
                  Email (Optional)
                </label>
                <input
                  id="res-email"
                  type="email"
                  {...register("giverEmail")}
                  placeholder="you@example.com"
                  className="mt-1.5 w-full rounded-xl border border-petal bg-white px-4 py-2.5 font-sans text-[14px] text-berry outline-none focus:border-plum"
                />
                {errors.giverEmail && (
                  <p className="mt-1 font-sans text-[12px] text-plum-deep">
                    {errors.giverEmail.message}
                  </p>
                )}
              </div>

              <div>
                <span className="block font-sans text-[12px] font-semibold tracking-[0.12em] text-lilac uppercase">
                  How Will You Deliver It?
                </span>
                <div className="mt-2 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setValue("deliveryMethod", "bring")}
                    className={`cursor-pointer rounded-xl border px-3 py-2.5 font-sans text-[12px] font-semibold transition-colors ${
                      deliveryMethod === "bring"
                        ? "border-plum bg-plum text-porcelain"
                        : "border-petal bg-white text-plum hover:bg-mist/50"
                    }`}
                  >
                    Bring on the day
                  </button>
                  <button
                    type="button"
                    onClick={() => setValue("deliveryMethod", "deliver")}
                    className={`cursor-pointer rounded-xl border px-3 py-2.5 font-sans text-[12px] font-semibold transition-colors ${
                      deliveryMethod === "deliver"
                        ? "border-plum bg-plum text-porcelain"
                        : "border-petal bg-white text-plum hover:bg-mist/50"
                    }`}
                  >
                    Deliver to address
                  </button>
                </div>
                {deliveryMethod === "deliver" && (
                  <p className="mt-2 rounded-xl bg-mist/60 px-3.5 py-2.5 font-body text-[15px] text-plum-deep">
                    Drop-off: {WEDDING.dropOffAddress} · Contact:{" "}
                    {WEDDING.groom.phone}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="res-note"
                  className="block font-sans text-[12px] font-semibold tracking-[0.12em] text-lilac uppercase"
                >
                  Note / Du&rsquo;a (Optional)
                </label>
                <textarea
                  id="res-note"
                  rows={2}
                  {...register("note")}
                  placeholder="Any delivery details or prayers..."
                  className="mt-1.5 w-full rounded-xl border border-petal bg-white px-4 py-2.5 font-sans text-[14px] text-berry outline-none focus:border-plum"
                />
                {errors.note && (
                  <p className="mt-1 font-sans text-[12px] text-plum-deep">
                    {errors.note.message}
                  </p>
                )}
              </div>

              {serverError && (
                <p
                  role="alert"
                  className="rounded-xl bg-mist/70 px-4 py-2.5 font-sans text-[13px] font-medium text-plum-deep"
                >
                  {serverError}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                style={{
                  background: "var(--grad-button)",
                  boxShadow: "var(--shadow-soft)",
                }}
                className="w-full cursor-pointer rounded-full px-6 py-3.5 font-sans text-[13px] font-semibold tracking-[0.12em] text-porcelain uppercase disabled:cursor-not-allowed disabled:opacity-60"
              >
                Confirm Gift Pledge
              </button>
            </form>
          </motion.div>

          <ConfirmModal
            open={pendingValues !== null}
            title="Reserve This Gift?"
            description={
              pendingValues
                ? `Reserve "${item.title}" in the name of ${pendingValues.giverName}? It will immediately be marked as Reserved for you.`
                : ""
            }
            confirmLabel="Yes, Reserve Gift"
            loading={submitting}
            onConfirm={confirmAndSubmit}
            onCancel={() => setPendingValues(null)}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

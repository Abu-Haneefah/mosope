"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { WEDDING } from "@/lib/constants";
import { cashGiftSchema, type CashGiftValues } from "@/lib/schemas";
import { formatNaira } from "@/lib/utils";
import { ConfirmModal } from "@/components/ConfirmModal";
import { PetalBurst } from "./PetalBurst";

const QUICK_AMOUNTS = [5000, 10000, 20000, 50000];

const COPY_BURST = [
  { x: -18, y: -14 },
  { x: 18, y: -16 },
  { x: -14, y: 14 },
  { x: 16, y: 12 },
];

export function CashCard() {
  const prefersReduced = useReducedMotion();
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [selectedChip, setSelectedChip] = useState<number | "custom">(10000);
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [submittedAmount, setSubmittedAmount] = useState<number | null>(null);
  const [burstActive, setBurstActive] = useState(false);
  const [pendingValues, setPendingValues] = useState<CashGiftValues | null>(
    null
  );
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<CashGiftValues>({
    resolver: zodResolver(cashGiftSchema),
    defaultValues: {
      giverName: "",
      giverPhone: "",
      giverEmail: "",
      amount: "10000",
      message: "",
      website: "",
    },
  });

  const handleCopy = async (idx: number, accountNumber: string) => {
    try {
      await navigator.clipboard.writeText(accountNumber);
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(null), 2000);
    } catch {
      // Clipboard blocked
    }
  };

  const handleChip = (val: number | "custom") => {
    setSelectedChip(val);
    setValue("amount", val === "custom" ? "" : String(val), {
      shouldValidate: val !== "custom",
    });
  };

  const confirmAndSubmit = async () => {
    if (!pendingValues) return;
    setServerError(null);
    setSubmitting(true);
    const parsedAmount = Number(pendingValues.amount);

    try {
      const formData = new FormData();
      formData.append("giverName", pendingValues.giverName);
      formData.append("giverPhone", pendingValues.giverPhone);
      formData.append("giverEmail", pendingValues.giverEmail);
      formData.append("amount", String(parsedAmount));
      formData.append("message", pendingValues.message);
      formData.append("website", pendingValues.website);
      if (proofFile) {
        formData.append("proof", proofFile);
      }

      const res = await fetch("/api/gifts/cash", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        setServerError(data.error || "Could not submit your gift details.");
        setPendingValues(null);
        return;
      }

      setPendingValues(null);
      setSubmittedAmount(parsedAmount);
      setBurstActive(true);
    } catch {
      setServerError("Network error. Please check your connection and try again.");
      setPendingValues(null);
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setSubmittedAmount(null);
    setProofFile(null);
    setServerError(null);
    setSelectedChip(10000);
    reset({
      giverName: "",
      giverPhone: "",
      giverEmail: "",
      amount: "10000",
      message: "",
      website: "",
    });
  };

  return (
    <div className="space-y-8">
      <PetalBurst active={burstActive} onDone={() => setBurstActive(false)} />

      {/* Bank account cards */}
      <div className="grid gap-5">
        {WEDDING.bankAccounts.map((acc, idx) => {
          const isCopied = copiedIdx === idx;
          return (
            <div
              key={acc.label}
              style={{ boxShadow: "var(--shadow-card)" }}
              className="rounded-[20px] border border-petal bg-white p-6"
            >
              <p className="font-sans text-[11px] font-semibold tracking-[0.15em] text-lilac uppercase">
                {acc.label}
              </p>
              <h3 className="mt-2 font-display text-[20px] text-plum">
                {acc.bankName}
              </h3>
              <p className="mt-1 font-body text-[18px] text-berry">
                {acc.accountName}
              </p>

              <div className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-porcelain px-4 py-3">
                <span className="font-sans text-[16px] font-semibold tracking-wider text-plum-deep tabular-nums">
                  {acc.accountNumber}
                </span>

                <button
                  type="button"
                  onClick={() => handleCopy(idx, acc.accountNumber)}
                  className="relative inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-petal bg-white px-3.5 py-1.5 font-sans text-[11px] font-semibold tracking-wider text-plum uppercase transition-colors hover:bg-mist/60"
                >
                  {isCopied ? (
                    <>
                      <svg
                        className="h-3.5 w-3.5 text-plum"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                      >
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      <span>Copied</span>
                      {!prefersReduced &&
                        COPY_BURST.map((b, bIdx) => (
                          <motion.span
                            key={bIdx}
                            initial={{ x: 0, y: 0, opacity: 1, scale: 0.5 }}
                            animate={{ x: b.x, y: b.y, opacity: 0, scale: 1 }}
                            transition={{ duration: 0.5 }}
                            className="pointer-events-none absolute top-1/2 left-1/2 h-1.5 w-1.5 rounded-full bg-rose"
                          />
                        ))}
                    </>
                  ) : (
                    <>
                      <svg
                        className="h-3.5 w-3.5 text-rose"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                      >
                        <rect x="9" y="9" width="13" height="13" rx="2" />
                        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                      </svg>
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Confirmation / Submission Form */}
      {submittedAmount !== null ? (
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          style={{ boxShadow: "var(--shadow-card)" }}
          className="rounded-[20px] border border-petal bg-white p-8 text-center sm:p-10"
        >
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-mist text-plum">
            <svg
              className="h-7 w-7"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <h3 className="mt-4 font-display text-[26px] text-plum">
            Jazakumullahu Khayran!
          </h3>
          <p className="mx-auto mt-2 max-w-md font-body text-[19px] leading-relaxed text-berry">
            Thank you for your generous cash gift of{" "}
            <span className="font-semibold text-plum">
              {formatNaira(submittedAmount)}
            </span>
            . Your gift details have been recorded for confirmation.
          </p>
          <button
            type="button"
            onClick={resetForm}
            className="mt-6 cursor-pointer rounded-full border border-petal bg-porcelain px-6 py-2.5 font-sans text-[12px] font-semibold tracking-[0.12em] text-plum uppercase hover:bg-mist/60"
          >
            Send another gift note
          </button>
        </motion.div>
      ) : (
        <form
          onSubmit={handleSubmit((values) => setPendingValues(values))}
          noValidate
          style={{ boxShadow: "var(--shadow-card)" }}
          className="rounded-[20px] border border-petal bg-white p-6 sm:p-8"
        >
          <h3 className="font-display text-[22px] text-plum">
            Record Your Cash Gift
          </h3>
          <p className="mt-1 font-body text-[17px] text-lilac">
            Once you have transferred to the account above, record your gift
            below so Mustopha knows who to thank and pray for.
          </p>

          <input
            type="text"
            {...register("website")}
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="hidden"
          />

          <div className="mt-6">
            <label className="block font-sans text-[12px] font-semibold tracking-[0.14em] text-lilac uppercase">
              Gift Amount (₦)
            </label>
            <div className="mt-2.5 flex flex-wrap gap-2.5">
              {QUICK_AMOUNTS.map((val) => {
                const active = selectedChip === val;
                return (
                  <button
                    key={val}
                    type="button"
                    onClick={() => handleChip(val)}
                    className={`cursor-pointer rounded-full px-4 py-2 font-sans text-[13px] font-semibold transition-colors ${
                      active
                        ? "bg-plum text-porcelain"
                        : "border border-petal bg-porcelain text-plum hover:bg-mist/70"
                    }`}
                  >
                    {formatNaira(val)}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => handleChip("custom")}
                className={`cursor-pointer rounded-full px-4 py-2 font-sans text-[13px] font-semibold transition-colors ${
                  selectedChip === "custom"
                    ? "bg-plum text-porcelain"
                    : "border border-petal bg-porcelain text-plum hover:bg-mist/70"
                }`}
              >
                Custom
              </button>
            </div>

            <input
              type="number"
              min="100"
              step="any"
              {...register("amount", {
                onChange: () => setSelectedChip("custom"),
              })}
              placeholder="Enter amount in Naira"
              className="mt-3 w-full rounded-xl border border-petal bg-porcelain px-4 py-3 font-sans text-[15px] text-berry outline-none focus:border-plum"
            />
            {errors.amount && (
              <p className="mt-1 font-sans text-[12px] text-plum-deep">
                {errors.amount.message}
              </p>
            )}
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="cash-name"
                className="block font-sans text-[12px] font-semibold tracking-[0.12em] text-lilac uppercase"
              >
                Full Name *
              </label>
              <input
                id="cash-name"
                type="text"
                {...register("giverName")}
                placeholder="e.g. Aisha Ibrahim"
                className="mt-1.5 w-full rounded-xl border border-petal bg-porcelain px-4 py-3 font-sans text-[14px] text-berry outline-none focus:border-plum"
              />
              {errors.giverName && (
                <p className="mt-1 font-sans text-[12px] text-plum-deep">
                  {errors.giverName.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="cash-phone"
                className="block font-sans text-[12px] font-semibold tracking-[0.12em] text-lilac uppercase"
              >
                Phone Number *
              </label>
              <input
                id="cash-phone"
                type="tel"
                {...register("giverPhone")}
                placeholder="e.g. 08012345678"
                className="mt-1.5 w-full rounded-xl border border-petal bg-porcelain px-4 py-3 font-sans text-[14px] text-berry outline-none focus:border-plum"
              />
              {errors.giverPhone && (
                <p className="mt-1 font-sans text-[12px] text-plum-deep">
                  {errors.giverPhone.message}
                </p>
              )}
            </div>
          </div>

          <div className="mt-4">
            <label
              htmlFor="cash-email"
              className="block font-sans text-[12px] font-semibold tracking-[0.12em] text-lilac uppercase"
            >
              Email (Optional)
            </label>
            <input
              id="cash-email"
              type="email"
              {...register("giverEmail")}
              placeholder="you@example.com"
              className="mt-1.5 w-full rounded-xl border border-petal bg-porcelain px-4 py-3 font-sans text-[14px] text-berry outline-none focus:border-plum"
            />
            {errors.giverEmail && (
              <p className="mt-1 font-sans text-[12px] text-plum-deep">
                {errors.giverEmail.message}
              </p>
            )}
          </div>

          <div className="mt-4">
            <label
              htmlFor="cash-message"
              className="block font-sans text-[12px] font-semibold tracking-[0.12em] text-lilac uppercase"
            >
              Du&rsquo;a / Message for the Couple (Optional)
            </label>
            <textarea
              id="cash-message"
              rows={3}
              {...register("message")}
              placeholder="Barakallahu lakuma..."
              className="mt-1.5 w-full rounded-xl border border-petal bg-porcelain px-4 py-3 font-sans text-[14px] text-berry outline-none focus:border-plum"
            />
            {errors.message && (
              <p className="mt-1 font-sans text-[12px] text-plum-deep">
                {errors.message.message}
              </p>
            )}
          </div>

          <div className="mt-4">
            <label
              htmlFor="cash-proof"
              className="block font-sans text-[12px] font-semibold tracking-[0.12em] text-lilac uppercase"
            >
              Payment Proof Screenshot / PDF (Optional, max 5 MB)
            </label>
            <input
              id="cash-proof"
              type="file"
              accept="image/jpeg,image/png,image/webp,application/pdf"
              onChange={(e) => setProofFile(e.target.files?.[0] || null)}
              className="mt-1.5 block w-full cursor-pointer rounded-xl border border-dashed border-petal bg-porcelain px-4 py-3 font-sans text-[13px] text-lilac file:mr-3 file:rounded-full file:border-0 file:bg-mist file:px-3.5 file:py-1.5 file:font-sans file:text-[12px] file:font-semibold file:text-plum"
            />
          </div>

          {serverError && (
            <p
              role="alert"
              className="mt-4 rounded-xl bg-mist/70 px-4 py-2.5 font-sans text-[13px] font-medium text-plum-deep"
            >
              {serverError}
            </p>
          )}

          <div className="mt-6">
            <motion.button
              type="submit"
              disabled={submitting}
              whileHover={prefersReduced ? undefined : { y: -2 }}
              whileTap={prefersReduced ? undefined : { scale: 0.97 }}
              style={{
                background: "var(--grad-button)",
                boxShadow: "var(--shadow-soft)",
              }}
              className="w-full cursor-pointer rounded-full px-6 py-3.5 font-sans text-[13px] font-semibold tracking-[0.12em] text-porcelain uppercase disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:min-w-[240px]"
            >
              I Have Sent This Gift
            </motion.button>
          </div>
        </form>
      )}

      <ConfirmModal
        open={pendingValues !== null}
        title="Confirm Cash Gift Details?"
        description={
          pendingValues
            ? `Record a cash gift of ${formatNaira(Number(pendingValues.amount))} from ${pendingValues.giverName}?`
            : ""
        }
        confirmLabel="Submit Gift"
        loading={submitting}
        onConfirm={confirmAndSubmit}
        onCancel={() => setPendingValues(null)}
      />
    </div>
  );
}

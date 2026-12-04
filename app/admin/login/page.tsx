"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { adminLoginSchema, type AdminLoginValues } from "@/lib/schemas";

export default function AdminLoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AdminLoginValues>({
    resolver: zodResolver(adminLoginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (values: AdminLoginValues) => {
    setServerError(null);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) {
        setServerError(data.error || "Sign in failed.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setServerError("Network error. Please try again.");
    }
  };

  return (
    <main
      style={{ background: "var(--grad-hero)" }}
      className="relative flex min-h-screen items-center justify-center overflow-hidden px-5 py-12"
    >
      {/* Subtle corner floral/petal SVG accents */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 h-28 w-28 opacity-75"
        viewBox="0 0 120 120"
        fill="none"
      >
        <path
          d="M0 0C36 8 68 38 78 76C42 66 12 36 0 0Z"
          fill="#E0C3FB"
          fillOpacity="0.55"
        />
        <path
          d="M16 0C48 6 76 16 98 36C68 38 38 26 16 0Z"
          stroke="#C9CDBE"
          strokeWidth="1.2"
        />
        <circle cx="38" cy="36" r="10" stroke="#E0C3FB" strokeWidth="1" />
        <circle cx="38" cy="36" r="3" fill="#7E61A3" fillOpacity="0.4" />
      </svg>

      <svg
        aria-hidden="true"
        className="pointer-events-none absolute right-0 bottom-0 h-28 w-28 rotate-180 opacity-75"
        viewBox="0 0 120 120"
        fill="none"
      >
        <path
          d="M0 0C36 8 68 38 78 76C42 66 12 36 0 0Z"
          fill="#E0C3FB"
          fillOpacity="0.55"
        />
        <path
          d="M16 0C48 6 76 16 98 36C68 38 38 26 16 0Z"
          stroke="#C9CDBE"
          strokeWidth="1.2"
        />
        <circle cx="38" cy="36" r="10" stroke="#E0C3FB" strokeWidth="1" />
        <circle cx="38" cy="36" r="3" fill="#7E61A3" fillOpacity="0.4" />
      </svg>

      <div
        style={{ boxShadow: "var(--shadow-soft)" }}
        className="relative z-10 w-full max-w-[440px] rounded-[24px] border border-petal bg-white px-7 py-9 sm:px-10 sm:py-10"
      >
        <div className="flex justify-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-petal bg-mist/70 px-4 py-1 font-sans text-[10px] font-semibold tracking-[0.16em] text-plum uppercase">
            <svg
              aria-hidden="true"
              className="h-3 w-3 text-rose"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <rect x="3" y="11" width="18" height="11" rx="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
            <span>#MOSOPE&rsquo;27 · Super Admin</span>
          </span>
        </div>

        <h1 className="mt-4 text-center font-display text-[26px] tracking-wide text-plum sm:text-[30px]">
          Mustopha &amp; Īmān
        </h1>

        <div className="mx-auto my-3 flex max-w-[200px] items-center gap-3">
          <div className="h-px flex-1 bg-sage-soft" />
          <svg
            aria-hidden="true"
            className="h-3.5 w-3.5 text-rose"
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M12 3C13.7 3 15 4.4 15 6C16.8 5.5 18.6 6.6 19 8.4C20.5 9.2 21 11.1 20 12.6C20.4 14.3 19.3 16 17.5 16.5C16.5 18.2 14.2 19 12 19C9.8 19 7.5 18.2 6.5 16.5C4.7 16 3.6 14.3 4 12.6C3 11.1 3.5 9.2 5 8.4C5.4 6.6 7.2 5.5 9 6C9 4.4 10.3 3 12 3Z" />
          </svg>
          <div className="h-px flex-1 bg-sage-soft" />
        </div>

        <p className="mx-auto max-w-xs text-center font-body text-[17px] leading-snug italic text-lilac">
          Private gift ledger &amp; registry dashboard for Mustopha.
        </p>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-7 space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="block font-sans text-[11px] font-semibold tracking-[0.12em] text-plum-deep uppercase"
            >
              Admin Email
            </label>
            <div className="relative mt-1.5">
              <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-rose">
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <rect x="2" y="4" width="20" height="16" rx="2" />
                  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                </svg>
              </span>
              <input
                id="admin-email"
                type="email"
                autoFocus
                {...register("email")}
                placeholder="Hassanmustapha450@gmail.com"
                className="w-full rounded-xl border border-petal bg-porcelain py-3 pr-4 pl-10 font-sans text-[13px] text-berry outline-none transition-colors focus:border-plum"
              />
            </div>
            {errors.email && (
              <p className="mt-1 text-[12px] text-plum-deep">
                {errors.email.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block font-sans text-[11px] font-semibold tracking-[0.12em] text-plum-deep uppercase"
            >
              Admin Password
            </label>
            <div className="relative mt-1.5">
              <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-rose">
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <circle cx="7.5" cy="15.5" r="4.5" />
                  <path d="m21 2-9.6 9.6M15.5 7.5l3 3L22 7l-3-3" />
                </svg>
              </span>
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                {...register("password")}
                placeholder="Enter your password"
                className="w-full rounded-xl border border-petal bg-porcelain py-3 pr-10 pl-10 font-sans text-[13px] text-berry outline-none transition-colors focus:border-plum"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-lilac hover:text-plum"
              >
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              </button>
            </div>
            {errors.password && (
              <p className="mt-1 text-[12px] text-plum-deep">
                {errors.password.message}
              </p>
            )}
            <p className="mt-2 font-sans text-[11px] text-lilac">
              Signed httpOnly session · stays active for 7 days.
            </p>
          </div>

          {serverError && (
            <p
              role="alert"
              className="rounded-xl bg-mist/70 px-4 py-2.5 text-[13px] font-medium text-plum-deep"
            >
              {serverError}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            style={{
              background: "var(--grad-button)",
              boxShadow: "var(--shadow-soft)",
            }}
            className="mt-2 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full px-6 py-3.5 font-sans text-[12px] font-semibold tracking-[0.14em] text-porcelain uppercase transition-transform hover:-translate-y-0.5 disabled:opacity-60"
          >
            <svg
              aria-hidden="true"
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
            <span>{isSubmitting ? "Signing in..." : "Unlock Dashboard"}</span>
          </button>
        </form>

        <div className="mt-7 flex items-center justify-between border-t border-sage-soft/70 pt-4 text-[11px]">
          <span className="font-sans font-semibold tracking-[0.14em] text-lilac uppercase">
            Private Route
          </span>
          <span className="font-body text-[14px] italic text-lilac">
            30th January, 2027
          </span>
        </div>
      </div>
    </main>
  );
}

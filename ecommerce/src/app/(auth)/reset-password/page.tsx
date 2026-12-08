"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  resetPasswordSchema,
  type ResetPasswordInput,
} from "@/lib/validations/auth.schema";
import { brandImagery } from "@/lib/images";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tokenFromUrl = searchParams.get("token") || "";

  const [serverError, setServerError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { token: tokenFromUrl },
  });

  const onSubmit = async (values: ResetPasswordInput) => {
    setServerError("");
    setSuccessMsg("");
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = (await res.json()) as {
        success?: boolean;
        message?: string;
      };
      if (!res.ok) {
        setServerError(data.message || "Unable to reset password.");
        return;
      }
      setSuccessMsg(data.message || "Password reset successfully.");
      setTimeout(() => router.push("/login"), 1200);
    } catch {
      setServerError("Something went wrong. Please try again.");
    }
  };

  const inputClass =
    "w-full border border-line bg-canvas px-4 py-3 text-sm text-ink outline-none transition placeholder:text-muted focus:border-brand";
  const labelClass =
    "mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-muted";

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Brand panel */}
      <aside className="relative hidden overflow-hidden bg-brand lg:block">
        <Image
          src={brandImagery.heroPortrait}
          alt=""
          fill
          priority
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-brand via-brand/75 to-brand/30" />
        <div className="relative flex h-full flex-col justify-between p-12 text-white">
          <Link
            href="/"
            className="font-display text-2xl font-semibold tracking-[0.14em] text-white"
          >
            AVORA<span className="text-gold">.</span>
          </Link>
          <div className="max-w-md">
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-gold-soft">
              Account Security
            </p>
            <p className="mt-4 font-display text-3xl font-medium leading-snug text-white">
              Choose a strong password to keep your account protected.
            </p>
          </div>
        </div>
      </aside>

      {/* Form panel */}
      <main className="flex min-h-screen items-center justify-center bg-canvas px-6 py-16">
        <div className="w-full max-w-md">
          <Link
            href="/"
            className="font-display text-2xl font-semibold tracking-[0.14em] text-ink lg:hidden"
          >
            AVORA<span className="text-gold">.</span>
          </Link>

          <p className="eyebrow mt-8 lg:mt-0">Account Security</p>
          <h1 className="mt-3 font-display text-3xl font-medium tracking-tight">
            Reset Password
          </h1>
          <p className="mt-2 text-sm text-muted">
            Choose a strong new password for your AVORA account.
          </p>

          {serverError && (
            <div
              role="alert"
              className="mt-6 border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger"
            >
              {serverError}
            </div>
          )}

          {successMsg && (
            <div
              role="status"
              className="mt-6 border border-success/30 bg-success/5 px-4 py-3 text-sm text-success"
            >
              {successMsg}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="mt-7 space-y-5">
            <input type="hidden" {...register("token")} />
            {errors.token && (
              <p className="text-xs text-danger">{errors.token.message}</p>
            )}

            <div>
              <label htmlFor="password" className={labelClass}>
                New Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Min 8 chars, include letter & number"
                  {...register("password")}
                  className={`${inputClass} pr-16`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted transition hover:text-ink"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1.5 text-xs text-danger">
                  {errors.password.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="confirmPassword" className={labelClass}>
                Confirm New Password
              </label>
              <input
                id="confirmPassword"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Re-enter new password"
                {...register("confirmPassword")}
                className={inputClass}
              />
              {errors.confirmPassword && (
                <p className="mt-1.5 text-xs text-danger">
                  {errors.confirmPassword.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-brand px-6 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-brand-soft disabled:opacity-60"
            >
              {isSubmitting ? "Resetting…" : "Reset Password"}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-muted">
            Back to{" "}
            <Link
              href="/login"
              className="font-semibold text-ink underline underline-offset-4 transition hover:text-gold"
            >
              Sign In
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-canvas" />}>
      <ResetPasswordForm />
    </Suspense>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  forgotPasswordSchema,
  type ForgotPasswordInput,
} from "@/lib/validations/auth.schema";
import { brandImagery } from "@/lib/images";

export default function ForgotPasswordPage() {
  const [serverError, setServerError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = async (values: ForgotPasswordInput) => {
    setServerError("");
    setStatusMessage("");
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = (await res.json()) as {
        success?: boolean;
        message?: string;
      };
      if (!res.ok) {
        setServerError(data.message || "Unable to process request.");
        return;
      }
      setStatusMessage(
        data.message || "Password reset instructions processed."
      );
    } catch {
      setServerError("Unable to submit request. Please try again.");
    }
  };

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
              Account Recovery
            </p>
            <p className="mt-4 font-display text-3xl font-medium leading-snug text-white">
              We&apos;ll help you get back to your curated favourites.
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

          <p className="eyebrow mt-8 lg:mt-0">Account Recovery</p>
          <h1 className="mt-3 font-display text-3xl font-medium tracking-tight">
            Forgot Password
          </h1>
          <p className="mt-2 text-sm text-muted">
            Enter your account email and we will generate a password reset
            link.
          </p>

          {serverError && (
            <div
              role="alert"
              className="mt-6 border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger"
            >
              {serverError}
            </div>
          )}

          {statusMessage && (
            <div
              role="status"
              className="mt-6 border border-success/30 bg-success/5 px-4 py-3 text-sm text-success"
            >
              {statusMessage}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="mt-7 space-y-5">
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-muted"
              >
                Email Address
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                {...register("email")}
                className="w-full border border-line bg-canvas px-4 py-3 text-sm text-ink outline-none transition placeholder:text-muted focus:border-brand"
              />
              {errors.email && (
                <p className="mt-1.5 text-xs text-danger">
                  {errors.email.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-brand px-6 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-brand-soft disabled:opacity-60"
            >
              {isSubmitting ? "Submitting…" : "Request Reset Link"}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-muted">
            Remembered your password?{" "}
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

"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { signupSchema, type SignupInput } from "@/lib/validations/auth.schema";
import { useAuthStore } from "@/lib/stores/auth.store";
import { useCartStore } from "@/lib/stores/cart.store";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import { brandImagery } from "@/lib/images";
import type { AuthUser } from "@/lib/auth";

export default function RegisterPage() {
  const router = useRouter();
  const setUser = useAuthStore((s) => s.setUser);
  const mergeCart = useCartStore((s) => s.mergeAfterLogin);
  const mergeWishlist = useWishlistStore((s) => s.mergeAfterLogin);

  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupInput>({
    resolver: zodResolver(signupSchema),
  });

  const onSubmit = async (values: SignupInput) => {
    setServerError("");
    setSuccessMsg("");
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(values),
      });

      const data = (await res.json()) as {
        success?: boolean;
        message?: string;
        user?: AuthUser;
      };

      if (!res.ok || !data.user) {
        setServerError(data.message || "Unable to create account.");
        return;
      }

      setUser(data.user);
      await Promise.all([mergeCart(), mergeWishlist()]);
      setSuccessMsg("Account created! Redirecting to your account...");

      router.push("/account");
      router.refresh();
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
              Join the House
            </p>
            <p className="mt-4 font-display text-3xl font-medium leading-snug text-white">
              Faster checkout, order tracking and a wishlist that follows you
              everywhere.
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

          <p className="eyebrow mt-8 lg:mt-0">Create your account</p>
          <h1 className="mt-3 font-display text-3xl font-medium tracking-tight">
            Create Account
          </h1>
          <p className="mt-2 text-sm text-muted">
            Join AVORA for faster checkout, order tracking, and saved
            wishlists.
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
            <div>
              <label htmlFor="name" className={labelClass}>
                Full Name
              </label>
              <input
                id="name"
                type="text"
                autoComplete="name"
                placeholder="Dhruvi Patel"
                {...register("name")}
                className={inputClass}
              />
              {errors.name && (
                <p className="mt-1.5 text-xs text-danger">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="email" className={labelClass}>
                Email Address
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                {...register("email")}
                className={inputClass}
              />
              {errors.email && (
                <p className="mt-1.5 text-xs text-danger">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="password" className={labelClass}>
                Password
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
                Confirm Password
              </label>
              <input
                id="confirmPassword"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Re-enter your password"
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
              {isSubmitting ? "Creating Account…" : "Create Account"}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-muted">
            Already registered?{" "}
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

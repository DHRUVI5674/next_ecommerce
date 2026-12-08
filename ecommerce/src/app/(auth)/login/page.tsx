"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, type LoginInput } from "@/lib/validations/auth.schema";
import { useAuthStore } from "@/lib/stores/auth.store";
import { useCartStore } from "@/lib/stores/cart.store";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import { brandImagery } from "@/lib/images";
import type { AuthUser } from "@/lib/auth";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = searchParams.get("next") || "";

  const setUser = useAuthStore((s) => s.setUser);
  const mergeCart = useCartStore((s) => s.mergeAfterLogin);
  const mergeWishlist = useWishlistStore((s) => s.mergeAfterLogin);

  const [loginMode, setLoginMode] = useState<"USER" | "ADMIN">(
    nextUrl.startsWith("/admin") ? "ADMIN" : "USER"
  );
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (values: LoginInput) => {
    setServerError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ ...values, loginAs: loginMode }),
      });

      const data = (await res.json()) as {
        success?: boolean;
        message?: string;
        user?: AuthUser;
      };

      if (!res.ok || !data.user) {
        setServerError(data.message || "Invalid email or password.");
        return;
      }

      setUser(data.user);
      await Promise.all([mergeCart(), mergeWishlist()]);

      const destination =
        nextUrl && nextUrl.startsWith("/")
          ? nextUrl
          : data.user.role === "ADMIN"
            ? "/admin"
            : "/account";

      router.push(destination);
      router.refresh();
    } catch {
      setServerError("Unable to log in right now. Please try again.");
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
              Everyday Extraordinary
            </p>
            <p className="mt-4 font-display text-3xl font-medium leading-snug text-white">
              Considered essentials, thoughtfully curated and beautifully
              delivered.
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

          <p className="eyebrow mt-8 lg:mt-0">
            {loginMode === "ADMIN" ? "Admin Portal" : "Welcome back"}
          </p>
          <h1 className="mt-3 font-display text-3xl font-medium tracking-tight">
            {loginMode === "ADMIN" ? "Admin Sign In" : "Customer Sign In"}
          </h1>
          <p className="mt-2 text-sm text-muted">
            {loginMode === "ADMIN"
              ? "Sign in with an authorized administrator account."
              : "Enter your credentials to access your account."}
          </p>

          {/* Role Mode Selector (UI choice only; role is always verified on server) */}
          <div
            role="tablist"
            aria-label="Login mode"
            className="mt-6 grid grid-cols-2 border border-line bg-surface p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={loginMode === "USER"}
              onClick={() => {
                setLoginMode("USER");
                setServerError("");
              }}
              className={`py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] transition ${
                loginMode === "USER"
                  ? "bg-brand text-white"
                  : "text-muted hover:text-ink"
              }`}
            >
              Customer Login
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={loginMode === "ADMIN"}
              onClick={() => {
                setLoginMode("ADMIN");
                setServerError("");
              }}
              className={`py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] transition ${
                loginMode === "ADMIN"
                  ? "bg-brand text-white"
                  : "text-muted hover:text-ink"
              }`}
            >
              Admin Login
            </button>
          </div>

          {serverError && (
            <div
              role="alert"
              className="mt-6 border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger"
            >
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="mt-7 space-y-5">
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-muted"
              >
                {loginMode === "ADMIN" ? "Admin Email" : "Email Address"}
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

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-muted"
                >
                  Password
                </label>
                <Link
                  href="/forgot-password"
                  className="text-[11px] font-medium text-gold hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  {...register("password")}
                  className="w-full border border-line bg-canvas px-4 py-3 pr-16 text-sm text-ink outline-none transition placeholder:text-muted focus:border-brand"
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

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-brand px-6 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-brand-soft disabled:opacity-60"
            >
              {isSubmitting
                ? "Signing In…"
                : loginMode === "ADMIN"
                  ? "Sign In as Admin"
                  : "Sign In"}
            </button>
          </form>

          {loginMode === "USER" ? (
            <p className="mt-7 text-center text-sm text-muted">
              Don&apos;t have an account?{" "}
              <Link
                href="/register"
                className="font-semibold text-ink underline underline-offset-4 transition hover:text-gold"
              >
                Create Account
              </Link>
            </p>
          ) : (
            <p className="mt-7 text-center text-xs text-muted">
              Admin access is restricted to authorized accounts verified on the
              server.
            </p>
          )}
        </div>
      </main>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={<div className="min-h-screen bg-canvas" />}
    >
      <LoginForm />
    </Suspense>
  );
}

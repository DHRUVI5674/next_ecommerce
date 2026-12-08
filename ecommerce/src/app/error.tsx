"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function RootError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Unhandled application error:", error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-6 text-center text-ink">
      <p className="eyebrow">Something went wrong</p>
      <h1 className="mt-4 font-display text-4xl font-medium tracking-tight sm:text-5xl">
        We hit a snag
      </h1>
      <p className="mt-4 max-w-md text-sm leading-7 text-muted">
        An unexpected error occurred while loading this page. You can try again,
        or head back to the storefront.
      </p>
      <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="bg-brand px-8 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-brand-soft"
        >
          Try Again
        </button>
        <Link
          href="/"
          className="border border-ink px-8 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-ink transition hover:bg-ink hover:text-white"
        >
          Back Home
        </Link>
      </div>
    </div>
  );
}

import Link from "next/link";

export default function RootNotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-6 text-center text-ink">
      <p className="eyebrow">Error 404</p>
      <h1 className="mt-4 font-display text-4xl font-medium tracking-tight sm:text-5xl">
        Page Not Found
      </h1>
      <p className="mt-4 max-w-md text-sm leading-7 text-muted">
        The page you are looking for doesn&apos;t exist or may have been moved.
        Let&apos;s get you back to the collection.
      </p>
      <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="bg-brand px-8 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-brand-soft"
        >
          Back Home
        </Link>
        <Link
          href="/products"
          className="border border-ink px-8 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-ink transition hover:bg-ink hover:text-white"
        >
          Shop All
        </Link>
      </div>
    </div>
  );
}

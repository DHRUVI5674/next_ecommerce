import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import AccountNav from "@/components/AccountNav";

async function AccountShell({ children }: { children: ReactNode }) {
  await connection();
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login?next=/account");
  }

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <header className="sticky top-0 z-30 border-b border-line bg-canvas/95 backdrop-blur-md">
        <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-4 px-6">
          <Link
            href="/"
            className="font-display text-[26px] font-semibold leading-none tracking-[0.14em] text-ink"
          >
            AVORA<span className="text-gold">.</span>
          </Link>

          <div className="flex items-center gap-5">
            {user.role === "ADMIN" && (
              <Link
                href="/admin"
                className="hidden text-[11px] font-semibold uppercase tracking-[0.2em] text-gold transition hover:text-ink sm:inline"
              >
                Admin
              </Link>
            )}
            <Link
              href="/products"
              className="border border-line-strong px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-ink transition hover:border-ink hover:bg-ink hover:text-white"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-10 lg:py-14">
        <div className="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-14">
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <AccountNav />
          </aside>

          <main className="mt-8 min-w-0 animate-fade-in lg:mt-0">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}

export default function AccountLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-canvas" />}>
      <AccountShell>{children}</AccountShell>
    </Suspense>
  );
}

"use client";

import { useState } from "react";

interface NewsletterSignupProps {
  /** Visual context — footer sits on a dark surface, homepage bands vary. */
  variant?: "light" | "dark";
  source?: string;
  className?: string;
}

type Status = "idle" | "loading" | "success" | "error";

export default function NewsletterSignup({
  variant = "dark",
  source = "site",
  className = "",
}: NewsletterSignupProps) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");

  const isDark = variant === "dark";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setStatus("error");
      setMessage("Please enter a valid email address.");
      return;
    }

    setStatus("loading");
    setMessage("");

    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed, source }),
      });
      const data = (await res.json()) as { success: boolean; message?: string };

      if (!res.ok || !data.success) {
        setStatus("error");
        setMessage(data.message ?? "Something went wrong. Please try again.");
        return;
      }

      setStatus("success");
      setMessage(data.message ?? "You're subscribed.");
      setEmail("");
    } catch {
      setStatus("error");
      setMessage("Network error. Please try again.");
    }
  };

  return (
    <div className={className}>
      <form onSubmit={handleSubmit} noValidate className="flex w-full flex-col gap-3 sm:flex-row">
        <label className="sr-only" htmlFor="newsletter-email">
          Email address
        </label>
        <input
          id="newsletter-email"
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (status !== "idle") {
              setStatus("idle");
              setMessage("");
            }
          }}
          placeholder="Enter your email"
          aria-invalid={status === "error"}
          className={`w-full border px-4 py-3 text-sm outline-none transition placeholder:text-muted focus:border-gold ${
            isDark
              ? "border-white/25 bg-white/5 text-white placeholder:text-white/45"
              : "border-line bg-canvas text-ink"
          }`}
        />
        <button
          type="submit"
          disabled={status === "loading"}
          className={`shrink-0 px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.2em] transition disabled:opacity-60 ${
            isDark
              ? "bg-gold text-ink hover:bg-gold-soft"
              : "bg-brand text-white hover:bg-brand-soft"
          }`}
        >
          {status === "loading" ? "Subscribing…" : "Subscribe"}
        </button>
      </form>

      {message && (
        <p
          role="status"
          className={`mt-3 text-xs ${
            status === "error"
              ? "text-danger"
              : isDark
                ? "text-gold-soft"
                : "text-success"
          }`}
        >
          {message}
        </p>
      )}
    </div>
  );
}

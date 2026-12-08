export default function PrivacyPage() {
  return (
    <div className="bg-canvas text-ink">
      {/* Page header */}
      <section className="border-b border-line px-6 py-20 md:py-28">
        <div className="mx-auto max-w-3xl">
          <p className="eyebrow">Legal</p>
          <h1 className="mt-6 font-display text-4xl font-medium tracking-tight text-ink md:text-6xl">
            Privacy Policy
          </h1>
        </div>
      </section>

      {/* Content */}
      <section className="mx-auto max-w-2xl px-6 py-20 md:py-28">
        <div className="space-y-8 text-sm leading-8 text-muted">
          <p>
            AVORA respects your privacy. We collect only the information needed
            to process orders, manage your account, and improve your shopping
            experience.
          </p>
          <p>
            Passwords are encrypted using salted bcrypt hashing, and session
            tokens are stored in HTTP-only cookies. We never sell your personal
            data to third parties.
          </p>
          <p>
            For privacy enquiries or data deletion requests, contact{" "}
            <a
              href="mailto:support@avora.com"
              className="font-semibold text-ink underline underline-offset-4 transition hover:text-gold"
            >
              support@avora.com
            </a>
            .
          </p>
        </div>
      </section>
    </div>
  );
}

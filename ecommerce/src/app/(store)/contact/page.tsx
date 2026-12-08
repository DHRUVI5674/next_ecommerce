import Link from "next/link";

const DETAILS = [
  {
    label: "Email",
    body: (
      <a
        href="mailto:support@avora.com"
        className="text-lg font-medium text-ink transition hover:text-gold"
      >
        support@avora.com
      </a>
    ),
  },
  {
    label: "Customer Support",
    body: (
      <p className="text-sm leading-7 text-muted">
        For order enquiries, product questions and general assistance, please
        contact us through our support email.
      </p>
    ),
  },
  {
    label: "Our Promise",
    body: (
      <p className="text-sm leading-7 text-muted">
        Every question deserves attention. We&apos;re committed to making your
        experience with AVORA as smooth as possible.
      </p>
    ),
  },
];

export default function ContactPage() {
  return (
    <div className="bg-canvas text-ink">
      {/* Page header */}
      <section className="border-b border-line px-6 py-20 md:py-28">
        <div className="mx-auto max-w-3xl text-center">
          <p className="eyebrow">We&apos;re Here to Help</p>
          <h1 className="mt-6 font-display text-4xl font-medium tracking-tight text-ink md:text-6xl">
            Let&apos;s talk.
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-base leading-8 text-muted">
            Questions, feedback or something on your mind? We&apos;d love to hear
            from you. Every great experience starts with a conversation.
          </p>
        </div>
      </section>

      {/* Contact content */}
      <section className="mx-auto grid max-w-7xl gap-16 px-6 py-20 md:grid-cols-2 md:py-28 lg:gap-24">
        {/* Contact details */}
        <div>
          <p className="eyebrow">Get in Touch</p>

          <h2 className="mt-5 max-w-md font-display text-3xl font-medium leading-tight tracking-tight text-ink md:text-4xl">
            We&apos;re just a message away.
          </h2>

          <p className="mt-6 max-w-md text-sm leading-8 text-muted">
            Whether you need help with an order, want to know more about our
            products or simply want to share your thoughts, our team is ready to
            listen.
          </p>

          <div className="mt-12 divide-y divide-line border-t border-line">
            {DETAILS.map((detail) => (
              <div key={detail.label} className="py-6">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
                  {detail.label}
                </p>
                <div className="mt-3">{detail.body}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Contact form UI */}
        <div className="border border-line bg-surface p-7 md:p-10">
          <h2 className="font-display text-2xl font-medium text-ink">
            Send us a message
          </h2>
          <p className="mt-3 text-sm leading-7 text-muted">
            Fill in the details below and tell us how we can help.
          </p>

          <form className="mt-9 space-y-6">
            <div>
              <label
                htmlFor="name"
                className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.18em] text-muted"
              >
                Your Name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                placeholder="Enter your full name"
                required
                className="w-full border border-line bg-canvas px-4 py-4 text-sm text-ink outline-none transition focus:border-ink"
              />
            </div>

            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.18em] text-muted"
              >
                Email Address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                required
                className="w-full border border-line bg-canvas px-4 py-4 text-sm text-ink outline-none transition focus:border-ink"
              />
            </div>

            <div>
              <label
                htmlFor="subject"
                className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.18em] text-muted"
              >
                Subject
              </label>
              <select
                id="subject"
                name="subject"
                required
                defaultValue=""
                className="w-full border border-line bg-canvas px-4 py-4 text-sm text-ink outline-none transition focus:border-ink"
              >
                <option value="" disabled>
                  Select a subject
                </option>
                <option value="order">Order Enquiry</option>
                <option value="product">Product Information</option>
                <option value="payment">Payment Issue</option>
                <option value="feedback">Feedback</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="message"
                className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.18em] text-muted"
              >
                Your Message
              </label>
              <textarea
                id="message"
                name="message"
                rows={5}
                placeholder="How can we help you?"
                required
                className="w-full resize-none border border-line bg-canvas px-4 py-4 text-sm text-ink outline-none transition focus:border-ink"
              />
            </div>

            <button
              type="button"
              className="w-full bg-brand px-6 py-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-brand-soft"
            >
              Send Message
            </button>

            <p className="text-xs leading-6 text-muted">
              This form is currently a design-only interface. Connect it to your
              backend or email service to receive messages.
            </p>
          </form>
        </div>
      </section>

      {/* Bottom message */}
      <section className="border-t border-line px-6 py-12 text-center">
        <p className="text-sm text-muted">
          Looking for something else? Explore our{" "}
          <Link
            href="/products"
            className="font-semibold text-ink underline underline-offset-4 transition hover:text-gold"
          >
            products
          </Link>
          .
        </p>
      </section>
    </div>
  );
}

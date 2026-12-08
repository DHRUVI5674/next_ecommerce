import Link from "next/link";

const SECTIONS = [
  {
    title: "1. Acceptance of Terms",
    content:
      "By accessing or using the AVORA website, you agree to comply with these Terms and Conditions. If you do not agree with any part of these terms, please discontinue using our website.",
  },
  {
    title: "2. Use of Our Website",
    content:
      "You agree to use this website only for lawful purposes. You must not misuse the website, interfere with its operation, attempt unauthorized access or engage in activities that may harm AVORA or other users.",
  },
  {
    title: "3. Products and Information",
    content:
      "We aim to display accurate product descriptions, images, prices and availability. However, product details, colours, specifications and availability may occasionally change. We reserve the right to correct errors and update product information.",
  },
  {
    title: "4. Orders and Payments",
    content:
      "All orders are subject to acceptance and availability. We reserve the right to cancel or refuse an order where necessary, including in cases of pricing errors, suspected fraud or unavailable products. Applicable payment terms will be displayed during checkout.",
  },
  {
    title: "5. Pricing and Offers",
    content:
      "Prices, discounts and promotional offers may change without prior notice. Any applicable taxes, delivery charges or additional fees will be communicated during the checkout process.",
  },
  {
    title: "6. Shipping and Delivery",
    content:
      "Delivery estimates are provided for guidance and may vary depending on the delivery location, product availability and courier conditions. Actual shipping timelines and charges will be communicated through the applicable order and delivery information.",
  },
  {
    title: "7. Returns and Refunds",
    content:
      "Returns, replacements and refunds will be handled according to the return and refund policy published by AVORA. Please review the applicable policy before placing an order.",
  },
  {
    title: "8. Intellectual Property",
    content:
      "The AVORA name, branding, website design, written content, graphics and other original materials are protected by applicable intellectual property laws. You may not reproduce or distribute these materials without prior written permission.",
  },
  {
    title: "9. Limitation of Liability",
    content:
      "To the extent permitted by applicable law, AVORA will not be responsible for indirect or consequential losses arising from the use of the website, temporary service interruptions or circumstances beyond our reasonable control.",
  },
  {
    title: "10. Privacy",
    content:
      "Your use of our website is also subject to our privacy practices. We encourage you to review the privacy information made available on the website to understand how personal information is handled.",
  },
  {
    title: "11. Changes to These Terms",
    content:
      "We may update these Terms and Conditions from time to time. Updated terms will be published on this page with a revised effective date. Continued use of the website after changes are published constitutes acceptance where permitted by law.",
  },
  {
    title: "12. Contact Information",
    content:
      "If you have questions about these Terms and Conditions, please contact the AVORA support team through the Contact Us page.",
  },
];

export default function TermsPage() {
  return (
    <div className="bg-canvas text-ink">
      {/* Page header */}
      <section className="border-b border-line px-6 py-20 md:py-28">
        <div className="mx-auto max-w-3xl">
          <p className="eyebrow">The Details That Matter</p>

          <h1 className="mt-6 font-display text-4xl font-medium tracking-tight text-ink md:text-6xl">
            Terms &amp; Conditions
          </h1>

          <p className="mt-6 max-w-2xl text-sm leading-8 text-muted md:text-base">
            Clear expectations create better experiences. Please take a moment to
            understand the terms that apply when you shop with AVORA.
          </p>

          <p className="mt-7 text-[11px] uppercase tracking-[0.18em] text-muted">
            Effective date: [Add your launch date]
          </p>
        </div>
      </section>

      {/* Terms content */}
      <section className="mx-auto max-w-7xl px-6 py-20 md:py-28">
        <div className="grid gap-14 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-20">
          {/* Table of contents */}
          <aside className="hidden lg:block">
            <nav aria-label="Terms sections" className="sticky top-24">
              <p className="eyebrow">Contents</p>
              <ol className="mt-5 space-y-3 border-l border-line pl-5">
                {SECTIONS.map((section, index) => (
                  <li key={section.title}>
                    <a
                      href={`#section-${index + 1}`}
                      className="text-sm leading-6 text-muted transition hover:text-ink"
                    >
                      {section.title}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </aside>

          {/* Body */}
          <div className="max-w-3xl">
            <div className="border-b border-line pb-10">
              <h2 className="font-display text-2xl font-medium text-ink">
                Welcome to AVORA.
              </h2>
              <p className="mt-5 text-sm leading-8 text-muted">
                These Terms and Conditions explain the rules and responsibilities
                that apply when you browse, access or purchase products through
                our website. By using our services, you acknowledge that you have
                read and understood these terms.
              </p>
            </div>

            <div className="mt-12 space-y-12">
              {SECTIONS.map((section, index) => (
                <article
                  key={section.title}
                  id={`section-${index + 1}`}
                  className="scroll-mt-24"
                >
                  <h2 className="font-display text-lg font-medium tracking-tight text-ink">
                    {section.title}
                  </h2>
                  <p className="mt-4 text-sm leading-8 text-muted">
                    {section.content}
                  </p>
                </article>
              ))}
            </div>

            <div className="mt-16 border-t border-line pt-9">
              <p className="text-sm leading-7 text-muted">
                Need clarification? Our team is happy to help.
              </p>
              <Link
                href="/contact"
                className="mt-4 inline-block text-sm font-semibold text-ink underline underline-offset-4 transition hover:text-gold"
              >
                Contact AVORA Support
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

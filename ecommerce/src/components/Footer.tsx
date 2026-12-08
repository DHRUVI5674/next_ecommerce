import Link from "next/link";
import NewsletterSignup from "@/components/NewsletterSignup";
import type { CategorySummary } from "@/types/product";

interface FooterProps {
  categories?: CategorySummary[];
}

const SHOP_LINKS = [
  { label: "All Products", href: "/products" },
  { label: "Categories", href: "/categories" },
  { label: "New Arrivals", href: "/products?sort=newest" },
  { label: "Best Sellers", href: "/products?sort=bestselling" },
  { label: "Wishlist", href: "/wishlist" },
];

const CARE_LINKS = [
  { label: "Contact Us", href: "/contact" },
  { label: "Shipping & Returns", href: "/shipping" },
  { label: "My Orders", href: "/orders" },
  { label: "My Account", href: "/account" },
];

const COMPANY_LINKS = [
  { label: "About AVORA", href: "/about" },
  { label: "Our Story", href: "/about" },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms & Conditions", href: "/terms" },
];

const SOCIALS = [
  { label: "Instagram", href: "https://www.instagram.com" },
  { label: "Pinterest", href: "https://www.pinterest.com" },
  { label: "Facebook", href: "https://www.facebook.com" },
  { label: "YouTube", href: "https://www.youtube.com" },
];

export default function Footer({ categories = [] }: FooterProps) {
  const shopCategories = categories.slice(0, 5);

  return (
    <footer className="bg-brand text-white">
      {/* Newsletter band */}
      <div className="border-b border-white/12">
        <div className="mx-auto grid max-w-7xl gap-8 px-6 py-14 md:grid-cols-2 md:items-center">
          <div>
            <p className="eyebrow text-gold-soft">The AVORA Edit</p>
            <h2 className="mt-3 font-display text-3xl font-medium tracking-tight">
              Join the list for new arrivals and private offers.
            </h2>
            <p className="mt-3 max-w-md text-sm leading-7 text-white/60">
              Thoughtfully selected products, seasonal edits and quiet moments
              of inspiration — delivered occasionally, never noisy.
            </p>
          </div>
          <NewsletterSignup variant="dark" source="footer" />
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-6 py-16">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Brand */}
          <div className="lg:col-span-4">
            <Link
              href="/"
              className="font-display text-3xl font-semibold tracking-[0.14em]"
            >
              AVORA<span className="text-gold">.</span>
            </Link>
            <p className="mt-6 max-w-sm text-sm leading-7 text-white/60">
              Thoughtfully selected products for every part of everyday life.
              Considered design, honest quality, and a shopping experience that
              feels effortless.
            </p>
            <p className="mt-6 text-[11px] uppercase tracking-[0.24em] text-white/35">
              Discover your everyday extraordinary.
            </p>
          </div>

          {/* Shop */}
          <div className="lg:col-span-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.24em] text-white">
              Shop
            </h3>
            <ul className="mt-6 space-y-3 text-sm text-white/60">
              {SHOP_LINKS.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="transition hover:text-gold-soft">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div className="lg:col-span-2">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.24em] text-white">
              Categories
            </h3>
            <ul className="mt-6 space-y-3 text-sm text-white/60">
              {shopCategories.length > 0 ? (
                shopCategories.map((cat) => (
                  <li key={cat.slug}>
                    <Link
                      href={`/categories/${cat.slug}`}
                      className="transition hover:text-gold-soft"
                    >
                      {cat.category}
                    </Link>
                  </li>
                ))
              ) : (
                <li>
                  <Link href="/categories" className="transition hover:text-gold-soft">
                    Browse Categories
                  </Link>
                </li>
              )}
            </ul>
          </div>

          {/* Customer care */}
          <div className="lg:col-span-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.24em] text-white">
              Customer Care
            </h3>
            <ul className="mt-6 space-y-3 text-sm text-white/60">
              {CARE_LINKS.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="transition hover:text-gold-soft">
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <a
                  href="mailto:support@avora.com"
                  className="transition hover:text-gold-soft"
                >
                  support@avora.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 grid gap-10 border-t border-white/12 pt-10 md:grid-cols-2">
          {/* Company */}
          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.24em] text-white">
              Company
            </h3>
            <ul className="mt-5 flex flex-wrap gap-x-8 gap-y-3 text-sm text-white/60">
              {COMPANY_LINKS.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="transition hover:text-gold-soft">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Social */}
          <div className="md:text-right">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.24em] text-white">
              Follow AVORA
            </h3>
            <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-3 text-sm text-white/60 md:justify-end">
              {SOCIALS.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition hover:text-gold-soft"
                  >
                    {social.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-white/12">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-6 py-6 text-xs text-white/45 md:flex-row md:items-center">
          <p>© {new Date().getFullYear()} AVORA. All rights reserved.</p>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <Link href="/privacy" className="transition hover:text-white">
              Privacy
            </Link>
            <Link href="/terms" className="transition hover:text-white">
              Terms
            </Link>
            <Link href="/shipping" className="transition hover:text-white">
              Shipping
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

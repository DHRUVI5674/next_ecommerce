import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { connection } from "next/server";
import ProductCard from "@/components/ProductCard";
import NewsletterSignup from "@/components/NewsletterSignup";
import SectionHeading from "@/components/ui/SectionHeading";
import { ProductGridSkeleton } from "@/components/ui/Skeleton";
import { brandImagery, categoryImage } from "@/lib/images";
import {
  getBestSellingProducts,
  getCategoriesWithSubcategories,
  getFeaturedProducts,
  getNewestProducts,
} from "@/lib/services/product.service";
import type { CategorySummary, ProductDTO } from "@/types/product";

/* --------------------------------- helpers -------------------------------- */

async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await fn();
  } catch {
    return fallback;
  }
}

function ProductGrid({ products }: { products: ProductDTO[] }) {
  return (
    <div className="grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
      {products.map((product) => (
        <ProductCard key={product._id} product={product} />
      ))}
    </div>
  );
}

function InlineMessage({ children }: { children: React.ReactNode }) {
  return (
    <p className="border border-dashed border-line-strong bg-surface px-6 py-10 text-center text-sm text-muted">
      {children}
    </p>
  );
}

/* --------------------------------- sections ------------------------------- */

function HeroSection() {
  return (
    <section className="relative isolate min-h-[76vh] w-full overflow-hidden bg-brand">
      <Image
        src={brandImagery.hero}
        alt="Curated AVORA lifestyle collection styled in a warm, modern interior"
        fill
        priority
        sizes="100vw"
        className="object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-brand/90 via-brand/55 to-brand/10" />

      <div className="relative mx-auto flex min-h-[76vh] max-w-7xl flex-col justify-center px-6 py-24">
        <div className="max-w-xl animate-fade-up">
          <p className="eyebrow text-gold-soft">The New Season Edit</p>
          <h1 className="mt-5 font-display text-[2.75rem] font-medium leading-[1.05] tracking-tight text-white sm:text-5xl md:text-6xl lg:text-7xl">
            Discover Your Everyday Extraordinary.
          </h1>
          <p className="mt-6 max-w-md text-base leading-8 text-white/75">
            Thoughtfully selected products. Exceptional experiences — curated
            across sound, living, fashion and craft.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link
              href="/products"
              className="bg-gold px-8 py-4 text-[11px] font-semibold uppercase tracking-[0.22em] text-ink transition hover:bg-gold-soft"
            >
              Explore Collection
            </Link>
            <Link
              href="/products?sort=newest"
              className="border border-white/50 px-8 py-4 text-[11px] font-semibold uppercase tracking-[0.22em] text-white transition hover:bg-white hover:text-ink"
            >
              Discover What&apos;s New
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

async function CategoriesSection() {
  await connection();
  const categories = await safe(getCategoriesWithSubcategories, []);

  if (categories.length === 0) {
    return <InlineMessage>Categories will appear once products are added.</InlineMessage>;
  }

  const featured = categories.slice(0, 4);

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {featured.map((cat: CategorySummary) => (
        <Link
          key={cat.slug}
          href={`/categories/${cat.slug}`}
          className="group relative block aspect-[4/5] overflow-hidden bg-surface"
        >
          <Image
            src={categoryImage(cat.category)}
            alt={`${cat.category} collection`}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition duration-700 ease-out group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-brand/85 via-brand/25 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-6">
            <p className="text-[11px] uppercase tracking-[0.2em] text-gold-soft">
              {cat.productCount} {cat.productCount === 1 ? "Item" : "Items"}
            </p>
            <h3 className="mt-2 font-display text-2xl font-medium text-white">
              {cat.category}
            </h3>
            <span className="mt-3 inline-block border-b border-white/50 pb-0.5 text-[11px] uppercase tracking-[0.18em] text-white/90 transition group-hover:border-gold-soft group-hover:text-gold-soft">
              Shop now
            </span>
          </div>
        </Link>
      ))}
    </div>
  );
}

async function FeaturedSection() {
  await connection();
  const products = await safe(() => getFeaturedProducts(8), []);

  if (products.length === 0) {
    return (
      <InlineMessage>
        No featured products are available yet. Browse the full catalog in the
        meantime.
      </InlineMessage>
    );
  }

  return <ProductGrid products={products} />;
}

async function NewArrivalsSection() {
  await connection();
  const products = await safe(() => getNewestProducts(4), []);

  if (products.length === 0) {
    return <InlineMessage>New arrivals will appear as soon as products are added.</InlineMessage>;
  }

  return <ProductGrid products={products} />;
}

async function BestSellersSection() {
  await connection();
  const products = await safe(() => getBestSellingProducts(4), []);

  if (products.length === 0) {
    return (
      <InlineMessage>Best sellers will appear once orders start coming in.</InlineMessage>
    );
  }

  return <ProductGrid products={products} />;
}

const BENEFITS = [
  {
    title: "Secure Payments",
    description: "Encrypted checkout with trusted payment methods.",
    icon: (
      <path d="M12 3l7 3v6c0 4.2-3 7.4-7 9-4-1.6-7-4.8-7-9V6l7-3Z" />
    ),
  },
  {
    title: "Reliable Delivery",
    description: "Consistent, tracked shipping on every order.",
    icon: <path d="M3 7h11v8H3zM14 10h4l3 3v2h-7z" />,
  },
  {
    title: "Dedicated Support",
    description: "A responsive team ready to help, every day.",
    icon: <path d="M4 12a8 8 0 0 1 16 0v4a3 3 0 0 1-3 3h-2v-6h5" />,
  },
  {
    title: "Easy Returns",
    description: "Simple returns within our published policy window.",
    icon: <path d="M4 9h11a4 4 0 0 1 0 8H9m-5-8 3-3m-3 3 3 3" />,
  },
];

function BenefitsSection() {
  return (
    <div className="grid grid-cols-1 gap-px overflow-hidden border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
      {BENEFITS.map((benefit) => (
        <div key={benefit.title} className="bg-canvas p-8">
          <span className="flex h-11 w-11 items-center justify-center border border-line text-gold">
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              {benefit.icon}
            </svg>
          </span>
          <h3 className="mt-5 font-display text-lg font-medium text-ink">
            {benefit.title}
          </h3>
          <p className="mt-2 text-sm leading-7 text-muted">{benefit.description}</p>
        </div>
      ))}
    </div>
  );
}

/* --------------------------------- page ----------------------------------- */

export default function HomePage() {
  return (
    <>
      {/* A — Hero */}
      <HeroSection />

      {/* C — Featured products */}
      <section className="mx-auto max-w-7xl px-6 py-20 md:py-24">
        <SectionHeading
          eyebrow="Curated Selection"
          title="Featured Products"
          description="A considered edit of pieces we believe in — designed to earn their place in your everyday."
          href="/products"
          linkLabel="View all products"
        />
        <Suspense fallback={<ProductGridSkeleton count={8} />}>
          <FeaturedSection />
        </Suspense>
      </section>

      {/* B — Category showcase */}
      <section className="border-y border-line bg-surface">
        <div className="mx-auto max-w-7xl px-6 py-20 md:py-24">
          <SectionHeading
            eyebrow="Departments"
            title="Shop by Category"
            description="Explore the collections that make up the AVORA world."
            href="/categories"
            linkLabel="All categories"
          />
          <Suspense
            fallback={
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {[1, 2, 3, 4].map((item) => (
                  <div key={item} className="aspect-[4/5] animate-pulse bg-line/60" />
                ))}
              </div>
            }
          >
            <CategoriesSection />
          </Suspense>
        </div>
      </section>

      {/* D — Editorial promotional banner */}
      <section className="relative isolate overflow-hidden bg-brand">
        <div className="mx-auto grid max-w-7xl items-center gap-0 lg:grid-cols-2">
          <div className="order-2 px-6 py-16 lg:order-1 lg:py-24 lg:pr-16">
            <p className="eyebrow text-gold-soft">The AVORA Edit</p>
            <h2 className="mt-5 max-w-lg font-display text-4xl font-medium leading-tight tracking-tight text-white md:text-5xl">
              Free shipping on every order over ₹999.
            </h2>
            <p className="mt-6 max-w-md text-base leading-8 text-white/70">
              Timeless essentials, delivered. Considered design, honest quality
              and a shopping experience built around you.
            </p>
            <Link
              href="/products"
              className="mt-9 inline-block bg-gold px-8 py-4 text-[11px] font-semibold uppercase tracking-[0.22em] text-ink transition hover:bg-gold-soft"
            >
              Shop the Collection
            </Link>
          </div>
          <div className="relative order-1 aspect-[4/3] w-full lg:order-2 lg:aspect-auto lg:h-full lg:min-h-[520px]">
            <Image
              src={brandImagery.editorial}
              alt="Premium AVORA product still life on travertine"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* E — New arrivals */}
      <section className="mx-auto max-w-7xl px-6 py-20 md:py-24">
        <SectionHeading
          eyebrow="Just Landed"
          title="New Arrivals"
          description="The latest additions to the AVORA collections."
          href="/products?sort=newest"
          linkLabel="See what's new"
        />
        <Suspense fallback={<ProductGridSkeleton count={4} />}>
          <NewArrivalsSection />
        </Suspense>
      </section>

      {/* F — Best sellers (based on real sales data) */}
      <section className="border-y border-line bg-surface">
        <div className="mx-auto max-w-7xl px-6 py-20 md:py-24">
          <SectionHeading
            eyebrow="Most Loved"
            title="Best Sellers"
            description="Ranked by what our customers actually buy the most."
            href="/products?sort=bestselling"
            linkLabel="Shop best sellers"
          />
          <Suspense fallback={<ProductGridSkeleton count={4} />}>
            <BestSellersSection />
          </Suspense>
        </div>
      </section>

      {/* G — Brand story */}
      <section className="mx-auto max-w-7xl px-6 py-20 md:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div className="relative aspect-[4/5] w-full overflow-hidden bg-surface lg:aspect-[3/4]">
            <Image
              src={brandImagery.brandStory}
              alt="An AVORA artisan crafting fine goods in a bright atelier"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
          <div>
            <p className="eyebrow">Our Story</p>
            <h2 className="mt-5 max-w-lg font-display text-4xl font-medium leading-tight tracking-tight text-ink md:text-[2.75rem]">
              Designed to be lived with, not just purchased.
            </h2>
            <p className="mt-6 max-w-lg text-base leading-8 text-muted">
              AVORA was founded on a simple belief: the objects we choose for
              everyday life should be considered, enduring and quietly
              beautiful. We curate across sound, living, fashion and craft —
              selecting only what we would bring into our own homes.
            </p>
            <p className="mt-4 max-w-lg text-base leading-8 text-muted">
              The result is a collection that stays relevant beyond the season,
              made for the way you actually live.
            </p>
            <Link
              href="/about"
              className="mt-9 inline-block border border-ink px-8 py-4 text-[11px] font-semibold uppercase tracking-[0.22em] text-ink transition hover:bg-ink hover:text-white"
            >
              Read Our Story
            </Link>
          </div>
        </div>
      </section>

      {/* H — Benefits and trust */}
      <section className="border-t border-line bg-canvas">
        <div className="mx-auto max-w-7xl px-6 py-16 md:py-20">
          <BenefitsSection />
        </div>
      </section>

      {/* I — Newsletter */}
      <section className="bg-surface">
        <div className="mx-auto grid max-w-7xl gap-8 px-6 py-20 md:grid-cols-2 md:items-center">
          <div>
            <p className="eyebrow">Stay in the know</p>
            <h2 className="mt-4 font-display text-3xl font-medium tracking-tight text-ink md:text-4xl">
              Join the list for new arrivals and private offers.
            </h2>
            <p className="mt-4 max-w-md text-sm leading-7 text-muted">
              Be first to discover new collections, seasonal edits and quiet
              moments of inspiration — delivered occasionally, never noisy.
            </p>
          </div>
          <NewsletterSignup variant="light" source="homepage" />
        </div>
      </section>
    </>
  );
}

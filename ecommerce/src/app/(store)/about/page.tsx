import Link from "next/link";
import Image from "next/image";
import { brandImagery } from "@/lib/images";

const VALUES = [
  {
    number: "01",
    title: "More to Discover",
    description:
      "Explore a growing collection of products across categories, all in one place.",
  },
  {
    number: "02",
    title: "Made for Convenience",
    description:
      "A straightforward shopping experience designed to make finding what you need easier.",
  },
  {
    number: "03",
    title: "Everyday Inspiration",
    description:
      "From practical essentials to exciting finds, discover products that fit your world.",
  },
];

export default function AboutPage() {
  return (
    <div className="bg-canvas text-ink">
      {/* Hero */}
      <section className="border-b border-line">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-24 md:grid-cols-2 md:py-32 lg:gap-20">
          <div className="animate-fade-up">
            <p className="eyebrow">More than a marketplace</p>

            <h1 className="mt-6 max-w-xl font-display text-4xl font-medium leading-[1.08] tracking-tight text-ink md:text-6xl">
              A world of choices.
              <span className="block text-muted">One destination.</span>
            </h1>

            <p className="mt-8 max-w-lg text-base leading-8 text-muted">
              Welcome to AVORA — a place where discovery meets convenience. From
              everyday essentials to the things you simply love, we bring more of
              what matters together in one seamless shopping experience.
            </p>

            <Link
              href="/products"
              className="mt-9 inline-block bg-brand px-8 py-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-brand-soft"
            >
              Discover AVORA
            </Link>
          </div>

          <div className="relative aspect-[4/5] w-full overflow-hidden border border-line bg-surface-strong">
            <Image
              src={brandImagery.heroPortrait}
              alt="AVORA editorial brand imagery"
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover"
              priority
            />
          </div>
        </div>
      </section>

      {/* Story */}
      <section className="mx-auto max-w-5xl px-6 py-24 text-center md:py-32">
        <p className="eyebrow">Our Story</p>

        <h2 className="mx-auto mt-6 max-w-3xl font-display text-3xl font-medium tracking-tight text-ink md:text-5xl">
          Shopping should feel like discovery.
        </h2>

        <p className="mx-auto mt-8 max-w-2xl text-base leading-9 text-muted">
          We believe great shopping is not just about finding a product. It is
          about finding something that fits your life. AVORA was created around a
          simple idea: make it easier to explore different categories, discover
          useful products and enjoy a convenient experience from one destination.
        </p>
      </section>

      {/* Brand story with imagery */}
      <section className="border-y border-line bg-surface">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 md:grid-cols-2 md:py-28 lg:gap-20">
          <div className="relative aspect-[4/3] w-full overflow-hidden border border-line bg-surface-strong">
            <Image
              src={brandImagery.brandStory}
              alt="Craftsmanship at AVORA"
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover"
            />
          </div>

          <div>
            <p className="eyebrow">The AVORA Standard</p>
            <h2 className="mt-6 font-display text-3xl font-medium tracking-tight text-ink md:text-4xl">
              Curated with intention.
            </h2>
            <p className="mt-6 max-w-lg text-base leading-8 text-muted">
              Every product is chosen with care so that browsing feels considered
              rather than overwhelming. Our goal is a calm, considered experience
              — one where quality and clarity come first.
            </p>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="px-6 py-24 md:py-28">
        <div className="mx-auto max-w-7xl">
          <div className="mb-14 max-w-xl">
            <p className="eyebrow">What We Believe</p>
            <h2 className="mt-5 font-display text-3xl font-medium tracking-tight text-ink md:text-4xl">
              The AVORA experience.
            </h2>
          </div>

          <div className="grid gap-px border border-line bg-line md:grid-cols-3">
            {VALUES.map((item) => (
              <div key={item.number} className="bg-canvas p-8 lg:p-10">
                <span className="font-display text-sm text-gold">
                  {item.number}
                </span>
                <h3 className="mt-6 font-display text-2xl font-medium text-ink">
                  {item.title}
                </h3>
                <p className="mt-4 text-sm leading-7 text-muted">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="border-t border-line px-6 py-24 text-center md:py-28">
        <h2 className="font-display text-3xl font-medium tracking-tight text-ink md:text-5xl">
          Your next great find starts here.
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-muted">
          Explore a world of products, possibilities and everyday discoveries.
        </p>
        <Link
          href="/products"
          className="mt-9 inline-block bg-brand px-9 py-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-brand-soft"
        >
          Start Exploring
        </Link>
      </section>
    </div>
  );
}

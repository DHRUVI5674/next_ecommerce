import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import ProductCard from "@/components/ProductCard";
import ProductActions from "@/components/ProductActions";
import ProductReviews from "@/components/ProductReviews";
import ProductGallery from "@/components/catalog/ProductGallery";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import PriceDisplay from "@/components/ui/PriceDisplay";
import RatingDisplay from "@/components/ui/RatingDisplay";
import SectionHeading from "@/components/ui/SectionHeading";
import { Skeleton } from "@/components/ui/Skeleton";
import {
  getProductByIdOrSlug,
  getRelatedProducts,
  toSlug,
} from "@/lib/services/product.service";
import {
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_FEE,
} from "@/lib/cart-pricing";

type Props = {
  params: Promise<{ id: string }>;
};

async function ProductDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;
  const product = await getProductByIdOrSlug(id);

  if (!product) {
    notFound();
  }

  const related = await getRelatedProducts(product._id, product.category, 4);
  const categorySlug = toSlug(product.category);
  const inStock = product.stock > 0;

  const crumbItems = [
    { label: "Home", href: "/" },
    { label: "Shop", href: "/products" },
    { label: product.category, href: `/categories/${categorySlug}` },
    ...(product.subCategory
      ? [
          {
            label: product.subCategory,
            href: `/categories/${categorySlug}/${toSlug(product.subCategory)}`,
          },
        ]
      : []),
    { label: product.name },
  ];

  const deliveryInfo = [
    {
      title: "Delivery",
      body: `Complimentary standard shipping on orders over ₹${FREE_SHIPPING_THRESHOLD}. A flat ₹${STANDARD_SHIPPING_FEE} fee applies below that.`,
      icon: <path d="M3 7h11v8H3zM14 10h4l3 3v2h-7z" />,
    },
    {
      title: "Returns",
      body: "Eligible items may be returned within 7 days of delivery from your account orders page.",
      icon: <path d="M4 9h11a4 4 0 0 1 0 8H9m-5-8 3-3m-3 3 3 3" />,
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-6 py-10 md:py-14">
      <Breadcrumbs items={crumbItems} />

      <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-16">
        {/* Gallery */}
        <div className="animate-fade-in">
          <ProductGallery images={product.images} name={product.name} />
        </div>

        {/* Info */}
        <div className="flex flex-col animate-fade-up">
          <div className="flex items-center justify-between gap-4">
            {product.brand ? (
              <p className="eyebrow">{product.brand}</p>
            ) : (
              <span />
            )}
            {product.sku && (
              <p className="text-[11px] uppercase tracking-[0.18em] text-muted">
                SKU {product.sku}
              </p>
            )}
          </div>

          <h1 className="mt-4 font-display text-3xl font-medium leading-tight tracking-tight text-ink md:text-4xl">
            {product.name}
          </h1>

          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
            <RatingDisplay
              rating={product.rating}
              numReviews={product.numReviews}
              size="md"
            />
            {product.soldCount && product.soldCount > 0 ? (
              <span className="text-xs uppercase tracking-[0.14em] text-muted">
                {product.soldCount}+ sold
              </span>
            ) : null}
          </div>

          <div className="mt-6">
            <PriceDisplay
              price={product.price}
              discountPrice={product.discountPrice}
              size="lg"
            />
          </div>

          <p
            className={`mt-5 inline-flex items-center gap-2 text-sm ${
              inStock ? "text-success" : "text-danger"
            }`}
          >
            <span
              aria-hidden
              className={`h-2 w-2 rounded-full ${
                inStock ? "bg-success" : "bg-danger"
              }`}
            />
            {inStock
              ? `In stock — ${product.stock} available`
              : "Currently out of stock"}
          </p>

          <p className="mt-7 text-base leading-8 text-muted">
            {product.description}
          </p>

          <ProductActions product={product} />

          {/* Delivery & returns */}
          <div className="mt-8 grid gap-px overflow-hidden border border-line bg-line sm:grid-cols-2">
            {deliveryInfo.map((info) => (
              <div key={info.title} className="bg-surface p-5">
                <span className="flex items-center gap-2 text-ink">
                  <svg
                    viewBox="0 0 24 24"
                    className="h-4 w-4 text-gold"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden
                  >
                    {info.icon}
                  </svg>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.18em]">
                    {info.title}
                  </span>
                </span>
                <p className="mt-2 text-xs leading-6 text-muted">{info.body}</p>
              </div>
            ))}
          </div>

          {/* Specifications */}
          {product.specifications && product.specifications.length > 0 && (
            <div className="mt-10 border-t border-line pt-7">
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted">
                Specifications
              </h2>
              <dl className="mt-4 divide-y divide-line border-t border-line text-sm">
                {product.specifications.map((spec, idx) => (
                  <div
                    key={`${spec.label}-${idx}`}
                    className="flex justify-between gap-6 py-3"
                  >
                    <dt className="text-muted">{spec.label}</dt>
                    <dd className="text-right font-medium text-ink">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </div>

      {/* Reviews */}
      <div id="reviews" className="scroll-mt-24">
        <ProductReviews productId={product._id} />
      </div>

      {/* Related products */}
      {related.length > 0 && (
        <section className="mt-24 border-t border-line pt-16">
          <SectionHeading
            eyebrow="You may also like"
            title={`Related in ${product.category}`}
            href={`/categories/${categorySlug}`}
            linkLabel={`Shop ${product.category}`}
          />
          <div className="grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
            {related.map((item) => (
              <ProductCard key={item._id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default function ProductDetails({ params }: Props) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-6 py-10 md:py-14">
          <Skeleton className="h-3 w-56" />
          <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-16">
            <Skeleton className="aspect-square w-full" />
            <div className="space-y-5">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-12 w-3/4" />
              <Skeleton className="h-6 w-40" />
              <Skeleton className="h-10 w-56" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          </div>
        </div>
      }
    >
      <ProductDetailContent params={params} />
    </Suspense>
  );
}

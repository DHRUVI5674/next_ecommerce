/**
 * Shared helper for AVORA editorial / lifestyle imagery.
 *
 * Uses local static assets in `public/images/brand` and `public/images/products`
 * so storefront, category, and auth imagery load reliably without external AI
 * generation latency.
 */
export type AvoraImageSize =
  | "square_hd"
  | "square"
  | "portrait_4_3"
  | "portrait_16_9"
  | "landscape_4_3"
  | "landscape_16_9";

const CATEGORY_IMAGE_MAP: Record<string, string> = {
  electronics: "/images/products/avora-studio-wireless-headphones.jpg",
  fashion: "/images/products/tailored-linen-overshirt.jpg",
  "home appliances": "/images/products/minimalist-smart-desk-lamp.jpg",
  "home & living": "/images/products/washed-linen-throw-blanket.jpg",
  "home and living": "/images/products/washed-linen-throw-blanket.jpg",
  books: "/images/products/design-systems-and-everyday-craft.jpg",
  accessories: "/images/products/everyday-leather-crossbody-bag.jpg",
};

export function categoryImage(name: string): string {
  const key = name.trim().toLowerCase();
  return CATEGORY_IMAGE_MAP[key] || "/images/brand/editorial.jpg";
}

export function avoraImage(): string {
  return "/images/brand/editorial.jpg";
}

/** Curated local brand imagery used across the storefront. */
export const brandImagery = {
  hero: "/images/brand/hero.jpg",
  heroPortrait: "/images/brand/hero-portrait.jpg",
  editorial: "/images/brand/editorial.jpg",
  brandStory: "/images/brand/brand-story.jpg",
} as const;

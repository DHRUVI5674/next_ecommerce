import type { ProductSpecification, ProductVariant } from "@/types/product";

export interface SeedProductInput {
  name: string;
  slug: string;
  description: string;
  price: number;
  discountPrice?: number | null;
  stock: number;
  sku: string;
  category: string;
  subCategory: string;
  brand: string;
  images: string[];
  variants: ProductVariant[];
  specifications: ProductSpecification[];
  rating: number;
  numReviews: number;
  soldCount: number;
  isFeatured: boolean;
  isActive: boolean;
}

/**
 * Product imagery is served by the AVORA image service. The storefront also
 * falls back to `/images/placeholder.svg` if a remote image fails to load.
 */
function productImage(prompt: string): string {
  return `https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=${encodeURIComponent(
    prompt
  )}&image_size=square`;
}

export const seedProductsData: SeedProductInput[] = [
  {
    name: "AVORA Studio Wireless Headphones",
    slug: "avora-studio-wireless-headphones",
    description:
      "Active noise-cancelling over-ear wireless headphones with 40-hour battery life, plush memory-foam earcups, and balanced studio acoustics.",
    price: 12999,
    discountPrice: 10999,
    stock: 28,
    sku: "AVR-AUD-001",
    category: "Electronics",
    subCategory: "Audio",
    brand: "AVORA Sound",
    images: [
      productImage(
        "premium matte black over-ear wireless headphones, luxury studio product photography, soft neutral background, soft shadows"
      ),
    ],
    variants: [
      { name: "Color", value: "Matte Black" },
      { name: "Color", value: "Warm Sand" },
    ],
    specifications: [
      { label: "Battery Life", value: "Up to 40 hours" },
      { label: "Connectivity", value: "Bluetooth 5.3 / USB-C" },
      { label: "Weight", value: "265g" },
    ],
    rating: 4.8,
    numReviews: 42,
    soldCount: 120,
    isFeatured: true,
    isActive: true,
  },
  {
    name: "Minimalist Smart Desk Lamp",
    slug: "minimalist-smart-desk-lamp",
    description:
      "Anodized aluminum LED desk lamp with stepless dimming, warm-to-daylight color temperature control, and USB-C power delivery.",
    price: 3499,
    discountPrice: null,
    stock: 45,
    sku: "AVR-HOM-002",
    category: "Home Appliances",
    subCategory: "Lighting",
    brand: "AVORA Living",
    images: [
      productImage(
        "minimalist anodized aluminium LED desk lamp glowing warm light, premium product photography, neutral beige background"
      ),
    ],
    variants: [
      { name: "Finish", value: "Charcoal" },
      { name: "Finish", value: "Brushed Brass" },
    ],
    specifications: [
      { label: "Color Temperature", value: "2700K - 6500K" },
      { label: "Material", value: "Anodized Aluminum" },
    ],
    rating: 4.6,
    numReviews: 19,
    soldCount: 64,
    isFeatured: true,
    isActive: true,
  },
  {
    name: "Tailored Linen Overshirt",
    slug: "tailored-linen-overshirt",
    description:
      "Breathable European flax linen overshirt cut for an effortless relaxed silhouette, finished with natural corozo buttons.",
    price: 2999,
    discountPrice: 2499,
    stock: 36,
    sku: "AVR-FSH-003",
    category: "Fashion",
    subCategory: "Outerwear",
    brand: "AVORA Atelier",
    images: [
      productImage(
        "oatmeal European linen overshirt neatly displayed, luxury fashion e-commerce product photo, soft daylight, neutral background"
      ),
    ],
    variants: [
      { name: "Size", value: "M" },
      { name: "Size", value: "L" },
      { name: "Color", value: "Oatmeal" },
    ],
    specifications: [
      { label: "Fabric", value: "100% European Flax Linen" },
      { label: "Fit", value: "Relaxed Tailored" },
    ],
    rating: 4.7,
    numReviews: 24,
    soldCount: 88,
    isFeatured: true,
    isActive: true,
  },
  {
    name: "Everyday Leather Crossbody Bag",
    slug: "everyday-leather-crossbody-bag",
    description:
      "Full-grain vegetable-tanned leather crossbody bag with organized interior pockets and an adjustable webbing strap.",
    price: 5499,
    discountPrice: null,
    stock: 15,
    sku: "AVR-FSH-004",
    category: "Fashion",
    subCategory: "Accessories",
    brand: "AVORA Atelier",
    images: [
      productImage(
        "espresso brown full-grain leather crossbody bag, luxury product photography, soft studio lighting, neutral background"
      ),
    ],
    variants: [
      { name: "Color", value: "Espresso" },
      { name: "Color", value: "Black" },
    ],
    specifications: [
      { label: "Material", value: "Full-Grain Leather" },
      { label: "Dimensions", value: "24cm x 16cm x 7cm" },
    ],
    rating: 4.9,
    numReviews: 31,
    soldCount: 95,
    isFeatured: true,
    isActive: true,
  },
  {
    name: "Ultra-Slim Mechanical Keyboard",
    slug: "ultra-slim-mechanical-keyboard",
    description:
      "Low-profile wireless mechanical keyboard with hot-swappable tactile switches, CNC aluminum frame, and multi-device pairing.",
    price: 7499,
    discountPrice: 6799,
    stock: 22,
    sku: "AVR-ELC-005",
    category: "Electronics",
    subCategory: "Computing",
    brand: "AVORA Tech",
    images: [
      productImage(
        "ultra slim aluminium wireless mechanical keyboard top view, minimal premium desk setup, dark neutral background"
      ),
    ],
    variants: [
      { name: "Switch", value: "Tactile Brown" },
      { name: "Switch", value: "Linear Red" },
    ],
    specifications: [
      { label: "Layout", value: "75% Compact" },
      { label: "Connectivity", value: "Bluetooth / 2.4GHz / USB-C" },
    ],
    rating: 4.7,
    numReviews: 28,
    soldCount: 73,
    isFeatured: false,
    isActive: true,
  },
  {
    name: "MagSafe Aluminum Phone Stand",
    slug: "magsafe-aluminum-phone-stand",
    description:
      "Weighted desk stand crafted from solid aluminum with 360-degree tilt adjustment for video calls and bedside charging.",
    price: 1899,
    discountPrice: null,
    stock: 60,
    sku: "AVR-ELC-006",
    category: "Electronics",
    subCategory: "Mobile",
    brand: "AVORA Tech",
    images: [
      productImage(
        "space grey aluminium magnetic phone stand holding a smartphone, minimal desk, premium product photography"
      ),
    ],
    variants: [{ name: "Finish", value: "Space Grey" }],
    specifications: [
      { label: "Compatibility", value: "MagSafe & Universal Ring" },
      { label: "Material", value: "CNC Aluminum" },
    ],
    rating: 4.5,
    numReviews: 14,
    soldCount: 51,
    isFeatured: false,
    isActive: true,
  },
  {
    name: "Ceramic Pour-Over Coffee Set",
    slug: "ceramic-pour-over-coffee-set",
    description:
      "Hand-glazed stoneware dripper and carafe engineered for clean extraction and heat retention.",
    price: 2499,
    discountPrice: null,
    stock: 32,
    sku: "AVR-HOM-007",
    category: "Home Appliances",
    subCategory: "Kitchen",
    brand: "AVORA Living",
    images: [
      productImage(
        "hand glazed stoneware pour over coffee dripper and carafe, artisan product photography, warm neutral background"
      ),
    ],
    variants: [
      { name: "Color", value: "Sandstone" },
      { name: "Color", value: "Slate" },
    ],
    specifications: [
      { label: "Capacity", value: "600ml" },
      { label: "Care", value: "Dishwasher Safe" },
    ],
    rating: 4.8,
    numReviews: 37,
    soldCount: 110,
    isFeatured: false,
    isActive: true,
  },
  {
    name: "Design Systems & Everyday Craft",
    slug: "design-systems-and-everyday-craft",
    description:
      "Hardcover monograph exploring timeless industrial design, tactile materials, and modern digital product craft.",
    price: 1499,
    discountPrice: null,
    stock: 50,
    sku: "AVR-BOK-008",
    category: "Books",
    subCategory: "Design",
    brand: "AVORA Press",
    images: [
      productImage(
        "hardcover design monograph book standing on a neutral surface, minimal premium product photography"
      ),
    ],
    variants: [{ name: "Edition", value: "Hardcover" }],
    specifications: [
      { label: "Pages", value: "288 pages" },
      { label: "Binding", value: "Smyth-sewn Hardcover" },
    ],
    rating: 4.9,
    numReviews: 18,
    soldCount: 47,
    isFeatured: false,
    isActive: true,
  },
  {
    name: "Merino Wool Knit Sweater",
    slug: "merino-wool-knit-sweater",
    description:
      "Fine-gauge extra-fine merino wool sweater with a ribbed crew neck, naturally breathable and temperature regulating.",
    price: 3999,
    discountPrice: 3299,
    stock: 40,
    sku: "AVR-FSH-009",
    category: "Fashion",
    subCategory: "Knitwear",
    brand: "AVORA Atelier",
    images: [
      productImage(
        "folded extra fine merino wool knit sweater in warm grey, luxury fashion product photography, neutral background"
      ),
    ],
    variants: [
      { name: "Size", value: "S" },
      { name: "Size", value: "M" },
      { name: "Size", value: "L" },
    ],
    specifications: [
      { label: "Fabric", value: "100% Extra-fine Merino Wool" },
      { label: "Care", value: "Hand Wash Cold" },
    ],
    rating: 4.6,
    numReviews: 21,
    soldCount: 76,
    isFeatured: true,
    isActive: true,
  },
  {
    name: "AVORA Acoustic Bookshelf Speaker",
    slug: "avora-acoustic-bookshelf-speaker",
    description:
      "Bookshelf speaker with a woven fiberglass woofer and silk dome tweeter delivering warm, room-filling sound.",
    price: 8999,
    discountPrice: 7999,
    stock: 18,
    sku: "AVR-AUD-010",
    category: "Electronics",
    subCategory: "Audio",
    brand: "AVORA Sound",
    images: [
      productImage(
        "premium wood veneer bookshelf speaker, luxury hi-fi product photography, soft neutral studio background"
      ),
    ],
    variants: [
      { name: "Finish", value: "Walnut" },
      { name: "Finish", value: "Matte White" },
    ],
    specifications: [
      { label: "Driver", value: "5.25\" Woofer + Silk Dome Tweeter" },
      { label: "Power", value: "80W RMS" },
    ],
    rating: 4.7,
    numReviews: 16,
    soldCount: 58,
    isFeatured: false,
    isActive: true,
  },
  {
    name: "Stainless Steel Chef's Knife",
    slug: "stainless-steel-chefs-knife",
    description:
      "Forged high-carbon stainless steel chef's knife with a full tang and hand-honed 15-degree edge for precision work.",
    price: 4299,
    discountPrice: null,
    stock: 30,
    sku: "AVR-HOM-011",
    category: "Home Appliances",
    subCategory: "Kitchen",
    brand: "AVORA Living",
    images: [
      productImage(
        "forged stainless steel chef knife on a neutral stone surface, premium kitchen product photography"
      ),
    ],
    variants: [{ name: "Blade", value: '8" Chef' }],
    specifications: [
      { label: "Steel", value: "High-Carbon X50CrMoV15" },
      { label: "Edge", value: "15-degree Hand Honed" },
    ],
    rating: 4.8,
    numReviews: 27,
    soldCount: 83,
    isFeatured: false,
    isActive: true,
  },
  {
    name: "Cotton Percale Bedding Set",
    slug: "cotton-percale-bedding-set",
    description:
      "Crisp 300-thread-count long-staple cotton percale bedding set with a cool, breathable hand feel.",
    price: 6499,
    discountPrice: 5699,
    stock: 24,
    sku: "AVR-HOM-012",
    category: "Home Appliances",
    subCategory: "Bedroom",
    brand: "AVORA Living",
    images: [
      productImage(
        "neatly folded white cotton percale bedding set on a bed, luxury home textile product photography"
      ),
    ],
    variants: [
      { name: "Size", value: "Queen" },
      { name: "Size", value: "King" },
    ],
    specifications: [
      { label: "Thread Count", value: "300 TC Percale" },
      { label: "Material", value: "100% Long-Staple Cotton" },
    ],
    rating: 4.5,
    numReviews: 12,
    soldCount: 39,
    isFeatured: false,
    isActive: true,
  },
  {
    name: "Everyday Runner Sneakers",
    slug: "everyday-runner-sneakers",
    description:
      "Lightweight knit runner sneakers with a responsive foam midsole and breathable one-piece upper.",
    price: 4599,
    discountPrice: 3899,
    stock: 0,
    sku: "AVR-FSH-013",
    category: "Fashion",
    subCategory: "Footwear",
    brand: "AVORA Atelier",
    images: [
      productImage(
        "lightweight knit running sneakers in soft grey, premium footwear product photography, neutral background"
      ),
    ],
    variants: [
      { name: "Size", value: "9" },
      { name: "Size", value: "10" },
    ],
    specifications: [
      { label: "Upper", value: "Recycled Knit" },
      { label: "Midsole", value: "Responsive EVA Foam" },
    ],
    rating: 4.4,
    numReviews: 9,
    soldCount: 44,
    isFeatured: false,
    isActive: true,
  },
  {
    name: "Washed Linen Throw Blanket",
    slug: "washed-linen-throw-blanket",
    description:
      "Stonewashed pure linen throw with a soft hand and generous fringe, bringing relaxed texture to any room.",
    price: 2799,
    discountPrice: null,
    stock: 42,
    sku: "AVR-HOM-014",
    category: "Home Appliances",
    subCategory: "Living",
    brand: "AVORA Living",
    images: [
      productImage(
        "stonewashed pure linen throw blanket draped on an armchair, warm neutral home product photography"
      ),
    ],
    variants: [
      { name: "Color", value: "Clay" },
      { name: "Color", value: "Sage" },
    ],
    specifications: [
      { label: "Material", value: "100% Stonewashed Linen" },
      { label: "Size", value: "130cm x 170cm" },
    ],
    rating: 4.7,
    numReviews: 15,
    soldCount: 61,
    isFeatured: true,
    isActive: true,
  },
];

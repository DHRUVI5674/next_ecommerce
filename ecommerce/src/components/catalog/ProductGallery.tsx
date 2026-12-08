"use client";

import { useState } from "react";
import ProductImage from "@/components/ProductImage";

interface ProductGalleryProps {
  images: string[];
  name: string;
}

export default function ProductGallery({ images, name }: ProductGalleryProps) {
  const gallery = images.length > 0 ? images : [""];
  const [active, setActive] = useState(0);
  const currentIndex = Math.min(active, gallery.length - 1);
  const currentImage = gallery[currentIndex];

  return (
    <div className="flex flex-col gap-4">
      <div className="relative aspect-square w-full overflow-hidden border border-line bg-surface">
        <ProductImage
          src={currentImage}
          alt={name}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover"
        />
      </div>

      {gallery.length > 1 && (
        <div className="grid grid-cols-4 gap-3 sm:grid-cols-5">
          {gallery.map((image, index) => {
            const isActive = index === currentIndex;
            return (
              <button
                key={`${image}-${index}`}
                type="button"
                onClick={() => setActive(index)}
                aria-label={`View image ${index + 1} of ${gallery.length}`}
                aria-pressed={isActive}
                className={`relative aspect-square overflow-hidden border bg-surface transition ${
                  isActive
                    ? "border-gold"
                    : "border-line hover:border-line-strong"
                }`}
              >
                <ProductImage
                  src={image}
                  alt={`${name} — view ${index + 1}`}
                  fill
                  sizes="120px"
                  className="object-cover"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

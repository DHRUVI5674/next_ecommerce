"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";

const FALLBACK_IMAGE = "/images/placeholder.svg";

type ProductImageProps = Omit<ImageProps, "src" | "onError"> & {
  src?: string | null;
};

function normalizeSrc(raw?: string | null): string {
  const trimmed = raw ? String(raw).trim() : "";
  if (!trimmed) return FALLBACK_IMAGE;
  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("/") ||
    trimmed.startsWith("data:")
  ) {
    return trimmed;
  }
  return `/${trimmed}`;
}

/**
 * Renders a product image with a graceful fallback to the AVORA placeholder
 * when the source is empty or fails to load (e.g. offline / broken URL).
 * Failure is tracked per-source so changing `src` automatically retries.
 */
export default function ProductImage({ src, alt, ...rest }: ProductImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const normalized = normalizeSrc(src);

  const resolved = failedSrc === normalized ? FALLBACK_IMAGE : normalized;

  return (
    <Image
      {...rest}
      src={resolved}
      alt={alt}
      onError={() => {
        if (resolved !== FALLBACK_IMAGE) {
          setFailedSrc(normalized);
        }
      }}
    />
  );
}

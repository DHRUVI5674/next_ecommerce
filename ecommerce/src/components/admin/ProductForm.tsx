"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { ProductDTO } from "@/types/product";
import {
  productFormSchema,
  parseImages,
  type ProductFormInput,
} from "@/lib/validations/product.schema";

interface CategoryOption {
  _id: string;
  name: string;
}

interface ProductFormProps {
  mode: "create" | "edit";
  product?: ProductDTO;
}

const inputClass =
  "w-full border border-line bg-canvas px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-brand placeholder:text-muted";
const labelClass =
  "mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-muted";

function Field({
  htmlFor,
  label,
  error,
  hint,
  className = "",
  children,
}: {
  htmlFor: string;
  label: string;
  error?: string;
  hint?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className={labelClass}>
        {label}
      </label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-muted">{hint}</p>}
      {error && <p className="mt-1 text-xs text-danger">{error}</p>}
    </div>
  );
}

function FormSection({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="border border-line bg-canvas">
      <div className="border-b border-line px-6 py-4">
        <h2 className="font-display text-lg font-medium text-ink">{title}</h2>
        {description && (
          <p className="mt-1 text-xs text-muted">{description}</p>
        )}
      </div>
      <div className="p-6">{children}</div>
    </section>
  );
}

export default function ProductForm({ mode, product }: ProductFormProps) {
  const router = useRouter();
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormInput>({
    resolver: zodResolver(productFormSchema) as never,
    defaultValues: {
      name: product?.name ?? "",
      description: product?.description ?? "",
      price: product ? String(product.price) : "",
      discountPrice:
        product?.discountPrice != null ? String(product.discountPrice) : "",
      stock: product ? String(product.stock) : "",
      sku: product?.sku ?? "",
      category: product?.category ?? "",
      subCategory: product?.subCategory ?? "",
      brand: product?.brand ?? "",
      imagesText: product?.images?.join("\n") ?? "",
      isFeatured: product?.isFeatured ?? false,
      isActive: product?.isActive ?? true,
    },
  });

  useEffect(() => {
    fetch("/api/admin/categories", { credentials: "include" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { categories?: CategoryOption[] } | null) => {
        if (data?.categories) setCategories(data.categories);
      })
      .catch(() => undefined);
  }, []);

  const onSubmit = async (values: ProductFormInput) => {
    setServerError("");

    const payload = {
      name: values.name,
      description: values.description,
      price: Number(values.price),
      discountPrice:
        values.discountPrice && values.discountPrice.trim() !== ""
          ? Number(values.discountPrice)
          : null,
      stock: Number(values.stock),
      sku: values.sku ?? "",
      category: values.category,
      subCategory: values.subCategory ?? "",
      brand: values.brand ?? "",
      images: parseImages(values.imagesText),
      isFeatured: values.isFeatured,
      isActive: values.isActive,
    };

    const res =
      mode === "create"
        ? await fetch("/api/admin/products", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify(payload),
          })
        : await fetch(`/api/admin/products/${product?._id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify(payload),
          });

    const data = (await res.json()) as { message?: string };
    if (!res.ok) {
      setServerError(data.message || "Unable to save product.");
      return;
    }

    router.push("/admin/products");
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {serverError && (
        <div className="border border-danger/30 bg-danger/5 p-4 text-sm text-danger">
          {serverError}
        </div>
      )}

      <FormSection
        title="Basic Information"
        description="The product name and description shown on the storefront."
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            htmlFor="name"
            label="Product Name"
            error={errors.name?.message}
            className="sm:col-span-2"
          >
            <input
              id="name"
              placeholder="e.g. Aurora Desk Lamp"
              {...register("name")}
              className={inputClass}
            />
          </Field>

          <Field
            htmlFor="description"
            label="Description"
            error={errors.description?.message}
            className="sm:col-span-2"
          >
            <textarea
              id="description"
              rows={4}
              placeholder="Describe the materials, finish and standout details…"
              {...register("description")}
              className={inputClass}
            />
          </Field>
        </div>
      </FormSection>

      <FormSection
        title="Pricing & Inventory"
        description="All amounts are in Indian Rupees (₹)."
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <Field htmlFor="price" label="Price (₹)" error={errors.price?.message}>
            <input
              id="price"
              type="number"
              min="0"
              step="0.01"
              placeholder="0.00"
              {...register("price")}
              className={inputClass}
            />
          </Field>

          <Field
            htmlFor="discountPrice"
            label="Discount Price (₹, optional)"
            error={errors.discountPrice?.message}
          >
            <input
              id="discountPrice"
              type="number"
              min="0"
              step="0.01"
              placeholder="0.00"
              {...register("discountPrice")}
              className={inputClass}
            />
          </Field>

          <Field
            htmlFor="stock"
            label="Stock Quantity"
            error={errors.stock?.message}
          >
            <input
              id="stock"
              type="number"
              min="0"
              placeholder="0"
              {...register("stock")}
              className={inputClass}
            />
          </Field>

          <Field htmlFor="sku" label="SKU" error={errors.sku?.message}>
            <input
              id="sku"
              placeholder="Optional stock keeping unit"
              {...register("sku")}
              className={inputClass}
            />
          </Field>
        </div>
      </FormSection>

      <FormSection
        title="Organization"
        description="How the product is grouped and filtered in the catalog."
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            htmlFor="category"
            label="Category"
            error={errors.category?.message}
          >
            <input
              id="category"
              list="category-options"
              placeholder="e.g. Electronics"
              {...register("category")}
              className={inputClass}
            />
            <datalist id="category-options">
              {categories.map((cat) => (
                <option key={cat._id} value={cat.name} />
              ))}
            </datalist>
          </Field>

          <Field
            htmlFor="subCategory"
            label="Subcategory"
            error={errors.subCategory?.message}
          >
            <input
              id="subCategory"
              placeholder="e.g. Audio"
              {...register("subCategory")}
              className={inputClass}
            />
          </Field>

          <Field
            htmlFor="brand"
            label="Brand"
            error={errors.brand?.message}
            className="sm:col-span-2"
          >
            <input
              id="brand"
              placeholder="e.g. AVORA"
              {...register("brand")}
              className={inputClass}
            />
          </Field>
        </div>
      </FormSection>

      <FormSection
        title="Media"
        description="Provide direct image URLs for the product gallery."
      >
        <Field
          htmlFor="imagesText"
          label="Image URLs (one per line)"
          hint="Leave empty to use the AVORA placeholder image."
        >
          <textarea
            id="imagesText"
            rows={3}
            placeholder="https://example.com/image-1.jpg"
            {...register("imagesText")}
            className={inputClass}
          />
        </Field>
      </FormSection>

      <FormSection title="Visibility">
        <div className="flex flex-wrap items-center gap-6">
          <label className="inline-flex items-center gap-2 text-sm text-ink">
            <input
              type="checkbox"
              {...register("isFeatured")}
              className="h-4 w-4 accent-brand"
            />
            Featured product
          </label>
          <label className="inline-flex items-center gap-2 text-sm text-ink">
            <input
              type="checkbox"
              {...register("isActive")}
              className="h-4 w-4 accent-brand"
            />
            Active (visible in storefront)
          </label>
        </div>
      </FormSection>

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={isSubmitting}
          className="bg-brand px-8 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-brand-soft disabled:opacity-60"
        >
          {isSubmitting
            ? "Saving..."
            : mode === "create"
            ? "Create Product"
            : "Save Changes"}
        </button>
        <Link
          href="/admin/products"
          className="border border-line px-8 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink transition hover:border-ink"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}

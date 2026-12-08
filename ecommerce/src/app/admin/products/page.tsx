"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import ProductImage from "@/components/ProductImage";
import type { ProductDTO } from "@/types/product";

interface CategoryItem {
  _id: string;
  name: string;
  slug: string;
  description: string;
}

const EMPTY_FORM = {
  name: "",
  description: "",
  price: "",
  discountPrice: "",
  stock: "",
  sku: "",
  category: "",
  subCategory: "",
  brand: "",
  imageUrl: "",
  isFeatured: false,
};

const inputClass =
  "w-full border border-line bg-canvas px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-brand placeholder:text-muted";
const labelClass =
  "mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.16em] text-muted";

export default function AdminProductsPage() {
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");

  const [form, setForm] = useState(EMPTY_FORM);

  const [catName, setCatName] = useState("");

  const loadAll = useCallback(async () => {
    try {
      const [prodRes, catRes] = await Promise.all([
        fetch("/api/admin/products", {
          credentials: "include",
          cache: "no-store",
        }),
        fetch("/api/admin/categories", {
          credentials: "include",
          cache: "no-store",
        }),
      ]);
      if (prodRes.ok) {
        const pd = (await prodRes.json()) as { products?: ProductDTO[] };
        setProducts(pd.products ?? []);
      }
      if (catRes.ok) {
        const cd = (await catRes.json()) as { categories?: CategoryItem[] };
        setCategories(cd.categories ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/admin/products", {
        credentials: "include",
        cache: "no-store",
      }),
      fetch("/api/admin/categories", {
        credentials: "include",
        cache: "no-store",
      }),
    ])
      .then(async ([prodRes, catRes]) => {
        if (!active) return;
        if (prodRes.ok) {
          const pd = (await prodRes.json()) as { products?: ProductDTO[] };
          if (active) setProducts(pd.products ?? []);
        }
        if (catRes.ok) {
          const cd = (await catRes.json()) as { categories?: CategoryItem[] };
          if (active) setCategories(cd.categories ?? []);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMsg("");

    const res = await fetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        name: form.name,
        description: form.description,
        price: Number(form.price),
        discountPrice: form.discountPrice ? Number(form.discountPrice) : null,
        stock: Number(form.stock),
        sku: form.sku,
        category: form.category,
        subCategory: form.subCategory,
        brand: form.brand,
        images: form.imageUrl.trim() ? [form.imageUrl.trim()] : [],
        isFeatured: form.isFeatured,
      }),
    });

    const data = (await res.json()) as { message?: string };
    if (!res.ok) {
      setError(data.message || "Unable to create product.");
      return;
    }

    setMsg("Product created.");
    setForm(EMPTY_FORM);
    await loadAll();
  };

  const handleQuickUpdate = async (
    id: string,
    patch: Partial<{ stock: number; isFeatured: boolean; isActive: boolean }>
  ) => {
    await fetch(`/api/admin/products/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(patch),
    });
    await loadAll();
  };

  const handleDeleteProduct = async (id: string) => {
    await fetch(`/api/admin/products/${id}`, {
      method: "DELETE",
      credentials: "include",
    });
    await loadAll();
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ name: catName }),
    });
    const data = (await res.json()) as { message?: string };
    if (!res.ok) {
      setError(data.message || "Unable to create category.");
      return;
    }
    setCatName("");
    await loadAll();
  };

  const handleDeleteCategory = async (id: string) => {
    setError("");
    const res = await fetch(`/api/admin/categories/${id}`, {
      method: "DELETE",
      credentials: "include",
    });
    const data = (await res.json()) as { message?: string };
    if (!res.ok) {
      setError(data.message || "Unable to delete category.");
      return;
    }
    await loadAll();
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Catalog</p>
          <h1 className="mt-2 font-display text-3xl font-medium tracking-tight text-ink">
            Products &amp; Categories
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-7 text-muted">
            Create products, manage inventory, and organize store departments.
          </p>
        </div>
        <Link
          href="/admin/products/new"
          className="bg-brand px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-brand-soft"
        >
          + Add New Product
        </Link>
      </div>

      {error && (
        <div className="border border-danger/30 bg-danger/5 p-4 text-sm text-danger">
          {error}
        </div>
      )}
      {msg && (
        <div className="border border-success/30 bg-success/5 p-4 text-sm text-success">
          {msg}
        </div>
      )}

      {/* Quick add product */}
      <form
        onSubmit={handleCreateProduct}
        className="border border-line bg-canvas p-6"
      >
        <div className="border-b border-line pb-4">
          <h2 className="font-display text-lg font-medium text-ink">
            Quick Add Product
          </h2>
          <p className="mt-1 text-xs text-muted">
            For full details and image galleries, use{" "}
            <Link
              href="/admin/products/new"
              className="text-gold hover:underline"
            >
              the product form
            </Link>
            .
          </p>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className={labelClass}>Product Name</label>
            <input
              required
              placeholder="e.g. Aurora Desk Lamp"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Price (₹)</label>
            <input
              required
              type="number"
              min="0"
              placeholder="0"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Discount Price (optional)</label>
            <input
              type="number"
              min="0"
              placeholder="0"
              value={form.discountPrice}
              onChange={(e) => setForm({ ...form, discountPrice: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Stock Quantity</label>
            <input
              required
              type="number"
              min="0"
              placeholder="0"
              value={form.stock}
              onChange={(e) => setForm({ ...form, stock: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Category</label>
            <input
              required
              placeholder="e.g. Electronics"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Subcategory</label>
            <input
              placeholder="e.g. Audio"
              value={form.subCategory}
              onChange={(e) => setForm({ ...form, subCategory: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Brand</label>
            <input
              placeholder="e.g. AVORA"
              value={form.brand}
              onChange={(e) => setForm({ ...form, brand: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>SKU</label>
            <input
              placeholder="Optional"
              value={form.sku}
              onChange={(e) => setForm({ ...form, sku: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Image URL</label>
            <input
              placeholder="Defaults to placeholder"
              value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              className={inputClass}
            />
          </div>
          <div className="sm:col-span-2 lg:col-span-3">
            <label className={labelClass}>Product Description</label>
            <textarea
              required
              rows={2}
              placeholder="A short description of the product…"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className={inputClass}
            />
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
          <label className="inline-flex items-center gap-2 text-sm text-ink">
            <input
              type="checkbox"
              checked={form.isFeatured}
              onChange={(e) =>
                setForm({ ...form, isFeatured: e.target.checked })
              }
              className="h-4 w-4 accent-brand"
            />
            Mark as featured
          </label>
          <button
            type="submit"
            className="bg-brand px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-brand-soft"
          >
            Create Product
          </button>
        </div>
      </form>

      {/* Product list */}
      <section className="border border-line bg-canvas">
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <h2 className="font-display text-lg font-medium text-ink">Catalog</h2>
          <span className="text-xs text-muted">
            {products.length} product{products.length === 1 ? "" : "s"}
          </span>
        </div>

        {loading ? (
          <div className="m-6 h-40 animate-pulse bg-line/40" />
        ) : products.length === 0 ? (
          <p className="px-6 py-10 text-center text-sm text-muted">
            No products yet. Add your first product above.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-line text-[10px] uppercase tracking-[0.16em] text-muted">
                  <th className="px-6 py-3 font-semibold">Product</th>
                  <th className="px-4 py-3 font-semibold">Category</th>
                  <th className="px-4 py-3 font-semibold">Price</th>
                  <th className="px-4 py-3 font-semibold">Stock</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-6 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {products.map((p) => (
                  <tr key={p._id} className="hover:bg-surface/60">
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-3">
                        <div className="relative h-11 w-11 shrink-0 overflow-hidden border border-line bg-surface">
                          <ProductImage
                            src={p.images?.[0] ?? null}
                            alt={p.name}
                            fill
                            sizes="44px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-medium text-ink">
                            {p.name}
                          </p>
                          {p.brand && (
                            <p className="text-xs text-muted">{p.brand}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted">{p.category}</td>
                    <td className="px-4 py-3 text-ink tabular-nums">
                      ₹{p.price.toLocaleString("en-IN")}
                    </td>
                    <td className="px-4 py-3">
                      <div className="inline-flex items-center border border-line">
                        <button
                          type="button"
                          aria-label={`Decrease stock for ${p.name}`}
                          onClick={() =>
                            void handleQuickUpdate(p._id, {
                              stock: Math.max(0, p.stock - 1),
                            })
                          }
                          className="px-2 py-1 text-muted transition hover:bg-surface hover:text-ink"
                        >
                          −
                        </button>
                        <span className="min-w-9 border-x border-line px-2 py-1 text-center tabular-nums text-ink">
                          {p.stock}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase stock for ${p.name}`}
                          onClick={() =>
                            void handleQuickUpdate(p._id, {
                              stock: p.stock + 1,
                            })
                          }
                          className="px-2 py-1 text-muted transition hover:bg-surface hover:text-ink"
                        >
                          +
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            void handleQuickUpdate(p._id, {
                              isFeatured: !p.isFeatured,
                            })
                          }
                          className={`border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] transition ${
                            p.isFeatured
                              ? "border-gold/40 bg-gold/10 text-gold"
                              : "border-line text-muted hover:text-ink"
                          }`}
                        >
                          {p.isFeatured ? "Featured" : "Standard"}
                        </button>
                        <span
                          className={`border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] ${
                            p.isActive
                              ? "border-success/30 bg-success/10 text-success"
                              : "border-line-strong bg-surface text-muted"
                          }`}
                        >
                          {p.isActive ? "Active" : "Hidden"}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-3 text-right">
                      <Link
                        href={`/admin/products/${p._id}/edit`}
                        className="mr-4 text-xs font-semibold uppercase tracking-[0.12em] text-ink transition hover:text-gold"
                      >
                        Edit
                      </Link>
                      <button
                        type="button"
                        onClick={() => void handleDeleteProduct(p._id)}
                        className="text-xs font-semibold uppercase tracking-[0.12em] text-danger transition hover:underline"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Categories */}
      <section className="border border-line bg-canvas p-6">
        <h2 className="font-display text-lg font-medium text-ink">
          Category Management
        </h2>
        <form onSubmit={handleAddCategory} className="mt-4 flex flex-wrap gap-3">
          <input
            required
            placeholder="New category name"
            value={catName}
            onChange={(e) => setCatName(e.target.value)}
            className={`${inputClass} max-w-md flex-1`}
          />
          <button
            type="submit"
            className="bg-brand px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-brand-soft"
          >
            Add Category
          </button>
        </form>

        <div className="mt-5 flex flex-wrap gap-2">
          {categories.length === 0 ? (
            <p className="text-sm text-muted">No categories yet.</p>
          ) : (
            categories.map((cat) => (
              <span
                key={cat._id}
                className="inline-flex items-center gap-3 border border-line bg-surface px-4 py-2 text-sm text-ink"
              >
                {cat.name}
                <button
                  type="button"
                  aria-label={`Delete category ${cat.name}`}
                  onClick={() => void handleDeleteCategory(cat._id)}
                  className="text-xs text-muted transition hover:text-danger"
                >
                  ✕
                </button>
              </span>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

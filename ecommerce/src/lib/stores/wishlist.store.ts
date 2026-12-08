"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface WishlistState {
  productIds: string[];

  addItem: (id: string) => void;
  removeItem: (id: string) => void;
  toggleItem: (id: string) => void;
  isWishlisted: (id: string) => boolean;
  setProductIds: (ids: string[]) => void;
  mergeAfterLogin: () => Promise<void>;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      productIds: [],

      addItem: (id) =>
        set((state) =>
          state.productIds.includes(id)
            ? state
            : { productIds: [...state.productIds, id] }
        ),

      removeItem: (id) =>
        set((state) => ({
          productIds: state.productIds.filter((item) => item !== id),
        })),

      toggleItem: (id) => {
        const exists = get().productIds.includes(id);
        if (exists) {
          get().removeItem(id);
        } else {
          get().addItem(id);
        }
      },

      isWishlisted: (id) => get().productIds.includes(id),

      setProductIds: (productIds) =>
        set({ productIds: Array.from(new Set(productIds)) }),

      mergeAfterLogin: async () => {
        try {
          const res = await fetch("/api/wishlist/merge", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ productIds: get().productIds }),
          });
          if (res.ok) {
            const data = (await res.json()) as { productIds?: string[] };
            if (Array.isArray(data.productIds)) {
              set({ productIds: data.productIds });
            }
          }
        } catch {
          // Keep local wishlist on failure
        }
      },
    }),
    {
      name: "avora-wishlist",
      partialize: (state) => ({ productIds: state.productIds }),
    }
  )
);
